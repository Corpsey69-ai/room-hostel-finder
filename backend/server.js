// Local Room & Hostel Finder API. Start with: node server.js
const http = require("node:http");
const hostels = require("./hostels.json");
const { cityName, createCitySearch } = require("./city-search");
const { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");
const { mkdirSync } = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const deriveKey = promisify(scrypt);
const port = Number(process.env.BACKEND_PORT || 4000);
const directory = process.env.RHF_DATA_DIR || path.join(__dirname, "data");
mkdirSync(directory, { recursive: true });
const databasePath = path.join(directory, "accounts.sqlite");
const db = new DatabaseSync(databasePath);
db.exec(`
  PRAGMA busy_timeout = 5000;
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('seeker', 'owner', 'admin')), phone TEXT,
    salt TEXT NOT NULL, password_hash TEXT NOT NULL,
    is_suspended INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    digest TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS recovery (
    account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
    digest TEXT NOT NULL UNIQUE, expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS hostel_reviews (
    id INTEGER PRIMARY KEY, submission_id TEXT NOT NULL UNIQUE, hostel_slug TEXT NOT NULL,
    author TEXT NOT NULL, rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL, created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS reviews_by_hostel ON hostel_reviews(hostel_slug, id DESC);
`);

const sessionSeconds = 7 * 24 * 60 * 60;
const cityDirectory = createCitySearch(db, hostels);
const digest = value => createHash("sha256").update(value).digest("hex");
const textValue = value => typeof value === "string" ? value : "";
const emailOf = value => textValue(value).trim().toLowerCase();
const validEmail = email => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validPassword = value => typeof value === "string" && value.length >= 8 && value.length <= 72;
const accountByEmail = db.prepare("SELECT * FROM accounts WHERE email = ?");
const sessionAccount = db.prepare(`SELECT a.* FROM accounts a JOIN sessions s ON a.id = s.account_id
  WHERE s.digest = ? AND s.expires_at > ? AND a.is_suspended = 0`);

function transaction(work) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function publicProfile(row) {
  return {
    id: row.id, email: row.email, full_name: row.full_name, role: row.role, phone: row.phone,
    avatar_url: null, bio: null, is_verified: false, is_suspended: Boolean(row.is_suspended),
    created_at: row.created_at, updated_at: row.updated_at,
  };
}

function startSession(account) {
  const token = randomBytes(32).toString("hex");
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
  db.prepare("INSERT INTO sessions VALUES (?, ?, ?)").run(digest(token), account.id, Date.now() + sessionSeconds * 1000);
  return { profile: publicProfile(account), token, maxAge: sessionSeconds };
}

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function readJson(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") {
    throw new ApiError(415, "Send a JSON request.");
  }
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 16384) throw new ApiError(413, "The submitted form is too large.");
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {}
  throw new ApiError(400, "Invalid JSON form.");
}

async function register(data) {
  const email = emailOf(data.email);
  const name = textValue(data.fullName).trim();
  const phone = textValue(data.phone).trim();
  if (!validEmail(email) || !validPassword(data.password) || name.length < 2 || name.length > 80 ||
      !["seeker", "owner"].includes(data.role) || (phone && !/^[0-9+\s()-]{7,20}$/.test(phone)) ||
      !["true", "on", true].includes(data.acceptTerms)) {
    throw new ApiError(400, "Check your name, email, password, account type, phone and terms.");
  }
  const salt = randomBytes(16).toString("hex");
  const hash = await deriveKey(data.password, salt, 64);
  return transaction(() => {
    if (accountByEmail.get(email)) throw new ApiError(409, "An account with this email already exists.");
    const now = new Date().toISOString();
    db.prepare(`INSERT INTO accounts (id,email,full_name,role,phone,salt,password_hash,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?)`).run(randomUUID(), email, name, data.role, phone || null, salt, hash.toString("hex"), now, now);
    return startSession(accountByEmail.get(email));
  });
}

async function login(data) {
  const email = emailOf(data.email);
  if (!validEmail(email) || !validPassword(data.password)) throw new ApiError(401, "Incorrect email or password.");
  const account = accountByEmail.get(email);
  const key = await deriveKey(data.password, account?.salt || "missing-account", 64);
  return transaction(() => {
    const current = accountByEmail.get(email);
    if (!account || !current || current.password_hash !== account.password_hash ||
        !timingSafeEqual(key, Buffer.from(current.password_hash, "hex"))) {
      throw new ApiError(401, "Incorrect email or password.");
    }
    if (current.is_suspended) throw new ApiError(403, "This account has been suspended.");
    return startSession(current);
  });
}

function requestRecovery(data) {
  const email = emailOf(data.email);
  if (!validEmail(email)) throw new ApiError(400, "Enter a valid email address.");
  const account = accountByEmail.get(email);
  if (account && !account.is_suspended) {
    const code = randomBytes(16).toString("hex");
    db.prepare("INSERT OR REPLACE INTO recovery VALUES (?, ?, ?)").run(account.id, digest(code), Date.now() + 10 * 60_000);
    // This PC's console acts as the local recovery mailbox. Codes never go into HTTP responses.
    console.log("[Local recovery] %s | one-time reset code (10 minutes): %s", email, code);
  }
}

async function resetPassword(data) {
  const code = textValue(data.code).trim();
  const invalidCode = () => new ApiError(400, "The reset code is invalid or expired.");
  if (!validPassword(data.password)) throw new ApiError(400, "Use a password between 8 and 72 characters.");
  if (!/^[a-f0-9]{32}$/.test(code)) throw invalidCode();
  const findCode = db.prepare("SELECT account_id FROM recovery WHERE digest = ? AND expires_at > ?");
  const lookup = digest(code);
  if (!findCode.get(lookup, Date.now())) throw invalidCode();
  const salt = randomBytes(16).toString("hex");
  const hash = await deriveKey(data.password, salt, 64);
  transaction(() => {
    const row = findCode.get(lookup, Date.now());
    if (!row) throw invalidCode();
    db.prepare("UPDATE accounts SET salt=?, password_hash=?, updated_at=? WHERE id=?")
      .run(salt, hash.toString("hex"), new Date().toISOString(), row.account_id);
    db.prepare("DELETE FROM recovery WHERE account_id=?").run(row.account_id);
    db.prepare("DELETE FROM sessions WHERE account_id=?").run(row.account_id);
  });
}

const server = http.createServer(async (req, res) => {
  let route = "unknown route";
  function reply(status, message, result = {}) {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    const ok = status < 400;
    res.end(JSON.stringify(ok ? { ok, message, ...result } : { ok, error: message }));
    console.log("%s %s -> %d %s", new Date().toISOString(), route, status, message);
  }
  try {
    // Next.js calls this loopback API from its server. Browser forms go through Next.js.
    if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(req.headers.host) || req.headers.origin) {
      throw new ApiError(403, "Use the local frontend.");
    }
    const target = req.method + " " + req.url;
    const requestUrl = new URL(req.url, "http://localhost");
    if (req.method === "GET" && requestUrl.pathname === "/api/hostels/search") {
      const city = cityName(requestUrl.searchParams.get("city"));
      const category = requestUrl.searchParams.get("category") || "";
      if (!city || !["", "boys-hostel", "girls-hostel"].includes(category)) throw new ApiError(400, "Enter a city in Pakistan and a valid hostel type.");
      route = "GET /api/hostels/search " + city;
      const result = await cityDirectory.search(city, category);
      return reply(200, "City search returned " + result.hostels.length + " listings.", { city, ...result });
    }
    const token = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization || "")?.[1];
    const detailRoute = /^\/api\/hostels\/([a-z0-9-]+)$/.exec(req.url);
    if (req.method === "GET" && detailRoute) {
      route = target;
      const hostel = await cityDirectory.detail(detailRoute[1]);
      if (!hostel) throw new ApiError(404, "Hostel not found.");
      return reply(200, "Hostel contact details.", { hostel });
    }
    const reviewRoute = /^\/api\/hostels\/([a-z0-9-]+)\/reviews$/.exec(req.url);
    if (reviewRoute) {
      route = target;
      const slug = reviewRoute[1];
      if (!hostels.some(hostel => hostel.slug === slug) && !cityDirectory.has(slug)) throw new ApiError(404, "Hostel not found.");
      if (req.method === "GET") {
        const reviews = db.prepare("SELECT id, author, rating, comment, created_at FROM hostel_reviews WHERE hostel_slug = ? ORDER BY id DESC").all(slug);
        return reply(200, "Hostel reviews.", { reviews });
      }
      if (req.method === "POST") {
        const data = await readJson(req);
        const author = textValue(data.author).trim();
        const comment = textValue(data.comment).trim();
        const { rating, submissionId } = data;
        if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(textValue(submissionId)) ||
            !author || author.length > 60 || !comment || comment.length > 1000 ||
            !Number.isInteger(rating) || rating < 1 || rating > 5) {
          throw new ApiError(400, "Enter a display name, a rating from 1 to 5 and a review of up to 1,000 characters.");
        }
        const saved = db.prepare(`INSERT INTO hostel_reviews(submission_id, hostel_slug, author, rating, comment, created_at)
          VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(submission_id) DO NOTHING`).run(submissionId, slug, author, rating, comment, new Date().toISOString());
        if (!saved.changes) {
          const previous = db.prepare("SELECT hostel_slug, author, rating, comment FROM hostel_reviews WHERE submission_id=?").get(submissionId);
          if (previous.hostel_slug !== slug || previous.author !== author || previous.rating !== rating || previous.comment !== comment) {
            throw new ApiError(409, "This form has already been submitted. Refresh the page to start again.");
          }
        }
        return reply(saved.changes ? 201 : 200, "Review published.");
      }
      throw new ApiError(405, "Use GET or POST for reviews.");
    }
    switch (target) {
      case "GET /api/hostels":
        route = target;
        return reply(200, "Pakistan hostel directory.", { hostels: cityDirectory.directory() });
      case "GET /api/health":
        route = target;
        return reply(200, "Local API is ready.");
      case "POST /api/auth/register":
        route = target;
        return reply(201, "Account created.", await register(await readJson(req)));
      case "POST /api/auth/login":
        route = target;
        return reply(200, "Signed in.", await login(await readJson(req)));
      case "GET /api/auth/session": {
        route = target;
        const account = token && sessionAccount.get(digest(token), Date.now());
        if (!account) throw new ApiError(401, "Sign in to continue.");
        return reply(200, "Session active.", { profile: publicProfile(account) });
      }
      case "POST /api/auth/logout":
        route = target;
        if (token) db.prepare("DELETE FROM sessions WHERE digest=?").run(digest(token));
        return reply(200, "Signed out.");
      case "POST /api/auth/forgot-password":
        route = target;
        requestRecovery(await readJson(req));
        return reply(200, "Recovery request processed.");
      case "POST /api/auth/reset-password":
        route = target;
        await resetPassword(await readJson(req));
        return reply(200, "Password updated.");
      default:
        throw new ApiError(404, "API route not found.");
    }
  } catch (error) {
    if (!(error instanceof ApiError)) console.error("Local API error:", error.message);
    reply(error instanceof ApiError ? error.status : 500, error instanceof ApiError ? error.message : "Local database error.");
  }
});

server.on("error", error => {
  console.error("Backend could not start:", error.message);
  process.exitCode = 1;
});
server.listen(port, "127.0.0.1", () => {
  console.log("Backend ready at http://127.0.0.1:%d | Database: %s", port, databasePath);
  process.send?.("ready");
});

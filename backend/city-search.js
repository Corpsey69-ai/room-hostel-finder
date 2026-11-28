const { createHash } = require("node:crypto");
const listingPhotos = require("./listing-photos.json");
const { createRatingStore } = require("./google-ratings");
const LIMIT = 25;
const aliases = new Map(Object.entries({
  "کوئٹہ": "Quetta", "لاہور": "Lahore", "کراچی": "Karachi", "اسلام آباد": "Islamabad",
  "پشاور": "Peshawar", "ملتان": "Multan", "راولپنڈی": "Rawalpindi", "فیصل آباد": "Faisalabad",
  "d g khan": "Dera Ghazi Khan", "dg khan": "Dera Ghazi Khan", "islam abad": "Islamabad",
}));

function cityName(value) {
  const name = (value || "").normalize("NFKC").trim().replace(/,\s*pakistan$/i, "").replace(/[\s-]+/g, " ").trim();
  if (!/^[\p{L}\p{M}][\p{L}\p{M} .']{0,78}$/u.test(name)) return "";
  return aliases.get(name.toLowerCase()) || name.toLowerCase().replace(/(^| )\p{L}/gu, s => s.toUpperCase());
}

function plain(html = "") {
  const entities = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };
  return html.replace(/<[^>]+>/g, " ").replace(/&(#\d+|#x[\da-f]+|amp|quot|apos|lt|gt|nbsp);/gi, (_, key) => {
    if (key[0] !== "#") return entities[key.toLowerCase()];
    const code = key[1] === "x" ? parseInt(key.slice(2), 16) : Number(key.slice(1));
    return code <= 0x10ffff ? String.fromCodePoint(code) : "";
  }).replace(/\s+/g, " ").trim();
}

const normalize = value => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const categoryOf = text => /female|girls?\b|women/i.test(text) ? "girls-hostel" : /\bmale\b|boys?\b/i.test(text) ? "boys-hostel" : "hostel";
const validPin = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon) && lat >= 23 && lat <= 38 && lon >= 60 && lon <= 78;

function publicPhone(value = "") {
  const number = value.replace(/[\s()-]/g, "").replace(/^0092/, "+92").replace(/^92/, "+92").replace(/^0/, "+92");
  return /^\+92\d{8,11}$/.test(number) && number !== "+923139920092" ? number : "";
}

function publicEmail(value = "") {
  return /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(value) && !/@(?:myhostel\.pk|example\.(?:com|org))$/i.test(value) ? value : null;
}

function cityInAddress(address, city) {
  const parts = address.split(/[,،]/).map(normalize).map(s => s.replace(/\s*\b\d{5}\b/g, "").trim())
    .filter(s => s && !/^(pakistan|punjab|sindh|balochistan|baluchistan|khyber pakhtunkhwa|islamabad capital territory|gilgit baltistan|azad kashmir)$/.test(s));
  const tail = parts.at(-1) || "";
  return tail === normalize(city) || tail.endsWith(" " + normalize(city)) ||
    parts.some(s => s === normalize(city)) && /^(?:district|tehsil|cantt|cantonment)$/.test(tail);
}

function reviewedPhoto(hostel) {
  // Read the reviewed snapshot even for records saved before photo review was introduced.
  const source = hostel.source.replace("https://www.myhostel.pk/", "https://myhostel.pk/");
  const entry = listingPhotos[source];
  if (!entry) return null;
  const src = "/hostels/listings/" + hostel.slug + ".webp";
  if (typeof entry === "string") return { src, alt: entry + " at " + hostel.name, credit: "MyHostel.pk", source };
  return { src, ...entry };
}

function parseCards(html, city) {
  const cards = html.split(/<div\s+class="hostel-card"\s*>/i).slice(1);
  return cards.flatMap(card => {
    const name = plain(card.match(/<h5\b[^>]*class="hostel-card-title[^"]*"[^>]*>([\s\S]*?)<\/h5>/i)?.[1]);
    const address = plain(card.match(/<p\b[^>]*class="hostel-meta[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1]).replace(/^[,\s]+/, "");
    const link = card.match(/<a\b[^>]*href="(https:\/\/(?:www\.)?myhostel\.pk\/[a-z0-9-]+-(\d+))"[^>]*data-hostel-track="view"/i);
    if (!name || !link || !cityInAddress(address, city) ||
        (/\b(?:academy|hotel|hospital)\b/i.test(name) && !/hostel|hostle|residence|dorm/i.test(name))) return [];
    const map = plain(card.match(/href="(https:\/\/www\.google\.com\/maps\/search\/[^"]+)"/)?.[1]);
    const coords = map && new URL(map).searchParams.get("query");
    const [lat, lon] = (coords || "").split(",").map(Number);
    const phone = publicPhone(card.match(/href="tel:([^"]+)"/i)?.[1]);
    const whatsapp = publicPhone(card.match(/href="https:\/\/wa\.me\/(\d+)"/)?.[1]);
    const gender = plain(card.match(/hostel-pill-(?:boys|girls)">([^<]+)/)?.[1]) || name;
    return [{ slug: "myhostel-" + link[2], name, address, city, country: "Pakistan", area: city,
      category: categoryOf(gender), phone, whatsapp, email: publicEmail(card.match(/href="mailto:([^"?]+)/i)?.[1]),
      contact: "Hostel enquiries", description: "", source: link[1], listedBy: "MyHostel.pk",
      pin: validPin(lat, lon) ? [lat, lon] : null }];
  });
}

async function json(url, signal) {
  const response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!response.ok) throw Error("Listing service returned " + response.status);
  return response.json();
}

async function directoryRecords(city, category, signal) {
  const params = new URLSearchParams({ city: city.toLowerCase().replaceAll(" ", "-"), location: city });
  if (category) params.set("type", category === "girls-hostel" ? "girls" : "boys");
  const records = [];
  for (let page = 1; page <= 6; page++) {
    params.set("page", String(page));
    const data = await json("https://myhostel.pk/api/hostels/listing?" + params, signal);
    if (typeof data.html !== "string" || !Number.isFinite(data.total) ||
        (data.count > 0 && !data.html.includes('class="hostel-card"'))) throw Error("Unreadable listing response");
    records.push(...parseCards(data.html, city).filter(h => !category || h.category === category));
    if (page >= data.lastPage || unique(records).length >= LIMIT) break;
  }
  return records;
}

async function mappedRecords(city, category, signal) {
  const source = "https://pakistan-streets.openalfa.com/" + encodeURIComponent(city.toLowerCase().replaceAll(" ", "-")) + "/accommodation";
  const response = await fetch(source, { signal });
  if (response.status === 404) return [];
  if (!response.ok) throw Error("Map directory unavailable");
  const html = await response.text();
  const heading = plain(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]);
  if (!heading.startsWith("Accommodation in ")) throw Error("Unreadable map directory");
  if (normalize(heading.replace("Accommodation in ", "").split(",")[0]) !== normalize(city)) return [];
  const section = html.match(/<h3>Hostel<\/h3>\s*<ul>([\s\S]*?)<\/ul>/i)?.[1] || "";
  return [...section.matchAll(/<li>([\s\S]*?)<\/li>/gi)].flatMap(([, row]) => {
    const label = row.match(/<label[^>]*>([\s\S]*?)<\/label>/i)?.[1] || "";
    const [title, ...lines] = label.split(/<br\s*\/?>/i).map(s => plain(s));
    const name = plain(label.match(/<(?:b|a)\b[^>]*>([\s\S]*?)<\/(?:b|a)>/i)?.[1]) || title;
    const location = row.match(/"lat":(-?[\d.]+),"lon":(-?[\d.]+)/);
    if (!name || name === "-" || !location || /\b(?:hotel|hospital)\b/i.test(name) && !/hostel/i.test(name)) return [];
    const lat = Number(location[1]), lon = Number(location[2]), type = categoryOf(name);
    if (!validPin(lat, lon) || (category && type !== category)) return [];
    const street = lines.filter(s => s && !/^(?:Phone|Email|Website|Opening hours|Fax):/i.test(s)).join(", ");
    const phone = lines.find(s => /^Phone:/i.test(s))?.replace(/^Phone:\s*/i, "");
    const email = lines.find(s => /^Email:/i.test(s))?.replace(/^Email:\s*/i, "");
    const id = createHash("sha256").update([city, name, lat, lon].join("|")).digest("hex").slice(0, 20);
    return [{ slug: "map-" + id, name, city, category: type, area: city, country: "Pakistan",
      address: [street, city, "Pakistan"].filter(Boolean).join(", "), pin: [lat, lon], phone: publicPhone(phone),
      email: publicEmail(email), contact: "Hostel enquiries", description: "",
      source, listedBy: "OpenAlfa · OpenStreetMap contributors" }];
  });
}

function unique(records) {
  const seen = new Set();
  const curatedNames = new Set(records.filter(h => !h.listedBy).map(h => normalize(h.city + " " + h.name)));
  return records.filter(h => {
    if (h.listedBy && curatedNames.has(normalize(h.city + " " + h.name))) return false;
    const name = normalize(h.name).replace(new RegExp(" " + normalize(h.city) + "$"), "");
    const keys = [h.slug, name + "|" + normalize(h.address)];
    if (h.phone) keys.push(name + "|" + h.phone.replace(/\s/g, ""));
    if (h.pin) keys.push(name + "|" + h.pin.map(n => n.toFixed(3)).join(","));
    if (keys.some(key => seen.has(key))) return false;
    keys.forEach(key => seen.add(key));
    return true;
  });
}

function createCitySearch(db, curated) {
  const ratings = createRatingStore(db);
  db.exec("CREATE TABLE IF NOT EXISTS found_hostels (slug TEXT PRIMARY KEY, record TEXT NOT NULL);" +
    "CREATE TABLE IF NOT EXISTS hostel_emails (slug TEXT PRIMARY KEY, email TEXT, checked INTEGER NOT NULL);" +
    "CREATE TABLE IF NOT EXISTS city_searches (query TEXT PRIMARY KEY, updated INTEGER NOT NULL, slugs TEXT NOT NULL);");
  const bySlug = db.prepare("SELECT record FROM found_hostels WHERE slug=?");
  const saveHostel = db.prepare("INSERT OR REPLACE INTO found_hostels VALUES (?, ?)");
  const cached = db.prepare("SELECT updated, slugs FROM city_searches WHERE query=?");
  const saveSearch = db.prepare("INSERT OR REPLACE INTO city_searches VALUES (?, ?, ?)");
  const readEmail = db.prepare("SELECT email, checked FROM hostel_emails WHERE slug=?");
  const pending = new Map();
  function listingDetails(h) {
    h = { ...h, googleRating: ratings.get(h) };
    if (h.listedBy === "MyHostel.pk") h = { ...h, photo: reviewedPhoto(h) };
    const email = !h.email && h.listedBy && readEmail.get(h.slug)?.email;
    return email ? { ...h, email } : h;
  }

  async function detail(slug) {
    const local = curated.find(h => h.slug === slug);
    if (local) return listingDetails(local);
    const row = bySlug.get(slug);
    if (!row) return null;
    const record = JSON.parse(row.record);
    const h = listingDetails(record);
    if (h.listedBy !== "MyHostel.pk") return h;
    const checked = readEmail.get(slug);
    if (record.email || (checked && Date.now() - checked.checked < 86400000)) return h;
    try {
      const response = await fetch(h.source, { signal: AbortSignal.timeout(3500) });
      if (!response.ok) return h;
      const page = await response.text();
      const contacts = page.match(/<div\s+class="owner-contact-list">([\s\S]*?)<\/div>\s*<\/div>/i)?.[1];
      if (contacts === undefined) return h;
      const email = publicEmail(plain(contacts.match(/href="mailto:([^"?]+)/i)?.[1]));
      db.prepare("INSERT OR REPLACE INTO hostel_emails VALUES (?, ?, ?)").run(slug, email, Date.now());
      return { ...h, email };
    } catch { return h; }
  }

  async function search(city, category) {
    const key = city.toLowerCase() + "|" + category;
    const local = curated.filter(h => h.city.toLowerCase() === city.toLowerCase() && (!category || h.category === category));
    const old = cached.get(key);
    const records = old ? JSON.parse(old.slugs).map(slug => JSON.parse(bySlug.get(slug).record)) : [];
    function saved(unavailable) {
      return { hostels: unique([...local, ...records]).slice(0, LIMIT).map(listingDetails), unavailable };
    }
    if (old && Date.now() - old.updated < 86400000) return saved(false);
    if (pending.has(key)) return pending.get(key);
    const lookup = (async () => {
      let records = [];
      let unavailable = false;
      try {
        records = await directoryRecords(city, category, AbortSignal.timeout(10000));
      } catch { unavailable = true; }
      if (unavailable && old) return saved(true);
      if (records.length + local.length < 20) {
        try { records.push(...await mappedRecords(city, category, AbortSignal.timeout(6500))); }
        catch { if (!records.length) unavailable = true; }
      }
      if (unavailable && !records.length) return saved(true);
      const found = unique(records);
      db.exec("BEGIN IMMEDIATE");
      try {
        for (const h of found) saveHostel.run(h.slug, JSON.stringify(h));
        if (!unavailable) saveSearch.run(key, Date.now(), JSON.stringify(found.map(h => h.slug)));
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
      return { hostels: unique([...local, ...found]).slice(0, LIMIT).map(listingDetails), unavailable };
    })();
    pending.set(key, lookup);
    try { return await lookup; } finally { pending.delete(key); }
  }
  return { search, detail, has: slug => !!bySlug.get(slug),
    directory: () => unique([...curated, ...db.prepare("SELECT record FROM found_hostels ORDER BY slug").all().map(row => JSON.parse(row.record))]).map(listingDetails) };
}

module.exports = { cityName, createCitySearch };

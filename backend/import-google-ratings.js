// From the project folder: node backend/import-google-ratings.js [city]
const path = require("node:path");
const { mkdirSync } = require("node:fs");
const { DatabaseSync } = require("node:sqlite");
const { createCitySearch, cityName } = require("./city-search");
const { createRatingStore } = require("./google-ratings");
const curated = require("./hostels.json");

function previewPlace(html) {
  const payload = html.match(/\binitEmbed\((\[[\s\S]*?\])\);/);
  if (!payload) throw Error("Google Maps returned an unreadable preview");
  // The public map card contains the selected place, its score and its review count.
  const card = JSON.parse(payload[1])?.[21]?.[3];
  if (!Array.isArray(card) || !Array.isArray(card[0]) || !Array.isArray(card[2])) return null;
  const [reference, name, address, score, reviews] = card;
  const count = typeof reviews === "string" && /^([\d,]+) reviews?$/i.exec(reviews);
  if (typeof name !== "string" || typeof reference[3] !== "string" || !/^\d{1,20}$/.test(reference[3]) || !Number.isFinite(score) ||
      score < 1 || score > 5 || !count) return null;
  const total = Number(count[1].replaceAll(",", ""));
  if (!Number.isSafeInteger(total) || total < 1) return null;
  return { name, address: address.join(", "), pin: reference[2], phone: card[7], cid: String(reference[3]),
    score: Math.round(score * 10) / 10, count: total };
}

const words = value => String(value || "").normalize("NFKC").toLowerCase().replace(/['’]/g, "")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const phone = value => String(value || "").replace(/\D/g, "").replace(/^(?:0092|92|0)/, "");

function matchesHostel(h, place) {
  const city = words(h.city);
  const name = value => {
    const label = words(value);
    if (label.endsWith(" " + city)) return label.slice(0, -city.length - 1);
    if (label.startsWith(city + " ")) return label.slice(city.length + 1);
    return label;
  };
  if (!name(h.name) || name(h.name) !== name(place.name)) return false;
  const locality = " " + words(place.address + " " + place.name) + " ";
  if (!locality.includes(" " + city + " ") && !(city === "dera ghazi khan" && locality.includes(" d g khan "))) return false;
  const closePin = h.pin && Array.isArray(place.pin) && Math.hypot(
    (h.pin[0] - place.pin[0]) * 111200,
    (h.pin[1] - place.pin[1]) * 111200 * Math.cos(h.pin[0] * Math.PI / 180)
  ) < 100;
  if (closePin) return true;
  const number = phone(h.phone);
  const address = words(h.address).replace(/ pakistan$/, "");
  return number.length >= 9 && number === phone(place.phone) &&
    address.length > city.length && words(place.address).includes(address);
}

async function readPreview(params) {
  const url = new URL("https://maps.google.com/maps");
  url.search = new URLSearchParams({ ...params, hl: "en", output: "embed" });
  const response = await fetch(url, { signal: AbortSignal.timeout(9000) });
  if (!response.ok) throw Error("Google Maps returned HTTP " + response.status);
  return previewPlace(await response.text());
}

async function run(cityInput) {
  const city = cityName(cityInput);
  if (cityInput && !city) throw Error("Enter a valid Pakistani city name");
  const dataDir = process.env.RHF_DATA_DIR || path.join(__dirname, "data");
  mkdirSync(dataDir, { recursive: true });
  const db = new DatabaseSync(path.join(dataDir, "accounts.sqlite"));
  try {
    db.exec("PRAGMA busy_timeout=5000");
    const directory = createCitySearch(db, curated);
    const store = createRatingStore(db);
    if (city) await directory.search(city, "");
    const hostels = directory.directory().filter(h => !city || h.city.toLowerCase() === city.toLowerCase());
    let imported = 0;
    for (const hostel of hostels) {
      const known = hostel.googleRating;
      let place;
      if (known) {
        place = await readPreview({ cid: known.cid });
        if (place?.cid !== known.cid) continue;
      } else {
        const queries = [hostel.city, hostel.address + ", " + hostel.city];
        for (const location of queries) {
          const candidate = await readPreview({ q: [hostel.name, location, "Pakistan"].join(", ") });
          if (candidate && matchesHostel(hostel, candidate)) { place = candidate; break; }
        }
      }
      if (!place) continue;
      const checkedOn = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());
      store.save(hostel, { cid: place.cid, score: place.score, count: place.count, checkedOn });
      imported++;
    }
    console.log(`Imported ${imported} Google Maps ratings from ${hostels.length} listings checked.`);
  } finally { db.close(); }
}

if (require.main === module) run(process.argv.slice(2).join(" ")).catch(error => {
  console.error("Rating import stopped:", error.message);
  process.exitCode = 1;
});
module.exports = { previewPlace, matchesHostel };

const snapshots = require("./google-ratings.json");

function createRatingStore(db) {
  db.exec("CREATE TABLE IF NOT EXISTS google_ratings (slug TEXT PRIMARY KEY, snapshot TEXT NOT NULL)");
  const read = db.prepare("SELECT snapshot FROM google_ratings WHERE slug = ?");
  const write = db.prepare(`INSERT INTO google_ratings (slug, snapshot) VALUES (?, ?)
    ON CONFLICT(slug) DO UPDATE SET snapshot = excluded.snapshot
    WHERE json_extract(excluded.snapshot, '$.checkedOn') >= json_extract(google_ratings.snapshot, '$.checkedOn')`);

  function get(hostel) {
    const row = read.get(hostel.slug);
    const saved = row && JSON.parse(row.snapshot);
    const shipped = snapshots[hostel.slug];
    const latest = [saved, shipped].filter(r => r && r.city === hostel.city && r.name === hostel.name)
      .sort((a, b) => b.checkedOn.localeCompare(a.checkedOn))[0];
    if (!latest) return null;
    const { score, count, cid, checkedOn } = latest;
    return { score, count, cid, checkedOn };
  }

  return { get, save: (hostel, rating) => write.run(hostel.slug, JSON.stringify({ ...rating, city: hostel.city, name: hostel.name })) };
}

module.exports = { createRatingStore };

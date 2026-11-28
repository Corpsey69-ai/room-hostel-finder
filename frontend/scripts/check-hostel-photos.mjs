import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

async function readJson(relativePath) {
  return JSON.parse(await readFile(new URL(relativePath, import.meta.url), "utf8"));
}

const curated = await readJson("../../backend/hostels.json");
const listings = await readJson("../../backend/listing-photos.json");
const photos = curated.filter(h => h.photo).map(h => ({ name: h.name, path: h.photo.src }));
for (const source of Object.keys(listings)) {
  const id = source.match(/^https:\/\/myhostel\.pk\/[a-z0-9-]+-(\d+)$/)?.[1];
  assert.ok(id, "Expected a property-specific listing URL: " + source);
  photos.push({ name: source, path: "/hostels/listings/myhostel-" + id + ".webp" });
}

// Comparing decoded thumbnails also catches a shared photo saved under two
// names or re-encoded by a listing provider.
const previous = [];
for (const photo of photos) {
  const file = fileURLToPath(new URL("../public" + photo.path, import.meta.url));
  const pixels = await sharp(file).resize(32, 32, { fit: "fill" }).removeAlpha().toColourspace("srgb").raw().toBuffer();
  for (const other of previous) {
    let difference = 0;
    for (let i = 0; i < pixels.length; i++) difference += Math.abs(pixels[i] - other.pixels[i]);
    assert.ok(difference / pixels.length >= 13, "Check for a repeated photo: " + photo.name + " and " + other.name);
  }
  previous.push({ name: photo.name, pixels });
}
console.log("Checked " + photos.length + " hostel photos.");

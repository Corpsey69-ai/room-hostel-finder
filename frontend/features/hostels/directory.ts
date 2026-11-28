export type Hostel = {
  slug: string;
  name: string;
  category: "boys-hostel" | "girls-hostel" | "hostel";
  city: string;
  country: "Pakistan";
  area: string;
  address: string;
  phone: string;
  whatsapp?: string;
  listedBy?: string;
  extension?: string;
  email: string | null;
  contact: string;
  description: string;
  source: string;
  photo?: { src: string; alt: string; credit: string; source: string; caption?: string } | null;
  gallery?: string;
  publishedReview?: { summary: string; source: string; publisher: string };
  googleRating?: { score: number; count: number; cid: string; checkedOn: string } | null;
  pin: [number, number] | null;
};

export const cityCentres: Record<string, [number, number]> = {
  Islamabad: [33.69, 73.04],
  Karachi: [24.87, 67.05],
  Lahore: [31.52, 74.34],
  Quetta: [30.18, 67.0],
};

export type Query = Record<string, string | string[] | undefined>;
export const first = (value: Query[string]) => Array.isArray(value) ? value[0] ?? "" : value ?? "";
export function cityParam(value: Query[string]) {
  const raw = first(value).trim();
  return Object.keys(cityCentres).find(city => city.toLowerCase() === raw.toLowerCase()) ?? raw;
}
export const categoryLabel = (value: Hostel["category"]) => ({ "boys-hostel": "Boys hostel", "girls-hostel": "Girls hostel", hostel: "Hostel" })[value];
export const fullAddress = (h: Hostel) => h.listedBy ? h.address : [h.address, h.city, h.country].join(", ");
export const detailPath = (h: Hostel) => "/properties/" + h.slug;
export const phoneLink = (h: Hostel) => "tel:" + h.phone.replace(/\s/g, "") + (h.extension ? ";ext=" + h.extension : "");
export function directions(h: Hostel) {
  const destination = h.pin ? h.pin.join(",") : h.name + ", " + fullAddress(h);
  return "https://www.google.com/maps/dir/?" + new URLSearchParams({ api: "1", destination });
}
export function browsePath(path: "/map" | "/properties", city = "", category = "", hostel = "") {
  const params = new URLSearchParams();
  if (city) params.set("city", city);
  if (category) params.set("category", category);
  if (hostel) params.set("hostel", hostel);
  return params.size ? path + "?" + params : path;
}
export function filterHostels(list: Hostel[], city: string, category: string) {
  return list.filter(h => (!city || h.city.toLowerCase() === city.toLowerCase()) && (!category || h.category === category));
}

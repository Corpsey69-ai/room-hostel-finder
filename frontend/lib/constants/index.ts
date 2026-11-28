/**
 * Shared domain constants.
 * These mirror the PostgreSQL enums created in supabase/migrations so that
 * TypeScript and the database always agree.
 */

export const USER_ROLES = ["seeker", "owner", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const PROPERTY_STATUSES = [
  "draft",
  "pending",
  "approved",
  "rejected",
  "archived",
] as const;
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export const INQUIRY_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "cancelled",
  "completed",
] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const RENT_PERIODS = ["monthly", "daily"] as const;
export type RentPeriod = (typeof RENT_PERIODS)[number];

export const GENDER_PREFERENCES = ["any", "male", "female"] as const;
export type GenderPreference = (typeof GENDER_PREFERENCES)[number];

export const REPORT_REASONS = [
  "fake_listing",
  "misleading_info",
  "scam",
  "already_rented",
  "inappropriate",
  "other",
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_STATUSES = [
  "open",
  "reviewing",
  "resolved",
  "dismissed",
] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "inquiry_received",
  "inquiry_accepted",
  "inquiry_rejected",
  "inquiry_cancelled",
  "property_approved",
  "property_rejected",
  "property_reported",
  "owner_verified",
  "availability_updated",
  "account_suspended",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const SORT_OPTIONS = [
  { value: "recent", label: "Most recent" },
  { value: "price_asc", label: "Lowest price" },
  { value: "price_desc", label: "Highest price" },
  { value: "most_viewed", label: "Most viewed" },
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

/** Property categories — seeded into `categories`, used by search + admin. */
export const PROPERTY_CATEGORIES = [
  {
    slug: "boys-hostel",
    name: "Boys Hostel",
    description: "Dedicated hostel accommodation for male students.",
  },
  {
    slug: "girls-hostel",
    name: "Girls Hostel",
    description: "Secure hostel accommodation for female students.",
  },
  {
    slug: "shared-room",
    name: "Shared Room",
    description: "A room shared with other occupants at a lower rent.",
  },
  {
    slug: "private-room",
    name: "Private Room",
    description: "A private room, usually within a shared flat or house.",
  },
  {
    slug: "apartment",
    name: "Apartment",
    description: "Self-contained apartment, furnished or unfurnished.",
  },
  {
    slug: "flat",
    name: "Flat",
    description: "Flat units on a single floor of a building.",
  },
  {
    slug: "house",
    name: "House",
    description: "Independent houses available for rent.",
  },
  {
    slug: "guest-house",
    name: "Guest House",
    description: "Short-stay guest houses with flexible terms.",
  },
  {
    slug: "student-accommodation",
    name: "Student Accommodation",
    description: "Purpose-built student housing near campuses.",
  },
] as const;

/** Amenity catalogue — seeded into `amenities`. */
export const AMENITIES = [
  { slug: "wifi", name: "Wi-Fi", group: "Utilities", icon: "Wifi" },
  { slug: "electricity", name: "Electricity Included", group: "Utilities", icon: "Zap" },
  { slug: "water", name: "24/7 Water", group: "Utilities", icon: "Droplets" },
  { slug: "gas", name: "Gas Supply", group: "Utilities", icon: "Flame" },
  { slug: "backup-power", name: "Backup Power", group: "Utilities", icon: "BatteryCharging" },
  { slug: "kitchen", name: "Kitchen", group: "Rooms", icon: "CookingPot" },
  { slug: "attached-bathroom", name: "Attached Bathroom", group: "Rooms", icon: "Bath" },
  { slug: "study-desk", name: "Study Desk", group: "Rooms", icon: "TableProperties" },
  { slug: "wardrobe", name: "Wardrobe", group: "Rooms", icon: "Archive" },
  { slug: "balcony", name: "Balcony", group: "Rooms", icon: "PanelTop" },
  { slug: "furnished", name: "Fully Furnished", group: "Rooms", icon: "Sofa" },
  { slug: "air-conditioner", name: "Air Conditioner", group: "Comfort", icon: "AirVent" },
  { slug: "heater", name: "Heater", group: "Comfort", icon: "ThermometerSun" },
  { slug: "washing-machine", name: "Washing Machine", group: "Services", icon: "WashingMachine" },
  { slug: "laundry", name: "Laundry Service", group: "Services", icon: "Shirt" },
  { slug: "meal-availability", name: "Meals Available", group: "Services", icon: "Utensils" },
  { slug: "housekeeping", name: "Housekeeping", group: "Services", icon: "Sparkles" },
  { slug: "parking", name: "Parking", group: "Security", icon: "Car" },
  { slug: "cctv", name: "CCTV", group: "Security", icon: "Cctv" },
  { slug: "security-guard", name: "Security Guard", group: "Security", icon: "ShieldCheck" },
  { slug: "biometric", name: "Biometric Access", group: "Security", icon: "Scan" },
  { slug: "fire-safety", name: "Fire Safety", group: "Security", icon: "Siren" },
  { slug: "gym", name: "Gym", group: "Facilities", icon: "Dumbbell" },
  { slug: "garden", name: "Garden", group: "Facilities", icon: "Trees" },
  { slug: "lounge", name: "Common Lounge", group: "Facilities", icon: "Popcorn" },
  { slug: "elevator", name: "Elevator", group: "Facilities", icon: "ArrowUpDown" },
  { slug: "rooftop", name: "Rooftop Access", group: "Facilities", icon: "Mountain" },
  { slug: "pet-allowed", name: "Pets Allowed", group: "Rules", icon: "PawPrint" },
] as const;

export const AMENITY_GROUPS = ["Utilities", "Rooms", "Comfort", "Services", "Security", "Facilities", "Rules"] as const;

/** Cities seeded for the demo. Search uses this list for the city filter. */
export const CITIES = [
  "Lahore",
  "Islamabad",
  "Karachi",
  "Faisalabad",
  "Rawalpindi",
  "Multan",
  "Peshawar",
  "Quetta",
] as const;

/** Room & inquiry rules offered as presets when an owner creates a listing. */
export const RULE_PRESETS = [
  "No smoking inside the property",
  "Visitors allowed only in common areas",
  "Quiet hours after 11:00 PM",
  "Rent payable in advance by the 5th",
  "Security deposit equivalent to one month",
  "No subletting without written permission",
] as const;

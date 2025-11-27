// Kenya Counties (all 47)
export const KENYA_COUNTIES = [
  "Baringo", "Bomet", "Bungoma", "Busia", "Elgeyo-Marakwet",
  "Embu", "Garissa", "Homa Bay", "Isiolo", "Kajiado",
  "Kakamega", "Kericho", "Kiambu", "Kilifi", "Kirinyaga",
  "Kisii", "Kisumu", "Kitui", "Kwale", "Laikipia",
  "Lamu", "Machakos", "Makueni", "Mandera", "Marsabit",
  "Meru", "Migori", "Mombasa", "Murang'a", "Nairobi",
  "Nakuru", "Nandi", "Narok", "Nyamira", "Nyandarua",
  "Nyeri", "Samburu", "Siaya", "Taita-Taveta", "Tana River",
  "Tharaka-Nithi", "Trans Nzoia", "Turkana", "Uasin Gishu", "Vihiga",
  "Wajir", "West Pokot"
].sort();

// Crop Types
export const CROP_TYPES = [
  { value: "maize", label: "Maize", icon: "🌽" },
  { value: "wheat", label: "Wheat", icon: "🌾" },
  { value: "beans", label: "Beans", icon: "🫘" },
  { value: "coffee", label: "Coffee", icon: "☕" },
  { value: "tea", label: "Tea", icon: "🍵" },
  { value: "potatoes", label: "Potatoes", icon: "🥔" },
] as const;

// Planting Seasons
export const SEASONS = [
  { value: "long-rains", label: "Long Rains (March - May)", icon: "🌧️" },
  { value: "short-rains", label: "Short Rains (October - December)", icon: "🌦️" },
  { value: "dry-season", label: "Dry Season Irrigation (June - September)", icon: "☀️" },
] as const;

// Soil Types
export const SOIL_TYPES = [
  { value: "clay", label: "Clay", description: "Heavy soil, good water retention" },
  { value: "loam", label: "Loam", description: "Ideal balanced soil" },
  { value: "sand", label: "Sandy", description: "Light soil, good drainage" },
  { value: "silt", label: "Silt", description: "Fine soil, moderate drainage" },
  { value: "volcanic", label: "Volcanic", description: "Rich in minerals" },
] as const;

// User Roles
export const USER_ROLES = {
  FARMER: "farmer",
  RESEARCHER: "researcher",
  ADMIN: "admin",
} as const;

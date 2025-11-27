// Kenyan Counties in alphabetical order
export const KENYA_COUNTIES = [

  
  "Baringo",
  "Bomet",
  "Bungoma",
  "Busia",
  "Elgeyo-Marakwet",
  "Embu",
  "Garissa",
  "Homa Bay",
  "Isiolo",
  "Kajiado",
  "Kakamega",
  "Kericho",
  "Kiambu",
  "Kilifi",
  "Kirinyaga",
  "Kisii",
  "Kisumu",
  "Kitui",
  "Kwale",
  "Laikipia",
  "Lamu",
  "Machakos",
  "Makueni",
  "Mandera",
  "Marsabit",
  "Meru",
  "Migori",
  "Mombasa",
  "Murang'a",
  "Nairobi",
  "Nakuru",
  "Nandi",
  "Narok",
  "Nyamira",
  "Nyandarua",
  "Nyeri",
  "Samburu",
  "Siaya",
  "Taita-Taveta",
  "Tana River",
  "Tharaka-Nithi",
  "Trans Nzoia",
  "Turkana",
  "Uasin Gishu",
  "Vihiga",
  "Wajir",
  "West Pokot"
] as const;

// Expanded Kenyan Crops with icons
export const CROP_TYPES = [
  { value: "maize", label: "Maize", icon: "🌽" },
  { value: "wheat", label: "Wheat", icon: "🌾" },
  { value: "beans", label: "Beans", icon: "🫘" },
  { value: "coffee", label: "Coffee", icon: "☕" },
  { value: "tea", label: "Tea", icon: "🍃" },
  { value: "potatoes", label: "Potatoes", icon: "🥔" },
  { value: "cassava", label: "Cassava", icon: "🌿" },
  { value: "sweet_potatoes", label: "Sweet Potatoes", icon: "🍠" },
  { value: "sorghum", label: "Sorghum", icon: "🌾" },
  { value: "millet", label: "Millet", icon: "🌾" },
  { value: "rice", label: "Rice", icon: "🍚" },
  { value: "bananas", label: "Bananas", icon: "🍌" },
  { value: "sugarcane", label: "Sugarcane", icon: "🎋" },
  { value: "tomatoes", label: "Tomatoes", icon: "🍅" },
  { value: "onions", label: "Onions", icon: "🧅" },
  { value: "cabbages", label: "Cabbages", icon: "🥬" },
  { value: "kale", label: "Kale (Sukuma Wiki)", icon: "🥬" },
  { value: "carrots", label: "Carrots", icon: "🥕" },
  { value: "green_grams", label: "Green Grams", icon: "🫘" },
  { value: "avocado", label: "Avocado", icon: "🥑" },
  { value: "mangoes", label: "Mangoes", icon: "🥭" },
  { value: "pineapples", label: "Pineapples", icon: "🍍" },
  { value: "oranges", label: "Oranges", icon: "🍊" },
  { value: "passion_fruit", label: "Passion Fruit", icon: "🟣" },
  { value: "pawpaw", label: "Pawpaw", icon: "🍈" },
  { value: "watermelon", label: "Watermelon", icon: "🍉" },
  { value: "cotton", label: "Cotton", icon: "⚪" },
  { value: "sunflower", label: "Sunflower", icon: "🌻" },
  { value: "groundnuts", label: "Groundnuts", icon: "🥜" },
  { value: "soybeans", label: "Soybeans", icon: "🟡" },
  { value: "macadamia", label: "Macadamia", icon: "🌰" }
] as const;

// Seasons
export const SEASONS = [
  { value: "long_rains", label: "Long Rains (Mar-May)", icon: "🌧️" },
  { value: "short_rains", label: "Short Rains (Oct-Dec)", icon: "🌦️" },
  { value: "dry_season", label: "Dry Season", icon: "☀️" }
] as const;

// Soil Types
export const SOIL_TYPES = [
  { 
    value: "clay", 
    label: "Clay Soil", 
    description: "Heavy, retains moisture well" 
  },
  { 
    value: "sandy", 
    label: "Sandy Soil", 
    description: "Light, drains quickly" 
  },
  { 
    value: "loam", 
    label: "Loam Soil", 
    description: "Balanced, ideal for most crops" 
  },
  { 
    value: "clay_loam", 
    label: "Clay Loam", 
    description: "Moderate drainage and fertility" 
  },
  { 
    value: "sandy_loam", 
    label: "Sandy Loam", 
    description: "Good drainage, moderate fertility" 
  },
  { 
    value: "volcanic", 
    label: "Volcanic Soil", 
    description: "Very fertile, found in highlands" 
  },
  { 
    value: "black_cotton", 
    label: "Black Cotton Soil", 
    description: "Expansive clay, cracks when dry" 
  }
] as const;
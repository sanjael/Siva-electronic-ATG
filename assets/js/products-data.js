/**
 * Siva Electronics & Home Appliances (Aranthangi - ATG)
 * Comprehensive Catalog with Full Audio-Visual, Large Home Appliances,
 * Kitchen Appliances, Cooling, Water Purifiers & Pure Teak Furniture
 * Strictly NO mobile phones
 */

const PRODUCTS_DATA = [
  // ==========================================
  // 1. AUDIO & VISUAL (AV) - TOP PRIORITY
  // ==========================================
  {
    id: "av-1",
    name: "Sony Bravia 139 cm (55 Inch) 4K Ultra HD Smart LED Google TV",
    subName: "Series X74L 4K HDR Processor X1 with Dolby Audio",
    category: "av",
    brand: "Sony",
    price: 54990,
    originalPrice: 89900,
    discount: 39,
    badge: "Best Seller",
    rating: 4.9,
    reviewsCount: 142,
    emiStarts: 2290,
    image: "assets/images/products/av-1.jpg",
    features: [
      "4K Processor X1 with 4K X-Reality PRO for lifelike clarity",
      "Dolby Audio with Open Baffle Speaker (20W High Output)",
      "Google TV with Voice Remote, Chromecast Built-in & Apple AirPlay",
      "Motionflow XR 100 for blur-free sports and action movies",
      "3 HDMI, 2 USB Ports | 3 Years Official Manufacturer Warranty"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      screenSize: "55 Inches (139 cm)",
      resolution: "4K Ultra HD (3840 x 2160)",
      refreshRate: "60 Hz Motionflow XR",
      soundOutput: "20 Watts Dolby Audio",
      operatingSystem: "Google TV Android 12",
      warranty: "3 Years Comprehensive Brand Warranty"
    }
  },
  {
    id: "av-2",
    name: "Samsung Crystal 108 cm (43 Inch) 4K Vivid Pro Ultra HD Smart TV",
    subName: "PurColor & 4K Upscaling with SolarCell Eco Remote",
    category: "av",
    brand: "Samsung",
    price: 28990,
    originalPrice: 44900,
    discount: 35,
    badge: "Customer Choice",
    rating: 4.8,
    reviewsCount: 218,
    emiStarts: 1208,
    image: "assets/images/products/av-2.jpg",
    features: [
      "Crystal Processor 4K with PurColor for billion vibrant shades",
      "Object Tracking Sound (OTS Lite) & Q-Symphony Audio Sync",
      "SolarCell Remote Control (Eco-friendly, charges via indoor lighting)",
      "Built-in SmartThings Hub, Bixby & Google Assistant",
      "2 Years Warranty (1 Year Full + 1 Year Panel Warranty)"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      screenSize: "43 Inches (108 cm)",
      resolution: "4K Ultra HD (3840 x 2160)",
      refreshRate: "50 Hz",
      soundOutput: "20 Watts with Q-Symphony",
      operatingSystem: "Samsung Tizen OS",
      warranty: "2 Years Brand Warranty"
    }
  },
  {
    id: "av-3",
    name: "LG 164 cm (65 Inch) 4K Ultra HD Smart WebOS Cinema LED TV",
    subName: "Alpha 5 AI Processor Gen6 with Magic Remote & Filmmaker Mode",
    category: "av",
    brand: "LG",
    price: 64990,
    originalPrice: 109990,
    discount: 41,
    badge: "Cinema Screen",
    rating: 4.9,
    reviewsCount: 89,
    emiStarts: 2708,
    image: "assets/images/products/av-3.jpg",
    features: [
      "α5 AI Processor Gen6 4K with AI Sound (Virtual 5.1 Up-mix)",
      "LG Magic Remote with intuitive Point & Click cursor control",
      "Filmmaker Mode & HDR10 Pro for true cinematic color rendering",
      "Game Optimizer dashboard & HGiG for smooth gameplay",
      "3 Years Warranty on Panel & Motherboard"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      screenSize: "65 Inches (164 cm)",
      resolution: "4K Ultra HD (3840 x 2160)",
      refreshRate: "60 Hz",
      soundOutput: "20W AI Sound Pro",
      operatingSystem: "LG webOS 23 with ThinQ AI",
      warranty: "3 Years Comprehensive Guarantee"
    }
  },
  {
    id: "av-4",
    name: "TCL 80 cm (32 Inch) Bezel-Less HD Smart Android LED TV",
    subName: "Metallic Frameless Design with Dolby Audio & Voice Search",
    category: "av",
    brand: "TCL",
    price: 10990,
    originalPrice: 18990,
    discount: 42,
    badge: "Budget Hit",
    rating: 4.7,
    reviewsCount: 310,
    emiStarts: 458,
    image: "assets/images/products/av-4.jpg",
    features: [
      "HD Ready Metallic Bezel-less Screen with wide viewing angles",
      "Dolby Audio 16W Dual Stereo Speakers",
      "Official Android TV with 7000+ Apps & Google Play Store",
      "64-Bit Quad Core Processor with 1GB RAM + 8GB Storage",
      "2 Years Brand Warranty"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      screenSize: "32 Inches (80 cm)",
      resolution: "HD Ready (1366 x 768)",
      refreshRate: "60 Hz",
      soundOutput: "16W Dolby Stereo",
      operatingSystem: "Android TV with Voice Remote",
      warranty: "2 Years Brand Warranty"
    }
  },
  {
    id: "av-5",
    name: "JBL Cinema SB271 Dolby Digital 220W Wireless Subwoofer Soundbar",
    subName: "Ultra-Deep Bass 2.1 Channel System with HDMI ARC & Bluetooth",
    category: "av",
    brand: "JBL",
    price: 11999,
    originalPrice: 19999,
    discount: 40,
    badge: "220W Deep Bass",
    rating: 4.8,
    reviewsCount: 165,
    emiStarts: 500,
    image: "assets/images/products/av-5.jpg",
    features: [
      "220 Watts Maximum Powerful Audio Output",
      "Dolby Digital Embedded with Extra Deep Bass",
      "Wireless Subwoofer for a Clean, Clutter-Free Living Room Setup",
      "Dedicated Voice Clarity Button for crisp movie dialogues",
      "Bluetooth 5.1, Optical & HDMI ARC Connectivity"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      powerOutput: "220W RMS",
      connectivity: "HDMI ARC, Optical, Bluetooth 5.1",
      channels: "2.1 Channel with Wireless Subwoofer",
      soundMode: "Movie, Music, News Modes",
      warranty: "1 Year JBL Official Replacement Warranty"
    }
  },
  {
    id: "av-6",
    name: "Sony MHC-V13 High Power Bluetooth Party Tower Speaker System",
    subName: "JET BASS BOOSTER with Multi-Color DJ Lights & Karaoke Mic In",
    category: "av",
    brand: "Sony",
    price: 18490,
    originalPrice: 24990,
    discount: 26,
    badge: "Party & Karaoke",
    rating: 4.9,
    reviewsCount: 78,
    emiStarts: 770,
    image: "assets/images/products/av-6.jpg",
    features: [
      "JET BASS BOOSTER delivers long-distance sound projection",
      "Multi-Color Speaker Lights synchronize with the musical beat",
      "Microphone and Guitar Input for live Karaoke performances",
      "CD Player, FM Radio, USB Playback & Bluetooth Streaming",
      "Sony Fiestable & Music Center App Control"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      powerRating: "High Efficiency Tweeters + Bass Reflex",
      inputs: "Mic In, Guitar In, USB, Audio In, Bluetooth",
      lighting: "Multi-Color LED Speaker Ring",
      dimensions: "33.3 x 29.9 x 60 cm",
      warranty: "1 Year Sony India Warranty"
    }
  },

  // ==========================================
  // 2. REFRIGERATORS & COOLING APPLIANCES
  // ==========================================
  {
    id: "ref-1",
    name: "Samsung 653L Side-by-Side Inverter Frost Free Refrigerator",
    subName: "SpaceMax Technology with 5-in-1 Convertible Modes & Gentle Matte Finish",
    category: "appliances",
    brand: "Samsung",
    price: 74990,
    originalPrice: 112990,
    discount: 34,
    badge: "French Door Luxury",
    rating: 4.9,
    reviewsCount: 94,
    emiStarts: 3125,
    image: "assets/images/products/ref-1.jpg",
    features: [
      "SpaceMax™ Technology provides larger capacity inside with standard exterior",
      "Digital Inverter Compressor backed by 20 Years Warranty",
      "All-Around Cooling & Fast Power Freeze / Power Cool functions",
      "Fingerprint-resistant Matte Stainless Steel Finish",
      "Smart Convertible 5-in-1 Storage Modes"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      capacity: "653 Litres",
      type: "Side-by-Side Frost Free",
      compressor: "Digital Inverter (20 Years Warranty)",
      annualEnergy: "395 kWh/year",
      finish: "Gentle Black Matt Steel"
    }
  },
  {
    id: "ref-2",
    name: "LG 340L 3-Star Smart Inverter Double Door Refrigerator",
    subName: "Door Cooling+ with Multi Air Flow & Moist Balance Crisper",
    category: "appliances",
    brand: "LG",
    price: 36490,
    originalPrice: 51990,
    discount: 30,
    badge: "Wedding Favorite",
    rating: 4.8,
    reviewsCount: 340,
    emiStarts: 1520,
    image: "assets/images/products/ref-2.jpg",
    features: [
      "Door Cooling+ & Multi Air Flow for uniform 360-degree temperature",
      "Smart Inverter Compressor for silent operation and energy savings",
      "Convertible Fresh Zone & Moist Balance Vegetable Crisper",
      "Toughened Glass Shelves capable of holding up to 175 kg load",
      "10 Years Compressor Warranty + 1 Year Machine Warranty"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      capacity: "340 Litres",
      energyRating: "3 Star BEE Certified",
      defrostSystem: "Frost-Free Auto Defrost",
      shelves: "Spill-Proof Tempered Glass",
      warranty: "1 Year Machine + 10 Years Compressor"
    }
  },
  {
    id: "ref-3",
    name: "Whirlpool 192L 4-Star Inverter Single Door Direct Cool Refrigerator",
    subName: "IntelliSense Inverter with 9-Hour Cooling Retention During Power Cuts",
    category: "appliances",
    brand: "Whirlpool",
    price: 15490,
    originalPrice: 21990,
    discount: 30,
    badge: "Power Saver",
    rating: 4.7,
    reviewsCount: 420,
    emiStarts: 645,
    image: "assets/images/products/ref-3.jpg",
    features: [
      "IntelliSense Inverter Technology with 9-hour cold retention during outages",
      "Stabilizer Free Operation (95V to 300V wide voltage protection)",
      "Laminar Airflow & Insulated Capillary Technology for quick cooling",
      "Jumbo Vegetable Crisper with Honeycomb Moisture Lock cover",
      "10 Years Manufacturer Compressor Warranty"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "192 Litres",
      energyRating: "4 Star High Efficiency",
      coolingType: "Direct Cool Quick Chill",
      shelves: "Toughened Glass Shelves",
      warranty: "1 Year Product + 10 Years Compressor"
    }
  },
  {
    id: "ref-4",
    name: "Haier 325L 3-Star Triple Inverter Bottom Mount Frost Free Refrigerator",
    subName: "14-in-1 Convertible Modes with 83L Turbo Big Veg Box (No-Bend Design)",
    category: "appliances",
    brand: "Haier",
    price: 34990,
    originalPrice: 48990,
    discount: 29,
    badge: "Bottom Mount",
    rating: 4.8,
    reviewsCount: 160,
    emiStarts: 1458,
    image: "assets/images/products/ref-4.jpg",
    features: [
      "Ergonomic Bottom Mounted Refrigerator reduces bending by 90%",
      "Triple Inverter & Dual Fan Technology for precise temperature regulation",
      "14-in-1 Convertible Modes to customize freezer and fridge space",
      "1 Hour Icing Technology for lightning-fast ice cubes",
      "10 Years Compressor Warranty + 1 Year Complete Machine Warranty"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "325 Litres",
      energyRating: "3 Star Energy Rating",
      design: "Bottom Mounted Freezer",
      warranty: "1 Year Full + 10 Years Compressor"
    }
  },
  {
    id: "ref-5",
    name: "Blue Star 200L Single Door Hard Top Commercial & Home Deep Freezer",
    subName: "Eco-Friendly R290 Gas with Heavy Duty Lock & Caster Wheels",
    category: "appliances",
    brand: "Blue Star",
    price: 21490,
    originalPrice: 28990,
    discount: 26,
    badge: "Deep Freezer",
    rating: 4.9,
    reviewsCount: 85,
    emiStarts: 895,
    image: "assets/images/products/ref-5.jpg",
    features: [
      "High Density PUF insulation maintains freezing temperature for hours during power loss",
      "Robust pre-coated sheet metal body resistant to rust and dents",
      "Heavy-duty caster wheels for easy mobility",
      "Lockable lid for security and safety",
      "3 Years Comprehensive Blue Star Commercial Warranty"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "200 Litres",
      temperatureRange: "-18°C to -24°C",
      refrigerant: "R290 Eco Friendly",
      warranty: "3 Years Comprehensive Warranty"
    }
  },

  // ==========================================
  // 3. WASHING MACHINES
  // ==========================================
  {
    id: "wash-1",
    name: "LG 8.0 kg AI Direct Drive Fully Automatic Front Load Washing Machine",
    subName: "Steam Hygiene 99.9% Allergy Care with TurboWash 59 Mins",
    category: "appliances",
    brand: "LG",
    price: 37990,
    originalPrice: 53990,
    discount: 30,
    badge: "Steam Hygiene",
    rating: 4.9,
    reviewsCount: 195,
    emiStarts: 1582,
    image: "assets/images/products/wash-1.jpg",
    features: [
      "AI Direct Drive automatically senses fabric softness and weight",
      "Steam Wash kills 99.9% allergens, bacteria, and microscopic mites",
      "6 Motion DD drum movements for gentlest cloth protection",
      "TurboWash cleans thoroughly in just 59 minutes",
      "Inverter Direct Drive motor with 10 Years Motor Guarantee"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      capacity: "8.0 Kilograms",
      spinSpeed: "1400 RPM High Spin Dry",
      washPrograms: "14 Programs including Baby Steam Care",
      heater: "In-Built Water Heater",
      warranty: "2 Years Full Machine + 10 Years Motor"
    }
  },
  {
    id: "wash-2",
    name: "Bosch 7.5 kg 5-Star Top Load Fully Automatic Washing Machine",
    subName: "German Engineered PowerWave Wash with Soft Closing Glass Lid",
    category: "appliances",
    brand: "Bosch",
    price: 19990,
    originalPrice: 28990,
    discount: 31,
    badge: "German Quality",
    rating: 4.8,
    reviewsCount: 260,
    emiStarts: 832,
    image: "assets/images/products/wash-2.png",
    features: [
      "Expert Care Wash System with Soft Closing Hydraulic Glass Lid",
      "VarioInverter Motor for whisper-quiet performance and power efficiency",
      "PowerWave Wash System with dynamic 3D water circulation",
      "Magic Lint Filter with dual detergent/softener dispenser",
      "10 Years Motor Warranty + 2 Years Complete Machine Warranty"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "7.5 Kilograms",
      energyRating: "5 Star BEE Certified",
      spinSpeed: "700 RPM",
      lidType: "Soft Close Toughened Glass",
      warranty: "2 Years Product + 10 Years Motor"
    }
  },
  {
    id: "wash-3",
    name: "Samsung 7.0 kg 5-Star Hygiene Steam Fully Automatic Front Load",
    subName: "Digital Inverter with Diamond Drum & 15-Minute Quick Wash",
    category: "appliances",
    brand: "Samsung",
    price: 29990,
    originalPrice: 42990,
    discount: 30,
    badge: "Hygiene Steam",
    rating: 4.8,
    reviewsCount: 175,
    emiStarts: 1250,
    image: "assets/images/products/wash-3.jpg",
    features: [
      "Hygiene Steam gives your clothes a deep, hygienic clean with steam",
      "Digital Inverter Motor with 20 Years Warranty for quiet durability",
      "Diamond Drum features unique 'soft curl' design for gentle washing",
      "15-Minute Quick Wash cycle for lightly soiled daily clothes",
      "Drum Clean removes dirt and odor-causing bacteria without detergent"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "7.0 Kilograms",
      spinSpeed: "1200 RPM",
      energyRating: "5 Star High Efficiency",
      motor: "Digital Inverter (20 Yr Warranty)",
      warranty: "3 Years Comprehensive + 20 Years Motor"
    }
  },
  {
    id: "wash-4",
    name: "Whirlpool 8.5 kg 5-Star Semi-Automatic Top Load Washing Machine",
    subName: "Superwash with Hard Water Wash & Waterproof Shockproof Control Panel",
    category: "appliances",
    brand: "Whirlpool",
    price: 13490,
    originalPrice: 18990,
    discount: 29,
    badge: "Heavy Duty Semi-Auto",
    rating: 4.7,
    reviewsCount: 310,
    emiStarts: 562,
    image: "assets/images/products/wash-4.jpg",
    features: [
      "Superwash 66L Large Tub handles bedsheets and heavy curtains effortlessly",
      "Hard Water Wash technology adapts wash cycles to hard water in rural areas",
      "Tough glass lids with 1400 RPM Max Spin Speed for rapid drying",
      "4 multi-directional wheels for easy room-to-room mobility",
      "5 Years Motor Warranty + 2 Years Comprehensive Warranty"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "8.5 Kilograms",
      spinSpeed: "1400 RPM",
      starRating: "5 Star BEE Certified",
      body: "High Impact Rust-Proof Polypropylene",
      warranty: "2 Years Product + 5 Years Motor"
    }
  },

  // ==========================================
  // 4. AIR CONDITIONERS & COOLERS
  // ==========================================
  {
    id: "ac-1",
    name: "Voltas 1.5 Ton 5-Star AI Inverter Split Air Conditioner (100% Copper)",
    subName: "4-in-1 Adjustable Cooling with Anti-Microbial Air Purification",
    category: "appliances",
    brand: "Voltas",
    price: 36990,
    originalPrice: 59990,
    discount: 38,
    badge: "Free Installation",
    rating: 4.8,
    reviewsCount: 180,
    emiStarts: 1541,
    image: "assets/images/products/ac-1.jpg",
    features: [
      "100% Grooved Pure Copper Tubes for maximum cooling heat transfer",
      "Engineered to cool even at extreme 52°C peak summer ambient heat",
      "4-in-1 Adjustable Cooling modes (40%, 60%, 80%, 100% wattage control)",
      "Anti-Dust and Anti-Microbial multi-stage air filter",
      "10 Years Compressor Warranty + Free Standard Showroom Installation"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      capacity: "1.5 Ton (Ideal for 110 - 160 sq ft room)",
      starRating: "5 Star Ultra High Efficiency",
      condenserCoil: "100% Pure Copper",
      refrigerant: "R32 Eco-Friendly Gas",
      warranty: "1 Yr Full + 5 Yrs PCB + 10 Yrs Compressor"
    }
  },
  {
    id: "ac-2",
    name: "Daikin 1.5 Ton 5-Star Inverter Split AC with PM 2.5 Filter",
    subName: "Triple Display with Coanda Airflow & Dew Clean Technology",
    category: "appliances",
    brand: "Daikin",
    price: 44990,
    originalPrice: 67990,
    discount: 34,
    badge: "Japanese Precision",
    rating: 4.9,
    reviewsCount: 125,
    emiStarts: 1874,
    image: "assets/images/products/ac-2.jpg",
    features: [
      "Coanda Airflow drafts cold air towards the ceiling for draft-free comfort",
      "Dew Clean Technology auto-cleans the indoor heat exchanger coil with one touch",
      "PM 2.5 Air Filter traps micro dust particles and airborne allergens",
      "100% Pure Copper Condenser & Indoor Evaporator Coil",
      "10 Years Compressor Warranty + 5 Years PCB Warranty"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "1.5 Ton",
      starRating: "5 Star Highest ISEER Rating",
      technology: "Neo Swing Inverter Compressor",
      airFiltration: "PM 2.5 Micro Filter",
      warranty: "1 Yr Product + 5 Yrs PCB + 10 Yrs Compressor"
    }
  },
  {
    id: "ac-3",
    name: "Symphony Diet 3D 30i Personal Tower Air Cooler with Remote",
    subName: "30L Tank with i-Pure Multistage Air Purification & Honeycomb Pads",
    category: "appliances",
    brand: "Symphony",
    price: 8990,
    originalPrice: 12490,
    discount: 28,
    badge: "Tower Cooler",
    rating: 4.6,
    reviewsCount: 210,
    emiStarts: 374,
    image: "assets/images/products/ac-3.jpg",
    features: [
      "Slim compact tower profile ideal for bedroom corners and living spaces",
      "3-side 3D Honeycomb cooling pads for maximum chilled evaporation",
      "i-Pure technology filters dust, smell, allergy, and bacteria",
      "Low power consumption (approx. 145 Watts, runs easily on home inverter)",
      "Full function ergonomic remote control with 7-hour off timer"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      tankCapacity: "30 Litres",
      airThrow: "30 Feet Air Throw Distance",
      powerConsumption: "145 Watts Only",
      controls: "Touch Panel + Remote Control",
      warranty: "1 Year Official Brand Guarantee"
    }
  },

  // ==========================================
  // 5. WATER PURIFIERS & GEYSERS
  // ==========================================
  {
    id: "wat-1",
    name: "Kent Grand Plus 9L RO + UV + UF + TDS Alkaline Water Purifier",
    subName: "Zero Water Wastage Technology with In-Tank UV Disinfection",
    category: "appliances",
    brand: "Kent",
    price: 16990,
    originalPrice: 22990,
    discount: 26,
    badge: "100% Pure Water",
    rating: 4.9,
    reviewsCount: 380,
    emiStarts: 708,
    image: "assets/images/products/wat-1.jpg",
    features: [
      "Multiple purification by RO+UV+UF+TDS Control removes even dissolved impurities",
      "Alkaline feature maintains pH balance of drinking water (8.0 to 9.5)",
      "Zero Water Wastage re-circulates rejected water back to overhead tank",
      "9 Litres food grade storage tank with real-time digital purity display",
      "1 Year Complete Warranty + 3 Years Free Service AMC Support"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      tankCapacity: "9 Litres",
      purificationStages: "RO + UV + UF + Alkaline TDS Controller",
      purificationSpeed: "20 Litres/Hour",
      installation: "Free Doorstep Installation in Aranthangi",
      warranty: "1 Year Warranty + 3 Years Service AMC"
    }
  },
  {
    id: "wat-2",
    name: "AO Smith 15 Litre 5-Star Storage Glass-Lined Water Heater Geyser",
    subName: "Blue Diamond Glass Lined Tank with 8 Bar Pressure for High-Rise Apartments",
    category: "appliances",
    brand: "AO Smith",
    price: 8490,
    originalPrice: 12990,
    discount: 35,
    badge: "5-Star Geyser",
    rating: 4.8,
    reviewsCount: 220,
    emiStarts: 354,
    image: "assets/images/products/wat-2.jpg",
    features: [
      "Blue Diamond Glass-Lined Tank provides 2x corrosion resistance against hard water",
      "Long-lasting Glass-Coated Heating Element prevents scale deposition",
      "5-Star BEE energy rating with high-density CFC-free PUF insulation",
      "Withstands high water pressure up to 8 bar (suitable for pressure pumps)",
      "7 Years Tank Warranty + 2 Years Comprehensive Product Warranty"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "15 Litres",
      energyRating: "5 Star Energy Efficient",
      tankMaterial: "Blue Diamond Glass Lined",
      pressureRating: "8 Bar Suitable for High Pressure",
      warranty: "7 Years on Inner Tank + 2 Years Full"
    }
  },

  // ==========================================
  // 6. KITCHEN & COOKING APPLIANCES
  // ==========================================
  {
    id: "kit-1",
    name: "Preethi Zodiac 750W 5-Jar Mixer Grinder with Master Chef Jar",
    subName: "Vega W5 Pure Copper Motor for 1-Min Atta Kneading & Vegetable Chopping",
    category: "kitchen",
    brand: "Preethi",
    price: 8490,
    originalPrice: 12490,
    discount: 32,
    badge: "Tamil Nadu #1",
    rating: 4.9,
    reviewsCount: 512,
    emiStarts: 354,
    image: "assets/images/products/kit-1.jpg",
    features: [
      "Vega W5 Heavy-Duty 750 Watt 100% Copper Motor",
      "Master Chef+ Jar for Kneading Atta in 1 minute and precision slicing/chopping",
      "3-in-1 Insta Fresh Fruit Juicer & centrifugal extractor",
      "Laser Cut Food-Grade Stainless Steel Blades",
      "5 Years Motor Warranty + 2 Years Product Warranty"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      power: "750 Watts Vega Motor",
      jars: "5 Stainless Steel & Polycarbonate Jars",
      speedSettings: "3 Speeds + Pulse Rotary Knob",
      overloadProtection: "Yes, Automatic Circuit Trip",
      warranty: "5 Years on Motor + 2 Years on Machine"
    }
  },
  {
    id: "kit-2",
    name: "Sowbaghya 2.0 Litre Tabletop Wet Grinder with Coconut Scraper",
    subName: "Cylindrical Natural Black Granite Stones for Fluffiest Idli Batter",
    category: "kitchen",
    brand: "Sowbaghya",
    price: 4990,
    originalPrice: 7490,
    discount: 33,
    badge: "Seervarisai Essential",
    rating: 4.8,
    reviewsCount: 380,
    emiStarts: 208,
    image: "assets/images/products/kit-2.jpg",
    features: [
      "Natural Black Granite Stones produce light, ultra-fluffy Idli/Dosa batter",
      "Shockproof virgin ABS plastic body",
      "Includes complimentary Coconut Scraper and Dough Kneader attachments",
      "Heavy Duty 150W 960 RPM High Torque Motor",
      "5 Years Manufacturer Motor Guarantee"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      capacity: "2.0 Litres",
      motorPower: "150 Watts High Torque Motor",
      stones: "2 Natural Cylindrical Granite Stones",
      body: "Virgin Grade High Impact ABS",
      warranty: "5 Years on Motor"
    }
  },
  {
    id: "kit-3",
    name: "Prestige 3-Burner Royal Toughened Black Glass Gas Stove",
    subName: "Tri-Pin Solid Brass Burners with Ergonomic Heat-Resistant Knobs",
    category: "kitchen",
    brand: "Prestige",
    price: 4490,
    originalPrice: 7290,
    discount: 38,
    badge: "Solid Brass Burners",
    rating: 4.7,
    reviewsCount: 290,
    emiStarts: 187,
    image: "assets/images/products/kit-3.jpg",
    features: [
      "Superior 8mm Toughened Shatterproof Glass Top",
      "High Efficiency Tri-Pin Brass Burners deliver even blue flame",
      "Individual Rust-Proof Spill Trays for effortless wiping",
      "Sturdy heavy-gauge pan supports for large cookware",
      "2 Years Brand Warranty with doorstep service"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      burners: "3 Heavy Duty Brass Burners",
      glassThickness: "8mm Thermal Toughened Glass",
      ignition: "Manual / Lighter Ready",
      dimensions: "72 x 38 x 12 cm",
      warranty: "2 Years Comprehensive Guarantee"
    }
  },
  {
    id: "kit-4",
    name: "Pigeon 2100W Smart Touch Induction Cooktop with Indian Presets",
    subName: "Microcrystalline Plate with Dual Heat Sensor & Auto Cut-off",
    category: "kitchen",
    brand: "Pigeon",
    price: 2190,
    originalPrice: 3990,
    discount: 45,
    badge: "Budget Friendly",
    rating: 4.6,
    reviewsCount: 650,
    emiStarts: 91,
    image: "assets/images/products/kit-4.jpg",
    features: [
      "2100 Watts High Power Instant Electromagnetic Heating",
      "8 Preset Indian Cooking Modes (Dosa, Curry, Milk, Idli, Roti)",
      "Feather Touch LED Control Panel with digital timer",
      "Durable Microcrystalline Scratch-Resistant Surface",
      "1 Year Complete Replacement Warranty"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      power: "2100 Watts",
      voltage: "220-240V AC 50Hz",
      presets: "8 Automatic Preset Cooking Menus",
      safety: "Dual Heat Sensor & Auto Shut-off",
      warranty: "1 Year Official Brand Warranty"
    }
  },
  {
    id: "kit-5",
    name: "IFB 28L Convection Microwave Oven with Tandoor & Grill",
    subName: "101 Indian Auto-Cook Menus with Stainless Steel Clean Cavity",
    category: "kitchen",
    brand: "IFB",
    price: 13990,
    originalPrice: 19990,
    discount: 30,
    badge: "Tandoor & Grill",
    rating: 4.8,
    reviewsCount: 110,
    emiStarts: 583,
    image: "assets/images/products/kit-5.jpg",
    features: [
      "Baking, Grilling, Reheating & Defrosting in one single appliance",
      "101 Indian Auto-Cook menus and yogurt fermentation mode",
      "Anti-Bacterial Stainless Steel interior cavity for hygienic food preparation",
      "Deodorize & Steam Clean maintenance cycles",
      "3 Years Magnetron Warranty + 1 Year Machine Warranty"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "28 Litres",
      cavity: "Stainless Steel Anti-Bacterial",
      modes: "Convection, Grill, Microwave Combo",
      safetyLock: "Child Safety Lock System",
      warranty: "1 Year Machine + 3 Years Magnetron"
    }
  },
  {
    id: "kit-6",
    name: "Philips 4.1L Digital Touch Rapid Air Fryer (90% Less Oil)",
    subName: "Rapid Air Technology with 7 Preset Cooking Menus & Dishwasher Safe Basket",
    category: "kitchen",
    brand: "Philips",
    price: 7990,
    originalPrice: 12995,
    discount: 39,
    badge: "Zero-Oil Cooking",
    rating: 4.9,
    reviewsCount: 340,
    emiStarts: 333,
    image: "assets/images/products/kit-6.jpg",
    features: [
      "Rapid Air Technology fries, bakes, grills and roasts with up to 90% less oil",
      "Touch screen with 7 presets for samosas, chicken, fries, cake & fish",
      "Keep Warm function maintains food temperature for up to 30 minutes",
      "QuickClean non-stick basket is dishwasher safe for effortless cleaning",
      "2 Years Brand Warranty with NutriU app recipe support"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "4.1 Litres",
      power: "1400 Watts",
      technology: "Rapid Air Circulation",
      presets: "7 Touch Presets",
      warranty: "2 Years Worldwide Guarantee"
    }
  },
  {
    id: "kit-7",
    name: "Preethi 1.8L Double Pot Automatic Electric Rice Cooker",
    subName: "Includes Dual Anodized Aluminum Pots & Stainless Steel Lid",
    category: "kitchen",
    brand: "Preethi",
    price: 2490,
    originalPrice: 3890,
    discount: 36,
    badge: "Daily Essential",
    rating: 4.7,
    reviewsCount: 190,
    emiStarts: 104,
    image: "assets/images/products/kit-7.jpg",
    features: [
      "Automatic Keep Warm mode keeps rice piping hot for up to 4 hours",
      "Supplied with 2 heavy anodized aluminum cooking pots",
      "Thermostat cutoff protects against overheating and dry boiling",
      "Cast heater element ensures even heat distribution to every grain",
      "1 Year Full Warranty on Product + 5 Years on Heater Plate"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "1.8 Litres (Cooks up to 1 kg rice)",
      power: "700 Watts",
      pots: "2 Heavy Anodized Pots",
      warranty: "1 Year Machine + 5 Years Heater"
    }
  },
  {
    id: "kit-8",
    name: "Faber 60cm 1200 m³/hr Filterless Auto-Clean Kitchen Chimney",
    subName: "Motion Gesture & Touch Control with Metal Blower & Oil Collector Tray",
    category: "appliances",
    brand: "Faber",
    price: 11990,
    originalPrice: 22990,
    discount: 48,
    badge: "Auto-Clean Chimney",
    rating: 4.8,
    reviewsCount: 140,
    emiStarts: 500,
    image: "assets/images/products/kit-8.jpg",
    features: [
      "Motion Sensor Control allows turning on/off with a simple wave of your hand",
      "Powerful 1200 m³/hr suction clears smoke, oil fumes, and heavy frying odors",
      "Thermal Auto-Clean melts and drains oil deposits into a detachable tray",
      "Filterless technology ensures no recurring cleaning hassle",
      "5 Years Comprehensive Warranty + 12 Years Motor Warranty"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      suctionPower: "1200 m³/hr",
      size: "60 cm (Ideal for 2 to 4 burner stoves)",
      technology: "Filterless Thermal Auto-Clean",
      warranty: "5 Years Product + 12 Years Motor"
    }
  },
  {
    id: "kit-9",
    name: "Atomberg Renesa 1200mm Smart BLDC Energy Saving Ceiling Fan",
    subName: "Consumes Only 28 Watts (Saves 65% Electricity) with Smart Remote",
    category: "appliances",
    brand: "Atomberg",
    price: 3690,
    originalPrice: 5190,
    discount: 29,
    badge: "Saves 65% Power",
    rating: 4.9,
    reviewsCount: 430,
    emiStarts: 154,
    image: "assets/images/products/kit-9.jpg",
    features: [
      "Super-efficient BLDC Motor consumes only 28W at peak speed",
      "Runs 3 times longer on home inverter compared to standard induction fans",
      "Smart Remote Control with Speed Control, Boost Mode & Sleep Timer",
      "LED Speed Indicator Display on fan body",
      "3 Years Warranty (2 Years Standard + 1 Year on Registration)"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      sweep: "1200 mm (48 Inches)",
      power: "28 Watts at Speed 5",
      motor: "Brushless DC (BLDC) Motor",
      remote: "RF Smart Remote Included",
      warranty: "3 Years Brand Warranty"
    }
  },
  {
    id: "kit-10",
    name: "Luminous Zelio 1100 Pure Sinewave Inverter + 150Ah Tall Tubular Battery",
    subName: "Smart LED Display Showing Backup Hours with 36 Months Battery Warranty",
    category: "appliances",
    brand: "Luminous",
    price: 18990,
    originalPrice: 26990,
    discount: 30,
    badge: "Power Backup",
    rating: 4.9,
    reviewsCount: 165,
    emiStarts: 791,
    image: "assets/images/products/kit-10.jpg",
    features: [
      "Pure Sinewave Output ensures safe operation of sensitive electronics and TVs",
      "Intelligent 32-bit DSP processor calculates backup time and battery percentage",
      "150Ah Tall Tubular Battery engineered for deep discharge and long life",
      "Supports 3 Fans, 4 Lights, 1 TV and WiFi router during power cuts",
      "36 Months Battery Warranty + 2 Years Inverter Machine Warranty"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      capacity: "900 VA / 756 Watts Inverter",
      battery: "150 Ah Tall Tubular (Red Charge)",
      output: "Pure Sinewave Silent Output",
      warranty: "36 Months Battery + 24 Months UPS"
    }
  },

  // ==========================================
  // 7. FURNITURE & LIVING ROOM SETS
  // ==========================================
  {
    id: "fur-1",
    name: "Royal Teak Wood King Size Bed with Hydraulic Storage (6x6.5 ft)",
    subName: "Handcrafted Pure Grade-A Teak Wood with Cushioned Headboard & Easy-Lift Storage",
    category: "furniture",
    brand: "Siva Royal Furniture",
    price: 38990,
    originalPrice: 58990,
    discount: 34,
    badge: "100% Pure Teak",
    rating: 4.9,
    reviewsCount: 168,
    emiStarts: 1624,
    image: "assets/images/products/fur-1.jpg",
    features: [
      "Handcrafted from Solid Grade-A Seasoned Teak Wood with Walnut PU finish",
      "Heavy-duty gas-lift hydraulic storage mechanism lifts mattress effortlessly",
      "Plush padded headboard with ambient display shelf",
      "100% Termite-resistant and moisture-sealed Melamine coating",
      "10 Years Structural Durability Guarantee from Siva Furniture"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      dimensions: "72 in (W) x 78 in (L) x 42 in (H)",
      woodType: "Seasoned Pure Teak Wood + Marine Ply Storage Box",
      storageCapacity: "1100 Litres Enclosed Box Storage",
      mattressSize: "King Size (72 x 78 inches)",
      warranty: "10 Years Full Structural Guarantee"
    }
  },
  {
    id: "fur-2",
    name: "Grand 4-Door Teak Finish Bedroom Wardrobe with Full Dressing Mirror",
    subName: "Integrated Internal Steel Safety Vault Locker & Dual Full-Length Beveled Mirrors",
    category: "furniture",
    brand: "Siva Royal Furniture",
    price: 29990,
    originalPrice: 44990,
    discount: 33,
    badge: "Wedding Masterpiece",
    rating: 4.9,
    reviewsCount: 145,
    emiStarts: 1250,
    image: "assets/images/products/fur-2.jpg",
    features: [
      "Spacious 4-door layout with saree hanger rods, suit hangers and shelves",
      "In-built heavy-duty steel safety locker with duplicate master keys",
      "Dual 6-foot full height beveled edge dressing mirrors on center doors",
      "Soft-closing European hinges and brushed stainless steel handles",
      "10 Years Siva Furniture Warranty against borers and termites"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      dimensions: "72 in (W) x 78 in (H) x 22 in (D)",
      material: "High-Density Hardwood with Natural Teak Veneer",
      doors: "4 Doors with Dual Mirrored Center Panels",
      lockers: "1 Internal Lockable Vault + 2 Drawers with Locks",
      warranty: "10 Years Full Structural Warranty"
    }
  },
  {
    id: "fur-3",
    name: "Solid Teak 6-Seater Royal Dining Table Set with Cushioned Chairs",
    subName: "10mm Toughened Beveled Glass Top with High Back Ergonomic Teak Chairs",
    category: "furniture",
    brand: "Siva Royal Furniture",
    price: 32990,
    originalPrice: 48990,
    discount: 33,
    badge: "Family Dining",
    rating: 4.8,
    reviewsCount: 112,
    emiStarts: 1374,
    image: "assets/images/products/fur-3.jpg",
    features: [
      "100% Solid Seasoned Teak Wood Table with 10mm thick beveled glass top",
      "6 Ergonomically contoured high-back teak chairs with stain-resistant cushioning",
      "Rich Dark Teak PU coating resistant to hot utensils, water stains, and scratches",
      "Free doorstep delivery and assembly in Aranthangi",
      "10 Years Wood Durability Guarantee"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      tableDimensions: "60 in (L) x 36 in (W) x 30 in (H)",
      seatingCapacity: "6 Adults Comfortably",
      glassTop: "10mm Toughened Beveled Glass",
      chairCushion: "High Density 40-D Foam with Leatherette",
      warranty: "10 Years Wood Durability Guarantee"
    }
  },
  {
    id: "fur-4",
    name: "Luxury Mustard Yellow Wingback Accent Armchair & Ottoman Set",
    subName: "Iconic Tufted Design Featured in Showroom Poster with Solid Oak Tapered Legs",
    category: "furniture",
    brand: "Siva Comfort",
    price: 18990,
    originalPrice: 28990,
    discount: 34,
    badge: "As Seen in Poster!",
    rating: 4.9,
    reviewsCount: 85,
    emiStarts: 791,
    image: "assets/images/products/fur-4.jpg",
    features: [
      "Exact iconic yellow button-tufted designer armchair as seen in our showroom banner!",
      "Solid Natural Oak Tapered Legs for maximum stability and luxury aesthetics",
      "Ultra-plush pocket spring and high-resilience memory foam cushioning",
      "Matching footrest ottoman included for supreme relaxation",
      "Premium stain-resistant velvet fabric with breathable weave"
    ],
    inStock: true,
    isFeatured: true,
    specs: {
      chairDimensions: "34 in (W) x 35 in (D) x 40 in (H)",
      ottomanDimensions: "24 in (W) x 18 in (D) x 16 in (H)",
      frame: "Kiln-Dried Solid Hardwood Frame",
      fabric: "Velvet Soft-Touch Yellow Fabric",
      warranty: "5 Years Frame & Cushion Guarantee"
    }
  },
  {
    id: "fur-5",
    name: "Elegance Teak Dressing Table with LED Backlit Mirror & Stool",
    subName: "Touch-Operated Warm/White LED Vanity with Concealed Cosmetic Drawers",
    category: "furniture",
    brand: "Siva Royal Furniture",
    price: 12990,
    originalPrice: 18990,
    discount: 31,
    badge: "Bride's Favorite",
    rating: 4.8,
    reviewsCount: 97,
    emiStarts: 541,
    image: "assets/images/products/fur-5.jpg",
    features: [
      "Full-length mirror with touch-operated warm and cool LED vanity lighting",
      "4 spacious cosmetic storage drawers with bangle and jewelry organizers",
      "Includes matching upholstered wooden sitting stool",
      "Scratch-resistant Melamine finish with durable hardware",
      "5 Years Structural Guarantee"
    ],
    inStock: true,
    isFeatured: false,
    specs: {
      dimensions: "36 in (W) x 72 in (H) x 16 in (D)",
      material: "Solid Teak & Engineered Hardwood",
      lighting: "Built-In LED Dual-Tone Touch Vanity",
      storage: "4 Drawers + 2 Open Display Shelves",
      warranty: "5 Years Replacement Warranty"
    }
  }
];

// Aranthangi Store Information in English
const STORE_INFO = {
  name: "Siva Electronics & Home Appliances",
  tagline: "The Auspicious Showroom for Wedding Seervarisai, Audio-Visual & Home Furniture",
  address: "218, Pattukottai Road, Near Government Hospital, Aranthangi, Pudukkottai District - 614616",
  phone: "+91 97878 99799",
  altPhone: "",
  whatsapp: "919787899799",
  email: "sivaelectronics.atg@gmail.com",
  timing: "Monday to Sunday: 9:30 AM to 9:30 PM (Open All 7 Days)",
  landmarks: "Near Government Hospital, Pattukottai Road, Aranthangi",
  deliveryAreas: "Aranthangi Town, Avudaiyarkoil, Kattumavadi, Manamelkudi, Peravurani, Pattukottai & Pudukkottai Surrounding Areas"
};

if (typeof window !== "undefined") {
  window.PRODUCTS_DATA = PRODUCTS_DATA;
  window.STORE_INFO = STORE_INFO;
}

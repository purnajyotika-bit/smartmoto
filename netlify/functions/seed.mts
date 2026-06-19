import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { products, categories } from "../../db/schema.js";

const sampleCategories = [
  { name: "Engine Parts", slug: "engine-parts", icon: "⚙️", description: "Pistons, crankshafts, camshafts and more" },
  { name: "Brakes & Clutch", slug: "brakes-clutch", icon: "🛑", description: "Brake pads, rotors, clutch kits" },
  { name: "Electrical", slug: "electrical", icon: "⚡", description: "Batteries, alternators, sensors" },
  { name: "Filters", slug: "filters", icon: "🔧", description: "Oil, air, fuel and cabin filters" },
  { name: "Suspension", slug: "suspension", icon: "🚗", description: "Shocks, struts, springs, bushings" },
  { name: "Tyres & Wheels", slug: "tyres-wheels", icon: "🔵", description: "Tyres, rims, wheel accessories" },
  { name: "Body Parts", slug: "body-parts", icon: "🚘", description: "Bumpers, fenders, mirrors, lights" },
  { name: "Cooling System", slug: "cooling", icon: "❄️", description: "Radiators, thermostats, coolants" },
  { name: "EV Components", slug: "ev-components", icon: "🔋", description: "Battery packs, motors, controllers" },
  { name: "Bike Parts", slug: "bike-parts", icon: "🏍️", description: "Motorcycle and scooter parts" },
];

const sampleProducts = [
  { name: "Bosch Brake Pads - Premium", brand: "Bosch", categorySlug: "brakes-clutch", price: 1299, originalPrice: 1800, stock: 45, rating: 4.5, reviewCount: 234, isFeatured: true, partNumber: "BP-2024-BP", shortDescription: "High-performance ceramic brake pads for superior stopping power", description: "Bosch Premium ceramic brake pads deliver consistent, reliable braking performance. Designed for modern vehicles with advanced disc brake systems.", specifications: { material: "Ceramic", thickness: "12mm", compatibility: "Universal fit for most sedans", warranty: "2 years" }, compatibleVehicles: ["Maruti Swift", "Hyundai i20", "Honda City", "Toyota Innova"], tags: ["brake-pads", "ceramic", "bosch", "safety"] },
  { name: "Amaron Pro 55B24L Battery", brand: "Amaron", categorySlug: "electrical", price: 3999, originalPrice: 4500, stock: 28, rating: 4.7, reviewCount: 567, isFeatured: true, partNumber: "AMR-55B24L", shortDescription: "Long-lasting maintenance-free battery with 48-month warranty", description: "Amaron Pro batteries feature BatteriX technology for extended life in extreme Indian conditions. Maintenance-free design with silver alloy grid.", specifications: { capacity: "45Ah", voltage: "12V", warranty: "48 months", type: "Maintenance Free" }, compatibleVehicles: ["Maruti Alto", "Hyundai Santro", "Honda Amaze"], tags: ["battery", "amaron", "maintenance-free"] },
  { name: "Denso Air Filter - Premium", brand: "Denso", categorySlug: "filters", price: 599, originalPrice: 750, stock: 120, rating: 4.3, reviewCount: 189, isFeatured: false, partNumber: "DAF-0101", shortDescription: "High-flow air filter for improved engine performance", description: "Denso air filters provide excellent filtration efficiency while maintaining optimal airflow to your engine.", specifications: { filtrationEfficiency: "99.5%", material: "Synthetic fiber", dimensions: "280x180x50mm" }, compatibleVehicles: ["Maruti Swift", "Maruti Baleno", "Honda Jazz"], tags: ["air-filter", "denso", "engine"] },
  { name: "KYB Gas Shock Absorbers (Pair)", brand: "KYB", categorySlug: "suspension", price: 4800, originalPrice: 6000, stock: 15, rating: 4.6, reviewCount: 312, isFeatured: true, partNumber: "KYB-3440058", shortDescription: "Gas-charged shock absorbers for superior ride comfort", description: "KYB Gas-a-Just monotube shock absorbers provide superior handling, stability and ride comfort. Direct replacement for OEM units.", specifications: { type: "Gas-charged monotube", strokeLength: "125mm", compressed: "295mm", extended: "420mm" }, compatibleVehicles: ["Honda City (2014-2023)", "Honda Civic"], tags: ["shock-absorbers", "kyb", "suspension"] },
  { name: "Exide 65D26L Car Battery", brand: "Exide", categorySlug: "electrical", price: 5200, originalPrice: 5800, stock: 22, rating: 4.4, reviewCount: 445, isFeatured: false, partNumber: "EXD-65D26L", shortDescription: "Powerful battery for mid-size to large vehicles", description: "Exide Matrix battery provides high cranking power even in extreme temperatures. Suitable for vehicles with high electrical loads.", specifications: { capacity: "55Ah", voltage: "12V", CCA: "520A", warranty: "36 months" }, compatibleVehicles: ["Toyota Innova", "Mahindra XUV", "Ford EcoSport"], tags: ["battery", "exide", "suv"] },
  { name: "Lumax H4 LED Headlight Bulb", brand: "Lumax", categorySlug: "electrical", price: 899, originalPrice: 1200, stock: 65, rating: 4.2, reviewCount: 156, isFeatured: false, partNumber: "LMX-H4LED", shortDescription: "High-brightness LED headlight for improved night visibility", description: "Lumax H4 LED bulbs provide 3x brighter light than halogen with 50,000 hour lifespan. Easy plug-and-play installation.", specifications: { type: "LED", wattage: "40W", lumens: "6000lm", colorTemp: "6500K" }, compatibleVehicles: ["Universal H4 fitment"], tags: ["led", "headlight", "lumax", "lighting"] },
  { name: "ACDelco Engine Oil Filter", brand: "ACDelco", categorySlug: "filters", price: 320, originalPrice: 400, stock: 200, rating: 4.1, reviewCount: 89, isFeatured: false, partNumber: "ACD-PF457", shortDescription: "OEM-grade engine oil filter for maximum engine protection", description: "ACDelco oil filters trap contaminants as small as 25 microns to protect your engine. Anti-drain back valve prevents dry starts.", specifications: { filtrationLevel: "25 microns", threadSize: "M20x1.5", bypassValve: "Yes" }, compatibleVehicles: ["Chevrolet Beat", "Chevrolet Sail", "Opel Corsa"], tags: ["oil-filter", "acdelco", "engine"] },
  { name: "MRF Zapper Tyre 175/65 R14", brand: "MRF", categorySlug: "tyres-wheels", price: 3200, originalPrice: 3500, stock: 40, rating: 4.5, reviewCount: 278, isFeatured: true, partNumber: "MRF-175-65-R14", shortDescription: "All-season tyre with excellent wet and dry performance", description: "MRF Zapper provides excellent handling in all weather conditions. Advanced tread design ensures efficient water dispersal.", specifications: { size: "175/65 R14", loadIndex: "82", speedRating: "T (190km/h)", tubeless: "Yes" }, compatibleVehicles: ["Maruti Swift", "Maruti Baleno", "Hyundai i20"], tags: ["tyre", "mrf", "all-season"] },
  { name: "Bajaj Pulsar Front Disc Brake Set", brand: "OEM Bajaj", categorySlug: "bike-parts", price: 1850, originalPrice: 2200, stock: 35, rating: 4.4, reviewCount: 123, isFeatured: false, partNumber: "BJP-220F-DISC", shortDescription: "OEM front disc brake assembly for Pulsar 220F", description: "Original equipment manufacturer front disc brake assembly with brake pads and rotor for Bajaj Pulsar 220F.", specifications: { rotorDiameter: "260mm", padType: "Semi-metallic", fits: "Pulsar 220F" }, compatibleVehicles: ["Bajaj Pulsar 220F", "Bajaj Pulsar 200NS"], tags: ["disc-brake", "bajaj", "pulsar", "bike"] },
  { name: "Tata Nexon EV Battery Coolant Kit", brand: "Tata Genuine", categorySlug: "ev-components", price: 8500, originalPrice: 9500, stock: 8, rating: 4.8, reviewCount: 45, isFeatured: true, partNumber: "TATA-EV-COOL-01", shortDescription: "OEM thermal management coolant kit for Nexon EV battery", description: "Genuine Tata battery coolant kit for Nexon EV thermal management system. Essential for maintaining battery health and performance.", specifications: { volume: "5L", type: "EV-specific coolant", compatibility: "Nexon EV, Nexon EV Max" }, compatibleVehicles: ["Tata Nexon EV", "Tata Nexon EV Max"], tags: ["ev", "battery", "coolant", "tata"] },
  { name: "Gabriel Ultra Shock Absorber", brand: "Gabriel", categorySlug: "suspension", price: 1600, originalPrice: 2000, stock: 55, rating: 4.3, reviewCount: 201, isFeatured: false, partNumber: "GAB-G51246", shortDescription: "Comfort ride shock absorber for Indian road conditions", description: "Gabriel Ultra shock absorbers are tuned specifically for Indian road conditions providing comfort and stability.", specifications: { type: "Twin-tube gas", strokeLength: "115mm" }, compatibleVehicles: ["Hyundai i10", "Hyundai i20", "Hyundai Verna"], tags: ["shock-absorber", "gabriel", "suspension"] },
  { name: "Castrol GTX 20W-50 Engine Oil 5L", brand: "Castrol", categorySlug: "filters", price: 1450, originalPrice: 1650, stock: 180, rating: 4.6, reviewCount: 890, isFeatured: true, partNumber: "CST-GTX-5L", shortDescription: "Multi-grade engine oil for older petrol and diesel engines", description: "Castrol GTX 20W-50 provides complete engine protection against wear, sludge and deposits. Suitable for high-mileage vehicles.", specifications: { viscosity: "20W-50", volume: "5L", type: "Mineral", application: "Petrol/Diesel" }, compatibleVehicles: ["Universal - High mileage vehicles"], tags: ["engine-oil", "castrol", "20w50"] },
];

export default async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const { secret } = await req.json();
  if (secret !== "seed-autoparts-2024") {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  await db.delete(products);
  await db.delete(categories);

  const insertedCategories = await db.insert(categories).values(sampleCategories).returning();
  const catMap = Object.fromEntries(insertedCategories.map((c) => [c.slug, c.id]));

  const productValues = sampleProducts.map((p) => ({
    name: p.name,
    slug: p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    categoryId: catMap[p.categorySlug],
    brand: p.brand,
    partNumber: p.partNumber,
    price: p.price,
    originalPrice: p.originalPrice,
    stock: p.stock,
    rating: p.rating,
    reviewCount: p.reviewCount,
    isFeatured: p.isFeatured,
    image: `/placeholder.png`,
    shortDescription: p.shortDescription,
    description: p.description,
    specifications: p.specifications,
    compatibleVehicles: p.compatibleVehicles,
    tags: p.tags,
    isActive: true,
  }));

  await db.insert(products).values(productValues);

  return Response.json({ success: true, categories: insertedCategories.length, products: productValues.length });
};

export const config: Config = { path: "/api/seed" };

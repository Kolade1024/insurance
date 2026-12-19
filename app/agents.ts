import type { AvatarVariant } from "./icons";

/** Placeholder agents. Names are invented and 555-01xx numbers are reserved for fiction. */
export type Agent = {
  id: string;
  name: string;
  city: string;
  lat: number;
  lon: number;
  phone: string;
  languages: string[];
  knows: string;
  avatar: AvatarVariant;
  /** Which side of the map pin the city name sits on, when the default would collide. */
  label?: "left" | "right";
  /** First three digits of the ZIP codes this office looks after. */
  zips: string[];
};

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => String(from + i));

export const agents: Agent[] = [
  { id: "austin", name: "Dana Whitlock", city: "Austin", lat: 30.27, lon: -97.74, phone: "1-512-555-0142", languages: ["English", "Spanish"], knows: "First homes, and adding a second car", avatar: 0, zips: ["733", "786", "787", "789"] },
  { id: "houston", name: "Marcus Bell", city: "Houston", lat: 29.76, lon: -95.37, phone: "1-713-555-0117", languages: ["English"], knows: "Flood and wind near the coast", avatar: 3, zips: range(770, 779) },
  { id: "dallas", name: "Priya Raman", city: "Dallas", lat: 32.78, lon: -96.8, phone: "1-214-555-0163", languages: ["English", "Hindi", "Tamil"], knows: "Small businesses and their vans", avatar: 4, label: "right", zips: range(750, 759) },
  { id: "fort-worth", name: "Cole Harden", city: "Fort Worth", lat: 32.75, lon: -97.33, phone: "1-817-555-0128", languages: ["English"], knows: "Land, barns and motorcycles", avatar: 1, zips: range(760, 769) },
  { id: "san-antonio", name: "Elena Cantú", city: "San Antonio", lat: 29.42, lon: -98.49, phone: "1-210-555-0185", languages: ["English", "Spanish"], knows: "Military families and moves", avatar: 2, zips: ["780", "781", "782", "788"] },
  { id: "corpus-christi", name: "Ray Delacroix", city: "Corpus Christi", lat: 27.8, lon: -97.4, phone: "1-361-555-0109", languages: ["English", "French"], knows: "Boats, docks and windstorm", avatar: 5, zips: ["783", "784", "785"] },
  { id: "lubbock", name: "June Abbott", city: "Lubbock", lat: 33.58, lon: -101.86, phone: "1-806-555-0171", languages: ["English"], knows: "Hail claims and old roofs", avatar: 6, zips: range(790, 797) },
  { id: "el-paso", name: "Sofia Marquez", city: "El Paso", lat: 31.76, lon: -106.44, phone: "1-915-555-0136", languages: ["English", "Spanish"], knows: "Drivers who cross the border", avatar: 7, zips: ["798", "799", "885"] },
];

export const agentForZip = (zip: string) =>
  agents.find((a) => a.zips.includes(zip.slice(0, 3)));

/** Simplified outline of Texas as [longitude, latitude]. */
const outline = [
  [-103.04, 36.5], [-100, 36.5], [-100, 34.56], [-99.2, 34.3], [-98.6, 34.15], [-98.1, 34.13],
  [-97.2, 33.85], [-96.6, 33.85], [-95.9, 33.85], [-95.2, 33.9], [-94.5, 33.6], [-94.04, 33.55],
  [-94.04, 31.99], [-93.8, 31.6], [-93.55, 31.15], [-93.7, 30.55], [-93.72, 30.1], [-93.85, 29.7],
  [-94.7, 29.4], [-95.1, 29.1], [-95.9, 28.6], [-96.6, 28.3], [-97.1, 27.85], [-97.35, 27.2],
  [-97.3, 26.6], [-97.15, 25.96], [-97.6, 25.9], [-98.3, 26.1], [-99.1, 26.4], [-99.5, 27.5],
  [-100.3, 28.3], [-100.7, 29.1], [-101.4, 29.77], [-102.3, 29.88], [-102.7, 29.7], [-102.9, 29.2],
  [-103.2, 28.98], [-104, 29.3], [-104.5, 29.65], [-104.9, 30.6], [-106, 31.4], [-106.53, 31.78],
  [-106.62, 32], [-103.06, 32],
];

export const map = { width: 480, height: 452 };
export const project = (lon: number, lat: number) =>
  [12 + (lon + 106.62) * 34.9, 12 + (36.5 - lat) * 40.4] as const;

export const texasPath = `M${outline
  .map(([lon, lat]) => project(lon, lat).map((n) => n.toFixed(1)).join(" "))
  .join("L")}Z`;

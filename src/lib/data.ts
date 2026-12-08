import bh1 from "@/assets/bh1.jpg";
import bh2 from "@/assets/bh2.jpg";
import bh3 from "@/assets/bh3.jpg";
import bh4 from "@/assets/bh4.jpg";

export const IMAGES: string[] = [bh1, bh2, bh3, bh4];
export const ROOM_TYPES = ["Bedspace", "Shared Room", "Private Room", "Studio"] as const;
export const AMENITIES = ["Wi-Fi", "Aircon", "Own CR", "Kitchen", "Laundry", "CCTV", "Parking", "Study Area", "Water Included"] as const;

export type Status = "approved" | "pending" | "rejected";
export type Role = "user" | "owner" | "admin";

export interface Listing {
  id: string;
  name: string;
  city: string;
  address: string;
  nearby: string;
  price: number;
  roomType: string;
  capacity: number;
  slots: number;
  amenities: string[];
  rules: string[];
  description: string;
  images: string[];
  lat: number;
  lng: number;
  ownerId: string;
  status: Status;
  featured?: boolean;
  rejectionReason?: string;
  createdAt: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  role: Role;
  active: boolean;
}

const day = 86400000;
const now = Date.UTC(2026, 9, 13);

export const SEED_USERS: User[] = [
  { id: "u1", name: "Juan Dela Cruz", email: "student@demo.ph", password: "demo123", phone: "0917 000 0001", role: "user", active: true },
  { id: "o1", name: "Maria Santos", email: "owner@demo.ph", password: "demo123", phone: "0918 000 0002", role: "owner", active: true },
  { id: "o2", name: "Ramon Reyes", email: "owner2@demo.ph", password: "demo123", phone: "0919 000 0003", role: "owner", active: true },
  { id: "a1", name: "Admin", email: "admin@demo.ph", password: "demo123", phone: "0920 000 0004", role: "admin", active: true },
];

const rules = ["No smoking inside rooms", "Curfew at 10:00 PM", "Visitors allowed until 8:00 PM", "Keep common areas clean"];
const pick = (i: number): string[] => [0, 1, 2, 3].map((k) => IMAGES[(i + k) % 4] as string);

export const SEED_LISTINGS: Listing[] = [
  { id: "l1", name: "Sunrise Boarding House", city: "Cabadbaran City", address: "Purok 2, Brgy. Comagascas, Cabadbaran City", nearby: "Caraga State University – Cabadbaran Campus", price: 2500, roomType: "Shared Room", capacity: 4, slots: 2, amenities: ["Wi-Fi", "CCTV", "Laundry", "Water Included"], rules, description: "Walking distance to CSU-CC with a quiet study area and 24/7 security.", images: pick(0), lat: 9.1268, lng: 125.5372, ownerId: "o1", status: "approved", createdAt: now - 2 * day },
  { id: "l2", name: "Poblacion Student Dorm", city: "Cabadbaran City", address: "A. Curato St., Brgy. Poblacion 7, Cabadbaran City", nearby: "Northern Mindanao Colleges", price: 3500, roomType: "Private Room", capacity: 1, slots: 1, amenities: ["Wi-Fi", "Aircon", "Own CR", "CCTV", "Study Area"], rules, description: "Private air-conditioned rooms for students and young professionals.", images: pick(1), lat: 9.1229, lng: 125.5346, ownerId: "o1", status: "approved", createdAt: now - 5 * day },
  { id: "l3", name: "Mabini Bedspace Hub", city: "Cabadbaran City", address: "Purok 4, Brgy. Mabini, Cabadbaran City", nearby: "Candelaria Institute of Technology", price: 1200, roomType: "Bedspace", capacity: 6, slots: 3, amenities: ["Wi-Fi", "Kitchen", "Water Included"], rules, description: "Budget-friendly bedspaces with shared kitchen access.", images: pick(2), lat: 9.1203, lng: 125.5318, ownerId: "o2", status: "approved", createdAt: now - 1 * day },
  { id: "l4", name: "Calamba Garden Residences", city: "Cabadbaran City", address: "Purok 1, Brgy. Calamba, Cabadbaran City", nearby: "Cabadbaran City Hall", price: 2000, roomType: "Shared Room", capacity: 2, slots: 0, amenities: ["Wi-Fi", "Laundry", "Parking", "Kitchen"], rules, description: "Garden-side rooms in a calm neighborhood, ideal for pairs.", images: pick(3), lat: 9.1302, lng: 125.5401, ownerId: "o2", status: "approved", createdAt: now - 9 * day },
  { id: "l5", name: "Tolosa Studio Lofts", city: "Cabadbaran City", address: "National Highway, Brgy. Tolosa, Cabadbaran City", nearby: "Caraga State University – Cabadbaran Campus", price: 4500, roomType: "Studio", capacity: 2, slots: 2, amenities: ["Wi-Fi", "Aircon", "Own CR", "Kitchen", "Parking", "CCTV"], rules, description: "Fully furnished studios with kitchenette and own bathroom.", images: pick(0).reverse(), lat: 9.1175, lng: 125.5289, ownerId: "o1", status: "approved", createdAt: now - 3 * day },
  { id: "l6", name: "La Union Rooms", city: "Cabadbaran City", address: "Purok 3, Brgy. La Union, Cabadbaran City", nearby: "Cabadbaran City National High School", price: 2800, roomType: "Private Room", capacity: 1, slots: 4, amenities: ["Wi-Fi", "Water Included", "Study Area", "Laundry"], rules, description: "Quiet rooms near the city center and public market.", images: pick(1).reverse(), lat: 9.1251, lng: 125.5420, ownerId: "o2", status: "approved", createdAt: now - 12 * day },
  { id: "l7", name: "Del Pilar Corner Dorm", city: "Cabadbaran City", address: "Purok 5, Brgy. Del Pilar, Cabadbaran City", nearby: "Northern Mindanao Colleges", price: 1500, roomType: "Bedspace", capacity: 8, slots: 5, amenities: ["Wi-Fi", "CCTV", "Water Included"], rules, description: "Newly opened bedspaces close to NMC and CSU-CC.", images: pick(2).reverse(), lat: 14.6105, lng: 120.9925, ownerId: "o1", status: "pending", createdAt: now },
];

export const peso = (n: number) => "₱" + n.toLocaleString("en-PH");

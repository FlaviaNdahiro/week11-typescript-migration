import {
  destinationsSchema,
  type Destination,
} from "../types/domain";

const destinationData: Destination[] = [
  {
    id: 1,
    name: "Kigali",
    type: "City",
    region: "Central",
    description: "Explore Rwanda's clean and vibrant capital city.",
    cost: 15000,
    image: "https://images.unsplash.com/photo-1611348586804-61bf6c080437?w=800",
  },
  {
    id: 2,
    name: "Musanze",
    type: "Nature",
    region: "Northern",
    description: "Discover beautiful mountains and volcanoes.",
    cost: 30000,
    image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=800",
  },
  {
    id: 3,
    name: "Rubavu",
    type: "Lake",
    region: "Western",
    description: "Relax beside the beautiful Lake Kivu.",
    cost: 25000,
    image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800",
  },
  {
    id: 4,
    name: "Nyungwe",
    type: "Nature",
    region: "Southern",
    description: "Experience the rainforest and canopy walk.",
    cost: 40000,
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800",
  },
  {
    id: 5,
    name: "Akagera",
    type: "Wildlife",
    region: "Eastern",
    description: "Explore Rwanda's wildlife and national park.",
    cost: 50000,
    image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800",
  },
  {
    id: 6,
    name: "Huye",
    type: "Culture",
    region: "Southern",
    description: "Discover Rwandan history and culture.",
    cost: 20000,
    image: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=800",
  },
];

export const destinations = destinationsSchema.parse(destinationData);

export async function fetchDestinations(): Promise<Destination[]> {
  await new Promise<void>((resolve) => setTimeout(resolve, 500));
  return destinations;
}

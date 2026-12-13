
import { z } from "zod";

// Destination categories and regions
export const destinationTypeSchema = z.enum([
  "City",
  "Nature",
  "Lake",
  "Wildlife",
  "Culture",
]);

export const regionSchema = z.enum([
  "Central",
  "Northern",
  "Southern",
  "Eastern",
  "Western",
]);

// Destination API validation
export const destinationSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  type: destinationTypeSchema,
  region: regionSchema,
  description: z.string(),
  cost: z.number().nonnegative(),
  image: z.string().url(),
});

export const destinationsSchema = z.array(destinationSchema);

export type Destination = z.infer<typeof destinationSchema>;
export type DestinationType = z.infer<typeof destinationTypeSchema>;
export type Region = z.infer<typeof regionSchema>;

// Traveller validation for booking API requests
export const travellerSchema = z.object({
  name: z.string(),
  email: z.string().email(),
});

export type Traveller = z.infer<typeof travellerSchema>;

// Itinerary activity validation
export const itineraryActivitySchema = z.object({
  id: z.string(),
  title: z.string(),
  dayId: z.string(),
  cost: z.number().nonnegative(),
  image: z.string(),
  notes: z.string(),
  order: z.number(),
});

export const itineraryActivitiesSchema = z.array(
  itineraryActivitySchema
);

export type ItineraryActivity = z.infer<
  typeof itineraryActivitySchema
>;

// Booking request and confirmation validation
export const bookingPayloadSchema = z.object({
  traveller: travellerSchema,
  activities: itineraryActivitiesSchema.min(1),
});

export type BookingPayload = z.infer<typeof bookingPayloadSchema>;

export const bookingConfirmationSchema = bookingPayloadSchema.extend({
  reference: z.string().min(1),
  timestamp: z.string().datetime(),
});

export type BookingConfirmation = z.infer<
  typeof bookingConfirmationSchema
>;

// Booking status validation
export const bookingStatusSchema = z.enum([
  "idle",
  "submitting",
  "succeeded",
  "failed",
]);

export type BookingStatus = z.infer<typeof bookingStatusSchema>;

// Utility types using Pick, Omit, Partial, and Record
export type DestinationSummary = Pick<
  Destination,
  "id" | "name" | "type" | "region" | "cost"
>;

export type DestinationCardData = Omit<
  Destination,
  "description" | "image"
>;

export type TravellerUpdate = Partial<
  Pick<Traveller, "name" | "email">
>;

export type DestinationById = Record<number, Destination>;

// Checkout step and activity direction literal unions
export type CheckoutStep = 1 | 2 | 3;

export type ActivityDirection = "up" | "down";

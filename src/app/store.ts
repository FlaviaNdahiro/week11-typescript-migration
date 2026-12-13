
import { configureStore } from "@reduxjs/toolkit";
import { z } from "zod";

import itineraryReducer from "../features/itinerary/itinerarySlice";
import budgetReducer from "../features/budget/budgetSlice";
import bookingReducer from "../features/booking/bookingSlice";

import {
  itineraryActivitiesSchema,
  bookingStatusSchema,
} from "../types/domain";

const STORAGE_KEY = "rwanda-explorer-state";

const rootReducer = {
  itinerary: itineraryReducer,
  budget: budgetReducer,
  booking: bookingReducer,
};

export type RootState = {
  itinerary: ReturnType<typeof itineraryReducer>;
  budget: ReturnType<typeof budgetReducer>;
  booking: ReturnType<typeof bookingReducer>;
};

// Persisted state allows an empty email before booking details are completed.
const persistedTravellerSchema = z.object({
  name: z.string(),
  email: z.string(),
});

const persistedStateSchema = z.object({
  itinerary: z.object({
    activities: itineraryActivitiesSchema,
  }),
  budget: z.object({
    total: z.number().nonnegative(),
  }),
  booking: z.object({
    traveller: persistedTravellerSchema,
    step: z.number().int().min(1).max(3),
    status: bookingStatusSchema,
    reference: z.string().nullable(),
    error: z.string().nullable(),
  }),
});

function loadState(): RootState | undefined {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);

    if (!savedState) {
      return undefined;
    }

    const parsedState: unknown = JSON.parse(savedState);
    const result = persistedStateSchema.safeParse(parsedState);

    if (!result.success) {
      console.warn("Saved application state is invalid.");
      return undefined;
    }

    return result.data;
  } catch {
    return undefined;
  }
}

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadState(),
});

export type AppDispatch = typeof store.dispatch;

store.subscribe(() => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(store.getState())
    );
  } catch (error) {
    console.error("Could not save application state:", error);
  }
});

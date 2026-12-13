
import { configureStore } from "@reduxjs/toolkit";

import itineraryReducer from "../features/itinerary/itinerarySlice";
import budgetReducer from "../features/budget/budgetSlice";
import bookingReducer from "../features/booking/bookingSlice";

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

function loadState(): RootState | undefined {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);

    if (!savedState) {
      return undefined;
    }

    return JSON.parse(savedState) as RootState;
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



import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

import type { ItineraryActivity } from "../../types/domain";
import type { RootState } from "../../app/store";
import { loggedOut } from "../../app/actions";
import { bookingSubmitted } from "../booking/bookingSlice";

interface ItineraryState {
  activities: ItineraryActivity[];
}

interface ActivityAddedInput {
  title: string;
  dayId: string;
  cost?: number;
  image?: string;
}

interface ActivityMovedPayload {
  id: string;
  dayId: string;
}

interface ActivityReorderedPayload {
  id: string;
  direction: "up" | "down";
}

interface ActivityNoteUpdatedPayload {
  id: string;
  notes: string;
}

const initialState: ItineraryState = {
  activities: [],
};

const itinerarySlice = createSlice({
  name: "itinerary",
  initialState,

  reducers: {
    activityAdded: {
      reducer(
        state,
        action: PayloadAction<ItineraryActivity>
      ) {
        state.activities.push(action.payload);
      },

      prepare({
        title,
        dayId,
        cost = 0,
        image = "",
      }: ActivityAddedInput) {
        const activity: ItineraryActivity = {
          id: nanoid(),
          title,
          dayId,
          cost: Number(cost) || 0,
          image,
          notes: "",
          order: Date.now(),
        };

        return { payload: activity };
      },
    },

    activityRemoved(
      state,
      action: PayloadAction<string>
    ) {
      state.activities = state.activities.filter(
        (activity) => activity.id !== action.payload
      );
    },

    activityMoved(
      state,
      action: PayloadAction<ActivityMovedPayload>
    ) {
      const { id, dayId } = action.payload;

      const activity = state.activities.find(
        (item) => item.id === id
      );

      if (activity) {
        activity.dayId = dayId;
        activity.order = Date.now();
      }
    },

    activityReordered(
      state,
      action: PayloadAction<ActivityReorderedPayload>
    ) {
      const { id, direction } = action.payload;

      const activity = state.activities.find(
        (item) => item.id === id
      );

      if (!activity) {
        return;
      }

      const dayActivities = state.activities
        .filter((item) => item.dayId === activity.dayId)
        .sort((a, b) => a.order - b.order);

      const index = dayActivities.findIndex(
        (item) => item.id === id
      );

      const targetIndex =
        direction === "up" ? index - 1 : index + 1;

      if (
        targetIndex < 0 ||
        targetIndex >= dayActivities.length
      ) {
        return;
      }

      const other = dayActivities[targetIndex];

      if (!other) {
        return;
      }

      const temporaryOrder = activity.order;
      activity.order = other.order;
      other.order = temporaryOrder;
    },

    activityNoteUpdated(
      state,
      action: PayloadAction<ActivityNoteUpdatedPayload>
    ) {
      const { id, notes } = action.payload;

      const activity = state.activities.find(
        (item) => item.id === id
      );

      if (activity) {
        activity.notes = notes;
      }
    },

    itineraryCleared(state) {
      state.activities = [];
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(bookingSubmitted.fulfilled, () => initialState)
      .addCase(loggedOut, () => initialState);
  },
});

export const {
  activityAdded,
  activityRemoved,
  activityMoved,
  activityReordered,
  activityNoteUpdated,
  itineraryCleared,
} = itinerarySlice.actions;

export const selectActivities = (state: RootState) =>
  state.itinerary.activities;

export const selectActivityCount = (state: RootState) =>
  state.itinerary.activities.length;

export default itinerarySlice.reducer;

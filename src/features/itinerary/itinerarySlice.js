
import { createSlice, nanoid } from "@reduxjs/toolkit";
import { bookingSubmitted } from "../booking/bookingSlice";
import { loggedOut } from "../../app/actions";

const initialState = {
  activities: [],
};

const itinerarySlice = createSlice({
  name: "itinerary",
  initialState,

  reducers: {
    activityAdded: {
      reducer(state, action) {
        state.activities.push(action.payload);
      },

      prepare({ title, dayId, cost = 0, image = "" }) {
        return {
          payload: {
            id: nanoid(),
            title,
            dayId,
            cost: Number(cost) || 0,
            image,
            notes: "",
            order: Date.now(),
          },
        };
      },
    },

    activityRemoved(state, action) {
      state.activities = state.activities.filter(
        (activity) => activity.id !== action.payload
      );
    },

    activityMoved(state, action) {
      const { id, dayId } = action.payload;

      const activity = state.activities.find(
        (item) => item.id === id
      );

      if (activity) {
        activity.dayId = dayId;
        activity.order = Date.now();
      }
    },

    activityReordered(state, action) {
      const { id, direction } = action.payload;

      const activity = state.activities.find(
        (item) => item.id === id
      );

      if (!activity) return;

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

      const temporaryOrder = activity.order;
      activity.order = other.order;
      other.order = temporaryOrder;
    },

    activityNoteUpdated(state, action) {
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

// Selectors
export const selectActivities = (state) =>
  state.itinerary.activities;

export const selectActivityCount = (state) =>
  state.itinerary.activities.length;

export default itinerarySlice.reducer;

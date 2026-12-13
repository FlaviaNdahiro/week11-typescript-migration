import { describe, it, expect } from "vitest";
import reducer, {
  activityAdded,
  activityRemoved,
  activityMoved,
  activityReordered,
  activityNoteUpdated,
  itineraryCleared,
  selectActivities,
  selectActivityCount,
} from "./itinerarySlice";

import { store } from "../../app/store";
import type { RootState } from "../../app/store";
import type { ItineraryActivity } from "../../types/domain";

const makeActivity = (
  id: string,
  dayId: string,
  order: number
): ItineraryActivity => ({
  id,
  title: `Activity ${id}`,
  dayId,
  cost: 100,
  image: "",
  notes: "",
  order,
});

describe("Itinerary slice", () => {
  it("returns the initial state", () => {
    expect(reducer(undefined, { type: "unknown" })).toEqual({
      activities: [],
    });
  });

  it("adds an activity", () => {
    const action = activityAdded({
      title: "Visit Volcanoes National Park",
      dayId: "day-1",
      cost: 500,
    });

    const state = reducer(undefined, action);
    const addedActivity = state.activities[0];

    expect(state.activities).toHaveLength(1);
    expect(addedActivity?.title).toBe(
      "Visit Volcanoes National Park"
    );
    expect(addedActivity?.cost).toBe(500);
    expect(addedActivity?.id).toBeDefined();
  });

  it("removes an activity", () => {
    const initialState = {
      activities: [makeActivity("a1", "day-1", 1)],
    };

    const state = reducer(
      initialState,
      activityRemoved("a1")
    );

    expect(state.activities).toHaveLength(0);
  });

  it("moves an activity to another day", () => {
    const initialState = {
      activities: [makeActivity("a1", "day-1", 1)],
    };

    const state = reducer(
      initialState,
      activityMoved({ id: "a1", dayId: "day-2" })
    );

    expect(state.activities[0]?.dayId).toBe("day-2");
  });

  it("updates activity notes", () => {
    const initialState = {
      activities: [makeActivity("a1", "day-1", 1)],
    };

    const state = reducer(
      initialState,
      activityNoteUpdated({
        id: "a1",
        notes: "Bring comfortable shoes",
      })
    );

    expect(state.activities[0]?.notes).toBe(
      "Bring comfortable shoes"
    );
  });

  it("reorders activities within the same day", () => {
    const initialState = {
      activities: [
        makeActivity("a1", "day-1", 1),
        makeActivity("a2", "day-1", 2),
      ],
    };

    const state = reducer(
      initialState,
      activityReordered({ id: "a2", direction: "up" })
    );

    const ordered = [...state.activities].sort(
      (a, b) => a.order - b.order
    );

    expect(ordered[0]?.id).toBe("a2");
    expect(ordered[1]?.id).toBe("a1");
  });

  it("clears all activities", () => {
    const initialState = {
      activities: [
        makeActivity("a1", "day-1", 1),
        makeActivity("a2", "day-2", 2),
      ],
    };

    const state = reducer(initialState, itineraryCleared());

    expect(state.activities).toEqual([]);
  });

  it("selects activities and activity count", () => {
    const activities = [
      makeActivity("a1", "day-1", 1),
      makeActivity("a2", "day-2", 2),
    ];

    const state: RootState = {
      ...store.getState(),
      itinerary: {
        ...store.getState().itinerary,
        activities,
      },
    };

    
    expect(selectActivities(state)).toHaveLength(2);
    expect(selectActivityCount(state)).toBe(2);
  });
});
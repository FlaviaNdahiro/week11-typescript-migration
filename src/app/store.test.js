
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

let storage;

describe("Redux store persistence", () => {
  beforeEach(() => {
    vi.resetModules();

    storage = new Map();

    vi.stubGlobal("localStorage", {
      getItem: vi.fn((key) => storage.get(key) ?? null),

      setItem: vi.fn((key, value) => {
        storage.set(key, value);
      }),

      removeItem: vi.fn((key) => {
        storage.delete(key);
      }),

      clear: vi.fn(() => {
        storage.clear();
      }),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("creates the store with initial state when nothing is saved", async () => {
    const { store } = await import("./store");

    expect(store.getState().itinerary.activities).toEqual([]);
    expect(store.getState().booking.status).toBe("idle");
  });

  it("restores saved state from localStorage", async () => {
    const savedState = {
      itinerary: {
        activities: [
          {
            id: "activity-1",
            title: "Visit Lake Kivu",
            dayId: "day-1",
            cost: 200,
            image: "",
            notes: "",
            order: 1,
          },
        ],
      },
      budget: {
        total: 150000,
      },
      booking: {
        traveller: {
          name: "Flavia",
          email: "flavia@example.com",
        },
        step: 2,
        status: "idle",
        reference: null,
        error: null,
      },
    };

    storage.set("rwanda-explorer-state", JSON.stringify(savedState));

    const { store } = await import("./store");

    expect(store.getState().itinerary.activities).toHaveLength(1);
    expect(store.getState().itinerary.activities[0].title).toBe(
      "Visit Lake Kivu"
    );
    expect(store.getState().booking.traveller.name).toBe("Flavia");
  });

  it("saves state to localStorage after a Redux update", async () => {
    const { store } = await import("./store");

    store.dispatch({
      type: "booking/travellerDetailsSaved",
      payload: {
        name: "Flavia",
        email: "flavia@example.com",
      },
    });

    const savedState = JSON.parse(
      storage.get("rwanda-explorer-state")
    );

    expect(savedState.booking.traveller.name).toBe("Flavia");
    expect(savedState.booking.traveller.email).toBe(
      "flavia@example.com"
    );
  });

  it("handles invalid saved JSON without crashing", async () => {
    storage.set("rwanda-explorer-state", "invalid-json");

    const { store } = await import("./store");

    expect(store.getState().itinerary.activities).toEqual([]);
    expect(store.getState().booking.status).toBe("idle");
  });
});

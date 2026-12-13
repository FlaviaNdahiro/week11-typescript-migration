
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from "vitest";
import { z } from "zod";

let storage = new Map<string, string>();

const savedStateSchema = z.object({
  booking: z.object({
    traveller: z.object({
      name: z.string(),
      email: z.string(),
    }),
  }),
});

describe("Redux store persistence", () => {
  beforeEach(() => {
    vi.resetModules();
    storage = new Map<string, string>();

    vi.stubGlobal("localStorage", {
      getItem: vi.fn((key: string) => storage.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => {
        storage.set(key, value);
      }),
      removeItem: vi.fn((key: string) => storage.delete(key)),
      clear: vi.fn(() => storage.clear()),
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
      budget: { total: 150000 },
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
    const restoredActivity = store.getState().itinerary.activities[0];

    expect(store.getState().itinerary.activities).toHaveLength(1);
    expect(restoredActivity?.title).toBe("Visit Lake Kivu");
    expect(store.getState().booking.traveller.name).toBe("Flavia");
  });

  it("accepts an empty email in persisted initial booking state", async () => {
    const savedState = {
      itinerary: { activities: [] },
      budget: { total: 100000 },
      booking: {
        traveller: { name: "", email: "" },
        step: 1,
        status: "idle",
        reference: null,
        error: null,
      },
    };

    storage.set("rwanda-explorer-state", JSON.stringify(savedState));

    const { store } = await import("./store");

    expect(store.getState().booking.traveller.email).toBe("");
    expect(store.getState().booking.status).toBe("idle");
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

    const savedJson = storage.get("rwanda-explorer-state");
    expect(savedJson).toBeDefined();

    const parsedState: unknown = JSON.parse(savedJson ?? "{}");
    const savedState = savedStateSchema.parse(parsedState);

    expect(savedState.booking.traveller.name).toBe("Flavia");
    expect(savedState.booking.traveller.email).toBe("flavia@example.com");
  });

  it("handles invalid saved JSON without crashing", async () => {
    storage.set("rwanda-explorer-state", "invalid-json");

    const { store } = await import("./store");

    expect(store.getState().itinerary.activities).toEqual([]);
    expect(store.getState().booking.status).toBe("idle");
  });

  it("rejects invalid saved Redux state", async () => {
    const invalidState = {
      itinerary: { activities: [] },
      budget: { total: -500 },
      booking: {
        traveller: {
          name: "Flavia",
          email: "flavia@example.com",
        },
        step: 1,
        status: "idle",
        reference: null,
        error: null,
      },
    };

    storage.set("rwanda-explorer-state", JSON.stringify(invalidState));

    const { store } = await import("./store");

    expect(store.getState().budget.total).toBe(100000);
    expect(store.getState().booking.status).toBe("idle");
  });
});

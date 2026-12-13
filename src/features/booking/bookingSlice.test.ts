
import { describe, it, expect } from "vitest";
import reducer, {
  travellerDetailsSaved,
  checkoutStepChanged,
  bookingReset,
  bookingSubmitted,
} from "./bookingSlice";
import { loggedOut } from "../../app/actions";

describe("Booking slice", () => {
  it("returns the initial state", () => {
    expect(reducer(undefined, { type: "unknown" })).toEqual({
      traveller: {
        name: "",
        email: "",
      },
      step: 1,
      status: "idle",
      reference: null,
      error: null,
    });
  });

  it("saves traveller details", () => {
    const state = reducer(
      undefined,
      travellerDetailsSaved({
        name: "Flavia",
        email: "flavia@example.com",
      })
    );

    expect(state.traveller.name).toBe("Flavia");
    expect(state.traveller.email).toBe("flavia@example.com");
  });

  it("changes the checkout step", () => {
    const state = reducer(undefined, checkoutStepChanged(2));

    expect(state.step).toBe(2);
  });

  it("resets the booking", () => {
    const modifiedState = {
      traveller: {
        name: "Flavia",
        email: "flavia@example.com",
      },
      step: 2,
      status: "failed" as const,
      reference: "RWX-123456",
      error: "Something went wrong.",
    };

    const state = reducer(modifiedState, bookingReset());

    expect(state.step).toBe(1);
    expect(state.status).toBe("idle");
    expect(state.traveller.name).toBe("");
    expect(state.reference).toBeNull();
    expect(state.error).toBeNull();
  });

  it("sets status to submitting when booking starts", () => {
    const state = reducer(
      undefined,
      { type: bookingSubmitted.pending.type }
    );

    expect(state.status).toBe("submitting");
    expect(state.error).toBeNull();
  });

  it("stores the reference when booking succeeds", () => {
    const state = reducer(
      undefined,
      bookingSubmitted.fulfilled(
        {
          traveller: {
            name: "Flavia",
            email: "flavia@example.com",
          },
          activities: [],
          reference: "RWX-123456",
          timestamp: "2026-12-13T10:00:00.000Z",
        },
        "request-1"
      )
    );

    expect(state.status).toBe("succeeded");
    expect(state.reference).toBe("RWX-123456");
    expect(state.step).toBe(3);
  });

  it("stores an error when booking fails", () => {
    const state = reducer(
      undefined,
      bookingSubmitted.rejected(
        new Error("Booking failed"),
        "request-1",
        undefined,
        "Your itinerary is empty."
      )
    );

    expect(state.status).toBe("failed");
    expect(state.error).toBe("Your itinerary is empty.");
  });

  it("resets booking state after logout", () => {
    const modifiedState = {
      traveller: {
        name: "Flavia",
        email: "flavia@example.com",
      },
      step: 3,
      status: "succeeded" as const,
      reference: "RWX-123456",
      error: null,
    };

    const state = reducer(modifiedState, loggedOut());

    expect(state.status).toBe("idle");
    expect(state.step).toBe(1);
    expect(state.reference).toBeNull();
    expect(state.traveller.name).toBe("");
  });
});

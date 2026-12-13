import { describe, it, expect } from "vitest";
import {
  checkoutReducer,
  type CheckoutStep,
} from "./checkoutReducer";

describe("Checkout reducer", () => {
  it("moves from step 1 to step 2", () => {
    expect(checkoutReducer(1, { type: "NEXT" })).toBe(2);
  });

  it("moves from step 2 to step 3", () => {
    expect(checkoutReducer(2, { type: "NEXT" })).toBe(3);
  });

  it("does not move beyond step 3", () => {
    expect(checkoutReducer(3, { type: "NEXT" })).toBe(3);
  });

  it("moves back from step 3 to step 2", () => {
    expect(checkoutReducer(3, { type: "BACK" })).toBe(2);
  });

  it("does not move before step 1", () => {
    expect(checkoutReducer(1, { type: "BACK" })).toBe(1);
  });

  it("resets checkout to step 1", () => {
    expect(checkoutReducer(3, { type: "RESET" })).toBe(1);
  });

  it("supports the CheckoutStep literal union", () => {
    const step: CheckoutStep = 2;
    expect(step).toBe(2);
  });
});

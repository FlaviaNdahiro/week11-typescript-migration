import { describe, it, expect } from "vitest";
import budgetReducer, {
  budgetSet,
  selectTotalBudget,
  selectSpent,
  selectRemaining,
  selectOverBudget,
  selectBudgetProgress,
} from "./budgetSlice";

describe("Budget tests", () => {
  it("returns initial budget", () => {
    expect(budgetReducer(undefined, { type: "unknown" }).total).toBe(100000);
  });

  it("updates budget", () => {
    expect(budgetReducer(undefined, budgetSet(200000)).total).toBe(200000);
  });

  it("prevents negative budget", () => {
    expect(budgetReducer(undefined, budgetSet(-500)).total).toBe(0);
  });

  const state = {
    budget: { total: 100000 },
    itinerary: { activities: [{ cost: 15000 }, { cost: 25000 }] },
  };

  it("selects total budget", () => {
    expect(selectTotalBudget(state)).toBe(100000);
  });

  it("calculates spending", () => {
    expect(selectSpent(state)).toBe(40000);
  });

  it("calculates remaining budget", () => {
    expect(selectRemaining(state)).toBe(60000);
  });

  it("detects overspending", () => {
    expect(selectOverBudget({
      budget: { total: 30000 },
      itinerary: state.itinerary,
    })).toBe(true);
  });

  it("calculates budget progress", () => {
    expect(selectBudgetProgress(state)).toBe(40);
  });
});

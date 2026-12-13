import { describe, it, expect } from "vitest";
import budgetReducer, {
  budgetSet,
  selectTotalBudget,
  selectSpent,
  selectRemaining,
  selectOverBudget,
  selectBudgetProgress,
} from "./budgetSlice";
import { store } from "../../app/store";
import type { RootState } from "../../app/store";

const activities: RootState["itinerary"]["activities"] = [
  {
    id: "activity-1",
    title: "Visit Kigali",
    dayId: "day-1",
    cost: 15000,
    image: "",
    notes: "",
    order: 1,
  },
  {
    id: "activity-2",
    title: "Visit Lake Kivu",
    dayId: "day-1",
    cost: 25000,
    image: "",
    notes: "",
    order: 2,
  },
];

const state: RootState = {
  ...store.getState(),
  budget: { total: 100000 },
  itinerary: {
    ...store.getState().itinerary,
    activities,
  },
};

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
    const overspentState: RootState = {
      ...state,
      budget: { total: 30000 },
    };

    expect(selectOverBudget(overspentState)).toBe(true);
  });

  it("calculates budget progress", () => {
    expect(selectBudgetProgress(state)).toBe(40);
  });
});
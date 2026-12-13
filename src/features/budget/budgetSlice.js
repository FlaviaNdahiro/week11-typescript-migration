
import { createSlice, createSelector } from "@reduxjs/toolkit";

const initialState = {
  total: 100000,
};

const budgetSlice = createSlice({
  name: "budget",
  initialState,
  reducers: {
    budgetSet(state, action) {
      state.total = Math.max(0, Number(action.payload) || 0);
    },
  },
});

export const { budgetSet } = budgetSlice.actions;

export const selectTotalBudget = (state) => state.budget.total;

export const selectSpent = createSelector(
  [(state) => state.itinerary.activities],
  (activities) =>
    activities.reduce((total, activity) => total + activity.cost, 0)
);

export const selectRemaining = createSelector(
  [selectTotalBudget, selectSpent],
  (budget, spent) => budget - spent
);

export const selectOverBudget = createSelector(
  [selectTotalBudget, selectSpent],
  (budget, spent) => spent > budget
);

export const selectBudgetProgress = createSelector(
  [selectTotalBudget, selectSpent],
  (budget, spent) =>
    budget === 0 ? (spent > 0 ? 100 : 0) : Math.min((spent / budget) * 100, 100)
);

export default budgetSlice.reducer;

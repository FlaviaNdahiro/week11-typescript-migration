export type CheckoutStep = 1 | 2 | 3;

export type CheckoutAction =
  | { type: "NEXT" }
  | { type: "BACK" }
  | { type: "RESET" };

export function assertNever(value: never): never {
  throw new Error(`Unexpected checkout action: ${JSON.stringify(value)}`);
}

export function checkoutReducer(
  state: CheckoutStep,
  action: CheckoutAction
): CheckoutStep {
  switch (action.type) {
    case "NEXT":
      if (state === 1) return 2;
      if (state === 2) return 3;
      return 3;

    case "BACK":
      if (state === 3) return 2;
      if (state === 2) return 1;
      return 1;

    case "RESET":
      return 1;

    default:
      return assertNever(action);
  }
}

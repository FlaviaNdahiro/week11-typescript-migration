import {
  bookingConfirmationSchema,
  bookingPayloadSchema,
  type BookingPayload,
  type BookingConfirmation,
} from "../types/domain";

export async function submitBooking(
  payload: BookingPayload
): Promise<BookingConfirmation> {
  const validatedPayload = bookingPayloadSchema.parse(payload);

  await new Promise<void>((resolve) => setTimeout(resolve, 700));

  const reference = `RWX-${Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase()}`;

  const response = {
    reference,
    timestamp: new Date().toISOString(),
    ...validatedPayload,
  };

  return bookingConfirmationSchema.parse(response);
}

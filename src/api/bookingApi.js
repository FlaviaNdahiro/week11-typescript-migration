export async function submitBooking(payload) {
  if (!payload || !payload.traveller || !payload.activities?.length) {
    throw new Error("Invalid booking information.");
  }

  await new Promise((resolve) => setTimeout(resolve, 700));

  const reference = `RWX-${Math.random()
.toString(36)
.substring(2, 8)
.toUpperCase()}`;

  return {
    reference,
    timestamp: new Date().toISOString(),
    ...payload,
  };
}

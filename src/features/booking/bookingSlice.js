
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { submitBooking } from "../../api/bookingApi";
import { loggedOut } from "../../app/actions";

export const bookingSubmitted = createAsyncThunk(
  "booking/submitted",
  async (_, { getState, rejectWithValue }) => {
    const { itinerary, booking } = getState();

    if (!itinerary.activities.length) {
      return rejectWithValue("Your itinerary is empty.");
    }

    if (
      !booking.traveller.name ||
      !booking.traveller.email
    ) {
      return rejectWithValue("Please complete your traveller details.");
    }

    try {
      return await submitBooking({
        traveller: booking.traveller,
        activities: itinerary.activities,
      });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  traveller: {
    name: "",
    email: "",
  },
  step: 1,
  status: "idle",
  reference: null,
  error: null,
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    travellerDetailsSaved(state, action) {
      state.traveller = action.payload;
    },

    checkoutStepChanged(state, action) {
      state.step = action.payload;
    },

    bookingReset() {
      return initialState;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(bookingSubmitted.pending, (state) => {
        state.status = "submitting";
        state.error = null;
      })
      .addCase(bookingSubmitted.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.reference = action.payload.reference;
        state.step = 3;
      })
      .addCase(bookingSubmitted.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload || "Something went wrong.";
      })
      .addCase(loggedOut, () => initialState);
  },
});

export const {
  travellerDetailsSaved,
  checkoutStepChanged,
  bookingReset,
} = bookingSlice.actions;

export const selectBooking = (state) => state.booking;
export const selectBookingStatus = (state) => state.booking.status;
export const selectBookingReference = (state) =>
  state.booking.reference;

export default bookingSlice.reducer;

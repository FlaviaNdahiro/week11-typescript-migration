
import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";

import { submitBooking } from "../../api/bookingApi";
import type {
  BookingConfirmation,
  Traveller,
  BookingStatus,
} from "../../types/domain";
import type { RootState } from "../../app/store";
import { loggedOut } from "../../app/actions";

interface BookingState {
  traveller: Traveller;
  step: number;
  status: BookingStatus;
  reference: string | null;
  error: string | null;
}

interface BookingThunkConfig {
  state: RootState;
  rejectValue: string;
}

const initialState: BookingState = {
  traveller: {
    name: "",
    email: "",
  },
  step: 1,
  status: "idle",
  reference: null,
  error: null,
};

export const bookingSubmitted = createAsyncThunk<
  BookingConfirmation,
  void,
  BookingThunkConfig
>(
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
      return rejectWithValue(
        "Please complete your traveller details."
      );
    }

    try {
      return await submitBooking({
        traveller: booking.traveller,
        activities: itinerary.activities,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong.";

      return rejectWithValue(message);
    }
  }
);

const bookingSlice = createSlice({
  name: "booking",
  initialState,

  reducers: {
    travellerDetailsSaved(
      state,
      action: PayloadAction<Traveller>
    ) {
      state.traveller = action.payload;
    },

    checkoutStepChanged(
      state,
      action: PayloadAction<number>
    ) {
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
      .addCase(
        bookingSubmitted.fulfilled,
        (state, action) => {
          state.status = "succeeded";
          state.reference = action.payload.reference;
          state.step = 3;
        }
      )
      .addCase(
        bookingSubmitted.rejected,
        (state, action) => {
          state.status = "failed";
          state.error =
            action.payload ?? "Something went wrong.";
        }
      )
      .addCase(loggedOut, () => initialState);
  },
});

export const {
  travellerDetailsSaved,
  checkoutStepChanged,
  bookingReset,
} = bookingSlice.actions;

export const selectBooking = (state: RootState) =>
  state.booking;

export const selectBookingStatus = (state: RootState) =>
  state.booking.status;

export const selectBookingReference = (state: RootState) =>
  state.booking.reference;

export default bookingSlice.reducer;

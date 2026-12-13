
import { useState } from "react";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { useToggle } from "./hooks/useToggle";
import type { FormEvent } from "react";
import {
  MapPin,
  Search,
  Plus,
  Trash2,
  Wallet,
  Compass,
  CalendarDays,
  Menu,
  X,
  UserRound,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import type { Destination, DestinationType } from "./types/domain";
import { useAppDispatch, useAppSelector } from "./app/hooks";

import heroImg from "./assets/hero.png";
import { useDestinations } from "./api/useDestinations";
import { useAuth } from "./context/useAuth";
import { AppButton } from "./components/AppButton";

import {
  activityAdded,
  activityRemoved,
  selectActivities,
} from "./features/itinerary/itinerarySlice";

import {
  budgetSet,
  selectTotalBudget,
  selectSpent,
  selectRemaining,
  selectOverBudget,
  selectBudgetProgress,
} from "./features/budget/budgetSlice";

import {
  bookingSubmitted,
  travellerDetailsSaved,
  selectBookingStatus,
  selectBookingReference,
  selectBooking,
} from "./features/booking/bookingSlice";

import "./App.css";

function formatRwf(amount: number): string {
  return new Intl.NumberFormat("en-RW", {
    style: "currency",
    currency: "RWF",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function App() {
  const dispatch = useAppDispatch();
  const { user, login, logout } = useAuth();

  const {
    data: destinations = [],
    isLoading,
    isError,
    error,
  } = useDestinations();

  const activities = useAppSelector(selectActivities);
  const totalBudget = useAppSelector(selectTotalBudget);
  const spent = useAppSelector(selectSpent);
  const remaining = useAppSelector(selectRemaining);
  const overBudget = useAppSelector(selectOverBudget);
  const budgetProgress = useAppSelector(selectBudgetProgress);

  const bookingStatus = useAppSelector(selectBookingStatus);
  const bookingReference = useAppSelector(selectBookingReference);
  const booking = useAppSelector(selectBooking);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [selectedType, setSelectedType] = useState<
    "All" | DestinationType
  >("All");
  const [budgetInput, setBudgetInput] = useState(String(totalBudget));
  const [travellerName, setTravellerName] = useState("");
  const [travellerEmail, setTravellerEmail] = useState("");
  const [mobileMenuOpen, , setMobileMenuOpen] = useToggle(false);
  const [loginName, setLoginName] = useState("");
  const [loginEmail, setLoginEmail] = useState("");

  const types: Array<"All" | DestinationType> = [
    "All",
    ...new Set(destinations.map((destination) => destination.type)),
  ];

  const filteredDestinations = destinations.filter((destination) => {
    const matchesSearch =
      destination.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      destination.description.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      destination.region.toLowerCase().includes(debouncedSearch.toLowerCase());

    const matchesType =
      selectedType === "All" || destination.type === selectedType;

    return matchesSearch && matchesType;
  });

  function addToItinerary(destination: Destination): void {
    dispatch(
      activityAdded({
        title: destination.name,
        dayId: "day-1",
        cost: destination.cost,
        image: destination.image,
      })
    );
  }

  function handleBudgetSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const parsedBudget = Number(budgetInput);

    if (Number.isFinite(parsedBudget) && parsedBudget >= 0) {
      dispatch(budgetSet(parsedBudget));
    }
  }

  function handleBookingSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (!travellerName.trim() || !travellerEmail.trim()) {
      return;
    }

    dispatch(
      travellerDetailsSaved({
        name: travellerName.trim(),
        email: travellerEmail.trim(),
      })
    );

    dispatch(bookingSubmitted());
  }

  function handleLogin(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (loginName.trim() && loginEmail.trim()) {
      login(loginName.trim(), loginEmail.trim());
      setLoginName("");
      setLoginEmail("");
    }
  }

  const isBookingSubmitting = bookingStatus === "submitting";
  return (
    <div className="min-h-screen bg-[#f7f8f5] text-slate-800">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#home" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Compass size={23} />
            </span>

            <span>
              <span className="block text-lg font-extrabold tracking-tight">
                Rwanda Explorer
              </span>
              <span className="block text-xs font-medium text-slate-500">
                Discover the Land of a Thousand Hills
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-semibold md:flex">
            <a className="hover:text-emerald-700" href="#destinations">
              Destinations
            </a>
            <a className="hover:text-emerald-700" href="#itinerary">
              My itinerary
            </a>
            <a className="hover:text-emerald-700" href="#budget-planner">
              Budget
            </a>
            <a className="hover:text-emerald-700" href="#booking">
              Booking
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <span className="text-sm font-semibold text-slate-600">
                  Hello, {user.name}
                </span>

                <AppButton
                  type="button"
                  variant="secondary"
                  onClick={logout}
                  className="border border-slate-300 text-sm font-semibold"
                >
                  Log out
                </AppButton>
              </>
            ) : (
              <a
                href="#account"
                className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Get started
              </a>
            )}
          </div>

          <button
            type="button"
            className="rounded-lg p-2 hover:bg-slate-100 md:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="flex flex-col gap-4 border-t border-slate-200 bg-white px-5 py-5 text-sm font-semibold md:hidden">
            <a onClick={() => setMobileMenuOpen(false)} href="#destinations">
              Destinations
            </a>
            <a onClick={() => setMobileMenuOpen(false)} href="#itinerary">
              My itinerary
            </a>
            <a onClick={() => setMobileMenuOpen(false)} href="#budget-planner">
              Budget
            </a>
            <a onClick={() => setMobileMenuOpen(false)} href="#booking">
              Booking
            </a>
            <a onClick={() => setMobileMenuOpen(false)} href="#account">
              Account
            </a>
          </nav>
        )}
      </header>

      <main>
        <section
          id="home"
          className="relative overflow-hidden bg-emerald-950 text-white"
        >
          <div className="absolute inset-0 opacity-25">
            <img
              src={heroImg}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>

          <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-20 md:grid-cols-2 md:items-center md:py-28 lg:px-8">
            <div>
              <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest">
                <MapPin size={14} />
                Your journey starts here
              </span>

              <h1 className="max-w-xl text-4xl font-extrabold leading-tight md:text-6xl">
                Explore Rwanda, one adventure at a time.
              </h1>

              <p className="mt-6 max-w-lg text-base leading-7 text-emerald-50/85 md:text-lg">
                Discover beautiful destinations, plan your activities, manage
                your travel budget, and prepare your next unforgettable trip.
              </p>

              <a
                href="#destinations"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 font-bold text-emerald-950 transition hover:bg-amber-300"
              >
                Explore destinations <ArrowRight size={18} />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur">
                <MapPin className="mb-4 text-amber-300" size={27} />
                <p className="text-3xl font-extrabold">
                  {destinations.length}
                </p>
                <p className="mt-1 text-sm text-emerald-50/80">
                  Destinations to explore
                </p>
              </div>

              <div className="mt-10 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur">
                <CalendarDays className="mb-4 text-amber-300" size={27} />
                <p className="text-3xl font-extrabold">
                  {activities.length}
                </p>
                <p className="mt-1 text-sm text-emerald-50/80">
                  Planned activities
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="destinations"
          className="mx-auto max-w-7xl px-5 py-16 lg:px-8"
        >
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
                Find your next adventure
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
                Explore destinations
              </h2>
              <p className="mt-2 text-slate-500">
                Discover places worth visiting across Rwanda.
              </p>
            </div>

            <div className="relative w-full md:max-w-sm">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={19}
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search destinations..."
                aria-label="Search destinations"
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="mb-8 flex flex-wrap gap-2">
            {types.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                aria-pressed={selectedType === type}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  selectedType === type
                    ? "bg-emerald-700 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-600 hover:text-emerald-700"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {isLoading && (
            <div className="flex items-center justify-center gap-3 py-16 text-emerald-700">
              <LoaderCircle className="animate-spin" />
              <span className="font-semibold">
                Loading destinations...
              </span>
            </div>
          )}

          {isError && (
            <p role="alert" className="rounded-xl bg-red-50 p-5 text-red-700">
              {error?.message ||
                "Unable to load destinations. Please try again."}
            </p>
          )}

          {!isLoading && !isError && filteredDestinations.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
              <Search className="mx-auto mb-3 text-slate-400" size={30} />
              <h3 className="font-bold">No destinations found</h3>
              <p className="mt-1 text-sm text-slate-500">
                Try another search term or category.
              </p>
            </div>
          )}

          {!isLoading && !isError && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDestinations.map((destination) => {
                const alreadyAdded = activities.some(
                  (activity) => activity.title === destination.name
                );

                return (
                  <article
                    key={destination.id}
                    className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative h-52 overflow-hidden bg-slate-200">
                      <img
                        src={destination.image}
                        alt={destination.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 shadow">
                        {destination.type}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-xl font-extrabold">
                          {destination.name}
                        </h3>
                        <span className="text-xs font-semibold text-slate-500">
                          {destination.region}
                        </span>
                      </div>

                      <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">
                        {destination.description}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-xs text-slate-400">
                            Estimated cost
                          </p>
                          <p className="font-extrabold text-emerald-800">
                            {formatRwf(destination.cost)}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => addToItinerary(destination)}
                          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                          {alreadyAdded ? (
                            <>
                              <CheckCircle2 size={16} /> Added
                            </>
                          ) : (
                            <>
                              <Plus size={17} /> Add trip
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section id="itinerary" className="bg-white py-16">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
            <div>
              <div className="mb-7">
                <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
                  Your travel plan
                </p>
                <h2 className="mt-2 text-3xl font-extrabold">
                  My itinerary
                </h2>
                <p className="mt-2 text-slate-500">
                  Organize the destinations you want to visit.
                </p>
              </div>

              {activities.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                  <CalendarDays
                    className="mx-auto mb-4 text-slate-400"
                    size={34}
                  />
                  <h3 className="font-bold">
                    Your itinerary is empty
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Add destinations above to start planning your trip.
                  </p>
                  <a
                    href="#destinations"
                    className="mt-5 inline-flex items-center gap-2 font-bold text-emerald-700"
                  >
                    Browse destinations <ArrowRight size={16} />
                  </a>
                </div>
              ) : (
                <div className="space-y-3">
                  {activities.map((activity, index) => (
                    <div
                      key={activity.id}
                      className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 font-bold text-emerald-800">
                        {index + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-bold">
                          {activity.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {formatRwf(activity.cost)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          dispatch(activityRemoved(activity.id))
                        }
                        aria-label={`Remove ${activity.title} from itinerary`}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              id="budget-planner"
              className="h-fit rounded-2xl bg-emerald-950 p-6 text-white md:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-white/10 p-3">
                  <Wallet className="text-amber-300" size={24} />
                </span>
                <div>
                  <p className="text-sm text-emerald-100/70">
                    Your travel finances
                  </p>
                  <h2 className="text-2xl font-extrabold">
                    Budget planner
                  </h2>
                </div>
              </div>

              <form onSubmit={handleBudgetSubmit} className="mt-7">
                <label
                  htmlFor="budget"
                  className="mb-2 block text-sm font-semibold text-emerald-100"
                >
                  Set your total budget (RWF)
                </label>

                <div className="flex gap-2">
                  <input
                    id="budget"
                    type="number"
                    min="0"
                    value={budgetInput}
                    onChange={(event) =>
                      setBudgetInput(event.target.value)
                    }
                    className="min-w-0 flex-1 rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white outline-none placeholder:text-white/40 focus:border-amber-300"
                  />

                  <button
                    type="submit"
                    className="rounded-lg bg-amber-400 px-4 py-3 font-bold text-emerald-950 hover:bg-amber-300"
                  >
                    Update
                  </button>
                </div>
              </form>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-xs text-emerald-100/70">
                    Total budget
                  </p>
                  <p className="mt-2 text-lg font-extrabold">
                    {formatRwf(totalBudget)}
                  </p>
                </div>

                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-xs text-emerald-100/70">
                    Planned cost
                  </p>
                  <p className="mt-2 text-lg font-extrabold">
                    {formatRwf(spent)}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-emerald-100/80">
                    Budget used
                  </span>
                  <span className="font-bold">
                    {Math.round(budgetProgress)}%
                  </span>
                </div>

                <div
                  className="h-3 overflow-hidden rounded-full bg-white/15"
                  role="progressbar"
                  aria-label="Budget used"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(budgetProgress)}
                >
                  <div
                    className={`h-full rounded-full transition-all ${
                      overBudget ? "bg-red-400" : "bg-amber-400"
                    }`}
                    style={{ width: `${budgetProgress}%` }}
                  />
                </div>
              </div>

              <div className="mt-6 border-t border-white/15 pt-5">
                <p className="text-sm text-emerald-100/70">
                  {overBudget
                    ? "You are over budget by"
                    : "Remaining budget"}
                </p>

                <p
                  className={`mt-1 text-3xl font-extrabold ${
                    overBudget ? "text-red-300" : "text-amber-300"
                  }`}
                >
                  {formatRwf(Math.abs(remaining))}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="booking"
          className="mx-auto max-w-7xl px-5 py-16 lg:px-8"
        >
          <div className="grid gap-10 md:grid-cols-2 md:items-start">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
                Ready for your journey?
              </p>
              <h2 className="mt-2 text-3xl font-extrabold">
                Prepare your booking
              </h2>
              <p className="mt-3 max-w-lg leading-7 text-slate-500">
                Enter your traveller details to submit your planned itinerary.
                You need at least one destination in your itinerary.
              </p>

              <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Trip summary</span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                    {activities.length} destinations
                  </span>
                </div>

                <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 text-sm">
                  <span className="text-slate-500">
                    Estimated total
                  </span>
                  <span className="font-extrabold">
                    {formatRwf(spent)}
                  </span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleBookingSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
            >
              <div className="mb-6 flex items-center gap-3">
                <span className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <UserRound size={23} />
                </span>

                <div>
                  <h3 className="text-xl font-extrabold">
                    Traveller details
                  </h3>
                  <p className="text-sm text-slate-500">
                    Who is going on this trip?
                  </p>
                </div>
              </div>

              <label
                htmlFor="travellerName"
                className="mb-2 block text-sm font-semibold"
              >
                Full name
              </label>

              <input
                id="travellerName"
                type="text"
                required
                value={travellerName}
                onChange={(event) =>
                  setTravellerName(event.target.value)
                }
                placeholder="Enter your full name"
                className="mb-5 w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-emerald-600"
              />

              <label
                htmlFor="travellerEmail"
                className="mb-2 block text-sm font-semibold"
              >
                Email address
              </label>

              <input
                id="travellerEmail"
                type="email"
                required
                value={travellerEmail}
                onChange={(event) =>
                  setTravellerEmail(event.target.value)
                }
                placeholder="you@example.com"
                className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-emerald-600"
              />

              <button
                type="submit"
                disabled={activities.length === 0 || isBookingSubmitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3.5 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isBookingSubmitting ? (
                  <>
                    <LoaderCircle className="animate-spin" size={18} />
                    Submitting booking...
                  </>
                ) : (
                  <>
                    Submit booking <ArrowRight size={18} />
                  </>
                )}
              </button>

              <div className="mt-4" aria-live="polite">
                {bookingStatus === "succeeded" && (
                  <p className="rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
                    Booking submitted successfully! Reference:{" "}
                    {bookingReference}
                  </p>
                )}

                {bookingStatus === "failed" && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                  >
                    {booking.error}
                  </p>
                )}
              </div>
            </form>
          </div>
        </section>

        <section
          id="account"
          className="border-t border-slate-200 bg-white py-12"
        >
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            {user ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold">
                    Welcome, {user.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {user.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold hover:bg-slate-50"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="grid gap-8 md:grid-cols-2 md:items-center">
                <div>
                  <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
                    Your explorer profile
                  </p>
                  <h2 className="mt-2 text-2xl font-extrabold">
                    Welcome to Rwanda Explorer
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Enter your details to create a simple local profile for
                    this planning session.
                  </p>
                </div>

                <form
                  onSubmit={handleLogin}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  <input
                    aria-label="Your name"
                    required
                    value={loginName}
                    onChange={(event) =>
                      setLoginName(event.target.value)
                    }
                    placeholder="Your name"
                    className="rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-emerald-600"
                  />

                  <input
                    aria-label="Your email"
                    required
                    type="email"
                    value={loginEmail}
                    onChange={(event) =>
                      setLoginEmail(event.target.value)
                    }
                    placeholder="Email address"
                    className="rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-emerald-600"
                  />

                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-700 px-4 py-3 font-bold text-white hover:bg-emerald-800 sm:col-span-2"
                  >
                    Create local profile
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-emerald-950 px-5 py-7 text-center text-sm text-emerald-100/70">
        <p>
          (c) 2026 Rwanda Explorer Trips. Discover more. Travel further.
        </p>
      </footer>
    </div>
  );
}

export default App;

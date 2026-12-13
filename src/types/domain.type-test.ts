import type {
  Destination,
  DestinationType,
  Region,
  DestinationSummary,
  TravellerUpdate,
  BookingStatus,
} from "./domain";

// Valid examples
const validType: DestinationType = "Nature";
const validRegion: Region = "Northern";
const validStatus: BookingStatus = "idle";

const validUpdate: TravellerUpdate = {
  name: "Flavia",
};

// @ts-expect-error Invalid destination category
const invalidType: DestinationType = "Mountain";

// @ts-expect-error Invalid region
const invalidRegion: Region = "Northwest";

// @ts-expect-error Invalid booking status
const invalidStatus: BookingStatus = "completed";

const invalidDestination: Destination = {
  id: 1,
  name: "Kigali",
  type: "City",
  region: "Central",
  description: "A city destination",
  // @ts-expect-error Destination cost must be a number
  cost: "15000",
  image: "https://example.com/kigali.jpg",
};

const invalidUpdate: TravellerUpdate = {
  name: "Flavia",
  // @ts-expect-error TravellerUpdate does not allow an age property
  age: 24,
};

declare const summary: DestinationSummary;

// @ts-expect-error DestinationSummary does not include description
summary.description;

void [
  validType,
  validRegion,
  validStatus,
  validUpdate,
  invalidType,
  invalidRegion,
  invalidStatus,
  invalidDestination,
  invalidUpdate,
];

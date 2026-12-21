export const INTEREST_OPTIONS = [
  { id: "adventure", title: "Adventure", image: "/images/adventure.jpg" },
  { id: "beaches", title: "Beaches", image: "/images/beaches.jpg" },
  { id: "culture", title: "Culture", image: "/images/culture.jpg" },
  { id: "food", title: "Food", image: "/images/food.jpg" },
  { id: "nature", title: "Nature", image: "/images/nature.jpg" },
  { id: "nightlife", title: "Nightlife", image: "/images/nightlife.jpg" },
  { id: "mountains", title: "Mountains", image: "/images/mountains.jpg" },
  { id: "road-trips", title: "Road Trips", image: "/images/roadtrips.jpg" },
] as const;

export const WEATHER_OPTIONS = [
  "Warm",
  "Pleasant",
  "Mild",
  "Cold",
  "Tropical",
] as const;

export const GROUP_SIZE_OPTIONS = [3, 5, 7, 8] as const;

export const CONTINENT_OPTIONS = [
  "Asia",
  "Europe",
  "North America",
  "South America",
  "Africa",
  "Oceania",
] as const;

export const TIME_ZONE_OPTIONS = [
  "GMT+9",
  "GMT+8",
  "GMT+5:30",
  "GMT+2",
  "GMT+0",
  "GMT-5",
  "GMT-6",
] as const;

export const KYC_DOC_OPTIONS = [
  { value: "PASSPORT", label: "Passport" },
  { value: "LICENSE", label: "Driver's License" },
  { value: "AADHAR", label: "Aadhar Card" },
] as const;

export const HERO_SLIDES = [
  {
    src: "/images/afterSplash.png",
    alt: "Travelers exploring coastal cliffs together",
    caption: "Match with small cohorts who share your travel pace",
  },
  {
    src: "/images/afterSplash2.png",
    alt: "Friends sharing a sunset dinner abroad",
    caption: "Split stays, tours, and transfers to travel for less",
  },
  {
    src: "/images/afterSplash3.png",
    alt: "Group hiking through scenic mountain valleys",
    caption: "Bond in group chat and vote on itinerary stops before takeoff",
  },
] as const;

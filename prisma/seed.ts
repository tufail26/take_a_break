import { PrismaClient, CohortRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DESTINATIONS = [
  {
    slug: "indonesia",
    name: "Bali, Indonesia",
    country: "Indonesia",
    countryCode: "ID",
    continent: "Asia",
    season: "Summer Season",
    weather: "Warm",
    timeZone: "GMT+8",
    startingPriceCents: 129900,
    baseMatchScore: 98,
    groupMax: 5,
    tags: ["Beaches", "Hiking", "Nightlife", "Surfing"],
    description:
      "Volcanic ridges, surf breaks, rice terraces, and lively night markets — ideal for small crews blending adventure and downtime.",
    imageUrl: "/images/bali.jpg",
  },
  {
    slug: "greece",
    name: "Santorini, Greece",
    country: "Greece",
    countryCode: "GR",
    continent: "Europe",
    season: "Spring Season",
    weather: "Mild",
    timeZone: "GMT+2",
    startingPriceCents: 219900,
    baseMatchScore: 95,
    groupMax: 3,
    tags: ["Sightseeing", "Cuisine", "Culture", "Photography"],
    description:
      "Clifftop whitewashed villages, volcanic vineyards, and Aegean sailing routes built for slow evenings and shared dinners.",
    imageUrl: "/images/santoriniSailing.png",
  },
  {
    slug: "costa-rica",
    name: "Costa Rica",
    country: "Costa Rica",
    countryCode: "CR",
    continent: "North America",
    season: "Green Season",
    weather: "Warm",
    timeZone: "GMT-6",
    startingPriceCents: 159900,
    baseMatchScore: 92,
    groupMax: 7,
    tags: ["Adventure", "Surfing", "Nature", "Wildlife"],
    description:
      "Cloud forests, Pacific surf towns, and eco-lodges perfect for travelers who want active mornings and restorative retreats.",
    imageUrl: "/images/costaricaYoga.png",
  },
  {
    slug: "japan",
    name: "Kyoto, Japan",
    country: "Japan",
    countryCode: "JP",
    continent: "Asia",
    season: "Autumn Season",
    weather: "Mild",
    timeZone: "GMT+9",
    startingPriceCents: 189900,
    baseMatchScore: 90,
    groupMax: 4,
    tags: ["Temples", "Culture", "Food", "Nightlife"],
    description:
      "Lantern-lit alleys, world-class street food, serene gardens, and neon tech hubs connected by bullet trains.",
    imageUrl: "/images/kyoto.png",
  },
  {
    slug: "india",
    name: "India",
    country: "India",
    countryCode: "IN",
    continent: "Asia",
    season: "Winter Season",
    weather: "Pleasant",
    timeZone: "GMT+5:30",
    startingPriceCents: 89900,
    baseMatchScore: 88,
    groupMax: 6,
    tags: ["Mountains", "Beaches", "Nature", "Culture"],
    description:
      "From Goa coastlines and misty Chikmagalur coffee estates to snow-dusted Himalayan peaks in Manali.",
    imageUrl: "/images/india.jpg",
  },
];

interface SeedTraveler {
  key: string;
  name: string;
  email: string;
  homeCity: string;
  country: string;
  bio: string;
  interests: string[];
}

const TRAVELERS: SeedTraveler[] = [
  { key: "emma", name: "Emma Watson-Lee", email: "emma@seed.takeabreak.local", homeCity: "Sydney", country: "Australia", bio: "Coastal hiker, amateur film photographer, and early-morning coffee hunter.", interests: ["Adventure", "Beaches", "Nature"] },
  { key: "sophie", name: "Sophie Bakker", email: "sophie@seed.takeabreak.local", homeCity: "Amsterdam", country: "Netherlands", bio: "Product designer chasing warm swells and local vegetarian kitchens.", interests: ["Beaches", "Culture", "Food"] },
  { key: "arjun", name: "Arjun Mehta", email: "arjun@seed.takeabreak.local", homeCity: "Mumbai", country: "India", bio: "Weekend trekker and scuba enthusiast who loves spontaneous road trips.", interests: ["Adventure", "Mountains", "Road Trips"] },
  { key: "dina", name: "Dina Kartika", email: "dina@seed.takeabreak.local", homeCity: "Jakarta", country: "Indonesia", bio: "Street food blogger ready to show everyone the best hidden warungs.", interests: ["Food", "Culture", "Nightlife"] },
  { key: "mark", name: "Mark Reynolds", email: "mark@seed.takeabreak.local", homeCity: "Austin", country: "USA", bio: "Remote engineer traveling slow across Southeast Asia.", interests: ["Food", "Nightlife", "Adventure"] },
  { key: "yuki", name: "Yuki Tanaka", email: "yuki@seed.takeabreak.local", homeCity: "Yokohama", country: "Japan", bio: "Architecture fan who collects museum stamps and vinyl records.", interests: ["Culture", "Food", "Nature"] },
  { key: "leo", name: "Leo Silva", email: "leo@seed.takeabreak.local", homeCity: "São Paulo", country: "Brazil", bio: "Live music lover, runner, and social trip planner.", interests: ["Nightlife", "Adventure", "Beaches"] },
  { key: "maya", name: "Maya Patel", email: "maya@seed.takeabreak.local", homeCity: "Byron Bay", country: "Australia", bio: "Surf instructor and sunset chaser looking for ocean crews.", interests: ["Beaches", "Adventure", "Nature"] },
  { key: "jack", name: "Jack Dawson", email: "jack@seed.takeabreak.local", homeCity: "San Diego", country: "USA", bio: "Longboarder who packs light and wakes up for dawn patrol.", interests: ["Beaches", "Road Trips", "Food"] },
  { key: "sara", name: "Sara Nair", email: "sara@seed.takeabreak.local", homeCity: "Bengaluru", country: "India", bio: "Yoga teacher and mindful traveler exploring wellness retreats.", interests: ["Nature", "Culture", "Food"] },
  { key: "emily", name: "Emily Clark", email: "emily@seed.takeabreak.local", homeCity: "London", country: "UK", bio: "Editorial writer who travels for local rituals and calm mornings.", interests: ["Culture", "Nature", "Food"] },
  { key: "lucas", name: "Lucas Moreau", email: "lucas@seed.takeabreak.local", homeCity: "Lyon", country: "France", bio: "Trail runner and espresso purist.", interests: ["Mountains", "Food", "Nature"] },
  { key: "anna", name: "Anna Weber", email: "anna@seed.takeabreak.local", homeCity: "Munich", country: "Germany", bio: "Botanist and slow-travel enthusiast.", interests: ["Nature", "Mountains", "Culture"] },
  { key: "ben", name: "Ben Carter", email: "ben@seed.takeabreak.local", homeCity: "Denver", country: "USA", bio: "Physical therapist combining mountain sports with coastal recovery.", interests: ["Mountains", "Adventure", "Nature"] },
  { key: "kenji", name: "Kenji Sato", email: "kenji@seed.takeabreak.local", homeCity: "Tokyo", country: "Japan", bio: "Founder & coworking nomad who knows the best late-night ramen spots.", interests: ["Nightlife", "Food", "Culture"] },
  { key: "sophia", name: "Sophia Chen", email: "sophia@seed.takeabreak.local", homeCity: "Toronto", country: "Canada", bio: "UX researcher splitting time between cities and alpine trails.", interests: ["Culture", "Food", "Mountains"] },
  { key: "raj", name: "Raj Kulkarni", email: "raj@seed.takeabreak.local", homeCity: "Pune", country: "India", bio: "AI engineer exploring startup ecosystems around the world.", interests: ["Nightlife", "Adventure", "Culture"] },
  { key: "aiko", name: "Aiko Yamada", email: "aiko@seed.takeabreak.local", homeCity: "Kyoto", country: "Japan", bio: "Ceramicist and temple historian sharing quiet morning walks.", interests: ["Culture", "Nature", "Food"] },
  { key: "liam", name: "Liam O'Connor", email: "liam@seed.takeabreak.local", homeCity: "Dublin", country: "Ireland", bio: "Documentary photographer drawn to coastal cliffs and mountain passes.", interests: ["Culture", "Adventure", "Road Trips"] },
  { key: "nikos", name: "Nikos Papadopoulos", email: "nikos@seed.takeabreak.local", homeCity: "Athens", country: "Greece", bio: "Skipper and island cook sailing the Cyclades every spring.", interests: ["Beaches", "Adventure", "Food"] },
  { key: "maria", name: "Maria Gomez", email: "maria@seed.takeabreak.local", homeCity: "Madrid", country: "Spain", bio: "Chef-in-training obsessed with regional markets and wine.", interests: ["Food", "Culture", "Beaches"] },
  { key: "carlos", name: "Carlos Morales", email: "carlos@seed.takeabreak.local", homeCity: "San José", country: "Costa Rica", bio: "Eco-guide and wildlife tracker protecting rainforest corridors.", interests: ["Nature", "Adventure", "Mountains"] },
  { key: "kabir", name: "Kabir Verma", email: "kabir@seed.takeabreak.local", homeCity: "Delhi", country: "India", bio: "DJ and beach camper chasing coastal sunsets in Goa.", interests: ["Beaches", "Nightlife", "Road Trips"] },
  { key: "ananya", name: "Ananya Rao", email: "ananya@seed.takeabreak.local", homeCity: "Hyderabad", country: "India", bio: "Coffee roaster and Western Ghats trekker.", interests: ["Nature", "Food", "Mountains"] },
  { key: "rohan", name: "Rohan Desai", email: "rohan@seed.takeabreak.local", homeCity: "Ahmedabad", country: "India", bio: "Snowboarder and astrophotographer happiest above 3,000 meters.", interests: ["Mountains", "Adventure", "Road Trips"] },
  { key: "meera", name: "Meera Menon", email: "meera@seed.takeabreak.local", homeCity: "Kochi", country: "India", bio: "Sustainability architect planning low-impact group retreats.", interests: ["Nature", "Culture", "Beaches"] },
  { key: "nina", name: "Nina Lindqvist", email: "nina@seed.takeabreak.local", homeCity: "Stockholm", country: "Sweden", bio: "Ski mountaineer exploring the Indian Himalayas for the first time.", interests: ["Mountains", "Adventure", "Nature"] },
];

const COHORTS = [
  // Indonesia
  {
    slug: "bali-adventure-squad",
    destinationSlug: "indonesia",
    title: "Bali Adventure Squad",
    locationLabel: "Bali, Indonesia",
    description: "Sunrise volcano treks, surf sessions in Canggu, and cliffside photography spots with an energetic small crew.",
    imageUrl: "/images/baliAdventure.png",
    travelStart: "2027-05-05",
    travelEnd: "2027-05-12",
    signupCutoff: "2027-04-15",
    capacity: 6,
    priceCents: 129900,
    offerText: "Group discount: save 15% when 5+ join",
    tags: ["Hiking", "Surfing", "Photography"],
    sharedInterests: ["Hiking", "Surfing", "Photography"],
    perks: ["Free guided sunrise trek", "Welcome sunset drinks", "Airport group transfer"],
    memberKeys: ["emma", "sophie", "arjun"],
    itinerary: [
      { dayNumber: 1, title: "Beach Games & Welcome Dinner", description: "Check in to our Canggu villa, icebreaker sunset session on Batu Bolong beach, and seafood grill." },
      { dayNumber: 2, title: "Temple Run & Rice Terraces", description: "Morning drive through Jatiluwih rice terraces followed by Tanah Lot golden-hour shoot." },
      { dayNumber: 3, title: "Surfing Lessons & Bonfire", description: "Small-group coaching with local instructors and evening acoustic hangout." },
    ],
    pollQuestion: "Which day-4 excursion should we lock in?",
    pollOptions: ["Mount Batur Sunrise Hike", "Nusa Penida Day Boat", "Uluwatu Cliffside Chill"],
  },
  {
    slug: "jakarta-city-explorers",
    destinationSlug: "indonesia",
    title: "Jakarta City Explorers",
    locationLabel: "Jakarta, Indonesia",
    description: "Dive into Indonesia's bustling capital with guided street food crawls, heritage museums, and rooftop nights.",
    imageUrl: "/images/jakarta.png",
    travelStart: "2027-05-18",
    travelEnd: "2027-05-24",
    signupCutoff: "2027-04-28",
    capacity: 8,
    priceCents: 99900,
    offerText: "Early bird discount until March",
    tags: ["Food", "Culture", "Nightlife"],
    sharedInterests: ["Food", "Culture", "Nightlife"],
    perks: ["Preloaded MRT & TransJakarta pass", "Discounted museum entries", "Curated street food map"],
    memberKeys: ["dina", "mark", "yuki", "leo"],
    itinerary: [
      { dayNumber: 1, title: "Street Food Tour", description: "Sample sate, soto Betawi, and martabak across Sabang and Menteng." },
      { dayNumber: 2, title: "Kota Tua & Museums", description: "Explore Dutch colonial squares, Fatahillah Square, and contemporary galleries." },
      { dayNumber: 3, title: "Night Market & Rooftop", description: "Local craft market walk ending with skyline views in SCBD." },
    ],
    pollQuestion: "First dinner vibe?",
    pollOptions: ["Jalan Sabang Street Stalls", "Modern Indonesian Tasting", "Seafood Night Market"],
  },
  {
    slug: "lombok-surf-tribe",
    destinationSlug: "indonesia",
    title: "Lombok Surf Tribe",
    locationLabel: "Lombok, Indonesia",
    description: "Uncrowded reefs, turquoise coves, and laid-back beach camp energy just east of Bali.",
    imageUrl: "/images/lombok.png",
    travelStart: "2027-06-01",
    travelEnd: "2027-06-07",
    signupCutoff: "2027-05-10",
    capacity: 5,
    priceCents: 119900,
    offerText: "Free surfboard rental included",
    tags: ["Surfing", "Beaches", "Adventure"],
    sharedInterests: ["Surfing", "Beaches", "Adventure"],
    perks: ["Daily surfboard rental", "Guided boat access to breaks", "Beach bonfire night"],
    memberKeys: ["maya", "jack"],
    itinerary: [
      { dayNumber: 1, title: "Surf Camp Orientation", description: "Warm-up paddle at Selong Belanak with video feedback." },
      { dayNumber: 2, title: "Island Hopping", description: "Boat trip to Gili Air for snorkeling and reef drifts." },
      { dayNumber: 3, title: "Sunset Cruise", description: "Coastal cruise from Kuta Lombok with dinner aboard." },
    ],
    pollQuestion: "Preferred morning session?",
    pollOptions: ["5:30am Dawn Patrol Surf", "Slow Beach Yoga + Late Surf", "Coastal Scooter Explore"],
  },
  {
    slug: "ubud-wellness-retreat",
    destinationSlug: "indonesia",
    title: "Ubud Wellness Retreat",
    locationLabel: "Ubud, Indonesia",
    description: "Slow mornings in jungle pavilions, sound baths, herbal workshops, and restorative spa sessions.",
    imageUrl: "/images/ubud.png",
    travelStart: "2027-06-15",
    travelEnd: "2027-06-22",
    signupCutoff: "2027-05-25",
    capacity: 7,
    priceCents: 139900,
    offerText: "Complimentary 90-min spa voucher",
    tags: ["Yoga", "Wellness", "Nature"],
    sharedInterests: ["Yoga", "Wellness", "Nature"],
    perks: ["Balinese massage session", "Daily organic cold-pressed juice", "Yoga shala access"],
    memberKeys: ["sara", "emily", "lucas", "anna", "ben"],
    itinerary: [
      { dayNumber: 1, title: "Yoga & Breathwork", description: "Arrival circle overlooking the Ayung river valley." },
      { dayNumber: 2, title: "Meditation Walk", description: "Quiet morning walk on Campuhan Ridge followed by herbal lunch." },
      { dayNumber: 3, title: "Spa & Sound Bath", description: "Full recovery day ending with crystal bowl sound healing." },
    ],
    pollQuestion: "Optional afternoon workshop?",
    pollOptions: ["Balinese Cooking Class", "Natural Dyeing Studio", "Sacred Water Temple Visit"],
  },
  // Japan
  {
    slug: "tokyo-tech-nomads",
    destinationSlug: "japan",
    title: "Tokyo Tech Nomads",
    locationLabel: "Tokyo, Japan",
    description: "A week for builders, designers, and remote workers mixing Shibuya coworking with late-night izakayas.",
    imageUrl: "/images/tokyoTech.png",
    travelStart: "2027-09-10",
    travelEnd: "2027-09-17",
    signupCutoff: "2027-08-20",
    capacity: 6,
    priceCents: 199900,
    offerText: "Coworking pass included",
    tags: ["Coworking", "Tech", "Nightlife"],
    sharedInterests: ["Coworking", "Tech", "Nightlife"],
    perks: ["7-day Shibuya coworking pass", "Suica transit card loaded", "Founder mixer invite"],
    memberKeys: ["kenji", "sophia", "raj"],
    itinerary: [
      { dayNumber: 1, title: "Startup Hub Tour", description: "Visits to Shibuya & Roppongi workspaces plus group demo night." },
      { dayNumber: 2, title: "Tech Meetups & Ramen", description: "Evening design/engineering lightning talks followed by Shinjuku ramen crawl." },
      { dayNumber: 3, title: "Karaoke & Arcade Night", description: "Akihabara retro gaming and private karaoke booth." },
    ],
    pollQuestion: "Which neighborhood should we base our coworking days in?",
    pollOptions: ["Shibuya", "Nakameguro", "Shinjuku"],
  },
  {
    slug: "kyoto-temple-walkers",
    destinationSlug: "japan",
    title: "Kyoto Temple Walkers",
    locationLabel: "Kyoto, Japan",
    description: "Beat the midday crowds with dawn shrine walks, traditional tea ceremonies, and maple-lined paths.",
    imageUrl: "/images/kyoto.png",
    travelStart: "2027-10-05",
    travelEnd: "2027-10-12",
    signupCutoff: "2027-09-12",
    capacity: 8,
    priceCents: 189900,
    offerText: "Cultural heritage pass included",
    tags: ["Culture", "Temples", "History"],
    sharedInterests: ["Culture", "Temples", "History"],
    perks: ["Discounted heritage entries", "Private matcha tea ceremony", "Optional kimono rental"],
    memberKeys: ["aiko", "liam", "sophia", "anna"],
    itinerary: [
      { dayNumber: 1, title: "Dawn Temple Tour", description: "Quiet sunrise walk through Fushimi Inari and Kiyomizu-dera." },
      { dayNumber: 2, title: "Tea Ceremony", description: "Guided Uji matcha ceremony and zen garden sketching." },
      { dayNumber: 3, title: "Gion & Arashiyama", description: "Bamboo grove morning and lantern-lit evening walk." },
    ],
    pollQuestion: "Day trip vote?",
    pollOptions: ["Nara Deer Park & Todai-ji", "Uji Tea Farms", "Kurama Mountain Hike"],
  },
  {
    slug: "osaka-foodies",
    destinationSlug: "japan",
    title: "Osaka Foodies",
    locationLabel: "Osaka, Japan",
    description: "Eat your way through Japan's kitchen with local market chefs, takoyaki battles, and izakaya alleys.",
    imageUrl: "/images/osaka.png",
    travelStart: "2027-10-22",
    travelEnd: "2027-10-29",
    signupCutoff: "2027-10-01",
    capacity: 5,
    priceCents: 179900,
    offerText: "Guided Kuromon food tour included",
    tags: ["Cuisine", "Food", "Markets"],
    sharedInterests: ["Food", "Culture", "Nightlife"],
    perks: ["Kuromon tasting credits", "Home-style ramen class", "Knife-district guide"],
    memberKeys: ["yuki", "dina"],
    itinerary: [
      { dayNumber: 1, title: "Dotonbori Night Crawl", description: "Five iconic street dishes along the neon canal." },
      { dayNumber: 2, title: "Cooking Class", description: "Hands-on okonomiyaki & gyoza workshop with a local chef." },
      { dayNumber: 3, title: "Market Visit", description: "Early stroll through Kuromon Ichiba and coffee roasters." },
    ],
    pollQuestion: "Must-try specialty?",
    pollOptions: ["Kobe Beef Teppanyaki", "Omakase Sushi", "Vegan Temple Cuisine"],
  },
  {
    slug: "hokkaido-snow-seekers",
    destinationSlug: "japan",
    title: "Hokkaido Snow Seekers",
    locationLabel: "Sapporo & Niseko, Japan",
    description: "Chase legendary powder days by morning and soak in steaming outdoor onsens after sunset.",
    imageUrl: "/images/hokkaido.png",
    travelStart: "2027-12-08",
    travelEnd: "2027-12-15",
    signupCutoff: "2027-11-10",
    capacity: 7,
    priceCents: 229900,
    offerText: "Lift pass group discount",
    tags: ["Skiing", "Mountains", "Adventure"],
    sharedInterests: ["Mountains", "Adventure", "Food"],
    perks: ["Discounted 4-day lift pass", "Gear rental coordination", "Private onsen night"],
    memberKeys: ["rohan", "nina", "ben"],
    itinerary: [
      { dayNumber: 1, title: "Warm-Up Runs & Gear Fit", description: "Pick up rentals and take afternoon cruiser laps." },
      { dayNumber: 2, title: "Snowboard & Ski Park", description: "Split into skill-level groups for guided off-piste runs." },
      { dayNumber: 3, title: "Hot Springs & Soup Curry", description: "Recovery soak followed by Sapporo's famous soup curry." },
    ],
    pollQuestion: "Rest day activity?",
    pollOptions: ["Otaru Canal Day Trip", "Snowshoeing Forest Walk", "Sapporo Beer Museum"],
  },
  // Greece
  {
    slug: "santorini-sunset-chasers",
    destinationSlug: "greece",
    title: "Santorini Sunset Chasers",
    locationLabel: "Santorini, Greece",
    description: "Golden-hour caldera walks, volcanic winery flights, and curated photo spots away from cruise crowds.",
    imageUrl: "/images/santoriniSunset.png",
    travelStart: "2027-04-12",
    travelEnd: "2027-04-19",
    signupCutoff: "2027-03-22",
    capacity: 8,
    priceCents: 219900,
    offerText: "Vineyard wine tasting included",
    tags: ["Photography", "Culture", "Food"],
    sharedInterests: ["Photography", "Culture", "Food"],
    perks: ["Boutique wine tour", "Caldera photo walk", "Transfers from JTR airport"],
    memberKeys: ["sophia", "liam", "maria", "emma"],
    itinerary: [
      { dayNumber: 1, title: "Oia Sunset Walk", description: "Beat the viewpoint rush with our hidden terrace reservation." },
      { dayNumber: 2, title: "Volcanic Wine Tasting", description: "Tour three family vineyards pouring crisp Assyrtiko." },
      { dayNumber: 3, title: "Fira to Oia Hike", description: "Scenic 10km cliffside trail with coastal cafe stops." },
    ],
    pollQuestion: "Preferred sunset dinner spot?",
    pollOptions: ["Ammoudi Bay Seafood", "Pyrgos Village Rooftop", "Imerovigli Terrace"],
  },
  {
    slug: "santorini-sailors",
    destinationSlug: "greece",
    title: "Santorini Sailors",
    locationLabel: "Santorini, Greece",
    description: "Catamaran days anchored in turquoise volcanic bays, cliff jumping, and open-sea BBQ dinners.",
    imageUrl: "/images/santoriniSailing.png",
    travelStart: "2027-05-03",
    travelEnd: "2027-05-10",
    signupCutoff: "2027-04-12",
    capacity: 6,
    priceCents: 239900,
    offerText: "Intro sailing lesson included",
    tags: ["Sailing", "Adventure", "Beaches"],
    sharedInterests: ["Beaches", "Adventure", "Food"],
    perks: ["Snorkel & sailing gear", "Onboard Greek BBQ", "Hot springs mooring"],
    memberKeys: ["nikos", "maya", "jack"],
    itinerary: [
      { dayNumber: 1, title: "Skipper Briefing & Sail", description: "Learn the ropes while gliding past the Red and White beaches." },
      { dayNumber: 2, title: "Island Hopping", description: "Day anchor at Thirassia with swimming stops." },
      { dayNumber: 3, title: "Beach Party & BBQ", description: "Private cove grill under the Cycladic stars." },
    ],
    pollQuestion: "Extra sailing stop?",
    pollOptions: ["Ios Island Overnight", "Anafi Quiet Cove", "Extra Caldera Snorkel Day"],
  },
  {
    slug: "santorini-food-lovers",
    destinationSlug: "greece",
    title: "Santorini Food Lovers",
    locationLabel: "Santorini, Greece",
    description: "Farm-to-table cooking with island grandmothers, olive oil tastings, and candlelit village feasts.",
    imageUrl: "/images/santoriniFood.png",
    travelStart: "2027-06-01",
    travelEnd: "2027-06-07",
    signupCutoff: "2027-05-10",
    capacity: 5,
    priceCents: 209900,
    offerText: "Hands-on Greek cooking class included",
    tags: ["Cuisine", "Food", "Culture"],
    sharedInterests: ["Food", "Culture", "Photography"],
    perks: ["Digital family recipe book", "Taverna partner discounts", "Organic farm visit"],
    memberKeys: ["maria", "carlos"],
    itinerary: [
      { dayNumber: 1, title: "Greek Cooking Class", description: "Bake tomato fritters, fava, and fresh pita from scratch." },
      { dayNumber: 2, title: "Local Market & Bakery", description: "Morning harvest tour and wood-fired bread tasting." },
      { dayNumber: 3, title: "Seaside Tasting Dinner", description: "Multi-course pairing meal celebrating Aegean ingredients." },
    ],
    pollQuestion: "Which tasting add-on sounds best?",
    pollOptions: ["Artisanal Cheese Pairing", "Small-Batch Olive Oil Lab", "Local Craft Beer Flight"],
  },
  // Costa Rica
  {
    slug: "costa-rica-eco-explorers",
    destinationSlug: "costa-rica",
    title: "Costa Rica Eco Explorers",
    locationLabel: "Monteverde & Arenal, Costa Rica",
    description: "Traverse hanging bridges, spot sloths with local biologists, and unwind in volcano-heated springs.",
    imageUrl: "/images/costaricaEco.png",
    travelStart: "2027-07-10",
    travelEnd: "2027-07-17",
    signupCutoff: "2027-06-18",
    capacity: 5,
    priceCents: 159900,
    offerText: "Eco-lodge sustainability discount",
    tags: ["Wildlife", "Nature", "Adventure"],
    sharedInterests: ["Nature", "Adventure", "Mountains"],
    perks: ["Daily locally sourced breakfast", "Naturalist-guided night walk", "Eco-lodge discount"],
    memberKeys: ["carlos", "maria", "jack"],
    itinerary: [
      { dayNumber: 1, title: "Rainforest Trek", description: "Cloud forest canopy bridges and waterfall swim." },
      { dayNumber: 2, title: "Pacific Surf Stop", description: "Day transfer to catch gentle mellow waves." },
      { dayNumber: 3, title: "Wildlife Safari", description: "Early boat ride spotting monkeys, toucans, and river wildlife." },
    ],
    pollQuestion: "Volcano area activity?",
    pollOptions: ["Natural Hot Springs", "Zipline Canopy Tour", "Cacao Farm Workshop"],
  },
  {
    slug: "costa-rica-surf-camp",
    destinationSlug: "costa-rica",
    title: "Costa Rica Surf Camp",
    locationLabel: "Santa Teresa, Costa Rica",
    description: "Warm Pacific waves, sunset beach volleyball, and Pura Vida evenings with fellow ocean lovers.",
    imageUrl: "/images/costaricaSurf.png",
    travelStart: "2027-08-01",
    travelEnd: "2027-08-08",
    signupCutoff: "2027-07-10",
    capacity: 8,
    priceCents: 164900,
    offerText: "Surfboard rental included",
    tags: ["Surfing", "Beaches", "Adventure"],
    sharedInterests: ["Beaches", "Adventure", "Nightlife"],
    perks: ["Unlimited board swaps", "Two coached video sessions", "Friday beach BBQ"],
    memberKeys: ["liam", "maya", "leo", "emma", "lucas"],
    itinerary: [
      { dayNumber: 1, title: "Surf Camp Launch", description: "Board sizing, ocean safety briefing, and sunset paddle." },
      { dayNumber: 2, title: "Beach Games & Tide Pools", description: "Morning swell session followed by Mal País tide pools." },
      { dayNumber: 3, title: "Sunset Surf & BBQ", description: "Golden-hour session and wood-fired tacos on the sand." },
    ],
    pollQuestion: "Saturday night plan?",
    pollOptions: ["Bonfire Jam Session", "Live Music in Town", "Stargazing on the Beach"],
  },
  {
    slug: "costa-rica-nature-photographers",
    destinationSlug: "costa-rica",
    title: "Costa Rica Nature Photographers",
    locationLabel: "La Fortuna & Osa, Costa Rica",
    description: "Macro frogs, misty volcanoes, and peer-led editing sessions built for every camera skill level.",
    imageUrl: "/images/costaricaPhoto.png",
    travelStart: "2027-09-05",
    travelEnd: "2027-09-12",
    signupCutoff: "2027-08-14",
    capacity: 7,
    priceCents: 174900,
    offerText: "Photography workshop included",
    tags: ["Nature", "Culture", "Adventure"],
    sharedInterests: ["Nature", "Adventure", "Mountains"],
    perks: ["5 archival photo prints shipped home", "Preset & workflow guide", "Private dawn blind access"],
    memberKeys: ["emily", "arjun", "anna"],
    itinerary: [
      { dayNumber: 1, title: "Rainforest Shoot", description: "Long-exposure waterfall session and macro practice." },
      { dayNumber: 2, title: "Wildlife Photography", description: "Dawn expedition with telephoto spotting tips." },
      { dayNumber: 3, title: "Editing Workshop", description: "Afternoon Lightroom critique and group gallery night." },
    ],
    pollQuestion: "Primary lens focus?",
    pollOptions: ["Wildlife Telephoto", "Landscape & Long Exposure", "Macro Rainforest"],
  },
  {
    slug: "costa-rica-yoga-retreat",
    destinationSlug: "costa-rica",
    title: "Costa Rica Yoga Retreat",
    locationLabel: "Nosara, Costa Rica",
    description: "Reset in open-air jungle studios surrounded by howler monkeys, smoothie bowls, and unhurried surf.",
    imageUrl: "/images/costaricaYoga.png",
    travelStart: "2027-10-01",
    travelEnd: "2027-10-08",
    signupCutoff: "2027-09-08",
    capacity: 6,
    priceCents: 169900,
    offerText: "Full wellness package included",
    tags: ["Nature", "Beaches", "Adventure"],
    sharedInterests: ["Nature", "Beaches", "Food"],
    perks: ["Travel cork yoga mat", "Daily tropical smoothies", "Two guided sound baths"],
    memberKeys: ["sara", "meera", "lucas", "emily"],
    itinerary: [
      { dayNumber: 1, title: "Grounding Vinyasa", description: "Welcome flow and intention setting in the bamboo shala." },
      { dayNumber: 2, title: "Meditation & Jungle Walk", description: "Breathwork morning and waterfall picnic." },
      { dayNumber: 3, title: "Beach Yoga Sunset", description: "Restorative flow directly on Playa Guiones." },
    ],
    pollQuestion: "Morning practice style?",
    pollOptions: ["Energizing Vinyasa", "Slow Hatha + Breathwork", "Mix Both Daily"],
  },
  // India — unique authentic members and perks (fixing mobile copy-paste bug!)
  {
    slug: "goa-beach-escape",
    destinationSlug: "india",
    title: "Goa Beach Escape",
    locationLabel: "South & North Goa, India",
    description: "Portuguese lanes, quiet southern coves, seafood shacks, and sundowner music sessions along the Arabian Sea.",
    imageUrl: "/images/goaBeach.jpeg",
    travelStart: "2027-11-15",
    travelEnd: "2027-11-22",
    signupCutoff: "2027-10-25",
    capacity: 6,
    priceCents: 79900,
    offerText: "Sunset catamaran cruise included",
    tags: ["Beaches", "Nightlife", "Food"],
    sharedInterests: ["Beaches", "Nightlife", "Food"],
    perks: ["Private Mandovi sunset cruise", "Scooter rental coordination", "Fontainhas heritage food walk"],
    memberKeys: ["kabir", "meera", "arjun"],
    itinerary: [
      { dayNumber: 1, title: "Beachside Welcome Sundowner", description: "Meet at our boutique villa near Anjuna with coastal tapas and music." },
      { dayNumber: 2, title: "Dolphin Boat & Palolem Cove", description: "Early morning bay cruise followed by kayaking in calm South Goa waters." },
      { dayNumber: 3, title: "Fontainhas & Beach BBQ", description: "Latin Quarter photo walk ending with grilled catch on the shore." },
    ],
    pollQuestion: "Which vibe for day 4?",
    pollOptions: ["Spice Plantation Lunch", "Dudhsagar Waterfalls", "Quiet South Goa Beach Hop"],
  },
  {
    slug: "chikmagalur-coffee-retreat",
    destinationSlug: "india",
    title: "Chikmagalur Coffee Retreat",
    locationLabel: "Chikmagalur, Karnataka, India",
    description: "Misty Western Ghats mornings inside working coffee estates, ridge treks, and fireside Malnad feasts.",
    imageUrl: "/images/chikmagalurRetreat.jpeg",
    travelStart: "2027-12-10",
    travelEnd: "2027-12-16",
    signupCutoff: "2027-11-20",
    capacity: 5,
    priceCents: 69900,
    offerText: "Estate coffee cupping workshop included",
    tags: ["Nature", "Mountains", "Road Trips"],
    sharedInterests: ["Nature", "Mountains", "Food"],
    perks: ["250g estate single-origin roast", "Private jeep to Mullayanagiri", "Traditional Malnad dinner"],
    memberKeys: ["ananya", "sara"],
    itinerary: [
      { dayNumber: 1, title: "Coffee Plantation Tour", description: "Seed-to-cup walk through shade-grown Arabica slopes with estate hosts." },
      { dayNumber: 2, title: "Mullayanagiri Peak Trek", description: "Sunrise hike along Karnataka's highest ridge with panoramic valley fog." },
      { dayNumber: 3, title: "Bonfire & Malnad Night", description: "Waterfall dip by afternoon and cozy estate bonfire supper." },
    ],
    pollQuestion: "Add a detour on the drive back?",
    pollOptions: ["Belur & Halebidu Temples", "Baba Budangiri Viewpoint", "Extra Slow Morning at Estate"],
  },
  {
    slug: "manali-mountain-adventure",
    destinationSlug: "india",
    title: "Manali Mountain Adventure",
    locationLabel: "Manali, Himachal Pradesh, India",
    description: "Cedar forests, snow-capped Solang trails, cozy Old Manali cafes, and Himalayan adventure days.",
    imageUrl: "/images/manaliAdventure.jpeg",
    travelStart: "2027-02-12",
    travelEnd: "2027-02-19",
    signupCutoff: "2027-01-25",
    capacity: 8,
    priceCents: 89900,
    offerText: "Solang ski pass included",
    tags: ["Mountains", "Adventure", "Road Trips"],
    sharedInterests: ["Mountains", "Adventure", "Road Trips"],
    perks: ["Beginner ski pass & instructor", "Thermal layering checklist & loaners", "Himachali Dham group feast"],
    memberKeys: ["rohan", "nina", "raj", "lucas"],
    itinerary: [
      { dayNumber: 1, title: "Old Manali & Acclimatize", description: "Walk cedar groves, visit Hadimba temple, and warm up at riverside cafes." },
      { dayNumber: 2, title: "Solang Snow Sports", description: "Half-day skiing and snowboarding with optional paragliding." },
      { dayNumber: 3, title: "Atal Tunnel & Hot Springs", description: "Scenic alpine drive toward Sissu ending at Vashisht hot springs." },
    ],
    pollQuestion: "Day-4 Himalayan adventure?",
    pollOptions: ["Sethal Igloo Experience", "Hampta Pass Snow Hike", "Kasol & Chalal Day Trip"],
  },
];

async function main() {
  console.log("Seeding Take a Break PostgreSQL database...");

  // 1. Seed traveler profiles (cannot log in via credentials because passwordHash is null)
  const travelerIdMap = new Map<string, string>();
  for (const t of TRAVELERS) {
    const user = await prisma.user.upsert({
      where: { email: t.email },
      update: {
        name: t.name,
        homeCity: t.homeCity,
        country: t.country,
        bio: t.bio,
        interests: t.interests,
        isSeedTraveler: true,
      },
      create: {
        name: t.name,
        email: t.email,
        homeCity: t.homeCity,
        country: t.country,
        bio: t.bio,
        interests: t.interests,
        kycStatus: "VERIFIED",
        isSeedTraveler: true,
      },
    });
    travelerIdMap.set(t.key, user.id);
  }

  // Optional demo user account so evaluators can sign in immediately
  const demoPasswordHash = await bcrypt.hash("TakeABreakDemo2027!", 10);
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@takeabreak.app" },
    update: {},
    create: {
      name: "Alex Demo",
      email: "demo@takeabreak.app",
      passwordHash: demoPasswordHash,
      homeCity: "Bengaluru",
      country: "India",
      bio: "Testing Take a Break cohorts — looking for beach and mountain buddies!",
      interests: ["Adventure", "Beaches", "Food"],
      kycStatus: "PENDING",
      isSeedTraveler: false,
      termsAcceptedAt: new Date(),
    },
  });

  // 2. Seed destinations
  const destinationIdMap = new Map<string, string>();
  for (const d of DESTINATIONS) {
    const dest = await prisma.destination.upsert({
      where: { slug: d.slug },
      update: d,
      create: d,
    });
    destinationIdMap.set(d.slug, dest.id);
  }

  // 3. Seed cohorts, itinerary, members, sample messages, and polls
  for (const c of COHORTS) {
    const destinationId = destinationIdMap.get(c.destinationSlug);
    if (!destinationId) throw new Error(`Missing destination: ${c.destinationSlug}`);

    const cohort = await prisma.cohort.upsert({
      where: { slug: c.slug },
      update: {
        destinationId,
        title: c.title,
        locationLabel: c.locationLabel,
        description: c.description,
        imageUrl: c.imageUrl,
        travelStart: new Date(`${c.travelStart}T00:00:00Z`),
        travelEnd: new Date(`${c.travelEnd}T00:00:00Z`),
        signupCutoff: new Date(`${c.signupCutoff}T23:59:59Z`),
        capacity: c.capacity,
        priceCents: c.priceCents,
        offerText: c.offerText,
        tags: c.tags,
        sharedInterests: c.sharedInterests,
        perks: c.perks,
      },
      create: {
        slug: c.slug,
        destinationId,
        title: c.title,
        locationLabel: c.locationLabel,
        description: c.description,
        imageUrl: c.imageUrl,
        travelStart: new Date(`${c.travelStart}T00:00:00Z`),
        travelEnd: new Date(`${c.travelEnd}T00:00:00Z`),
        signupCutoff: new Date(`${c.signupCutoff}T23:59:59Z`),
        capacity: c.capacity,
        priceCents: c.priceCents,
        offerText: c.offerText,
        tags: c.tags,
        sharedInterests: c.sharedInterests,
        perks: c.perks,
      },
    });

    for (const day of c.itinerary) {
      await prisma.cohortItineraryDay.upsert({
        where: {
          cohortId_dayNumber: { cohortId: cohort.id, dayNumber: day.dayNumber },
        },
        update: { title: day.title, description: day.description },
        create: {
          cohortId: cohort.id,
          dayNumber: day.dayNumber,
          title: day.title,
          description: day.description,
        },
      });
    }

    for (let i = 0; i < c.memberKeys.length; i++) {
      const userId = travelerIdMap.get(c.memberKeys[i]);
      if (!userId) continue;
      await prisma.cohortMember.upsert({
        where: { cohortId_userId: { cohortId: cohort.id, userId } },
        update: {},
        create: {
          cohortId: cohort.id,
          userId,
          role: i === 0 ? CohortRole.HOST : CohortRole.MEMBER,
        },
      });
    }

    // Seed initial chat messages only once per cohort
    const existingMsgCount = await prisma.chatMessage.count({
      where: { cohortId: cohort.id },
    });
    if (existingMsgCount === 0 && c.memberKeys.length > 0) {
      const hostId = travelerIdMap.get(c.memberKeys[0])!;
      await prisma.chatMessage.create({
        data: {
          cohortId: cohort.id,
          userId: hostId,
          body: `Hey everyone! Welcome to ${c.title}. Drop where you're flying in from and one thing you're most excited to do!`,
        },
      });
      if (c.memberKeys[1]) {
        const secondId = travelerIdMap.get(c.memberKeys[1])!;
        await prisma.chatMessage.create({
          data: {
            cohortId: cohort.id,
            userId: secondId,
            body: "So excited to meet the group! Happy to help coordinate airport transfers once dates get closer.",
          },
        });
      }
    }

    // Seed initial poll only once per cohort
    const existingPollCount = await prisma.poll.count({
      where: { cohortId: cohort.id },
    });
    if (existingPollCount === 0) {
      await prisma.poll.create({
        data: {
          cohortId: cohort.id,
          question: c.pollQuestion,
          options: {
            create: c.pollOptions.map((label) => ({ label })),
          },
        },
      });
    }
  }

  // Welcome notification for demo user
  const existingNotifs = await prisma.notification.count({
    where: { userId: demoUser.id },
  });
  if (existingNotifs === 0) {
    await prisma.notification.create({
      data: {
        userId: demoUser.id,
        title: "Welcome to Take a Break!",
        message: "Browse destinations, update your travel interests for personalized match scores, and join your first cohort.",
        href: "/explore",
      },
    });
  }

  console.log("Seed complete: 5 destinations, 18 cohorts, 27 travelers + demo@takeabreak.app");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

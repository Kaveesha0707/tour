// Content for the Home page, copied from the live site's home page widgets.
// TODO: move durations, destinations and testimonials into WordPress (ceg endpoints) so they can be edited there.

export const UPLOADS = "https://ceylonexploreguide.com/wp-content/uploads/";

/** Tour lengths shown on cards (same list the live site uses). Key = WooCommerce product ID. */
export const TOUR_DURATIONS: Record<number, string> = {
  "6066": "3, 4 or 7 hours",
  "9761": "2 hours",
  "9788": "4 hours",
  "9832": "3 hours",
  "9930": "1 hour",
  "9931": "12 hours",
  "9962": "10 hours",
  "9972": "10 hours",
  "9982": "1 day",
  "10115": "5 hours",
  "10128": "3 days",
  "10136": "4 days",
  "10137": "5 days",
  "10138": "7 days",
  "10139": "10 days",
  "10141": "6 days",
  "10142": "14 days"
};

export type Place = { name: string; tag: string; location: string; description: string; image: string; path: string };

/** "Best Places in Sri Lanka" carousel. */
export const BEST_PLACES: Place[] = [
  {
    "name": "Sigiriya Rock Fortress",
    "tag": "Culture & Heritage",
    "location": "Matale District, Sri Lanka",
    "description": "Discover Sigiriya's ancient rock fortress, spectacular landscapes, historic gardens and fascinating cultural heritage.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2022/07/sander-traa-bfdshIHD5Y4-unsplash-scaled.jpg",
    "path": "/tour_destination/sigiriya/"
  },
  {
    "name": "Ella",
    "tag": "Hill Country",
    "location": "Badulla District, Sri Lanka",
    "description": "Experience Ella's misty mountains, scenic train journeys, spectacular waterfalls and unforgettable hiking adventures.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2026/11/adam-vandermeer-IoNtLptRy0o-unsplash-683x1024.jpg",
    "path": "/tour_destination/ella/"
  },
  {
    "name": "Kandy",
    "tag": "Culture & Heritage",
    "location": "Kandy District, Sri Lanka",
    "description": "Experience Kandy, Sri Lanka's cultural capital, famous for sacred temples, beautiful mountains and traditional heritage.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2022/07/promodhya-abeysekara-rdrGpquZ1Hc-unsplash-1024x768.jpg",
    "path": "/tour_destination/kandy/"
  },
  {
    "name": "Galle",
    "tag": "Culture & Heritage",
    "location": "Galle District, Sri Lanka",
    "description": "Explore Galle's historic fort, colonial architecture, charming streets, beautiful beaches and coastal attractions.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2022/07/sarmat-batagov-j5X4k3SLMo8-unsplash-768x1024.jpg",
    "path": "/tour_destination/galle/"
  },
  {
    "name": "Mirissa",
    "tag": "Beach",
    "location": "Matara District, Sri Lanka",
    "description": "Escape to Mirissa for golden beaches, whale watching, surfing, tropical sunsets and relaxing coastal experiences.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2022/07/sarmat-batagov-cuZbrYoimv8-unsplash-1024x768.jpg",
    "path": "/tour_destination/mirissa/"
  },
  {
    "name": "Yala",
    "tag": "Wildlife",
    "location": "Hambantota District, Sri Lanka",
    "description": "Search for leopards, elephants and sloth bears on a jeep safari in Yala National Park.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2026/12/yala-national-park-leopard-1024x683.jpg",
    "path": "/tour_destination/yala/"
  },
  {
    "name": "Nuwara Eliya",
    "tag": "Hill Country",
    "location": "Nuwara Eliya District, Sri Lanka",
    "description": "Discover Nuwara Eliya, a beautiful hill-country escape featuring tea plantations, cool weather and scenic mountain landscapes.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2026/11/anton-lecock-TPtaNsBOW9Q-unsplash-683x1024.jpg",
    "path": "/tour_destination/nuwara-eliya/"
  },
  {
    "name": "Dambulla",
    "tag": "Culture & Heritage",
    "location": "Matale District, Sri Lanka",
    "description": "Explore the UNESCO-listed Golden Cave Temple in the heart of the Cultural Triangle.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2026/12/dambulla-cave-temple-1024x683.jpg",
    "path": "/tour_destination/dambulla/"
  },
  {
    "name": "Trincomalee",
    "tag": "Beach",
    "location": "Trincomalee District, Sri Lanka",
    "description": "White-sand beaches, snorkelling at Pigeon Island and whale watching on the east coast.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2026/12/pigeon-island-trincomalee-1024x768.jpg",
    "path": "/tour_destination/trincomalee/"
  },
  {
    "name": "Arugam Bay",
    "tag": "Beach",
    "location": "Ampara District, Sri Lanka",
    "description": "Sri Lanka's surf capital with laid-back beaches, lagoons and wildlife nearby.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2026/12/arugam-bay-beach-1024x576.jpg",
    "path": "/tour_destination/arugam-bay/"
  },
  {
    "name": "Polonnaruwa",
    "tag": "Culture & Heritage",
    "location": "Polonnaruwa District, Sri Lanka",
    "description": "Discover Polonnaruwa's ancient royal city, historic temples, remarkable stone sculptures and UNESCO World Heritage attractions.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2026/11/birendra-padmaperuma-NjELNF_q4UY-unsplash-1024x819.jpg",
    "path": "/tour_destination/polonnaruwa/"
  },
  {
    "name": "Unawatuna",
    "tag": "Beach",
    "location": "Galle District, Sri Lanka",
    "description": "A sheltered golden bay with calm water, snorkelling and beach cafés near Galle.",
    "image": "https://ceylonexploreguide.com/wp-content/uploads/2026/12/unawatuna-beach-1024x699.jpg",
    "path": "/tour_destination/unawatuna/"
  }
];

/** Destinations offered in the hero search: [destination ID, name, image path under UPLOADS]. */
export const SEARCH_DESTINATIONS: [number, string, string][] = [[999, "Sigiriya", "2022/07/sander-traa-bfdshIHD5Y4-unsplash-scaled.jpg"], [997, "Kandy", "2022/07/promodhya-abeysekara-rdrGpquZ1Hc-unsplash-1024x768.jpg"], [9617, "Ella", "2026/11/adam-vandermeer-IoNtLptRy0o-unsplash-683x1024.jpg"], [991, "Galle", "2022/07/sarmat-batagov-j5X4k3SLMo8-unsplash-768x1024.jpg"], [995, "Mirissa", "2022/07/sarmat-batagov-cuZbrYoimv8-unsplash-1024x768.jpg"], [10247, "Yala", "2026/12/yala-national-park-leopard-1024x683.jpg"], [9620, "Nuwara Eliya", "2026/11/anton-lecock-TPtaNsBOW9Q-unsplash-683x1024.jpg"], [3627, "Colombo", "2022/07/tharoushan-kandarajah-KtDXt7DyfVM-unsplash-683x1024.jpg"], [10245, "Dambulla", "2026/12/dambulla-cave-temple-1024x683.jpg"], [9623, "Anuradhapura", "2026/11/izuru-kannagara-UeSfcl4xreE-unsplash-1024x768.jpg"], [9626, "Polonnaruwa", "2026/11/birendra-padmaperuma-NjELNF_q4UY-unsplash-1024x819.jpg"], [993, "Bentota", "2026/12/bentota-beach-1024x680.jpg"], [10249, "Hikkaduwa", "2026/12/hikkaduwa-beach-1024x768.jpg"], [10255, "Unawatuna", "2026/12/unawatuna-beach-1024x699.jpg"], [10256, "Weligama", "2026/12/weligama-beach-1024x681.jpg"], [10250, "Tangalle", "2026/12/tangalle-beach-1024x683.jpg"], [10246, "Arugam Bay", "2026/12/arugam-bay-beach-1024x576.jpg"], [10244, "Trincomalee", "2026/12/pigeon-island-trincomalee-1024x768.jpg"], [10251, "Pasikudah", "2026/12/pasikudah-beach-1024x768.jpg"], [10243, "Jaffna", "2026/12/jaffna-nallur-kandaswamy-temple-1024x731.jpg"], [10248, "Negombo", "2026/12/negombo-beach-1024x768.jpg"], [9647, "Udawalawe", "2026/12/udawalawe-elephants-1024x768.jpg"], [10252, "Wilpattu", "2026/12/wilpattu-national-park-1024x680.jpg"], [10254, "Horton Plains", "2026/12/horton-plains-national-park-1024x665.jpg"], [10253, "Adam’s Peak (Sri Pada)", "2026/12/adams-peak-sri-pada-1024x768.jpg"], [9829, "Sinharaja Forest Reserve", "2026/11/Sri-Lankan-frogmouths-in-rainforest-1024x576.png"], [964, "Kalutara", "2022/07/chamindu-perera-dOKDdPsjpVg-unsplash-768x1024.jpg"]];

/** Activity shortcuts in the hero search: [label, path, emoji]. */
export const SEARCH_ACTIVITIES: [string, string, string][] = [["Safari & National Parks", "/brw_activity/safari-national-parks/", "🐘"], ["Whale & Dolphin Watching", "/brw_activity/whale-dolphin-watching/", "🐋"], ["UNESCO Heritage & Ancient Cities", "/brw_activity/unesco-world-heritage-ancient-cities/", "🏛️"], ["Wildlife, Nature & Hiking", "/brw_activity/wildlife-nature-hiking/", "🥾"], ["Snorkeling & Water Sports", "/brw_activity/snorkeling-water-sports/", "🤿"], ["River & Lagoon Safaris", "/brw_activity/river-lagoon-safaris/", "🛶"], ["Kayaking & Canoeing", "/brw_activity/kayaking-canoeing/", "🚣"], ["City Sightseeing & Cultural Tours", "/brw_activity/city-sightseeing-cultural-tours/", "🏙️"], ["Cooking Classes & Food Experiences", "/brw_activity/cooking-classes-food-experiences/", "🍛"], ["Day Tours & Activities", "/product-category/day-tours-activities/", "☀️"], ["Multi Day Tours", "/product-category/multi-day-tours/", "🧭"]];

/** Destination names by destination ID (same as the live site). */
export const DESTINATION_NAMES: Record<number, string> = {
  991: "Galle", 993: "Bentota", 995: "Mirissa", 997: "Kandy", 999: "Sigiriya", 3627: "Colombo", 9617: "Ella",
  9620: "Nuwara Eliya", 9623: "Anuradhapura", 9626: "Polonnaruwa", 9647: "Udawalawe", 9829: "Sinharaja Forest Reserve",
  10244: "Trincomalee", 10245: "Dambulla", 10247: "Yala", 10248: "Negombo", 10249: "Hikkaduwa", 10250: "Tangalle",
  10255: "Unawatuna", 10256: "Weligama",
};

/** Which destinations each tour visits. Key = product ID. Used for the day-trip filter tabs. */
export const TOUR_DESTINATIONS: Record<number, number[]> = {
  6066: [9647], 9761: [995], 9788: [995, 10256], 9832: [9829], 9930: [991, 10255, 10256], 9931: [999, 10245],
  9962: [997], 9972: [991, 993, 10249], 9982: [9617], 10115: [3627], 10128: [999, 10245, 997],
  10136: [997, 9620, 9617], 10137: [999, 10245, 9626, 997, 9620, 9617],
  10138: [999, 10245, 997, 9620, 9617, 10247, 991], 10139: [3627, 993, 991, 995, 10247, 9617, 9620, 997, 999, 10245],
  10141: [9647, 10247, 995, 10250, 991],
  10142: [10248, 9623, 10244, 9626, 999, 10245, 997, 9620, 9617, 10247, 995, 991, 993],
};

export type Testimonial = { quote: string; name: string; country: string; avatar: string };

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "We were able to see one finwhale , some schools of fish and two packs of dolphins. The crew were dedicated to follow one whale that was in the area. Some boats gave up but we had about 5 sighteengs, which was already good given that previous days didn’t see any. Overall I was satisfied.",
    name: "Fouillat Christine",
    country: "Poland",
    avatar: UPLOADS + "2026/11/cropped_circle_image-5.png",
  },
  {
    quote:
      "We had an amazing summer trip to Sri Lanka, organized by Ceylon Explore Guide Travels. Their professionalism was evident from the very beginning. A huge shout-out to our travel advisor, Mery Princyla, for her flawless planning and prompt communication throughout the process. Every hotel booked by the company was excellent.",
    name: "Alischer Ikramutdinov",
    country: "Germany",
    avatar: UPLOADS + "2026/11/cropped_circle_image-4.png",
  },
  {
    quote:
      "We spent a week in Sri Lanka, and Ceylon Explore Guide took care of everything—from the hotels and transportation to our tour guide, driver, and sightseeing. Considering the excellent service, the rates were very reasonable. All the hotels welcomed us warmly, and the rooms were incredible. The itinerary was well planned, and our guide carried it out perfectly.",
    name: "Anna Huster",
    country: "Finland",
    avatar: UPLOADS + "2026/11/cropped_circle_image-3.png",
  },
  {
    quote:
      "I had a wonderful experience and saw a lot of turtles and fishes on this experience. Chamil, the guide made sure to show me the marine life and was very good.",
    name: "Kalvin Huey",
    country: "United Kindom",
    avatar: UPLOADS + "2026/11/cropped_circle_image-2.png",
  },
];

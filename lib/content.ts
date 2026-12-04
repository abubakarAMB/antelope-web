// Website copy, from design/website-design/index.html (approved design).

export const trustPoints = [
  { icon: "badge", label: "Verified vendors" },
  { icon: "shield", label: "Professional riders" },
  { icon: "target", label: "Live tracking" },
  { icon: "chat", label: "Customer support" },
] as const;

export const pains = [
  { icon: "car", label: "Traffic" },
  { icon: "users", label: "Long queues" },
  { icon: "alert", label: "Unreliable delivery" },
  { icon: "x", label: "Wrong orders" },
  { icon: "fake", label: "Fake products" },
  { icon: "hourglass", label: "Wasted time" },
] as const;

export const categories = [
  { icon: "basket", name: "Groceries", text: "Rice, oil, drinks and pantry staples", bg: "var(--navy-tint)", fg: "var(--navy)" },
  { icon: "pill", name: "Pharmacy", text: "From licensed pharmacies only", bg: "var(--orange-tint)", fg: "var(--orange-dark)" },
  { icon: "meal", name: "Restaurants", text: "Meals from kitchens you trust", bg: "var(--purple-tint)", fg: "var(--purple)" },
  { icon: "spray", name: "Household", text: "Cleaning and home essentials", bg: "var(--navy)", fg: "var(--orange)", inverse: true },
  { icon: "bottle", name: "Baby products", text: "Formula, diapers and care", bg: "var(--grey-2)", fg: "var(--purple)" },
  { icon: "leaf", name: "Fresh food", text: "Vegetables, fruit and meat", bg: "var(--green-tint)", fg: "var(--green)" },
] as const;

export const steps = [
  { name: "Browse", text: "Choose from verified stores near you.", screen: "/screens/s09.png" },
  { name: "Order", text: "Select what you need in seconds.", screen: "/screens/s10.png" },
  { name: "Track", text: "Follow your delivery in real time.", screen: "/screens/s13.png" },
  { name: "Receive", text: "Get your items delivered fast and complete.", screen: "/screens/s14.png" },
] as const;

export const benefits = [
  { icon: "badge", title: "Trusted vendors only", text: "Every store is verified for quality and reliability.", bg: "var(--orange-tint)", fg: "var(--orange-dark)" },
  { icon: "bike", title: "Fast delivery", text: "Get your items in under 60 minutes.", bg: "var(--orange)", fg: "var(--navy)", highlight: true },
  { icon: "shield", title: "Safe and secure", text: "Professional riders and secure transactions.", bg: "var(--navy-tint)", fg: "var(--navy)" },
  { icon: "home", title: "Built for everyday life", text: "Groceries, medicine, meals, all in one place.", bg: "var(--purple-tint)", fg: "var(--purple)" },
] as const;

export const audiences = [
  { tag: "Busy professionals", title: "Stop wasting time on errands.", icon: "clock", bg: "var(--navy)", tagColor: "var(--orange)", ink: "#fff", art: "var(--navy-2)" },
  { tag: "Families", title: "Spend more time together, less time shopping.", icon: "users", bg: "var(--orange)", tagColor: "var(--navy)", ink: "var(--navy)", art: "var(--orange-dark)" },
  { tag: "Elderly users", title: "Get what you need without leaving your home.", icon: "home", bg: "#fff", tagColor: "var(--purple)", ink: "var(--navy)", art: "var(--purple-tint)", bordered: true },
  { tag: "Visitors", title: "Shop confidently, even in a new city.", icon: "pin", bg: "var(--purple-dark)", tagColor: "var(--orange-light)", ink: "#fff", art: "var(--purple)" },
] as const;

export const trustList = [
  { icon: "badge", title: "Verified vendors", text: "Every store is checked before it can sell on Antelope" },
  { icon: "shield", title: "Background-checked riders", text: "ID verified, trained and in Antelope uniform" },
  { icon: "target", title: "Real-time tracking", text: "See every step, from the store to your door" },
  { icon: "chat", title: "Responsive customer support", text: "Chat or call us whenever you need help" },
] as const;

export type Zone = { name: string; launching: boolean };
export const zones: Zone[] = [
  { name: "Nassarawa GRA", launching: true },
  { name: "Bompai GRA", launching: true },
  { name: "Badawa GRA", launching: false },
  { name: "Gyadi-Gyadi", launching: false },
  { name: "Brigade Quarters", launching: false },
  { name: "Sharada GRA", launching: false },
  { name: "Farm Centre", launching: false },
  { name: "Hotoro GRA", launching: false },
  { name: "Tarauni", launching: false },
];

export const deliveryCode = ["4", "8", "2", "7"] as const;

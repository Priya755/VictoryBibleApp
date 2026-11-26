export type StoreCategory = {
  slug: string;
  name: string;
  icon: string;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  image?: string;
  cover: string;
  coverAccent: string;
  subtitle: string;
  featured?: boolean;
};

export const categories: StoreCategory[] = [
  { slug: "bibles", name: "Bibles", icon: "book-open" },
  { slug: "devotionals", name: "Devotionals", icon: "hands" },
  { slug: "christian-books", name: "Christian Books", icon: "books" },
  { slug: "kids-special", name: "Kids' Special", icon: "child" },
  { slug: "gifts", name: "Gifts", icon: "gift" },
];

// Example records are shaped so they can be replaced by database results.
export const products: Product[] = [
  {
    id: "esv-study-bible",
    name: "ESV Study Bible",
    category: "bibles",
    price: 1499,
    cover: "#183751",
    coverAccent: "#db9d4b",
    subtitle: "ENGLISH STANDARD VERSION",
    featured: true,
  },
  {
    id: "experiencing-god",
    name: "Experiencing God",
    category: "devotionals",
    price: 799,
    cover: "#167294",
    coverAccent: "#c5e1d5",
    subtitle: "A DAILY DEVOTIONAL",
    featured: true,
  },
  {
    id: "jesus-calling",
    name: "Jesus Calling",
    category: "devotionals",
    price: 699,
    cover: "#a83b1c",
    coverAccent: "#e5ba7a",
    subtitle: "ENJOYING PEACE IN HIS PRESENCE",
    featured: true,
  },
  {
    id: "prayer-changes-things",
    name: "Prayer Changes Things",
    category: "christian-books",
    price: 599,
    cover: "#253e4b",
    coverAccent: "#e8a34b",
    subtitle: "A GUIDE TO A POWERFUL PRAYER LIFE",
    featured: true,
  },
  {
    id: "beginners-bible",
    name: "The Beginners Bible",
    category: "kids-special",
    price: 499,
    cover: "#3e9b9e",
    coverAccent: "#f5cf55",
    subtitle: "THE BEST-LOVED STORIES",
    featured: true,
  },
  {
    id: "journaling-bible",
    name: "The Journaling Bible",
    category: "bibles",
    price: 1299,
    cover: "#80604a",
    coverAccent: "#e6cfaa",
    subtitle: "WRITE YOUR HEART IN THE WORD",
  },
  {
    id: "quiet-time-companion",
    name: "Quiet Time Companion",
    category: "devotionals",
    price: 549,
    cover: "#436b56",
    coverAccent: "#e9c873",
    subtitle: "365 MOMENTS OF REFLECTION",
  },
  {
    id: "grace-for-today",
    name: "Grace for Today",
    category: "christian-books",
    price: 899,
    cover: "#695a83",
    coverAccent: "#e8c19d",
    subtitle: "FIND HOPE IN EVERY SEASON",
  },
  {
    id: "little-ones-storybook",
    name: "Little Ones Storybook",
    category: "kids-special",
    price: 399,
    cover: "#d56f4c",
    coverAccent: "#f3d16d",
    subtitle: "BIBLE STORIES FOR LITTLE HEARTS",
  },
  {
    id: "faith-over-fear-mug",
    name: "Faith Over Fear Mug",
    category: "gifts",
    price: 349,
    cover: "#2c5069",
    coverAccent: "#f08332",
    subtitle: "A LITTLE ENCOURAGEMENT DAILY",
  },
];

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

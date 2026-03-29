import { ref, push, set, get, update, remove, onValue, off } from "firebase/database";
import { db } from "./firebase";

export interface Game {
  id?: string;
  title: string;
  image: string;
  price: number;
  originalPrice?: number;
  description: string;
  stock: number;
  featured?: boolean;
  onSale?: boolean;
  installationGuide?: string;
  genre?: string;
  platform?: string;
  createdAt?: number;
}

export interface GameRequest {
  id?: string;
  gameName: string;
  budget: number;
  notes: string;
  email: string;
  status?: string;
  createdAt?: number;
}

export interface Order {
  id?: string;
  gameId: string;
  gameTitle: string;
  price: number;
  buyerEmail?: string;
  status?: string;
  createdAt?: number;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  message: string;
  status?: string;
  createdAt?: number;
}

export interface SiteSettings {
  upiId: string;
  upiQrUrl: string;
  paymentInstructions: string;
  siteAnnouncement: string;
  heroTitle: string;
  heroSubtitle: string;
  heroStartingPrice: string;
  contactEmail: string;
  contactInstagram: string;
  contactInstagramUrl: string;
  siteName: string;
  siteTagline: string;
  whatsappNumber: string;
  discordUrl: string;
  twitterUrl: string;
  showRequestPage: boolean;
  showAboutPage: boolean;
  maintenanceMode: boolean;
  footerText: string;
  primaryColor: string;
  accentColor: string;
  adminPassword: string;
}

const defaultSettings: SiteSettings = {
  upiId: "yourfampay@upi",
  upiQrUrl: "/qr.png",
  adminPassword: "",
  paymentInstructions: "1. Scan QR or use UPI ID\n2. Pay the exact amount\n3. Send screenshot to admin\n4. Receive your game key within 24 hours",
  siteAnnouncement: "",
  heroTitle: "Launch Deals",
  heroSubtitle: "Limited stock • Fast delivery • Secure payment",
  heroStartingPrice: "199",
  contactEmail: "support@playnexa.com",
  contactInstagram: "@playnexa",
  contactInstagramUrl: "https://instagram.com/playnexa",
  siteName: "PlayNexa",
  siteTagline: "Premium gaming deals at unbeatable prices",
  whatsappNumber: "",
  discordUrl: "",
  twitterUrl: "",
  showRequestPage: true,
  showAboutPage: true,
  maintenanceMode: false,
  footerText: "",
  primaryColor: "#3b82f6",
  accentColor: "#8b5cf6",
};

// ── GAMES ──────────────────────────────────────────────
export async function getGames(): Promise<Game[]> {
  const snapshot = await get(ref(db, "games"));
  if (!snapshot.exists()) return [];
  const data = snapshot.val();
  return Object.entries(data).map(([id, game]: [string, any]) => ({ id, ...game }));
}

export function subscribeToGames(callback: (games: Game[]) => void) {
  const gamesRef = ref(db, "games");
  onValue(gamesRef, (snapshot) => {
    if (!snapshot.exists()) { callback([]); return; }
    const data = snapshot.val();
    callback(Object.entries(data).map(([id, game]: [string, any]) => ({ id, ...game })));
  });
  return () => off(gamesRef);
}

export async function addGame(game: Omit<Game, "id">): Promise<string> {
  const newRef = push(ref(db, "games"));
  await set(newRef, { ...game, createdAt: Date.now() });
  return newRef.key!;
}

export async function updateGame(id: string, game: Partial<Game>): Promise<void> {
  await update(ref(db, `games/${id}`), game);
}

export async function deleteGame(id: string): Promise<void> {
  await remove(ref(db, `games/${id}`));
}

// ── REQUESTS ───────────────────────────────────────────
export async function addRequest(request: Omit<GameRequest, "id">): Promise<string> {
  const newRef = push(ref(db, "requests"));
  await set(newRef, { ...request, status: "pending", createdAt: Date.now() });
  return newRef.key!;
}

export function subscribeToRequests(callback: (requests: GameRequest[]) => void) {
  const reqRef = ref(db, "requests");
  onValue(reqRef, (snapshot) => {
    if (!snapshot.exists()) { callback([]); return; }
    const data = snapshot.val();
    callback(Object.entries(data).map(([id, r]: [string, any]) => ({ id, ...r })));
  });
  return () => off(reqRef);
}

export async function updateRequestStatus(id: string, status: string): Promise<void> {
  await update(ref(db, `requests/${id}`), { status });
}

export async function deleteRequest(id: string): Promise<void> {
  await remove(ref(db, `requests/${id}`));
}

// ── ORDERS ─────────────────────────────────────────────
export async function addOrder(order: Omit<Order, "id">): Promise<string> {
  const newRef = push(ref(db, "orders"));
  await set(newRef, { ...order, status: "pending", createdAt: Date.now() });
  return newRef.key!;
}

export function subscribeToOrders(callback: (orders: Order[]) => void) {
  const ordersRef = ref(db, "orders");
  onValue(ordersRef, (snapshot) => {
    if (!snapshot.exists()) { callback([]); return; }
    const data = snapshot.val();
    callback(Object.entries(data).map(([id, o]: [string, any]) => ({ id, ...o })));
  });
  return () => off(ordersRef);
}

export async function updateOrderStatus(id: string, status: string): Promise<void> {
  await update(ref(db, `orders/${id}`), { status });
}

export async function deleteOrder(id: string): Promise<void> {
  await remove(ref(db, `orders/${id}`));
}

// ── CONTACT MESSAGES ───────────────────────────────────
export async function addContactMessage(msg: Omit<ContactMessage, "id">): Promise<string> {
  const newRef = push(ref(db, "contact_messages"));
  await set(newRef, { ...msg, status: "unread", createdAt: Date.now() });
  return newRef.key!;
}

export function subscribeToContactMessages(callback: (msgs: ContactMessage[]) => void) {
  const msgRef = ref(db, "contact_messages");
  onValue(msgRef, (snapshot) => {
    if (!snapshot.exists()) { callback([]); return; }
    const data = snapshot.val();
    callback(Object.entries(data).map(([id, m]: [string, any]) => ({ id, ...m })));
  });
  return () => off(msgRef);
}

export async function updateContactMessageStatus(id: string, status: string): Promise<void> {
  await update(ref(db, `contact_messages/${id}`), { status });
}

export async function deleteContactMessage(id: string): Promise<void> {
  await remove(ref(db, `contact_messages/${id}`));
}

// ── SETTINGS ───────────────────────────────────────────
export async function getSettings(): Promise<SiteSettings> {
  const snapshot = await get(ref(db, "settings"));
  if (!snapshot.exists()) return defaultSettings;
  return { ...defaultSettings, ...snapshot.val() };
}

export function subscribeToSettings(callback: (s: SiteSettings) => void) {
  const settRef = ref(db, "settings");
  onValue(settRef, (snapshot) => {
    callback(snapshot.exists() ? { ...defaultSettings, ...snapshot.val() } : defaultSettings);
  });
  return () => off(settRef);
}

export async function updateSettings(settings: Partial<SiteSettings>): Promise<void> {
  await update(ref(db, "settings"), settings);
}

// ── SEED ───────────────────────────────────────────────
export async function seedSampleGames(): Promise<void> {
  const existing = await getGames();
  if (existing.length > 0) return;
  const sampleGames: Omit<Game, "id">[] = [
    {
      title: "GTA V Premium",
      image: "https://images.igdb.com/igdb/image/upload/t_cover_big/co2lbd.jpg",
      price: 199, originalPrice: 999,
      description: "Experience the ultimate open-world adventure in Los Santos. GTA V Premium includes the base game and Great White Shark Cash Card.",
      stock: 15, featured: true, onSale: true, genre: "Action", platform: "PC",
      installationGuide: "1. Download Rockstar Games Launcher\n2. Activate your key\n3. Install and enjoy!",
    },
    {
      title: "Red Dead Redemption 2",
      image: "https://images.igdb.com/igdb/image/upload/t_cover_big/co1q1f.jpg",
      price: 299, originalPrice: 1499,
      description: "America, 1899. The end of the Wild West era. Experience an epic tale of life in America's unforgiving heartland.",
      stock: 8, featured: true, onSale: false, genre: "Action", platform: "PC",
      installationGuide: "1. Install Rockstar Games Launcher\n2. Enter your activation key\n3. Download and play",
    },
    {
      title: "Cyberpunk 2077",
      image: "https://images.igdb.com/igdb/image/upload/t_cover_big/co4hta.jpg",
      price: 249, originalPrice: 1299,
      description: "Night City, a megalopolis obsessed with power, glamour and body modification. Play as V, a mercenary outlaw.",
      stock: 20, featured: false, onSale: true, genre: "RPG", platform: "PC",
      installationGuide: "1. Install GOG Galaxy or Steam\n2. Activate key\n3. Download game",
    },
    {
      title: "Elden Ring",
      image: "https://images.igdb.com/igdb/image/upload/t_cover_big/co4jni.jpg",
      price: 399, originalPrice: 1999,
      description: "Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring and become an Elden Lord.",
      stock: 5, featured: true, onSale: false, genre: "RPG", platform: "PC",
      installationGuide: "1. Open Steam\n2. Go to Games > Activate a Product on Steam\n3. Enter key and download",
    },
    {
      title: "FIFA 24",
      image: "https://images.igdb.com/igdb/image/upload/t_cover_big/co7dln.jpg",
      price: 199, originalPrice: 799,
      description: "EA SPORTS FC 24 introduces HyperMotionV technology with more than 180 new actions capturing authentic football movement.",
      stock: 30, featured: false, onSale: true, genre: "Sports", platform: "PC",
      installationGuide: "1. Install EA app\n2. Enter your product key\n3. Download and play",
    },
    {
      title: "Hogwarts Legacy",
      image: "https://images.igdb.com/igdb/image/upload/t_cover_big/co6x2r.jpg",
      price: 349, originalPrice: 1799,
      description: "Experience Hogwarts in the 1800s. Your character is a student who holds the key to an ancient secret.",
      stock: 12, featured: false, onSale: false, genre: "RPG", platform: "PC",
      installationGuide: "1. Open Steam\n2. Activate key\n3. Download and install",
    },
  ];
  for (const game of sampleGames) await addGame(game);
}

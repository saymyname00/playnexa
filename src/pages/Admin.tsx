import { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard, Gamepad2, FileText, ShoppingBag,
  Settings as SettingsIcon, Plus, Edit, Trash2, Star, Zap, Package, X,
  Check, ChevronDown, ChevronUp, Lock, Eye, EyeOff, BarChart3, Clock,
  TrendingUp, AlertCircle, MessageCircle, Instagram, Mail, Phone,
  Globe, Palette, Type, Image, CreditCard, Bell, Shield, ToggleLeft,
  ToggleRight, RefreshCw, Download, Search, Filter, ExternalLink,
  Copy, Save, ChevronRight, Megaphone, Link, Hash, DollarSign, KeyRound,
} from "lucide-react";
import {
  getGames, addGame, updateGame, deleteGame,
  subscribeToRequests, subscribeToOrders,
  getSettings, updateSettings, updateOrderStatus, updateRequestStatus,
  deleteRequest, deleteOrder, subscribeToContactMessages,
  updateContactMessageStatus, deleteContactMessage,
  type Game, type GameRequest, type Order, type SiteSettings, type ContactMessage,
} from "@/lib/firebaseHelpers";

const ADMIN_PASSWORD = "PlayNexa@Admin#29";
type Tab = "dashboard" | "games" | "requests" | "orders" | "messages" | "settings";
type SettingsSection = "general" | "hero" | "contact" | "payment" | "appearance" | "pages";

const emptyGame: Omit<Game, "id"> = {
  title: "", image: "", price: 199, originalPrice: undefined,
  description: "", stock: 10, featured: false, onSale: false,
  installationGuide: "", genre: "", platform: "PC",
};

function StatCard({ icon: Icon, label, value, sub, color }: any) {
  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <Icon className={`w-5 h-5 ${color}`} />
        <BarChart3 className="w-4 h-4 text-gray-600" />
      </div>
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-xs text-gray-400 mt-1">{label}</div>
      {sub && <div className={`text-xs mt-1 ${color}`}>{sub}</div>}
    </div>
  );
}

function ToggleSwitch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${value ? "bg-blue-500" : "bg-gray-600"}`}
    >
      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${value ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

export default function Admin() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem("playnexa-admin") === "yes");
  const [password, setPassword] = useState("");
  const [pwError, setPwError] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [settingsSection, setSettingsSection] = useState<SettingsSection>("general");

  const [games, setGames] = useState<Game[]>([]);
  const [requests, setRequests] = useState<GameRequest[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [gamesSearch, setGamesSearch] = useState("");

  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [showGameForm, setShowGameForm] = useState(false);
  const [gameForm, setGameForm] = useState<Omit<Game, "id">>(emptyGame);
  const [saving, setSaving] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [expandedGame, setExpandedGame] = useState<string | null>(null);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>({
    upiId: "", upiQrUrl: "/qr.png", paymentInstructions: "", siteAnnouncement: "",
    heroTitle: "Launch Deals", heroSubtitle: "Limited stock • Fast delivery • Secure payment",
    heroStartingPrice: "199", contactEmail: "", contactInstagram: "", contactInstagramUrl: "",
    siteName: "PlayNexa", siteTagline: "", whatsappNumber: "", discordUrl: "", twitterUrl: "",
    showRequestPage: true, showAboutPage: true, maintenanceMode: false, footerText: "",
    primaryColor: "#3b82f6", accentColor: "#8b5cf6",
  });

  useEffect(() => {
    if (!authed) return;
    setLoading(true);
    getGames().then((g) => { setGames(g); setLoading(false); });
    const unsubReq = subscribeToRequests(setRequests);
    const unsubOrd = subscribeToOrders(setOrders);
    const unsubMsg = subscribeToContactMessages(setMessages);
    getSettings().then((s) => { setSettings(s); setSettingsForm(s as SiteSettings); });
    return () => { unsubReq(); unsubOrd(); unsubMsg(); };
  }, [authed]);

  const login = () => {
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem("playnexa-admin", "yes");
      setAuthed(true);
    } else {
      setPwError(true);
      setTimeout(() => setPwError(false), 2000);
    }
  };

  const logout = () => { sessionStorage.removeItem("playnexa-admin"); setAuthed(false); };

  const openAddGame = () => { setEditingGame(null); setGameForm(emptyGame); setShowGameForm(true); };
  const openEditGame = (game: Game) => { setEditingGame(game); setGameForm({ ...game } as Omit<Game, "id">); setShowGameForm(true); };

  const saveGame = async () => {
    if (!gameForm.title || !gameForm.price) return;
    setSaving(true);
    try {
      if (editingGame?.id) await updateGame(editingGame.id, gameForm);
      else await addGame(gameForm);
      const updated = await getGames();
      setGames(updated);
      setShowGameForm(false);
    } finally { setSaving(false); }
  };

  const handleDeleteGame = async (id: string) => {
    if (!confirm("Delete this game permanently?")) return;
    await deleteGame(id);
    setGames(games.filter((g) => g.id !== id));
  };

  const toggleGameField = async (id: string, field: "featured" | "onSale", val: boolean) => {
    await updateGame(id, { [field]: val });
    setGames(games.map(g => g.id === id ? { ...g, [field]: val } : g));
  };

  const updateStockInline = async (id: string, stock: number) => {
    await updateGame(id, { stock });
    setGames(games.map(g => g.id === id ? { ...g, stock } : g));
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      await updateSettings(settingsForm);
      setSettings(settingsForm);
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 2500);
    } finally { setSavingSettings(false); }
  };

  const filteredGames = games.filter(g =>
    g.title.toLowerCase().includes(gamesSearch.toLowerCase()) ||
    (g.genre || "").toLowerCase().includes(gamesSearch.toLowerCase())
  );

  const unreadMessages = messages.filter(m => m.status === "unread").length;
  const pendingOrders = orders.filter(o => o.status === "pending").length;
  const pendingRequests = requests.filter(r => r.status === "pending").length;
  const totalRevenue = orders.filter(o => o.status === "completed").reduce((s, o) => s + o.price, 0);

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="glass-card rounded-3xl p-10 w-full max-w-sm text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30 flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-blue-400" />
          </div>
          <h1 className="text-2xl font-black text-white mb-1">Admin Panel</h1>
          <p className="text-gray-400 text-sm mb-8">Enter your password to continue</p>
          <div className="relative mb-4">
            <input
              type={showPw ? "text" : "password"}
              placeholder="Admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && login()}
              className={`glass-input w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none pr-12 ${pwError ? "border-red-500/50 animate-shake" : ""}`}
            />
            <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {pwError && <p className="text-red-400 text-sm mb-4 flex items-center justify-center gap-1"><AlertCircle className="w-3 h-3" /> Incorrect password</p>}
          <button onClick={login} className="btn-primary w-full py-3 rounded-xl font-semibold">Login</button>
          <p className="text-xs text-gray-600 mt-4">Shortcut: Ctrl + Shift + A</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "dashboard" as Tab, icon: LayoutDashboard, label: "Dashboard" },
    { id: "games" as Tab, icon: Gamepad2, label: "Games", badge: games.length },
    { id: "requests" as Tab, icon: FileText, label: "Requests", badge: pendingRequests || undefined, badgeColor: "bg-yellow-500" },
    { id: "orders" as Tab, icon: ShoppingBag, label: "Orders", badge: pendingOrders || undefined, badgeColor: "bg-orange-500" },
    { id: "messages" as Tab, icon: MessageCircle, label: "Messages", badge: unreadMessages || undefined, badgeColor: "bg-red-500" },
    { id: "settings" as Tab, icon: SettingsIcon, label: "Settings" },
  ];

  return (
    <div className="min-h-screen pt-16">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-60 fixed left-0 top-16 bottom-0 admin-sidebar border-r border-white/10 p-4 overflow-y-auto hidden lg:flex flex-col">
          <div className="mb-4">
            <p className="text-xs text-gray-500 uppercase font-bold mb-3 px-3 tracking-wider">Navigation</p>
          </div>
          <nav className="space-y-1 flex-1">
            {tabs.map(({ id, icon: Icon, label, badge, badgeColor = "bg-blue-500" }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  tab === id ? "bg-blue-500/20 text-blue-300 border border-blue-500/30" : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1 text-left">{label}</span>
                {badge !== undefined && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full text-white font-bold ${badgeColor}`}>{badge}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="mt-4 pt-4 border-t border-white/10">
            <button onClick={logout} className="w-full px-3 py-2.5 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all text-left flex items-center gap-3">
              <X className="w-4 h-4" /> Logout
            </button>
          </div>
        </aside>

        {/* Mobile bottom nav */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 admin-sidebar border-t border-white/10 flex z-50">
          {tabs.map(({ id, icon: Icon, badge, badgeColor = "bg-red-500" }) => (
            <button key={id} onClick={() => setTab(id)} className={`flex-1 py-3 flex items-center justify-center relative ${tab === id ? "text-blue-400" : "text-gray-500"}`}>
              <Icon className="w-5 h-5" />
              {badge ? <span className={`absolute top-1.5 right-1/4 w-4 h-4 text-xs ${badgeColor} rounded-full text-white flex items-center justify-center font-bold`}>{badge}</span> : null}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <main className="flex-1 lg:ml-60 p-6 pb-24 lg:pb-8 max-w-full overflow-x-hidden">

          {/* ── DASHBOARD ── */}
          {tab === "dashboard" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black text-white">Dashboard</h2>
                <button onClick={() => { getGames().then(setGames); getSettings().then(s => setSettingsForm(s as SiteSettings)); }} className="glass-btn p-2 rounded-lg text-gray-400 hover:text-white transition-colors" title="Refresh">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {settings?.siteAnnouncement && (
                <div className="glass-card rounded-xl p-4 mb-6 flex items-center gap-3 border border-yellow-500/30 bg-yellow-500/5">
                  <Megaphone className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  <p className="text-sm text-yellow-300">{settings.siteAnnouncement}</p>
                </div>
              )}

              {settings?.maintenanceMode && (
                <div className="glass-card rounded-xl p-4 mb-6 flex items-center gap-3 border border-red-500/30 bg-red-500/5">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <p className="text-sm text-red-300">Maintenance mode is ON — site is visible to visitors but purchases may be affected.</p>
                </div>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard icon={Gamepad2} label="Total Games" value={games.length} sub={`${games.filter(g => g.stock > 0).length} in stock`} color="text-blue-400" />
                <StatCard icon={ShoppingBag} label="Total Orders" value={orders.length} sub={`${pendingOrders} pending`} color="text-purple-400" />
                <StatCard icon={FileText} label="Requests" value={requests.length} sub={`${pendingRequests} pending`} color="text-yellow-400" />
                <StatCard icon={DollarSign} label="Revenue" value={`₹${totalRevenue}`} sub="completed orders" color="text-green-400" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="glass-card rounded-2xl p-6">
                  <h3 className="font-bold text-white mb-4 flex items-center gap-2"><Clock className="w-4 h-4 text-blue-400" /> Recent Orders</h3>
                  {orders.length === 0 ? (
                    <p className="text-gray-500 text-sm">No orders yet</p>
                  ) : (
                    <div className="space-y-3">
                      {[...orders].reverse().slice(0, 5).map((o) => (
                        <div key={o.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                          <div>
                            <p className="text-sm text-white font-medium truncate max-w-[160px]">{o.gameTitle}</p>
                            <p className="text-xs text-gray-500">₹{o.price} • {o.buyerEmail || "No email"}</p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${
                            o.status === "completed" ? "bg-green-500/20 text-green-400" :
                            o.status === "cancelled" ? "bg-red-500/20 text-red-400" :
                            o.status === "paid" ? "bg-blue-500/20 text-blue-400" :
                            "bg-yellow-500/20 text-yellow-400"
                          }`}>{o.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <h3 className="font-bold text-white mb-4 flex items-center gap-2"><MessageCircle className="w-4 h-4 text-pink-400" /> Recent Messages</h3>
                  {messages.length === 0 ? (
                    <p className="text-gray-500 text-sm">No contact messages yet</p>
                  ) : (
                    <div className="space-y-3">
                      {[...messages].reverse().slice(0, 5).map((m) => (
                        <div key={m.id} className="flex items-start justify-between py-2 border-b border-white/5 last:border-0 gap-3">
                          <div className="min-w-0">
                            <p className="text-sm text-white font-medium">{m.name}</p>
                            <p className="text-xs text-gray-500 truncate">{m.message}</p>
                          </div>
                          {m.status === "unread" && <span className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0 mt-1.5" />}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6">
                <h3 className="font-bold text-white mb-4">Quick Actions</h3>
                <div className="flex flex-wrap gap-3">
                  {[
                    { label: "Add Game", icon: Plus, action: () => { setTab("games"); openAddGame(); } },
                    { label: "View Requests", icon: FileText, action: () => setTab("requests") },
                    { label: "Site Settings", icon: SettingsIcon, action: () => setTab("settings") },
                    { label: "View Messages", icon: MessageCircle, action: () => setTab("messages") },
                  ].map(({ label, icon: Icon, action }) => (
                    <button key={label} onClick={action} className="glass-btn flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-gray-300 hover:text-white transition-all">
                      <Icon className="w-4 h-4" /> {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── GAMES ── */}
          {tab === "games" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-black text-white">Games <span className="text-gray-500 text-lg font-normal">({games.length})</span></h2>
                <button onClick={openAddGame} className="btn-primary px-4 py-2 rounded-xl text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Game
                </button>
              </div>

              <div className="relative mb-5">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="search"
                  placeholder="Search games..."
                  value={gamesSearch}
                  onChange={(e) => setGamesSearch(e.target.value)}
                  className="glass-input w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none"
                />
              </div>

              {loading ? (
                <p className="text-center text-gray-400 py-12">Loading games...</p>
              ) : filteredGames.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  {gamesSearch ? `No games matching "${gamesSearch}"` : "No games yet. Add your first one!"}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredGames.map((game) => (
                    <div key={game.id} className="glass-card rounded-2xl overflow-hidden">
                      <div className="flex items-center gap-4 p-4 cursor-pointer" onClick={() => setExpandedGame(expandedGame === game.id ? null : game.id!)}>
                        <img
                          src={game.image || "https://placehold.co/60x80/1a1a2e/4f46e5?text=Game"}
                          alt={game.title}
                          className="w-12 h-16 object-cover rounded-lg flex-shrink-0"
                          onError={(e) => { (e.target as HTMLImageElement).src = "https://placehold.co/60x80/1a1a2e/4f46e5?text=Game"; }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-white truncate">{game.title}</p>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <span className="text-sm text-blue-400 font-bold">₹{game.price}</span>
                            {game.originalPrice && <span className="text-xs text-gray-500 line-through">₹{game.originalPrice}</span>}
                            {game.genre && <span className="text-xs text-gray-500">{game.genre}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          {game.featured && <span className="text-xs bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-1.5 py-0.5 rounded-md">Featured</span>}
                          {game.onSale && <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded-md">Sale</span>}
                          <span className={`text-xs px-1.5 py-0.5 rounded-md ${game.stock > 0 ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}`}>
                            {game.stock} stk
                          </span>
                          <button onClick={(e) => { e.stopPropagation(); openEditGame(game); }} className="p-2 text-gray-400 hover:text-blue-400 transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); handleDeleteGame(game.id!); }} className="p-2 text-gray-400 hover:text-red-400 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {expandedGame === game.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                        </div>
                      </div>

                      {expandedGame === game.id && (
                        <div className="border-t border-white/10 p-4 space-y-4">
                          <div className="flex flex-wrap gap-3">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-400">Featured</span>
                              <ToggleSwitch value={!!game.featured} onChange={(v) => toggleGameField(game.id!, "featured", v)} />
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-400">On Sale</span>
                              <ToggleSwitch value={!!game.onSale} onChange={(v) => toggleGameField(game.id!, "onSale", v)} />
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-gray-400 w-12 flex-shrink-0">Stock:</span>
                            <div className="flex items-center gap-2">
                              <button onClick={() => updateStockInline(game.id!, Math.max(0, game.stock - 1))} className="glass-btn w-7 h-7 rounded-lg flex items-center justify-center text-gray-300 hover:text-white">−</button>
                              <span className="text-white font-bold w-8 text-center">{game.stock}</span>
                              <button onClick={() => updateStockInline(game.id!, game.stock + 1)} className="glass-btn w-7 h-7 rounded-lg flex items-center justify-center text-gray-300 hover:text-white">+</button>
                              <button onClick={() => updateStockInline(game.id!, 0)} className="glass-btn px-2 py-1 rounded-lg text-xs text-red-400 hover:text-red-300">Set 0</button>
                              <button onClick={() => updateStockInline(game.id!, 99)} className="glass-btn px-2 py-1 rounded-lg text-xs text-green-400 hover:text-green-300">Set 99</button>
                            </div>
                          </div>
                          {game.installationGuide && (
                            <div>
                              <p className="text-xs text-gray-400 mb-1">Installation Guide Preview:</p>
                              <p className="text-xs text-gray-300 line-clamp-2">{game.installationGuide}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── REQUESTS ── */}
          {tab === "requests" && (
            <div>
              <h2 className="text-2xl font-black text-white mb-6">Game Requests <span className="text-gray-500 text-lg font-normal">({requests.length})</span></h2>
              {requests.length === 0 ? (
                <div className="text-center py-16 text-gray-400"><FileText className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No game requests yet</p></div>
              ) : (
                <div className="space-y-4">
                  {[...requests].reverse().map((req) => (
                    <div key={req.id} className="glass-card rounded-2xl p-5">
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 className="font-bold text-white">{req.gameName}</h3>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${req.status === "fulfilled" ? "bg-green-500/20 text-green-400" : req.status === "contacted" ? "bg-blue-500/20 text-blue-400" : req.status === "rejected" ? "bg-red-500/20 text-red-400" : "bg-yellow-500/20 text-yellow-400"}`}>{req.status || "pending"}</span>
                          </div>
                          <p className="text-sm text-gray-400">Budget: <span className="text-blue-400 font-semibold">₹{req.budget}</span></p>
                          <p className="text-sm text-gray-400">Email: <a href={`mailto:${req.email}`} className="text-blue-400 hover:underline">{req.email}</a></p>
                          {req.notes && <p className="text-sm text-gray-400 mt-1 italic">"{req.notes}"</p>}
                          <p className="text-xs text-gray-600 mt-2">{req.createdAt ? new Date(req.createdAt).toLocaleString() : ""}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <select
                            value={req.status || "pending"}
                            onChange={(e) => updateRequestStatus(req.id!, e.target.value).then(() => setRequests(requests.map(r => r.id === req.id ? { ...r, status: e.target.value } : r)))}
                            className="glass-input text-xs px-2 py-1.5 rounded-lg text-gray-300 focus:outline-none"
                          >
                            <option value="pending">Pending</option>
                            <option value="contacted">Contacted</option>
                            <option value="fulfilled">Fulfilled</option>
                            <option value="rejected">Rejected</option>
                          </select>
                          <a href={`mailto:${req.email}?subject=RE: Your game request - ${req.gameName}`} className="p-1.5 text-gray-400 hover:text-blue-400 transition-colors" title="Reply via email">
                            <Mail className="w-4 h-4" />
                          </a>
                          <button onClick={() => deleteRequest(req.id!).then(() => setRequests(requests.filter(r => r.id !== req.id)))} className="p-1.5 text-gray-400 hover:text-red-400 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── ORDERS ── */}
          {tab === "orders" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black text-white">Orders <span className="text-gray-500 text-lg font-normal">({orders.length})</span></h2>
                <div className="text-sm text-gray-400">Revenue: <span className="text-green-400 font-bold">₹{totalRevenue}</span></div>
              </div>
              {orders.length === 0 ? (
                <div className="text-center py-16 text-gray-400"><ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No orders yet</p></div>
              ) : (
                <div className="space-y-4">
                  {[...orders].reverse().map((order) => (
                    <div key={order.id} className="glass-card rounded-2xl p-5">
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 className="font-bold text-white">{order.gameTitle}</h3>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${order.status === "completed" ? "bg-green-500/20 text-green-400" : order.status === "cancelled" ? "bg-red-500/20 text-red-400" : order.status === "paid" ? "bg-blue-500/20 text-blue-400" : "bg-yellow-500/20 text-yellow-400"}`}>{order.status}</span>
                          </div>
                          <p className="text-sm text-gray-400">Amount: <span className="text-blue-400 font-bold">₹{order.price}</span></p>
                          {order.buyerEmail && <p className="text-sm text-gray-400">Email: <a href={`mailto:${order.buyerEmail}`} className="text-blue-400 hover:underline">{order.buyerEmail}</a></p>}
                          <p className="text-xs text-gray-600 mt-2">{order.createdAt ? new Date(order.createdAt).toLocaleString() : ""}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <select
                            value={order.status || "pending"}
                            onChange={(e) => updateOrderStatus(order.id!, e.target.value).then(() => setOrders(orders.map(o => o.id === order.id ? { ...o, status: e.target.value } : o)))}
                            className="glass-input text-xs px-2 py-1.5 rounded-lg text-gray-300 focus:outline-none"
                          >
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          {order.buyerEmail && (
                            <a href={`mailto:${order.buyerEmail}?subject=Your PlayNexa Order - ${order.gameTitle}`} className="p-1.5 text-gray-400 hover:text-blue-400 transition-colors">
                              <Mail className="w-4 h-4" />
                            </a>
                          )}
                          <button onClick={() => deleteOrder(order.id!).then(() => setOrders(orders.filter(o => o.id !== order.id)))} className="p-1.5 text-gray-400 hover:text-red-400 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── MESSAGES ── */}
          {tab === "messages" && (
            <div>
              <h2 className="text-2xl font-black text-white mb-6">Contact Messages <span className="text-gray-500 text-lg font-normal">({messages.length})</span></h2>
              {messages.length === 0 ? (
                <div className="text-center py-16 text-gray-400"><MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No messages yet</p></div>
              ) : (
                <div className="space-y-4">
                  {[...messages].reverse().map((msg) => (
                    <div key={msg.id} className={`glass-card rounded-2xl p-5 ${msg.status === "unread" ? "border border-blue-500/30 bg-blue-500/5" : ""}`}>
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 className="font-bold text-white">{msg.name}</h3>
                            {msg.status === "unread" && <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded-full">New</span>}
                          </div>
                          <p className="text-sm text-gray-400">Email: <a href={`mailto:${msg.email}`} className="text-blue-400 hover:underline">{msg.email}</a></p>
                          <p className="text-sm text-gray-300 mt-2 leading-relaxed">{msg.message}</p>
                          <p className="text-xs text-gray-600 mt-2">{msg.createdAt ? new Date(msg.createdAt).toLocaleString() : ""}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <a href={`mailto:${msg.email}?subject=Re: Your message to PlayNexa`} className="glass-btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-blue-400 hover:text-blue-300 transition-all">
                            <Mail className="w-3 h-3" /> Reply
                          </a>
                          {msg.status === "unread" && (
                            <button onClick={() => updateContactMessageStatus(msg.id!, "read").then(() => setMessages(messages.map(m => m.id === msg.id ? { ...m, status: "read" } : m)))} className="glass-btn px-3 py-1.5 rounded-lg text-xs text-green-400 hover:text-green-300 transition-all">
                              Mark Read
                            </button>
                          )}
                          <button onClick={() => deleteContactMessage(msg.id!).then(() => setMessages(messages.filter(m => m.id !== msg.id)))} className="p-1.5 text-gray-400 hover:text-red-400 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── SETTINGS ── */}
          {tab === "settings" && (
            <div>
              <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <h2 className="text-2xl font-black text-white">Site Settings</h2>
                <button
                  onClick={saveSettings}
                  disabled={savingSettings}
                  className={`btn-primary flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm ${settingsSaved ? "!bg-green-500" : ""}`}
                >
                  {savingSettings ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : settingsSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  {savingSettings ? "Saving..." : settingsSaved ? "Saved!" : "Save All Changes"}
                </button>
              </div>

              {/* Settings sub-nav */}
              <div className="flex flex-wrap gap-2 mb-8 glass-card p-2 rounded-2xl">
                {([
                  { id: "general", icon: Globe, label: "General" },
                  { id: "hero", icon: Type, label: "Hero / Content" },
                  { id: "contact", icon: Mail, label: "Contact & Social" },
                  { id: "payment", icon: CreditCard, label: "Payment" },
                  { id: "pages", icon: ToggleLeft, label: "Pages & Features" },
                ] as { id: SettingsSection; icon: any; label: string }[]).map(({ id, icon: Icon, label }) => (
                  <button
                    key={id}
                    onClick={() => setSettingsSection(id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all ${settingsSection === id ? "bg-blue-500/20 text-blue-300 border border-blue-500/30" : "text-gray-400 hover:text-white"}`}
                  >
                    <Icon className="w-4 h-4" /> {label}
                  </button>
                ))}
              </div>

              {/* General Settings */}
              {settingsSection === "general" && (
                <div className="glass-card rounded-2xl p-6 space-y-5">
                  <h3 className="font-bold text-white flex items-center gap-2"><Globe className="w-4 h-4 text-blue-400" /> General Site Info</h3>
                  <SettingField label="Site Name" value={settingsForm.siteName} onChange={(v) => setSettingsForm({ ...settingsForm, siteName: v })} placeholder="PlayNexa" />
                  <SettingField label="Site Tagline" value={settingsForm.siteTagline} onChange={(v) => setSettingsForm({ ...settingsForm, siteTagline: v })} placeholder="Premium gaming deals at unbeatable prices" />
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Site Announcement Banner</label>
                    <input
                      value={settingsForm.siteAnnouncement}
                      onChange={(e) => setSettingsForm({ ...settingsForm, siteAnnouncement: e.target.value })}
                      className="glass-input w-full px-4 py-3 rounded-xl text-white focus:outline-none"
                      placeholder="e.g. 🎮 New games added today! Limited time offer..."
                    />
                    <p className="text-xs text-gray-500 mt-1">Leave empty to hide the announcement banner</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Footer Text</label>
                    <input
                      value={settingsForm.footerText}
                      onChange={(e) => setSettingsForm({ ...settingsForm, footerText: e.target.value })}
                      className="glass-input w-full px-4 py-3 rounded-xl text-white focus:outline-none"
                      placeholder="Custom footer text (optional)"
                    />
                  </div>
                </div>
              )}

              {/* Hero / Content Settings */}
              {settingsSection === "hero" && (
                <div className="glass-card rounded-2xl p-6 space-y-5">
                  <h3 className="font-bold text-white flex items-center gap-2"><Type className="w-4 h-4 text-purple-400" /> Hero Section</h3>
                  <SettingField label="Hero Title" value={settingsForm.heroTitle} onChange={(v) => setSettingsForm({ ...settingsForm, heroTitle: v })} placeholder="Launch Deals" help="Main headline on the homepage" />
                  <SettingField label="Hero Subtitle" value={settingsForm.heroSubtitle} onChange={(v) => setSettingsForm({ ...settingsForm, heroSubtitle: v })} placeholder="Limited stock • Fast delivery • Secure payment" />
                  <SettingField label="Starting Price (₹)" value={settingsForm.heroStartingPrice} onChange={(v) => setSettingsForm({ ...settingsForm, heroStartingPrice: v })} placeholder="199" help="Shown as 'Starting ₹{price}' in hero" />
                </div>
              )}

              {/* Contact & Social Settings */}
              {settingsSection === "contact" && (
                <div className="glass-card rounded-2xl p-6 space-y-5">
                  <h3 className="font-bold text-white flex items-center gap-2"><Mail className="w-4 h-4 text-blue-400" /> Contact & Social Media</h3>
                  <SettingField label="Support Email" icon={Mail} value={settingsForm.contactEmail} onChange={(v) => setSettingsForm({ ...settingsForm, contactEmail: v })} placeholder="support@playnexa.com" />
                  <SettingField label="Instagram Handle" icon={Instagram} value={settingsForm.contactInstagram} onChange={(v) => setSettingsForm({ ...settingsForm, contactInstagram: v })} placeholder="@playnexa" help="Shown on Contact page" />
                  <SettingField label="Instagram URL" icon={Link} value={settingsForm.contactInstagramUrl} onChange={(v) => setSettingsForm({ ...settingsForm, contactInstagramUrl: v })} placeholder="https://instagram.com/playnexa" />
                  <SettingField label="WhatsApp Number" icon={Phone} value={settingsForm.whatsappNumber} onChange={(v) => setSettingsForm({ ...settingsForm, whatsappNumber: v })} placeholder="919876543210" help="Country code + number, no + or spaces" />
                  <SettingField label="Discord Server URL" icon={Hash} value={settingsForm.discordUrl} onChange={(v) => setSettingsForm({ ...settingsForm, discordUrl: v })} placeholder="https://discord.gg/yourserver" />
                  <SettingField label="Twitter / X URL" icon={ExternalLink} value={settingsForm.twitterUrl} onChange={(v) => setSettingsForm({ ...settingsForm, twitterUrl: v })} placeholder="https://twitter.com/playnexa" />
                  <div className="glass-card rounded-xl p-4 bg-blue-500/5 border border-blue-500/20">
                    <p className="text-sm text-blue-300 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      Only filled-in fields will be shown on the Contact page. Empty fields are automatically hidden.
                    </p>
                  </div>
                </div>
              )}

              {/* Payment Settings */}
              {settingsSection === "payment" && (
                <div className="glass-card rounded-2xl p-6 space-y-5">
                  <h3 className="font-bold text-white flex items-center gap-2"><CreditCard className="w-4 h-4 text-green-400" /> Payment Configuration</h3>
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">UPI ID <span className="text-red-400">*</span></label>
                    <div className="flex gap-2">
                      <input
                        value={settingsForm.upiId}
                        onChange={(e) => setSettingsForm({ ...settingsForm, upiId: e.target.value })}
                        className="glass-input flex-1 px-4 py-3 rounded-xl text-white focus:outline-none font-mono"
                        placeholder="yourname@upi"
                      />
                      <button onClick={() => navigator.clipboard.writeText(settingsForm.upiId)} className="glass-btn px-3 py-2 rounded-xl text-gray-400 hover:text-white transition-colors" title="Copy UPI ID">
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">QR Code Image URL</label>
                    <input
                      value={settingsForm.upiQrUrl}
                      onChange={(e) => setSettingsForm({ ...settingsForm, upiQrUrl: e.target.value })}
                      className="glass-input w-full px-4 py-3 rounded-xl text-white focus:outline-none"
                      placeholder="/qr.png or https://..."
                    />
                    {settingsForm.upiQrUrl && (
                      <div className="mt-3 glass-card p-3 rounded-xl inline-block">
                        <img src={settingsForm.upiQrUrl} alt="QR Preview" className="w-24 h-24 object-contain rounded-lg" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Payment Instructions</label>
                    <textarea
                      value={settingsForm.paymentInstructions}
                      onChange={(e) => setSettingsForm({ ...settingsForm, paymentInstructions: e.target.value })}
                      rows={6}
                      className="glass-input w-full px-4 py-3 rounded-xl text-white focus:outline-none resize-none"
                      placeholder="1. Scan QR code&#10;2. Pay exact amount&#10;3. Send screenshot&#10;4. Receive game key"
                    />
                    <p className="text-xs text-gray-500 mt-1">Each line = one step. Shown on payment page.</p>
                  </div>
                </div>
              )}

              {/* Pages & Features */}
              {settingsSection === "pages" && (
                <div className="glass-card rounded-2xl p-6 space-y-5">
                  <h3 className="font-bold text-white flex items-center gap-2"><ToggleLeft className="w-4 h-4 text-yellow-400" /> Pages & Features</h3>
                  {[
                    { field: "showRequestPage", label: "Request a Game Page", desc: "Allow visitors to submit game requests" },
                    { field: "showAboutPage", label: "About Page", desc: "Show the About Us page in navigation" },
                    { field: "maintenanceMode", label: "Maintenance Mode", desc: "Show maintenance notice (site still accessible)" },
                  ].map(({ field, label, desc }) => (
                    <div key={field} className="flex items-center justify-between gap-4 py-3 border-b border-white/5 last:border-0">
                      <div>
                        <p className="text-sm font-semibold text-white">{label}</p>
                        <p className="text-xs text-gray-400">{desc}</p>
                      </div>
                      <ToggleSwitch
                        value={!!(settingsForm as any)[field]}
                        onChange={(v) => setSettingsForm({ ...settingsForm, [field]: v })}
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  onClick={saveSettings}
                  disabled={savingSettings}
                  className={`btn-primary flex items-center gap-2 px-6 py-3 rounded-xl font-semibold ${settingsSaved ? "!bg-green-500" : ""}`}
                >
                  {savingSettings ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : settingsSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  {savingSettings ? "Saving..." : settingsSaved ? "Saved!" : "Save All Changes"}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Game Form Modal */}
      {showGameForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">{editingGame ? "Edit Game" : "Add New Game"}</h3>
              <button onClick={() => setShowGameForm(false)} className="text-gray-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              {([
                { label: "Title *", field: "title", type: "text", placeholder: "Game title" },
                { label: "Image URL *", field: "image", type: "text", placeholder: "https://..." },
                { label: "Price (₹) *", field: "price", type: "number", placeholder: "199" },
                { label: "Original Price (₹)", field: "originalPrice", type: "number", placeholder: "999" },
                { label: "Stock", field: "stock", type: "number", placeholder: "10" },
                { label: "Genre", field: "genre", type: "text", placeholder: "Action, RPG, Sports..." },
                { label: "Platform", field: "platform", type: "text", placeholder: "PC, PS5, Xbox..." },
              ] as { label: string; field: string; type: string; placeholder: string }[]).map(({ label, field, type, placeholder }) => (
                <div key={field}>
                  <label className="block text-sm font-semibold text-gray-300 mb-1">{label}</label>
                  <input
                    type={type}
                    placeholder={placeholder}
                    value={(gameForm as any)[field] ?? ""}
                    onChange={(e) => setGameForm({ ...gameForm, [field]: type === "number" ? (e.target.value === "" ? undefined : Number(e.target.value)) : e.target.value })}
                    className="glass-input w-full px-4 py-2.5 rounded-xl text-white placeholder-gray-500 focus:outline-none"
                  />
                </div>
              ))}
              {gameForm.image && (
                <div className="glass-card p-2 rounded-xl inline-block">
                  <img src={gameForm.image} alt="Preview" className="h-20 w-16 object-cover rounded-lg" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1">Description *</label>
                <textarea
                  placeholder="Game description..."
                  value={gameForm.description}
                  onChange={(e) => setGameForm({ ...gameForm, description: e.target.value })}
                  rows={3}
                  className="glass-input w-full px-4 py-2.5 rounded-xl text-white placeholder-gray-500 focus:outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1">Installation Guide</label>
                <textarea
                  placeholder={"Step 1. Download launcher\nStep 2. Enter key\nStep 3. Enjoy!"}
                  value={gameForm.installationGuide || ""}
                  onChange={(e) => setGameForm({ ...gameForm, installationGuide: e.target.value })}
                  rows={4}
                  className="glass-input w-full px-4 py-2.5 rounded-xl text-white placeholder-gray-500 focus:outline-none resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">One step per line. Shown on game page.</p>
              </div>
              <div className="flex gap-6">
                {([{ field: "featured", label: "Featured Game" }, { field: "onSale", label: "On Sale" }] as const).map(({ field, label }) => (
                  <label key={field} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={!!(gameForm as any)[field]} onChange={(e) => setGameForm({ ...gameForm, [field]: e.target.checked })} className="w-4 h-4 accent-blue-500" />
                    <span className="text-sm text-gray-300">{label}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={saveGame} disabled={saving || !gameForm.title || !gameForm.price} className="btn-primary flex-1 py-3 rounded-xl font-semibold disabled:opacity-50">
                  {saving ? "Saving..." : editingGame ? "Save Changes" : "Add Game"}
                </button>
                <button onClick={() => setShowGameForm(false)} className="glass-btn flex-1 py-3 rounded-xl text-gray-300">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingField({ label, value, onChange, placeholder, help, icon: Icon }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; help?: string; icon?: any }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-300 mb-2">{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />}
        <input
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className={`glass-input w-full py-3 rounded-xl text-white focus:outline-none ${Icon ? "pl-10 pr-4" : "px-4"}`}
          placeholder={placeholder}
        />
      </div>
      {help && <p className="text-xs text-gray-500 mt-1">{help}</p>}
    </div>
  );
}

import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { ArrowLeft, Copy, Check, CreditCard, AlertCircle, Clock, Shield } from "lucide-react";
import { getGames, getSettings, addOrder, type Game, type Settings } from "@/lib/firebaseHelpers";

export default function Payment() {
  const { id } = useParams<{ id: string }>();
  const [game, setGame] = useState<Game | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    Promise.all([getGames(), getSettings()]).then(([games, s]) => {
      const found = games.find((g) => g.id === id);
      setGame(found || null);
      setSettings(s);
      setLoading(false);
    });
  }, [id]);

  const copyUPI = () => {
    if (settings?.upiId) {
      navigator.clipboard.writeText(settings.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePlaceOrder = async () => {
    if (!game || !game.id) return;
    setPlacing(true);
    try {
      await addOrder({
        gameId: game.id,
        gameTitle: game.title,
        price: game.price,
        buyerEmail: email || undefined,
      });
      setOrderPlaced(true);
    } catch (e) {
      console.error(e);
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Game Not Found</h2>
          <Link href="/store">
            <button className="btn-primary px-6 py-3 rounded-xl mt-4">Back to Store</button>
          </Link>
        </div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="glass-card rounded-3xl p-10 text-center max-w-md w-full">
          <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-green-400" />
          </div>
          <h2 className="text-2xl font-black text-white mb-3">Order Placed!</h2>
          <p className="text-gray-400 mb-2">Your order for <span className="text-white font-semibold">{game.title}</span> has been received.</p>
          <p className="text-gray-400 text-sm mb-8">Please complete the payment and share screenshot. Your game key will be delivered within 24 hours.</p>
          <Link href="/store">
            <button className="btn-primary px-6 py-3 rounded-xl w-full">Continue Shopping</button>
          </Link>
        </div>
      </div>
    );
  }

  const instructions = settings?.paymentInstructions?.split("\n") || [
    "1. Scan the QR code or use the UPI ID below",
    "2. Pay the exact amount shown",
    "3. Take a screenshot of the payment confirmation",
    "4. Send the screenshot to admin",
    "5. Your game key will be delivered within 24 hours",
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-2xl mx-auto">
      <Link href={`/game/${id}`}>
        <button className="flex items-center gap-2 text-gray-400 hover:text-blue-400 transition-colors mb-8 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Game
        </button>
      </Link>

      <h1 className="text-3xl font-black text-white mb-2">Complete <span className="gradient-text">Payment</span></h1>
      <p className="text-gray-400 mb-8">Secure UPI payment for your game key</p>

      <div className="glass-card rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-purple-600/5" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/10">
            <div>
              <p className="text-gray-400 text-sm">Paying for</p>
              <p className="text-white font-bold text-lg">{game.title}</p>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-sm">Total Amount</p>
              <p className="text-3xl font-black gradient-text">₹{game.price}</p>
            </div>
          </div>

          <div className="flex flex-col items-center mb-8">
            <div className="glass-card p-3 rounded-2xl mb-4 inline-block">
              <img
                src={settings?.upiQrUrl || "/qr.png"}
                alt="Payment QR Code"
                className="w-52 h-52 object-contain rounded-xl"
              />
            </div>
            <p className="text-gray-400 text-sm">Scan QR code to pay</p>
          </div>

          <div className="glass-card rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 mb-1">UPI ID</p>
                <p className="text-white font-mono font-semibold">{settings?.upiId || "yourfampay@upi"}</p>
              </div>
              <button
                onClick={copyUPI}
                className="flex items-center gap-2 glass-btn px-3 py-2 rounded-lg text-sm text-gray-300 hover:text-blue-400 transition-all"
              >
                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-bold text-white mb-3 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-400" />
              Payment Instructions
            </h3>
            <ol className="space-y-2">
              {instructions.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-300">
                  <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                    {i + 1}
                  </span>
                  {step.replace(/^\d+\.\s*/, "")}
                </li>
              ))}
            </ol>
          </div>

          <div className="mb-6">
            <label className="text-sm text-gray-400 block mb-2">Your Email (optional, for delivery)</label>
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="glass-input w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none"
            />
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={placing}
            className="btn-primary w-full py-4 rounded-xl text-lg font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {placing ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Placing Order...
              </span>
            ) : (
              "I've Made the Payment"
            )}
          </button>

          <div className="flex items-center justify-center gap-6 mt-6 text-xs text-gray-500">
            <span className="flex items-center gap-1"><Shield className="w-3 h-3 text-green-400" /> Secure</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-blue-400" /> 24hr Delivery</span>
          </div>
        </div>
      </div>
    </div>
  );
}

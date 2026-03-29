import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { ArrowLeft, ShoppingCart, Package, Star, Zap, AlertCircle, CheckCircle2 } from "lucide-react";
import { getGames, type Game } from "@/lib/firebaseHelpers";

export default function GamePage() {
  const { id } = useParams<{ id: string }>();
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    getGames().then((games) => {
      const found = games.find((g) => g.id === id);
      setGame(found || null);
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 px-4 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 w-32 bg-white/10 rounded mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="aspect-[3/4] bg-white/10 rounded-2xl max-h-96" />
            <div className="space-y-4">
              <div className="h-8 bg-white/10 rounded w-3/4" />
              <div className="h-4 bg-white/10 rounded w-1/2" />
              <div className="h-24 bg-white/10 rounded" />
              <div className="h-12 bg-white/10 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Game Not Found</h2>
          <p className="text-gray-400 mb-6">The game you're looking for doesn't exist.</p>
          <Link href="/store">
            <button className="btn-primary px-6 py-3 rounded-xl">Back to Store</button>
          </Link>
        </div>
      </div>
    );
  }

  const discount = game.originalPrice
    ? Math.round(((game.originalPrice - game.price) / game.originalPrice) * 100)
    : 0;

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-7xl mx-auto">
      <Link href="/store">
        <button className="flex items-center gap-2 text-gray-400 hover:text-blue-400 transition-colors mb-8 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Store
        </button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="relative">
          <div className="rounded-2xl overflow-hidden aspect-[3/4] max-h-96 lg:max-h-none">
            <img
              src={imgError ? "https://placehold.co/400x533/1a1a2e/4f46e5?text=Game" : game.image}
              alt={game.title}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          </div>

          {game.onSale && discount > 0 && (
            <div className="absolute top-4 left-4 bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
              <Zap className="w-4 h-4" /> -{discount}% OFF
            </div>
          )}

          {game.featured && (
            <div className="absolute top-4 right-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-sm font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
              <Star className="w-4 h-4 fill-white" /> Featured
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="mb-2 flex items-center gap-2">
            {game.genre && (
              <span className="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {game.genre}
              </span>
            )}
            {game.platform && (
              <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {game.platform}
              </span>
            )}
          </div>

          <h1 className="text-3xl lg:text-4xl font-black text-white mb-4">{game.title}</h1>

          <div className="flex items-end gap-4 mb-6">
            <div className="text-4xl font-black gradient-text">₹{game.price}</div>
            {game.originalPrice && (
              <div>
                <div className="text-gray-500 line-through text-lg">₹{game.originalPrice}</div>
                <div className="text-green-400 text-sm font-semibold">Save ₹{game.originalPrice - game.price}</div>
              </div>
            )}
          </div>

          <div className="glass-card rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-semibold text-white">Stock Status</span>
            </div>
            {game.stock > 0 ? (
              <span className="text-green-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> {game.stock} units available
              </span>
            ) : (
              <span className="text-red-400 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" /> Out of stock
              </span>
            )}
          </div>

          <p className="text-gray-300 leading-relaxed mb-6">{game.description}</p>

          {game.stock > 0 ? (
            <Link href={`/payment/${game.id}`}>
              <button className="btn-primary w-full flex items-center justify-center gap-2 py-4 rounded-xl text-lg font-semibold mb-4">
                <ShoppingCart className="w-5 h-5" />
                Buy Now — ₹{game.price}
              </button>
            </Link>
          ) : (
            <button disabled className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-lg font-semibold mb-4 bg-gray-700 text-gray-500 cursor-not-allowed">
              Out of Stock
            </button>
          )}

          <Link href="/request">
            <button className="glass-btn w-full py-3 rounded-xl text-gray-300 hover:text-white transition-all text-sm">
              Request a different game
            </button>
          </Link>

          {game.installationGuide && (
            <div className="mt-8 glass-card rounded-xl p-5">
              <h3 className="font-bold text-white mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                Installation Guide
              </h3>
              <ol className="space-y-2">
                {game.installationGuide.split("\n").map((step, i) => (
                  <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                    <span className="text-blue-400 font-bold flex-shrink-0">{i + 1}.</span>
                    {step.replace(/^\d+\.\s*/, "")}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

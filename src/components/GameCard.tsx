import { useState } from "react";
import { Link } from "wouter";
import { ShoppingCart, Star, Zap } from "lucide-react";
import type { Game } from "@/lib/firebaseHelpers";

interface GameCardProps {
  game: Game;
}

export default function GameCard({ game }: GameCardProps) {
  const [imgError, setImgError] = useState(false);
  const discount = game.originalPrice
    ? Math.round(((game.originalPrice - game.price) / game.originalPrice) * 100)
    : 0;

  return (
    <Link href={`/game/${game.id}`}>
      <div className="glass-card rounded-2xl overflow-hidden hover-lift cursor-pointer group h-full flex flex-col">
        <div className="relative overflow-hidden aspect-[3/4]">
          <img
            src={imgError ? "https://placehold.co/300x400/1a1a2e/4f46e5?text=Game" : game.image}
            alt={game.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
            onError={() => setImgError(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

          {game.onSale && discount > 0 && (
            <div className="absolute top-3 left-3 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
              <Zap className="w-3 h-3" /> -{discount}%
            </div>
          )}

          {game.featured && (
            <div className="absolute top-3 right-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
              <Star className="w-3 h-3 fill-white" /> Featured
            </div>
          )}

          {game.stock === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white font-bold text-lg">Out of Stock</span>
            </div>
          )}
        </div>

        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-bold text-white text-sm mb-1 line-clamp-1 group-hover:text-blue-400 transition-colors">
            {game.title}
          </h3>

          {game.platform && (
            <span className="text-xs text-gray-400 mb-2">{game.platform} • {game.genre}</span>
          )}

          <p className="text-xs text-gray-400 line-clamp-2 mb-3 flex-1">{game.description}</p>

          <div className="flex items-center justify-between mt-auto">
            <div>
              <div className="text-lg font-bold gradient-text">₹{game.price}</div>
              {game.originalPrice && (
                <div className="text-xs text-gray-500 line-through">₹{game.originalPrice}</div>
              )}
            </div>

            <div
              className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                game.stock > 0
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white glow-btn group-hover:from-blue-500 group-hover:to-purple-500"
                  : "bg-gray-700 text-gray-400 cursor-not-allowed"
              }`}
            >
              <ShoppingCart className="w-3 h-3" />
              Buy
            </div>
          </div>

          <div className="mt-2 text-xs text-gray-500">
            {game.stock > 0 ? (
              <span className="text-green-400">✓ {game.stock} in stock</span>
            ) : (
              <span className="text-red-400">✗ Out of stock</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

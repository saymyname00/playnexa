import { useState, useEffect, useMemo } from "react";
import { Search, SlidersHorizontal, Gamepad2 } from "lucide-react";
import GameCard from "@/components/GameCard";
import { subscribeToGames, type Game } from "@/lib/firebaseHelpers";

const sortOptions = [
  { value: "featured", label: "Featured First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name A-Z" },
  { value: "sale", label: "On Sale" },
];

export default function Store() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [showSort, setShowSort] = useState(false);

  useEffect(() => {
    const unsub = subscribeToGames((data) => {
      setGames(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const filtered = useMemo(() => {
    let result = games.filter(
      (g) =>
        g.title.toLowerCase().includes(search.toLowerCase()) ||
        (g.genre || "").toLowerCase().includes(search.toLowerCase()) ||
        (g.platform || "").toLowerCase().includes(search.toLowerCase())
    );

    switch (sort) {
      case "price-asc":
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      case "name":
        result = [...result].sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "sale":
        result = [...result].filter((g) => g.onSale);
        break;
      case "featured":
      default:
        result = [...result].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return result;
  }, [games, search, sort]);

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-7xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-black text-white mb-2">
          Game <span className="gradient-text">Store</span>
        </h1>
        <p className="text-gray-400">Browse our collection of premium gaming deals</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="search"
            placeholder="Search games, genres, platforms..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input w-full pl-12 pr-4 py-3 rounded-xl text-white placeholder-gray-400 focus:outline-none"
          />
        </div>

        <div className="relative">
          <button
            onClick={() => setShowSort(!showSort)}
            className="glass-btn flex items-center gap-2 px-4 py-3 rounded-xl text-gray-300 hover:text-white transition-all whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {sortOptions.find((o) => o.value === sort)?.label}
          </button>

          {showSort && (
            <div className="absolute right-0 top-full mt-2 w-52 glass-card rounded-xl overflow-hidden z-10 shadow-2xl">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    setSort(option.value);
                    setShowSort(false);
                  }}
                  className={`w-full text-left px-4 py-3 text-sm transition-all hover:bg-white/10 ${
                    sort === option.value ? "text-blue-400 bg-white/5" : "text-gray-300"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="glass-card rounded-2xl overflow-hidden animate-pulse">
              <div className="aspect-[3/4] bg-white/10" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-white/10 rounded" />
                <div className="h-3 bg-white/10 rounded w-2/3" />
                <div className="h-6 bg-white/10 rounded mt-3" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <>
          <p className="text-gray-400 text-sm mb-6">
            Showing {filtered.length} game{filtered.length !== 1 ? "s" : ""}
            {search && ` for "${search}"`}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filtered.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-24">
          <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
            <Gamepad2 className="w-10 h-10 text-gray-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No games found</h3>
          <p className="text-gray-400">
            {search ? `No results for "${search}". Try a different search.` : "No games available yet."}
          </p>
        </div>
      )}
    </div>
  );
}

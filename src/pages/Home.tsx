import { useState, useEffect } from "react";
import { Link } from "wouter";
import Particles from "@/components/Particles";
import GameCard from "@/components/GameCard";
import { Shield, Truck, CheckCircle2, HeadphonesIcon, TrendingDown, Lock, Zap, Star, ChevronRight, Play, Megaphone, X } from "lucide-react";
import { subscribeToGames, seedSampleGames, subscribeToSettings, type Game, type SiteSettings } from "@/lib/firebaseHelpers";

const trustCards = [
  { icon: Shield, title: "Secure Payment", desc: "100% safe UPI & encrypted transactions" },
  { icon: Truck, title: "Fast Delivery", desc: "Game keys delivered within 24 hours" },
  { icon: CheckCircle2, title: "Genuine Games", desc: "All keys verified and authentic" },
  { icon: HeadphonesIcon, title: "Customer Support", desc: "24/7 support for all queries" },
];

const whyChooseUs = [
  { icon: TrendingDown, title: "Lowest Prices", desc: "Starting at just ₹199" },
  { icon: Lock, title: "Virus Free", desc: "Clean & safe game files" },
  { icon: Truck, title: "Safe Delivery", desc: "Guaranteed key delivery" },
  { icon: HeadphonesIcon, title: "Support", desc: "Always here to help" },
  { icon: Star, title: "Verified", desc: "Trusted by 1000+ gamers" },
];

export default function Home() {
  const [games, setGames] = useState<Game[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [announcementClosed, setAnnouncementClosed] = useState(false);

  useEffect(() => {
    const unsubSettings = subscribeToSettings(setSettings);
    seedSampleGames().then(() => {
      const unsubGames = subscribeToGames((data) => {
        setGames(data);
        setLoading(false);
      });
      return unsubGames;
    });
    return () => unsubSettings();
  }, []);

  const featuredGames = games.filter((g) => g.featured).slice(0, 4);
  const heroTitle = settings?.heroTitle || "Launch Deals";
  const heroSubtitle = settings?.heroSubtitle || "Limited stock • Fast delivery • Secure payment";
  const heroPrice = settings?.heroStartingPrice || "199";
  const announcement = settings?.siteAnnouncement;

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Announcement Banner */}
      {announcement && !announcementClosed && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-gradient-to-r from-blue-600/90 to-purple-600/90 backdrop-blur-sm text-center text-sm py-2 px-10 flex items-center justify-center gap-2 announcement-text">
          <Megaphone className="w-4 h-4 flex-shrink-0" />
          <span>{announcement}</span>
          <button onClick={() => setAnnouncementClosed(true)} className="absolute right-4 top-1/2 -translate-y-1/2 opacity-80 hover:opacity-100 transition-opacity">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Hero */}
      <section className={`relative min-h-screen flex items-center justify-center overflow-hidden hero-bg ${announcement && !announcementClosed ? "pt-8" : ""}`}>
        <Particles />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0a0a1a]" />

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 glass-card px-4 py-2 rounded-full text-sm text-blue-300 mb-6 animate-fade-in">
            <Zap className="w-4 h-4 text-yellow-400" />
            Limited Stock Available
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-black mb-6 animate-fade-in-up">
            <span className="gradient-text">{heroTitle}</span>
            <br />
            <span className="text-white">Starting ₹{heroPrice}</span>
          </h1>

          <p className="text-xl text-gray-300 mb-10 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            {heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <Link href="/store">
              <button className="btn-primary flex items-center gap-2 px-8 py-4 rounded-xl text-lg font-semibold">
                <Play className="w-5 h-5" />
                Browse Deals
              </button>
            </Link>
            <a href="#how-it-works">
              <button className="glass-btn px-8 py-4 rounded-xl text-lg font-semibold text-white hover:bg-white/10 transition-all">
                How it Works
              </button>
            </a>
          </div>

          <div className="mt-16 flex flex-wrap justify-center gap-6 text-sm text-gray-400 animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-green-400" /> 1000+ Happy Customers</span>
            <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-green-400" /> Instant Delivery</span>
            <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-green-400" /> 100% Genuine Keys</span>
          </div>
        </div>
      </section>

      {/* Trust Cards */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trustCards.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card rounded-2xl p-6 text-center hover-lift">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30 flex items-center justify-center mx-auto mb-4">
                <Icon className="w-7 h-7 text-blue-400" />
              </div>
              <h3 className="font-bold text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="how-it-works" className="py-16 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-white mb-4">Why Choose <span className="gradient-text">PlayNexa</span>?</h2>
          <p className="text-gray-400">Everything you need for the best gaming experience</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {whyChooseUs.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card rounded-2xl p-5 text-center hover-lift group">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-600/20 border border-purple-500/30 flex items-center justify-center mx-auto mb-3 group-hover:border-purple-400/50 transition-all">
                <Icon className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="font-bold text-white text-sm mb-1">{title}</h3>
              <p className="text-xs text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Games */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-black text-white">Popular <span className="gradient-text">Games</span></h2>
            <p className="text-gray-400 mt-1">Handpicked bestsellers at best prices</p>
          </div>
          <Link href="/store">
            <button className="flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors text-sm font-semibold">
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-card rounded-2xl overflow-hidden animate-pulse">
                <div className="aspect-[3/4] bg-white/10" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-white/10 rounded" />
                  <div className="h-3 bg-white/10 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredGames.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
            <p>No games available yet. Check back soon!</p>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <div className="glass-card rounded-3xl p-10 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10" />
          <div className="relative z-10">
            <h2 className="text-3xl font-black text-white mb-4">Can't find your game?</h2>
            <p className="text-gray-400 mb-8 max-w-lg mx-auto">
              Request any game and we'll source it for you at the best possible price.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/request">
                <button className="btn-primary px-8 py-4 rounded-xl text-lg font-semibold">Request a Game</button>
              </Link>
              <Link href="/contact">
                <button className="glass-btn px-8 py-4 rounded-xl text-lg font-semibold text-white hover:bg-white/10 transition-all">Contact Us</button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

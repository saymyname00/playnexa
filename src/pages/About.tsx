import { Shield, TrendingDown, Truck, HeadphonesIcon, Star, Gamepad2, Users, Award } from "lucide-react";

const features = [
  {
    icon: TrendingDown,
    title: "Affordable Pricing",
    desc: "We source game keys directly from publishers and trusted distributors, allowing us to offer prices starting as low as ₹199 — far below retail market prices. Every deal is verified for authenticity.",
    color: "from-blue-500/20 to-blue-600/20",
    border: "border-blue-500/30",
    iconColor: "text-blue-400",
  },
  {
    icon: Truck,
    title: "Safe & Fast Delivery",
    desc: "Your game key is delivered digitally within 24 hours of payment confirmation. We verify every payment manually to ensure a smooth and secure transaction for both parties.",
    color: "from-purple-500/20 to-purple-600/20",
    border: "border-purple-500/30",
    iconColor: "text-purple-400",
  },
  {
    icon: HeadphonesIcon,
    title: "Customer Support",
    desc: "Our dedicated support team is always available to help you with any queries — whether it's about a game, payment issue, or installation help. We respond within a few hours.",
    color: "from-pink-500/20 to-pink-600/20",
    border: "border-pink-500/30",
    iconColor: "text-pink-400",
  },
  {
    icon: Shield,
    title: "Trusted & Secure",
    desc: "All payments are processed via secure UPI transactions. We never store your financial information. Our games are 100% genuine, virus-free, and ready to activate.",
    color: "from-green-500/20 to-green-600/20",
    border: "border-green-500/30",
    iconColor: "text-green-400",
  },
];

const stats = [
  { icon: Users, label: "Happy Customers", value: "1000+" },
  { icon: Gamepad2, label: "Games Available", value: "500+" },
  { icon: Star, label: "Average Rating", value: "4.9/5" },
  { icon: Award, label: "Years of Service", value: "3+" },
];

export default function About() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 glass-card px-4 py-2 rounded-full text-sm text-blue-300 mb-6">
          <Gamepad2 className="w-4 h-4" />
          About PlayNexa
        </div>
        <h1 className="text-4xl lg:text-5xl font-black text-white mb-6">
          Your Trusted Gaming{" "}
          <span className="gradient-text">Partner</span>
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">
          PlayNexa was founded with a simple mission: make gaming accessible to everyone by offering 
          premium game keys at prices that don't break the bank. We believe every gamer deserves 
          to enjoy their favorite titles without compromise.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-16">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="glass-card rounded-2xl p-6 text-center hover-lift">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30 flex items-center justify-center mx-auto mb-3">
              <Icon className="w-6 h-6 text-blue-400" />
            </div>
            <div className="text-2xl font-black gradient-text mb-1">{value}</div>
            <div className="text-sm text-gray-400">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        {features.map(({ icon: Icon, title, desc, color, border, iconColor }) => (
          <div key={title} className="glass-card rounded-2xl p-8 hover-lift">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} border ${border} flex items-center justify-center mb-5`}>
              <Icon className={`w-7 h-7 ${iconColor}`} />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
            <p className="text-gray-400 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <div className="glass-card rounded-3xl p-10 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5" />
        <div className="relative z-10">
          <h2 className="text-3xl font-black text-white mb-4">Our Promise to You</h2>
          <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed mb-8">
            Every game key sold on PlayNexa goes through a rigorous verification process. 
            We guarantee authenticity, fast delivery, and full support if anything goes wrong. 
            Your satisfaction is our highest priority — and we back that promise with action, not just words.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {["100% Genuine Keys", "Instant Support", "Secure Payments", "Fast Delivery"].map((item) => (
              <span key={item} className="glass-card px-4 py-2 rounded-full text-sm text-blue-300 border border-blue-500/20">
                ✓ {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

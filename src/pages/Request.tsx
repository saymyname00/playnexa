import { useState } from "react";
import { Gamepad2, CheckCircle2, AlertCircle } from "lucide-react";
import { addRequest } from "@/lib/firebaseHelpers";

export default function Request() {
  const [form, setForm] = useState({
    gameName: "",
    budget: "",
    notes: "",
    email: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.gameName.trim()) newErrors.gameName = "Game name is required";
    const budget = Number(form.budget);
    if (!form.budget) newErrors.budget = "Budget is required";
    else if (isNaN(budget) || budget < 159) newErrors.budget = "Budget must be at least ₹159";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = "Enter a valid email";
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    try {
      await addRequest({
        gameName: form.gameName,
        budget: Number(form.budget),
        notes: form.notes,
        email: form.email,
      });
      setSubmitted(true);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="glass-card rounded-3xl p-10 text-center max-w-md w-full">
          <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-400" />
          </div>
          <h2 className="text-2xl font-black text-white mb-3">Request Submitted!</h2>
          <p className="text-gray-400 mb-8">
            We've received your request for <span className="text-white font-semibold">{form.gameName}</span>. 
            We'll reach out to your email within 24-48 hours.
          </p>
          <button
            onClick={() => { setSubmitted(false); setForm({ gameName: "", budget: "", notes: "", email: "" }); }}
            className="btn-primary px-6 py-3 rounded-xl w-full"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-2xl mx-auto">
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30 flex items-center justify-center">
            <Gamepad2 className="w-5 h-5 text-blue-400" />
          </div>
          <h1 className="text-3xl font-black text-white">
            Request a <span className="gradient-text">Game</span>
          </h1>
        </div>
        <p className="text-gray-400">
          Can't find your game? Tell us what you want and we'll source it for you at the best price.
        </p>
      </div>

      <div className="glass-card rounded-3xl p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Game Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Spider-Man Miles Morales, Baldur's Gate 3..."
              value={form.gameName}
              onChange={(e) => {
                setForm({ ...form, gameName: e.target.value });
                if (errors.gameName) setErrors({ ...errors, gameName: "" });
              }}
              className={`glass-input w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none ${errors.gameName ? "border-red-500/50" : ""}`}
            />
            {errors.gameName && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.gameName}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Your Budget (₹) <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
              <input
                type="number"
                min="159"
                placeholder="Minimum ₹159"
                value={form.budget}
                onChange={(e) => {
                  setForm({ ...form, budget: e.target.value });
                  if (errors.budget) setErrors({ ...errors, budget: "" });
                }}
                className={`glass-input w-full pl-8 pr-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none ${errors.budget ? "border-red-500/50" : ""}`}
              />
            </div>
            {errors.budget && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.budget}
              </p>
            )}
            <p className="mt-1 text-xs text-gray-500">Minimum budget: ₹159</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Additional Notes
            </label>
            <textarea
              placeholder="Platform preference, region, any other details..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={4}
              className="glass-input w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Email Address <span className="text-red-400">*</span>
            </label>
            <input
              type="email"
              placeholder="your@email.com"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                if (errors.email) setErrors({ ...errors, email: "" });
              }}
              className={`glass-input w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none ${errors.email ? "border-red-500/50" : ""}`}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.email}
              </p>
            )}
            <p className="mt-1 text-xs text-gray-500">We'll contact you at this email with pricing details</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-4 rounded-xl text-lg font-semibold disabled:opacity-60"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting...
              </span>
            ) : (
              "Submit Request"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

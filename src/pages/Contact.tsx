import { useState, useEffect } from "react";
import { Instagram, Mail, MessageCircle, Send, CheckCircle2, AlertCircle, Phone, ExternalLink } from "lucide-react";
import { addContactMessage, getSettings, type SiteSettings } from "@/lib/firebaseHelpers";

export default function Contact() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (!form.message.trim()) e.message = "Message is required";
    else if (form.message.trim().length < 10) e.message = "Message must be at least 10 characters";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      await addContactMessage({ name: form.name, email: form.email, message: form.message });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const contactLinks = [
    settings?.contactEmail && {
      icon: Mail,
      label: "Email Us",
      value: settings.contactEmail,
      href: `mailto:${settings.contactEmail}`,
      color: "from-blue-500/20 to-blue-600/20",
      border: "border-blue-500/30",
      iconColor: "text-blue-400",
      bg: "bg-blue-500",
    },
    settings?.contactInstagram && {
      icon: Instagram,
      label: "Instagram",
      value: settings.contactInstagram,
      href: settings.contactInstagramUrl || `https://instagram.com/${settings.contactInstagram.replace("@", "")}`,
      color: "from-pink-500/20 to-purple-600/20",
      border: "border-pink-500/30",
      iconColor: "text-pink-400",
      bg: "bg-gradient-to-br from-pink-500 to-purple-600",
    },
    settings?.whatsappNumber && {
      icon: Phone,
      label: "WhatsApp",
      value: `+${settings.whatsappNumber}`,
      href: `https://wa.me/${settings.whatsappNumber}`,
      color: "from-green-500/20 to-green-600/20",
      border: "border-green-500/30",
      iconColor: "text-green-400",
      bg: "bg-green-500",
    },
    settings?.discordUrl && {
      icon: MessageCircle,
      label: "Discord",
      value: "Join our server",
      href: settings.discordUrl,
      color: "from-indigo-500/20 to-indigo-600/20",
      border: "border-indigo-500/30",
      iconColor: "text-indigo-400",
      bg: "bg-indigo-500",
    },
  ].filter(Boolean) as any[];

  if (submitted) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="glass-card rounded-3xl p-10 text-center max-w-md w-full">
          <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-400" />
          </div>
          <h2 className="text-2xl font-black text-white mb-3">Message Sent!</h2>
          <p className="text-gray-400 mb-8">
            Thanks for reaching out! We'll get back to you at <span className="text-white font-semibold">{form.email}</span> soon.
          </p>
          <button
            onClick={() => { setSubmitted(false); setForm({ name: "", email: "", message: "" }); }}
            className="btn-primary px-6 py-3 rounded-xl w-full"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-6xl mx-auto">
      <div className="text-center mb-14">
        <div className="inline-flex items-center gap-2 glass-card px-4 py-2 rounded-full text-sm text-blue-300 mb-6">
          <MessageCircle className="w-4 h-4" />
          Get in Touch
        </div>
        <h1 className="text-4xl lg:text-5xl font-black text-white mb-4">
          Contact <span className="gradient-text">Us</span>
        </h1>
        <p className="text-gray-400 max-w-xl mx-auto text-lg">
          Have a question, need help, or want to report an issue? We're here for you — reach out anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div>
          <h2 className="text-xl font-bold text-white mb-6">Reach Us Directly</h2>

          {contactLinks.length > 0 ? (
            <div className="space-y-4 mb-8">
              {contactLinks.map(({ icon: Icon, label, value, href, color, border, iconColor, bg }: any) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`glass-card rounded-2xl p-5 flex items-center gap-4 hover-lift cursor-pointer bg-gradient-to-r ${color} border ${border} block no-underline group`}
                >
                  <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                    <p className={`font-semibold ${iconColor} truncate`}>{value}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-500 group-hover:text-gray-300 transition-colors flex-shrink-0" />
                </a>
              ))}
            </div>
          ) : (
            <div className="glass-card rounded-2xl p-6 mb-8 text-center text-gray-400">
              <p>Contact information not configured yet.</p>
            </div>
          )}

          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold text-white mb-4">Response Times</h3>
            <div className="space-y-3">
              {[
                { label: "General Inquiries", time: "Within 24 hours", color: "text-blue-400" },
                { label: "Order Support", time: "Within 6 hours", color: "text-green-400" },
                { label: "Technical Issues", time: "Within 12 hours", color: "text-purple-400" },
              ].map(({ label, time, color }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">{label}</span>
                  <span className={`text-sm font-semibold ${color}`}>{time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-6">Send a Message</h2>
          <div className="glass-card rounded-3xl p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Your Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={(e) => { setForm({ ...form, name: e.target.value }); if (errors.name) setErrors({ ...errors, name: "" }); }}
                  className={`glass-input w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none ${errors.name ? "border-red-500/50" : ""}`}
                />
                {errors.name && <p className="mt-1 text-xs text-red-400 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={form.email}
                  onChange={(e) => { setForm({ ...form, email: e.target.value }); if (errors.email) setErrors({ ...errors, email: "" }); }}
                  className={`glass-input w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none ${errors.email ? "border-red-500/50" : ""}`}
                />
                {errors.email && <p className="mt-1 text-xs text-red-400 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Message <span className="text-red-400">*</span>
                </label>
                <textarea
                  placeholder="Tell us how we can help you..."
                  value={form.message}
                  onChange={(e) => { setForm({ ...form, message: e.target.value }); if (errors.message) setErrors({ ...errors, message: "" }); }}
                  rows={6}
                  className={`glass-input w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none resize-none ${errors.message ? "border-red-500/50" : ""}`}
                />
                {errors.message && <p className="mt-1 text-xs text-red-400 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.message}</p>}
                <p className="mt-1 text-xs text-gray-500">{form.message.length} characters</p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-4 rounded-xl text-lg font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                ) : (
                  <><Send className="w-5 h-5" /> Send Message</>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

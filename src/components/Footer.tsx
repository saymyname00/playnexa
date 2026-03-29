import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Gamepad2, Heart, Instagram, Mail, Phone, MessageCircle, ExternalLink } from "lucide-react";
import { subscribeToSettings, type SiteSettings } from "@/lib/firebaseHelpers";

export default function Footer() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    const unsub = subscribeToSettings(setSettings);
    return unsub;
  }, []);

  const socialLinks = [
    settings?.contactEmail && {
      icon: Mail,
      href: `mailto:${settings.contactEmail}`,
      label: settings.contactEmail,
      color: "hover:text-blue-400",
    },
    settings?.contactInstagram && {
      icon: Instagram,
      href: settings.contactInstagramUrl || `https://instagram.com/${settings.contactInstagram.replace("@", "")}`,
      label: settings.contactInstagram,
      color: "hover:text-pink-400",
    },
    settings?.whatsappNumber && {
      icon: Phone,
      href: `https://wa.me/${settings.whatsappNumber}`,
      label: "WhatsApp",
      color: "hover:text-green-400",
    },
    settings?.discordUrl && {
      icon: MessageCircle,
      href: settings.discordUrl,
      label: "Discord",
      color: "hover:text-indigo-400",
    },
  ].filter(Boolean) as any[];

  const siteName = settings?.siteName || "PlayNexa";
  const tagline = settings?.siteTagline || "Premium gaming deals at unbeatable prices. Your trusted source for genuine game keys.";

  return (
    <footer className="mt-20 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Gamepad2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">{siteName}</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">{tagline}</p>

            {socialLinks.length > 0 && (
              <div className="flex flex-col gap-2">
                {socialLinks.map(({ icon: Icon, href, label, color }: any) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center gap-2 text-sm text-gray-400 ${color} transition-colors group`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="truncate">{label}</span>
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { href: "/", label: "Home" },
                { href: "/store", label: "Store" },
                { href: "/request", label: "Request a Game" },
                { href: "/about", label: "About Us" },
                { href: "/contact", label: "Contact Us" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>
                    <span className="text-sm text-gray-400 hover:text-blue-400 transition-colors cursor-pointer">
                      {link.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>Fast delivery within 24 hours</li>
              <li>Genuine game keys guaranteed</li>
              <li>Customer support available</li>
              <li>Secure UPI payment</li>
            </ul>

            {settings?.contactEmail && (
              <div className="mt-4">
                <a href={`mailto:${settings.contactEmail}`} className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors">
                  <Mail className="w-4 h-4" />
                  {settings.contactEmail}
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            {settings?.footerText || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`}
          </p>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-red-400 fill-red-400" /> for gamers
          </p>
        </div>
      </div>
    </footer>
  );
}

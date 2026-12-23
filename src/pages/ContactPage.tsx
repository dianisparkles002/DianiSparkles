import React, { useEffect } from 'react';
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { normalizeWhatsAppUrl, sanitizeHttpUrl, updatePageSEO } from '../lib/utils';
import { ReserveForm } from '../components/ReserveForm';
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  TikTokIcon,
  WhatsAppIcon,
} from '../components/SocialIcons';

export const ContactPage: React.FC = () => {
  const { lang, settings } = useApp();
  const t = getCopy(lang);

  useEffect(() => {
    updatePageSEO({
      title: `Visit or Contact Us – ${settings.businessName} Diani Beach`,
      description:
        'Find Diani Sparkles in Mvindeni, Diani Beach, Kwale County, Kenya. Call, WhatsApp, email or reserve your table online.',
    });
  }, [settings.businessName]);

  const waUrl = normalizeWhatsAppUrl(
    settings.whatsappDigits,
    'Hello Diani Sparkles, I would like to get in touch.',
  );

  const safeMapsUrl = sanitizeHttpUrl(
    settings.mapsUrl,
    'https://www.google.com/maps/search/?api=1&query=-4.3211875,39.5466875',
  );

  const socials = [
    {
      label: 'Facebook',
      href: sanitizeHttpUrl(
        settings.facebookUrl,
        'https://www.facebook.com/profile.php?id=61596941510696',
      ),
      icon: <FacebookIcon className="w-4 h-4" />,
    },
    {
      label: `Instagram (${settings.instagramHandle})`,
      href: sanitizeHttpUrl(
        settings.instagramUrl,
        'https://www.instagram.com/diani_sparkles_bar_restaurant/',
      ),
      icon: <InstagramIcon className="w-4 h-4" />,
    },
    {
      label: `TikTok (${settings.tiktokHandle})`,
      href: sanitizeHttpUrl(settings.tiktokUrl, 'https://www.tiktok.com/@diani_sparkles?lang=en'),
      icon: <TikTokIcon className="w-4 h-4" />,
    },
    {
      label: 'LinkedIn',
      href: sanitizeHttpUrl(
        settings.linkedinUrl,
        'https://www.linkedin.com/company/diani-sparkles-bar-restaurant/home/?viewAsMember=true',
      ),
      icon: <LinkedInIcon className="w-4 h-4" />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A5E00] mb-2">
          <MapPin className="w-4 h-4 text-[#D49400]" />
          <span>Mvindeni · Diani Beach · Kwale County</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#06184B]">
          {t.contact.title}
        </h1>
        <p className="mt-3 text-base text-[#4D5975]">{t.contact.intro}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 glass-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EEF2F9] text-[#06184B] flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-[#06184B]">{t.contact.phone}</p>
                <a
                  href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
                  className="text-[#4D5975] hover:text-[#06184B] hover:underline tabular-nums"
                >
                  {settings.phoneDisplay}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EEF2F9] text-[#06184B] flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              </div>
              <div>
                <p className="font-semibold text-[#06184B]">{t.contact.whatsapp}</p>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#4D5975] hover:text-[#06184B] hover:underline tabular-nums"
                >
                  +{settings.whatsappDigits}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EEF2F9] text-[#06184B] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-[#06184B]">{t.contact.email}</p>
                <a
                  href={`mailto:${settings.email}`}
                  className="text-[#4D5975] hover:text-[#06184B] hover:underline break-all"
                >
                  {settings.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EEF2F9] text-[#06184B] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-[#06184B]">{t.contact.address}</p>
                <p className="text-[#4D5975]">{settings.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EEF2F9] text-[#06184B] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-[#06184B]">{t.contact.hours}</p>
                <p className="text-[#4D5975]">{settings.hours[lang]}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <a
              href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#06184B] text-white text-xs font-semibold hover:bg-[#0B256B] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#F7C948]" />
              <span>{t.actions.callNow}</span>
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#DCE1EC] text-[#06184B] text-xs font-semibold hover:bg-[#EEF2F9] transition-colors"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
              <span>{t.actions.whatsapp}</span>
            </a>
            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#DCE1EC] text-[#06184B] text-xs font-semibold hover:bg-[#EEF2F9] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#D49400]" />
              <span>{t.actions.openMaps}</span>
            </a>
          </div>

          <div className="pt-5 border-t border-[#DCE1EC]">
            <p className="text-xs font-semibold text-[#06184B] mb-3">
              {t.contact.followUs}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {socials.map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#F8F9FC] border border-[#DCE1EC] text-xs font-medium text-[#06184B] hover:border-[#D49400] hover:bg-[#FEF8E7] transition-colors"
                >
                  <span className="text-[#06184B]">{soc.icon}</span>
                  <span className="truncate">{soc.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          {/* Clickable Embedded Google Map */}
          <div className="relative w-full h-72 rounded-2xl overflow-hidden border border-[#DCE1EC] bg-[#EEF2F9] shadow-sm group">
            <iframe
              title="Diani Sparkles Google Maps Location"
              src="https://maps.google.com/maps?q=-4.3211875,39.5466875&z=16&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0"
            />
            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#06184B] text-[#F7C948] text-xs font-semibold shadow-lg hover:bg-[#0B256B] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{t.actions.openMaps}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <ReserveForm id="contact-reserve" />
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { motion } from 'framer-motion';
import {
  BedDouble,
  Calendar,
  Check,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  formatKES,
  isValidKenyanPhone,
  normalizeWhatsAppUrl,
  safeId,
  updatePageSEO,
} from '../lib/utils';
import { CoastalImage } from '../components/CoastalImage';
import { WhatsAppIcon } from '../components/SocialIcons';

export const RoomsPage: React.FC = () => {
  const { lang, settings, rooms } = useApp();
  const t = getCopy(lang);
  const [roomType, setRoomType] = useState(rooms[0]?.name.en || 'Ocean Breeze (Bed & Breakfast)');
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    updatePageSEO({
      title: `Accommodation on Diani Beach – ${settings.businessName}`,
      description:
        'Comfortable rooms in Mvindeni, Diani Beach with private balconies, AC options and sunrise views. Rates from KES 2,500 per night.',
    });
  }, [settings.businessName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (honeypot) return;

    if (!name.trim() || !phone.trim() || !checkIn || !checkOut) {
      setError(t.forms.requiredError);
      return;
    }
    if (!isValidKenyanPhone(phone)) {
      setError(t.forms.phoneError);
      return;
    }
    if (checkOut <= checkIn) {
      setError(t.forms.dateOrderError);
      return;
    }

    setSubmitting(true);
    const id = safeId('room');
    try {
      await setDoc(doc(db, 'room_enquiries', id), {
        roomType,
        guests: Number(guests),
        name: name.trim().slice(0, 120),
        phone: phone.trim().slice(0, 30),
        checkIn,
        checkOut,
        ...(message.trim() ? { message: message.trim().slice(0, 1200) } : {}),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSuccess(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `room_enquiries/${id}`);
      } catch {
        setError(t.forms.errorSubmit);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const waUrl = normalizeWhatsAppUrl(
    settings.whatsappDigits,
    `Hello Diani Sparkles, room enquiry: ${roomType}, ${guests} guests, check-in ${checkIn}, check-out ${checkOut}. Name: ${name}, phone: ${phone}. ${message}`,
  );

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-lg text-[#0C1733] focus:border-[#06184B] focus:ring-2 focus:ring-[#D49400]/25 focus:outline-none';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A5E00] mb-2">
          <BedDouble className="w-4 h-4 text-[#D49400]" />
          <span>{lang === 'en' ? 'Mvindeni, Diani Beach' : 'Mvindeni, Diani Beach'}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#06184B]">
          {t.rooms.title}
        </h1>
        <p className="mt-3 text-base text-[#4D5975] leading-relaxed">
          {t.rooms.intro}
        </p>
      </div>

      {/* Room Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {rooms.map((room) => (
          <motion.article
            key={room.id}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
            className="glass-card rounded-2xl overflow-hidden flex flex-col hover:shadow-xl transition-shadow"
          >
            <CoastalImage
              src={room.image}
              alt={room.name[lang]}
              className="w-full h-64 object-cover"
            />
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#8A5E00]">
                  {room.board[lang]}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#06184B] mt-1">
                  {room.name[lang]}
                </h2>
                <p className="mt-3 text-sm text-[#4D5975] leading-relaxed">
                  {room.description[lang]}
                </p>
                <ul className="mt-4 space-y-2 text-sm text-[#0C1733]">
                  {room.amenities.map((am, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-[#4D5975]">
                      <Check className="w-4 h-4 text-[#D49400] shrink-0" />
                      <span>{am[lang]}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#DCE1EC] flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-[#4D5975] block">
                    {t.rooms.from}
                  </span>
                  <span className="text-xl font-bold text-[#06184B] tabular-nums">
                    {formatKES(room.priceFrom)}
                  </span>{' '}
                  <span className="text-xs text-[#4D5975]">
                    {t.rooms.perNight}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRoomType(room.name.en);
                    document
                      .getElementById('room-enquiry-form')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#06184B] hover:bg-[#0B256B] text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  {t.actions.sendRoomEnquiry}
                </button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Room Enquiry Form */}
      <section
        id="room-enquiry-form"
        className="max-w-3xl glass-card rounded-2xl p-6 sm:p-8 scroll-mt-24"
      >
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#06184B]">
          {t.rooms.enquiryTitle}
        </h2>
        <p className="mt-1.5 text-sm text-[#4D5975]">
          {lang === 'en'
            ? 'Rates and availability are confirmed by the owner after your enquiry. No online payment required.'
            : 'Bei na upatikanaji huthibitishwa na mmiliki baada ya ombi lako.'}
        </p>

        {success ? (
          <div className="mt-6 p-5 rounded-xl bg-[#EEF2F9] border border-[#06184B]/15 text-[#06184B] space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#D49400]" />
              <p className="text-sm font-medium">{t.forms.successRoom}</p>
            </div>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#06184B] text-white text-sm font-semibold hover:bg-[#0B256B]"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>{t.actions.whatsapp}</span>
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div className="sr-only" aria-hidden="true">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rm-type" className="block text-xs font-semibold text-[#06184B] mb-1.5">
                  {t.rooms.roomType} *
                </label>
                <select
                  id="rm-type"
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                  className={inputClass}
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.name.en}>
                      {r.name[lang]} ({formatKES(r.priceFrom)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="rm-guests"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#06184B] mb-1.5"
                >
                  <Users className="w-3.5 h-3.5 text-[#D49400]" />
                  <span>{t.rooms.guests} *</span>
                </label>
                <input
                  id="rm-guests"
                  type="number"
                  min={1}
                  max={20}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rm-name" className="block text-xs font-semibold text-[#06184B] mb-1.5">
                  {t.forms.name} *
                </label>
                <input
                  id="rm-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="rm-phone" className="block text-xs font-semibold text-[#06184B] mb-1.5">
                  {t.forms.phone} *
                </label>
                <input
                  id="rm-phone"
                  type="tel"
                  required
                  placeholder="+254 712 345 678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="rm-in"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#06184B] mb-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#D49400]" />
                  <span>{t.rooms.checkIn} *</span>
                </label>
                <input
                  id="rm-in"
                  type="date"
                  required
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="rm-out"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#06184B] mb-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#D49400]" />
                  <span>{t.rooms.checkOut} *</span>
                </label>
                <input
                  id="rm-out"
                  type="date"
                  required
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="rm-msg" className="block text-xs font-semibold text-[#06184B] mb-1.5">
                {t.rooms.message}
              </label>
              <textarea
                id="rm-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={inputClass}
              />
            </div>

            {error && <p className="text-sm font-medium text-[#9B2C2C]">{error}</p>}

            <div className="flex flex-wrap gap-3">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                disabled={submitting}
                className="px-6 py-3 rounded-lg bg-[#06184B] hover:bg-[#0B256B] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                {submitting ? 'Sending…' : t.actions.sendRoomEnquiry}
              </motion.button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#DCE1EC] text-sm font-semibold text-[#06184B] hover:bg-[#EEF2F9] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>{t.actions.whatsapp}</span>
              </a>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};

import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { motion } from 'framer-motion';
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Phone,
  Users,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { isValidKenyanPhone, normalizeWhatsAppUrl, safeId } from '../lib/utils';
import { WhatsAppIcon } from './SocialIcons';

export const ReserveForm: React.FC<{ id?: string }> = ({ id = 'reserve' }) => {
  const { lang, settings } = useApp();
  const t = getCopy(lang);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('18:30');
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState('');
  const [website, setWebsite] = useState(''); // anti-spam honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (website) return; // bot caught by honeypot

    if (!name.trim() || !phone.trim() || !date || !time || guests < 1) {
      setError(t.forms.requiredError);
      return;
    }
    if (!isValidKenyanPhone(phone)) {
      setError(t.forms.phoneError);
      return;
    }

    setSubmitting(true);
    const resId = safeId('res');
    try {
      await setDoc(doc(db, 'reservations', resId), {
        name: name.trim().slice(0, 120),
        phone: phone.trim().slice(0, 30),
        date,
        time,
        guests: Number(guests),
        ...(notes.trim() ? { notes: notes.trim().slice(0, 1000) } : {}),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSuccess(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `reservations/${resId}`);
      } catch {
        setError(t.forms.errorSubmit);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const waSummary = normalizeWhatsAppUrl(
    settings.whatsappDigits,
    `Hello Diani Sparkles, table reservation: ${name}, ${guests} guests on ${date} at ${time}. Phone: ${phone}.${
      notes ? ` Notes: ${notes}` : ''
    }`,
  );

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-lg text-[#0C1733] placeholder:text-[#4D5975]/70 focus:border-[#06184B] focus:ring-2 focus:ring-[#D49400]/25 focus:outline-none transition-colors';

  return (
    <div
      id={id}
      className="glass-card rounded-2xl p-6 sm:p-8"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#EEF2F9] text-[#06184B] flex items-center justify-center shrink-0">
          <CalendarCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#06184B]">
            {t.home.reserveTitle}
          </h2>
          <p className="mt-1 text-sm text-[#4D5975]">{t.home.reserveNote}</p>
        </div>
      </div>

      {success ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 p-5 rounded-xl bg-[#EEF2F9] border border-[#06184B]/15 text-[#06184B] space-y-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#D49400]" />
            <p className="text-sm font-medium">{t.forms.successReservation}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={waSummary}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#06184B] text-white text-sm font-semibold hover:bg-[#0B256B] transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>{t.actions.whatsapp}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setSuccess(false);
                setName('');
                setPhone('');
                setNotes('');
              }}
              className="px-4 py-2.5 rounded-lg border border-[#06184B]/25 text-sm font-semibold text-[#06184B] hover:bg-white cursor-pointer transition-colors"
            >
              {lang === 'en' ? 'Make another booking' : 'Weka meza nyingine'}
            </button>
          </div>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {/* Honeypot field */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor={`${id}-website`}>Leave blank</label>
            <input
              id={`${id}-website`}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${id}-name`} className="block text-xs font-semibold text-[#06184B] mb-1.5">
                {t.forms.name} *
              </label>
              <input
                id={`${id}-name`}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={`${id}-phone`} className="block text-xs font-semibold text-[#06184B] mb-1.5">
                {t.forms.phone} *
              </label>
              <input
                id={`${id}-phone`}
                type="tel"
                required
                placeholder="+254 712 345 678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor={`${id}-date`}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#06184B] mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#D49400]" />
                <span>{t.forms.date} *</span>
              </label>
              <input
                id={`${id}-date`}
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor={`${id}-time`}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#06184B] mb-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-[#D49400]" />
                <span>{t.forms.time} *</span>
              </label>
              <input
                id={`${id}-time`}
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor={`${id}-guests`}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#06184B] mb-1.5"
              >
                <Users className="w-3.5 h-3.5 text-[#D49400]" />
                <span>{t.forms.guests} *</span>
              </label>
              <input
                id={`${id}-guests`}
                type="number"
                min={1}
                max={100}
                required
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <div>
            <label htmlFor={`${id}-notes`} className="block text-xs font-semibold text-[#06184B] mb-1.5">
              {t.forms.notes}
            </label>
            <textarea
              id={`${id}-notes`}
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                lang === 'en'
                  ? 'Rooftop seating preference, birthday note, allergies…'
                  : 'Sehemu ya juujuu, sherehe ya kuzaliwa, mzio…'
              }
              className={inputClass}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-[#9B2C2C]">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#06184B] hover:bg-[#0B256B] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4 text-[#F7C948]" />
              <span>{submitting ? 'Sending…' : t.actions.sendReservation}</span>
            </motion.button>
            <a
              href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#DCE1EC] text-sm font-semibold text-[#06184B] hover:bg-[#EEF2F9] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#D49400]" />
              <span>{t.actions.callNow}</span>
            </a>
          </div>
        </form>
      )}
    </div>
  );
};

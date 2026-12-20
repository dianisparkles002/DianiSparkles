import { jsPDF } from 'jspdf';
import {
  CateringAddon,
  CateringMenuItem,
  CateringPackage,
  CateringService,
  CateringTerms,
  CostingSheet,
  DeliveryZone,
  SiteSettings,
} from '../types';
import { calculateCosting, formatKES } from './utils';

export function downloadCateringCataloguePDF(data: {
  settings: SiteSettings;
  services: CateringService[];
  menu: CateringMenuItem[];
  packages: CateringPackage[];
  addons: CateringAddon[];
  zones: DeliveryZone[];
  terms: CateringTerms;
}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const margin = 18;
  let y = 24;

  const TEAL = [6, 24, 75] as const; // Royal Navy from logo
  const INK = [12, 23, 51] as const;
  const MUTED = [77, 89, 117] as const;
  const SAND = [248, 249, 252] as const;
  const GOLD = [212, 148, 0] as const; // Radiant Gold from logo

  const priceNotice = data.settings.pricesConfirmed
    ? 'Confirmed Catering Rates · Custom quotes issued on request'
    : 'Placeholder price: subject to confirmation — final pricing issued via written quotation';

  const footer = () => {
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(
      `Diani Sparkles Catering · ${data.settings.phoneDisplay} · ${data.settings.email}`,
      margin,
      H - 10,
    );
    doc.text(priceNotice, margin, H - 6);
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > H - 18) {
      footer();
      doc.addPage();
      y = 20;
    }
  };

  // --- COVER PAGE ---
  doc.setFillColor(...TEAL);
  doc.rect(0, 0, W, H, 'F');
  doc.setFillColor(...SAND);
  doc.rect(14, 14, W - 28, H - 28, 'F');

  doc.setTextColor(...GOLD);
  doc.setFontSize(11);
  doc.text('DIANI BEACH · KWALE COUNTY · KENYA', margin + 8, 52);

  doc.setTextColor(...TEAL);
  doc.setFontSize(34);
  doc.text('Diani Sparkles', margin + 8, 72);
  doc.setFontSize(22);
  doc.setTextColor(...INK);
  doc.text('Catering Services Catalogue', margin + 8, 86);

  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.6);
  doc.line(margin + 8, 96, W - margin - 8, 96);

  doc.setFontSize(12);
  doc.setTextColor(...MUTED);
  const introLines = doc.splitTextToSize(
    'From barefoot beach weddings and corporate conferences to villa private chefs, daily meal plans and packed safari boxes — bringing the coastal warmth and fresh Indian Ocean flavours of Diani Sparkles directly to your venue.',
    W - (margin + 8) * 2,
  );
  doc.text(introLines, margin + 8, 112);

  doc.setFillColor(251, 243, 230);
  doc.rect(margin + 8, 142, W - (margin + 8) * 2, 18, 'F');
  doc.setFontSize(9.5);
  doc.setTextColor(...GOLD);
  doc.text(priceNotice, margin + 12, 153);

  doc.setFontSize(10);
  doc.setTextColor(...INK);
  doc.text(`Phone / WhatsApp: ${data.settings.phoneDisplay}`, margin + 8, 226);
  doc.text(`Email: ${data.settings.email}`, margin + 8, 233);
  doc.text(`Location: ${data.settings.address}`, margin + 8, 240);
  doc.text(`Hours: ${data.settings.hours.en}`, margin + 8, 247);
  doc.text(`Instagram: ${data.settings.instagramHandle}   ·   TikTok: ${data.settings.tiktokHandle}`, margin + 8, 254);

  // --- PAGE 2: EIGHT SERVICES ---
  doc.addPage();
  y = 22;
  doc.setTextColor(...TEAL);
  doc.setFontSize(18);
  doc.text('Our Eight Catering Services', margin, y);
  y += 8;
  doc.setFontSize(9.5);
  doc.setTextColor(...MUTED);
  doc.text(priceNotice, margin, y);
  y += 10;

  for (const srv of data.services) {
    ensureSpace(34);
    doc.setDrawColor(227, 221, 211);
    doc.line(margin, y, W - margin, y);
    y += 6;
    doc.setTextColor(...INK);
    doc.setFontSize(12);
    doc.text(`${srv.number}. ${srv.title.en}`, margin, y);
    doc.setTextColor(...TEAL);
    doc.setFontSize(9.5);
    doc.text(srv.priceRange, W - margin, y, { align: 'right' });
    y += 5;
    doc.setTextColor(...MUTED);
    doc.setFontSize(9);
    const descLines = doc.splitTextToSize(srv.description.en, W - margin * 2);
    doc.text(descLines, margin, y);
    y += descLines.length * 4.2 + 2;
    doc.text(
      `Min guests: ${srv.minGuests}  ·  Lead time: ${srv.leadTime.en}  ·  Style: ${srv.servingStyle.en}`,
      margin,
      y,
    );
    y += 6;
  }

  // --- PAGE 3: PACKAGES ---
  footer();
  doc.addPage();
  y = 22;
  doc.setTextColor(...TEAL);
  doc.setFontSize(18);
  doc.text('Catering Packages', margin, y);
  y += 9;

  for (const pkg of data.packages) {
    ensureSpace(32);
    doc.setDrawColor(227, 221, 211);
    doc.line(margin, y, W - margin, y);
    y += 6;
    doc.setTextColor(...INK);
    doc.setFontSize(11.5);
    doc.text(
      `${pkg.name.en}${pkg.popular ? ' (Most popular)' : ''} — ${pkg.tier.toUpperCase()}`,
      margin,
      y,
    );
    doc.setTextColor(...TEAL);
    doc.text(
      `${formatKES(pkg.pricePerPerson, 'KSh')} / ${pkg.unit}`,
      W - margin,
      y,
      { align: 'right' },
    );
    y += 5;
    doc.setTextColor(...MUTED);
    doc.setFontSize(8.8);
    doc.text(`${pkg.tagline.en} (Min ${pkg.minGuests} guests · ${pkg.serviceHours.en})`, margin, y);
    y += 4.5;
    doc.text(
      `Includes: ${pkg.inclusions.map((i) => i.en).join(' · ')}`,
      margin,
      y,
      { maxWidth: W - margin * 2 },
    );
    y += 9;
  }

  // --- MENU CATALOGUE ---
  footer();
  doc.addPage();
  y = 22;
  doc.setTextColor(...TEAL);
  doc.setFontSize(18);
  doc.text('Catering Menu Catalogue', margin, y);
  y += 7;
  doc.setFontSize(8.5);
  doc.setTextColor(...GOLD);
  doc.text(priceNotice, margin, y);
  y += 8;

  const courses: CateringMenuItem['course'][] = [
    'starters',
    'mains',
    'sides',
    'salads',
    'desserts',
    'beverages',
  ];

  for (const course of courses) {
    const items = data.menu.filter((m) => m.course === course);
    if (items.length === 0) continue;
    ensureSpace(18);
    doc.setTextColor(...TEAL);
    doc.setFontSize(12);
    doc.text(course.charAt(0).toUpperCase() + course.slice(1), margin, y);
    y += 6;
    doc.setFontSize(8.8);
    for (const item of items) {
      ensureSpace(9);
      doc.setTextColor(...INK);
      doc.text(`${item.name} (${item.cuisine})`, margin, y);
      doc.setTextColor(...MUTED);
      doc.text(`${formatKES(item.price, 'KSh')} ${item.unit}`, W - margin, y, {
        align: 'right',
      });
      y += 4.5;
    }
    y += 4;
  }

  // --- ADD-ONS, DELIVERY & TERMS ---
  footer();
  doc.addPage();
  y = 22;
  doc.setTextColor(...TEAL);
  doc.setFontSize(16);
  doc.text('Add-ons, Delivery Charges & Booking Terms', margin, y);
  y += 9;

  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text('Add-on Services', margin, y);
  y += 6;
  doc.setFontSize(9);
  for (const add of data.addons) {
    ensureSpace(7);
    doc.setTextColor(...INK);
    doc.text(add.name.en, margin, y);
    doc.setTextColor(...MUTED);
    doc.text(
      add.price > 0 ? `${formatKES(add.price, 'KSh')} ${add.unit}` : add.unit,
      W - margin,
      y,
      { align: 'right' },
    );
    y += 5;
  }

  y += 6;
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text('Delivery Zones', margin, y);
  y += 6;
  doc.setFontSize(9);
  for (const z of data.zones) {
    doc.text(`${z.zone} (${z.distance})`, margin, y);
    doc.text(formatKES(z.fee, 'KSh'), W - margin, y, { align: 'right' });
    y += 5;
  }

  y += 7;
  doc.setFontSize(11);
  doc.setTextColor(...TEAL);
  doc.text('Booking & Payment Terms (Editable Placeholders)', margin, y);
  y += 6;
  doc.setFontSize(9);
  doc.setTextColor(...INK);
  const termsLines = [
    `• Quotation turnaround: within ${data.terms.responseHours} hours of enquiry.`,
    `• Deposit: ${data.terms.depositPercent}% to confirm booking; balance due ${data.terms.balanceDaysBefore} days before event.`,
    `• M-Pesa: ${data.terms.mpesaPaybill} · Account: ${data.terms.mpesaAccount}`,
    `• Bank transfer: ${data.terms.bankDetails}`,
    `• Final guest lock: ${data.terms.guestDeadline.en}`,
    `• Cancellation: ${data.terms.cancellationPolicy.en}`,
    `• Minimum orders: ${data.terms.minimumOrder.en}`,
    `• Allergens: ${data.terms.allergensNote.en}`,
    `• Equipment liability: ${data.terms.liabilityNote.en}`,
  ];
  for (const line of termsLines) {
    const wrapped = doc.splitTextToSize(line, W - margin * 2);
    ensureSpace(wrapped.length * 4.6 + 2);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 4.6 + 1.5;
  }

  footer();
  doc.save('Diani-Sparkles-Catering-Catalogue.pdf');
}

export function downloadDraftQuotePDF(
  sheet: CostingSheet,
  settings: SiteSettings,
  terms: CateringTerms,
) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const calc = calculateCosting(sheet);
  const margin = 18;
  const W = doc.internal.pageSize.getWidth();
  let y = 24;

  doc.setTextColor(6, 24, 75);
  doc.setFontSize(22);
  doc.text('Diani Sparkles Catering', margin, y);
  y += 7;
  doc.setFontSize(11);
  doc.setTextColor(77, 89, 117);
  doc.text('DRAFT CATERING QUOTATION', margin, y);
  y += 10;

  doc.setDrawColor(212, 148, 0);
  doc.line(margin, y, W - margin, y);
  y += 8;

  doc.setFontSize(10);
  doc.setTextColor(23, 33, 33);
  doc.text(`Client: ${sheet.clientName || 'Valued Client'}`, margin, y);
  doc.text(`Event Date: ${sheet.eventDate || 'TBC'}`, W - margin, y, { align: 'right' });
  y += 6;
  doc.text(`Service: ${sheet.eventType}`, margin, y);
  doc.text(`Guests: ${sheet.guests}`, W - margin, y, { align: 'right' });
  y += 6;
  doc.text(`Venue: ${sheet.location || 'Diani Beach'}`, margin, y);
  y += 10;

  const rows = [
    ['Ingredients', `${sheet.guests} × ${formatKES(sheet.ingredientsPerPerson, 'KSh')}`, formatKES(calc.ingredients, 'KSh')],
    ['Labour & Service Staff', 'Event team', formatKES(sheet.labourTotal, 'KSh')],
    ['Packaging', `${sheet.guests} × ${formatKES(sheet.packagingPerPerson, 'KSh')}`, formatKES(calc.packaging, 'KSh')],
    ['Transport & Fuel', 'Delivery logistics', formatKES(sheet.transportFuel, 'KSh')],
    ['Equipment & Overheads', 'Chafers, setup, wear', formatKES(sheet.equipmentOverhead, 'KSh')],
    [`Contingency (${sheet.contingencyPercent}%)`, 'Buffer', formatKES(calc.contingency, 'KSh')],
    [`Margin (${sheet.marginPercent}%)`, 'Gross margin', formatKES(calc.marginAmount, 'KSh')],
  ];

  doc.setFontSize(10);
  for (const [label, note, amt] of rows) {
    doc.setTextColor(23, 33, 33);
    doc.text(label, margin, y);
    doc.setTextColor(86, 99, 99);
    doc.text(note, 98, y);
    doc.setTextColor(23, 33, 33);
    doc.text(amt, W - margin, y, { align: 'right' });
    y += 7;
  }

  doc.line(margin, y, W - margin, y);
  y += 9;
  doc.setFontSize(13);
  doc.setTextColor(6, 24, 75);
  doc.text('Estimated Total', margin, y);
  doc.text(formatKES(calc.total, 'KSh'), W - margin, y, { align: 'right' });
  y += 7;
  doc.setFontSize(10.5);
  doc.setTextColor(12, 23, 51);
  doc.text('Price Per Person', margin, y);
  doc.text(formatKES(calc.pricePerPerson, 'KSh'), W - margin, y, { align: 'right' });

  y += 14;
  doc.setFontSize(9);
  doc.setTextColor(212, 148, 0);
  doc.text(
    settings.pricesConfirmed
      ? 'Subject to final menu & date confirmation.'
      : 'Placeholder price: subject to confirmation — draft costing estimate.',
    margin,
    y,
  );
  y += 9;
  doc.setTextColor(86, 99, 99);
  doc.text(`Deposit to confirm: ${terms.depositPercent}% · M-Pesa: ${terms.mpesaPaybill} (${terms.mpesaAccount})`, margin, y);
  y += 5;
  doc.text(`Balance due: ${terms.balanceDaysBefore} days before event · Contact: ${settings.phoneDisplay}`, margin, y);

  doc.save(`Diani-Sparkles-Quote-${(sheet.clientName || 'Draft').replace(/\s+/g, '-')}.pdf`);
}

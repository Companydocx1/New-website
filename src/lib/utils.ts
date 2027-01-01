import { jsPDF } from 'jspdf';
import { ServiceItem, SiteSettings } from '../types';

export const ASSET_IMAGES = {
  logo: '/assets/aistudio/Company_Docx_logo_e1b01a3d.jpeg',
  poster: '/assets/aistudio/Professional_Law___Accounting_Services_List_49a3eec9.png',
  royalHero: '/src/assets/images/royal_hero_chamber_1798724748838.jpg',
  royalPillars: '/src/assets/images/royal_gold_pillars_1798724749277.jpg',
  hero: '/src/assets/images/fresh_hero_chamber_1798711724447.jpg',
  corporate: '/src/assets/images/fresh_corporate_desk_1798711726698.jpg',
  accounting: '/src/assets/images/fresh_tax_ledger_1798711726312.jpg',
  ipr: '/src/assets/images/ipr_licensing_compliance_1797783405904.jpg',
  offerBanner: '/src/assets/images/fresh_offer_lounge_1798711726197.jpg',
};

export const IMAGE_PRESET_OPTIONS = [
  { label: 'Royal Executive Boardroom', url: ASSET_IMAGES.royalHero },
  { label: 'Obsidian Desk & Brass Scales', url: ASSET_IMAGES.royalPillars },
  { label: 'Chennai Executive Chamber', url: ASSET_IMAGES.hero },
  { label: 'Corporate & Legal Desk', url: ASSET_IMAGES.corporate },
  { label: 'Tax & Accounting Studio', url: ASSET_IMAGES.accounting },
  { label: 'IPR & Certification Seal', url: ASSET_IMAGES.ipr },
  { label: 'Client Advisory Lounge', url: ASSET_IMAGES.offerBanner },
];

export function formatINR(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export function sanitizeId(input: string): string {
  const cleaned = input.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '');
  return (cleaned || `item-${Date.now()}`).slice(0, 96);
}

export function truncate(str: string, max: number): string {
  return (str || '').trim().slice(0, max);
}

export function isValidEmail(email: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidHexColor(color: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(color);
}

export function normalizeDigitsForTel(phone: string): string {
  const firstSegment = (phone || '').split('/')[0] || phone;
  const cleaned = firstSegment.replace(/[^\d+]/g, '');
  if (!cleaned) return '+918870002141';
  return cleaned.startsWith('+') ? cleaned : `+91${cleaned.replace(/^0+/, '')}`;
}

export function getInitials(name: string): string {
  const words = (name || '')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return 'CD';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function getServiceCode(serviceId: string): string {
  const part = (serviceId || 'srv').split('-')[0].toUpperCase().slice(0, 5);
  return `SRV-${part}`;
}

export function getShortTimeline(processingTime: string): string {
  if (!processingTime) return '';
  const match = processingTime.match(/(\d+)\s*(?:–|-)\s*(\d+)\s*(working days|days|weeks|months)/i);
  if (match) {
    const unit = match[3].toLowerCase().includes('day')
      ? 'Days'
      : match[3].toLowerCase().includes('week')
        ? 'Weeks'
        : 'Months';
    return `~${match[2]} ${unit}`;
  }
  return processingTime.split('(')[0].trim().slice(0, 22);
}

export function buildWhatsAppUrl(whatsapp: string, message: string): string {
  const digits = whatsapp.replace(/[^\d]/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildMapEmbedUrl(address: string, firmName?: string): string {
  const cleanAddress = (address || 'No. 623, Anna Salai, Thousand Lights, Chennai - 600006.').trim();
  const label = firmName ? ` (${firmName.trim()})` : '';
  return `https://maps.google.com/maps?q=${encodeURIComponent(`${cleanAddress}${label}`)}&z=16&output=embed`;
}

export function generateEnquiryRef(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CDX-${y}${m}${d}-${rand}`;
}

export function isOfferExpired(validUntil: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(validUntil)) return true;
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;
  return validUntil < todayStr;
}

export function formatDateDisplay(isoOrDate: string): string {
  if (!isoOrDate) return '—';
  const date = new Date(isoOrDate.length === 10 ? `${isoOrDate}T00:00:00` : isoOrDate);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeDisplay(iso: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function hexToRgb(hex: string, fallback: [number, number, number] = [5, 25, 51]): [number, number, number] {
  if (!isValidHexColor(hex)) return fallback;
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

export function hexToRgbCsv(hex: string, fallback = '212, 165, 58'): string {
  if (!isValidHexColor(hex)) return fallback;
  const [r, g, b] = hexToRgb(hex);
  return `${r}, ${g}, ${b}`;
}

export function hexToDarkerShade(hex: string, factor = 0.72): string {
  if (!isValidHexColor(hex)) return '#041326';
  const r = Math.max(0, Math.round(parseInt(hex.slice(1, 3), 16) * factor));
  const g = Math.max(0, Math.round(parseInt(hex.slice(3, 5), 16) * factor));
  const b = Math.max(0, Math.round(parseInt(hex.slice(5, 7), 16) * factor));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function hexToLighterShade(hex: string, mixWhite = 0.35): string {
  if (!isValidHexColor(hex)) return '#E9C76C';
  const r = Math.min(255, Math.round(parseInt(hex.slice(1, 3), 16) + (255 - parseInt(hex.slice(1, 3), 16)) * mixWhite));
  const g = Math.min(255, Math.round(parseInt(hex.slice(3, 5), 16) + (255 - parseInt(hex.slice(3, 5), 16)) * mixWhite));
  const b = Math.min(255, Math.round(parseInt(hex.slice(5, 7), 16) + (255 - parseInt(hex.slice(5, 7), 16)) * mixWhite));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 1000,
  maxChars = 175000,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file format.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > maxChars && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > maxChars) {
          const shrinkCanvas = document.createElement('canvas');
          const sw = Math.round(width * 0.65);
          const sh = Math.round(height * 0.65);
          shrinkCanvas.width = sw;
          shrinkCanvas.height = sh;
          const sctx = shrinkCanvas.getContext('2d');
          if (sctx) {
            sctx.fillStyle = '#ffffff';
            sctx.fillRect(0, 0, sw, sh);
            sctx.drawImage(canvas, 0, 0, sw, sh);
            dataUrl = shrinkCanvas.toDataURL('image/jpeg', 0.68);
          }
        }
        if (dataUrl.length > 195000) {
          reject(new Error('Image is still too large after compression. Please use a smaller image or paste an image URL.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function downloadChecklistPdf(service: ServiceItem, settings: SiteSettings): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const maxTextWidth = pageWidth - margin * 2;

  const [pr, pg, pb] = hexToRgb(settings.primaryColor, [5, 25, 51]);
  const [ar, ag, ab] = hexToRgb(settings.accentColor, [212, 165, 58]);

  // Header band
  doc.setFillColor(pr, pg, pb);
  doc.rect(0, 0, pageWidth, 92, 'F');
  doc.setFillColor(ar, ag, ab);
  doc.rect(0, 92, pageWidth, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(settings.firmName.toUpperCase(), margin, 44);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(220, 226, 236);
  doc.text(settings.tagline, margin, 62);
  doc.text(`${settings.phone}  |  ${settings.email}`, margin, 78);

  // Title
  let y = 132;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(ar, ag, ab);
  doc.text(`REQUIRED DOCUMENTS CHECKLIST  •  CATEGORY ${service.categoryId}`, margin, y);

  y += 24;
  doc.setTextColor(pr, pg, pb);
  doc.setFontSize(18);
  const titleLines = doc.splitTextToSize(service.name, maxTextWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 22 + 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`Estimated Processing Time: ${service.processingTime}`, margin, y);
  if (service.showPrice) {
    doc.text(`Indicative Total Fee: ${formatINR(service.totalPrice)}`, pageWidth - margin, y, { align: 'right' });
  } else {
    doc.text('Pricing: Contact Us for Pricing', pageWidth - margin, y, { align: 'right' });
  }

  y += 18;
  doc.setDrawColor(226, 230, 236);
  doc.line(margin, y, pageWidth - margin, y);
  y += 26;

  // Checklist items
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(pr, pg, pb);
  doc.text('Documents Required from Applicant', margin, y);
  y += 20;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);

  service.requiredDocuments.forEach((item, idx) => {
    if (y > 740) {
      doc.addPage();
      y = 60;
    }
    doc.setDrawColor(ar, ag, ab);
    doc.rect(margin, y - 9, 10, 10);
    const wrapped = doc.splitTextToSize(`${idx + 1}. ${item}`, maxTextWidth - 22);
    doc.text(wrapped, margin + 18, y);
    y += Math.max(wrapped.length * 15, 22);
  });

  if (service.eligibility.length > 0) {
    y += 14;
    if (y > 700) {
      doc.addPage();
      y = 60;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(pr, pg, pb);
    doc.text('Key Eligibility Criteria', margin, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    service.eligibility.forEach((pt) => {
      if (y > 740) {
        doc.addPage();
        y = 60;
      }
      const wrapped = doc.splitTextToSize(`• ${pt}`, maxTextWidth - 10);
      doc.text(wrapped, margin + 6, y);
      y += wrapped.length * 14 + 4;
    });
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 48;
  doc.setDrawColor(226, 230, 236);
  doc.line(margin, footerY - 12, pageWidth - margin, footerY - 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(settings.address, margin, footerY);
  doc.text(`Website: ${settings.website}  |  Generated: ${new Date().toLocaleDateString('en-IN')}`, margin, footerY + 13);

  doc.save(`${service.slug}-documents-checklist.pdf`);
}

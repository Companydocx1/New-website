import React from 'react';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { SafeImage } from '../components/SafeImage';
import { EnquiryForm } from '../components/EnquiryForm';
import { ASSET_IMAGES, buildMapEmbedUrl, buildWhatsAppUrl, normalizeDigitsForTel } from '../lib/utils';

interface EnquiryPageProps {
  preselectedServiceId?: string;
}

export const EnquiryPage: React.FC<EnquiryPageProps> = ({ preselectedServiceId }) => {
  const { settings, publicServices } = useAppData();
  const matched = preselectedServiceId
    ? publicServices.find((s) => s.id === preselectedServiceId)
    : undefined;

  const telHref = `tel:${normalizeDigitsForTel(settings.phone)}`;
  const waHref = buildWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.firmName}, I would like to enquire about ${matched?.name || 'your services'}.`,
  );
  const waDisplay = settings.whatsapp.startsWith('+') ? settings.whatsapp : `+${settings.whatsapp}`;

  return (
    <div className="bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      {/* Royal Navy Hero Banner */}
      <section className="relative bg-[var(--brand-primary-deep)] text-white overflow-hidden border-b-2 border-[var(--brand-accent)]">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSET_IMAGES.royalHero}
            alt={`${settings.firmName} Anna Salai Chamber`}
            className="w-full h-full object-cover opacity-26"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(108deg, rgba(3, 15, 31, 0.96) 0%, rgba(5, 25, 51, 0.88) 55%, rgba(3, 15, 31, 0.72) 100%)',
            }}
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
          <div className="flex items-center gap-3 mb-3.5">
            <span className="w-10 h-[2px] bg-[var(--brand-accent)]" aria-hidden="true" />
            <p className="eyebrow-gold">Contact & Consultation</p>
          </div>
          <h1
            className="font-display font-bold text-white leading-[1.08] mb-4"
            style={{ fontSize: 'clamp(2.3rem, 4.2vw, 3.55rem)' }}
          >
            Submit Your Enquiry
          </h1>
          <div className="w-20 royal-divider mb-4" aria-hidden="true" />
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            Reach {settings.firmName} directly by phone, WhatsApp, or email, or submit the
            structured enquiry form below to receive a reference ID and priority callback.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Dark Navy Contact Ledger */}
          <div className="lg:col-span-5 bg-[var(--brand-primary-deep)] text-white p-7 sm:p-9 flex flex-col justify-between border border-[var(--brand-accent)]/40 border-t-2 border-t-[var(--brand-accent)] shadow-xl">
            <div>
              <div className="flex items-center gap-3.5 pb-6 border-b border-white/15 mb-6">
                <span className="h-12 w-12 bg-white p-1.5 ring-1 ring-[var(--brand-accent)]/50 flex items-center justify-center shrink-0">
                  <SafeImage
                    src={settings.logoUrl}
                    alt={settings.firmName}
                    className="w-full h-full object-contain"
                  />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold tracking-wide text-white leading-snug">
                    {settings.firmName}
                  </h2>
                  <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--brand-accent)] uppercase mt-0.5">
                    {settings.tagline}
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                Corporate Legal, Secretarial, Taxation, IPR & Statutory Licensing Practice
              </p>

              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                  <div>
                    <span className="block text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase mb-0.5">
                      Office Address
                    </span>
                    <span className="text-slate-100 leading-relaxed">{settings.address}</span>
                  </div>
                </div>

                <a href={telHref} className="flex items-start gap-3 group">
                  <Phone className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                  <div>
                    <span className="block text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase mb-0.5">
                      Direct Telephone
                    </span>
                    <span className="text-white font-medium tabular-nums group-hover:text-[var(--brand-accent)] transition-colors">
                      {settings.phone}
                    </span>
                  </div>
                </a>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 group"
                >
                  <MessageCircle className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                  <div>
                    <span className="block text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase mb-0.5">
                      Official WhatsApp Desk
                    </span>
                    <span className="text-[var(--brand-accent)] font-medium tabular-nums group-hover:underline">
                      {waDisplay}
                    </span>
                  </div>
                </a>

                <a href={`mailto:${settings.email}`} className="flex items-start gap-3 group">
                  <Mail className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase mb-0.5">
                      Electronic Mail
                    </span>
                    <span className="text-white font-medium break-all group-hover:text-[var(--brand-accent)] transition-colors">
                      {settings.email}
                    </span>
                  </div>
                </a>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                  <div>
                    <span className="block text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase mb-0.5">
                      Consultation Hours
                    </span>
                    <span className="text-slate-100">{settings.officeHours}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-5 mt-8 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-400">Thousand Lights, Chennai</span>
              {settings.mapUrl && (
                <a
                  href={settings.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[var(--brand-accent)] hover:underline whitespace-nowrap"
                >
                  View on Google Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Form Card */}
          <div className="lg:col-span-7 border-t-2 border-[var(--brand-accent)]">
            <EnquiryForm
              heading="Send Service Enquiry"
              subheading="Fill your requirements below. Our legal & accounting desk responds promptly via your preferred channel."
              defaultCategory={matched?.categoryName}
              defaultServiceName={matched?.name}
              defaultServiceId={matched?.id}
            />
          </div>
        </div>

        {/* Google Maps Embed */}
        <div className="bg-white border border-[var(--surface-border)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--surface-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                Visit Our Anna Salai, Thousand Lights Office
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">{settings.address}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {settings.mapUrl && (
                <a
                  href={settings.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] transition-colors whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                  Open in Google Maps
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {settings.reviewLink && (
                <a
                  href={settings.reviewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[var(--surface-border)] text-[var(--brand-primary)] hover:border-[var(--brand-accent)] transition-colors whitespace-nowrap"
                >
                  <Star className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                  Write a Review
                </a>
              )}
            </div>
          </div>
          <div className="w-full h-[360px] bg-[var(--surface-subtle)]">
            <iframe
              title={`${settings.firmName} Office Location — Anna Salai, Thousand Lights, Chennai`}
              src={buildMapEmbedUrl(settings.address, settings.firmName)}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </div>
  );
};

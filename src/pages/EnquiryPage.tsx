import React from 'react';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { MAP_EMBED_URL } from '../data/defaultSettings';
import { SafeImage } from '../components/SafeImage';
import { EnquiryForm } from '../components/EnquiryForm';
import { buildWhatsAppUrl, normalizeDigitsForTel } from '../lib/utils';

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
    <div className="bg-[var(--surface-canvas)]">
      {/* Banner */}
      <section className="bg-[var(--brand-primary)] text-white py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-2">
            Contact & Consultation
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white mb-4">
            Submit Your Enquiry
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            Reach {settings.firmName} directly by phone, WhatsApp, or email, or submit the
            structured enquiry form below to receive a reference ID and priority callback.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Dark Navy Contact Card */}
          <div className="lg:col-span-5 bg-[var(--brand-primary)] text-white rounded-md p-7 sm:p-8 flex flex-col justify-between border border-white/10">
            <div>
              <div className="flex items-center gap-3.5 pb-6 border-b border-white/12 mb-6">
                <span className="h-14 w-14 rounded-md bg-white p-1.5 flex items-center justify-center shrink-0">
                  <SafeImage
                    src={settings.logoUrl}
                    alt={settings.firmName}
                    className="w-full h-full object-contain"
                  />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold tracking-wider text-white">
                    {settings.firmName.replace(/DOCX$/i, '')}
                    {/DOCX$/i.test(settings.firmName) && (
                      <span className="text-[var(--brand-accent)]"> DOCX</span>
                    )}
                  </h2>
                  <p className="text-[11px] font-medium tracking-[0.16em] text-[var(--brand-accent)] uppercase mt-0.5">
                    {settings.tagline}
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                Corporate Legal, Secretarial, Taxation, IPR & Statutory Licensing Practice
              </p>

              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] font-semibold tracking-[0.1em] text-slate-400 uppercase mb-0.5">
                      Office Address
                    </span>
                    <span className="text-white leading-relaxed">{settings.address}</span>
                  </div>
                </div>

                <a href={telHref} className="flex items-start gap-3 group">
                  <Phone className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] font-semibold tracking-[0.1em] text-slate-400 uppercase mb-0.5">
                      Direct Telephone
                    </span>
                    <span className="text-white font-semibold tabular-nums group-hover:text-[var(--brand-accent)] transition-colors">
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
                  <MessageCircle className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] font-semibold tracking-[0.1em] text-slate-400 uppercase mb-0.5">
                      Official WhatsApp Desk
                    </span>
                    <span className="text-[var(--brand-accent)] font-semibold tabular-nums group-hover:underline">
                      {waDisplay}
                    </span>
                  </div>
                </a>

                <a href={`mailto:${settings.email}`} className="flex items-start gap-3 group">
                  <Mail className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold tracking-[0.1em] text-slate-400 uppercase mb-0.5">
                      Electronic Mail
                    </span>
                    <span className="text-white font-semibold break-all group-hover:text-[var(--brand-accent)] transition-colors">
                      {settings.email}
                    </span>
                  </div>
                </a>

                <div className="flex items-start gap-3">
                  <Clock className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] font-semibold tracking-[0.1em] text-slate-400 uppercase mb-0.5">
                      Consultation Hours
                    </span>
                    <span className="text-white">{settings.officeHours}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-5 mt-8 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-400">Exact Location Pin · Broadway, Chennai</span>
              <div className="flex items-center gap-4">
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
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <div className="h-full border-t-[3px] border-[var(--brand-accent)]">
              <EnquiryForm
                heading="Send Service Enquiry"
                subheading="Fill your requirements below. Our legal & accounting desk responds promptly via your preferred channel."
                defaultCategory={matched?.categoryName}
                defaultServiceName={matched?.name}
                defaultServiceId={matched?.id}
              />
            </div>
          </div>
        </div>

        {/* Google Maps Embed */}
        <div className="bg-white border border-[var(--surface-border)] rounded-md overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--surface-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--brand-primary)]">
                Visit Our Broadway, Chennai Office
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">{settings.address}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {settings.mapUrl && (
                <a
                  href={settings.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] rounded-sm transition-colors whitespace-nowrap"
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[var(--surface-border)] text-[var(--brand-primary)] hover:border-[var(--brand-accent)] rounded-sm transition-colors whitespace-nowrap"
                >
                  <Star className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                  Write a Review
                </a>
              )}
            </div>
          </div>
          <div className="w-full h-[360px] bg-[var(--surface-subtle)]">
            <iframe
              title="CompanyDocx Office Location — Broadway, Chennai"
              src={MAP_EMBED_URL}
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

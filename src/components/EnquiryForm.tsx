import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { EnquiryItem, PreferredContact } from '../types';
import { buildWhatsAppUrl, isValidEmail, isValidPhone, normalizeDigitsForTel } from '../lib/utils';

interface EnquiryFormProps {
  defaultCategory?: string;
  defaultServiceName?: string;
  defaultServiceId?: string;
  heading?: string;
  subheading?: string;
  compact?: boolean;
}

export const EnquiryForm: React.FC<EnquiryFormProps> = ({
  defaultCategory,
  defaultServiceName,
  defaultServiceId,
  heading = 'Request a Free Consultation',
  subheading = 'Submit your requirement below. Our legal and accounting desk responds promptly via your preferred contact channel.',
  compact = false,
}) => {
  const { publicServices, categories, settings, submitEnquiry } = useAppData();

  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [email, setEmail] = useState('');
  const [serviceCategory, setServiceCategory] = useState(
    defaultCategory || categories[0]?.name || 'General Consultation',
  );
  const [serviceName, setServiceName] = useState(defaultServiceName || '');
  const [message, setMessage] = useState('');
  const [preferredContact, setPreferredContact] = useState<PreferredContact>('WhatsApp');
  const [sameAsMobile, setSameAsMobile] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<EnquiryItem | null>(null);

  useEffect(() => {
    if (defaultCategory) setServiceCategory(defaultCategory);
  }, [defaultCategory]);

  useEffect(() => {
    if (defaultServiceName) setServiceName(defaultServiceName);
  }, [defaultServiceName]);

  const filteredServices = useMemo(() => {
    const match = publicServices.filter((s) => s.categoryName === serviceCategory);
    return match.length > 0 ? match : publicServices;
  }, [publicServices, serviceCategory]);

  useEffect(() => {
    if (!defaultServiceName && filteredServices.length > 0 && !filteredServices.some((s) => s.name === serviceName)) {
      setServiceName(filteredServices[0].name);
    }
  }, [defaultServiceName, filteredServices, serviceName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidPhone(mobileNumber)) {
      setError('Please enter a valid mobile number (7–15 digits).');
      return;
    }
    const finalWa = sameAsMobile ? mobileNumber.trim() : whatsappNumber.trim();
    if (finalWa && !isValidPhone(finalWa)) {
      setError('Please enter a valid WhatsApp number.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!serviceName.trim()) {
      setError('Please select the required service.');
      return;
    }

    const matchedService = publicServices.find((s) => s.name === serviceName);

    setSubmitting(true);
    try {
      const saved = await submitEnquiry({
        customerName: customerName.trim(),
        mobileNumber: mobileNumber.trim(),
        whatsappNumber: finalWa || mobileNumber.trim(),
        email: email.trim(),
        serviceCategory,
        serviceName: serviceName.trim(),
        serviceId: defaultServiceId || matchedService?.id || '',
        message: message.trim(),
        preferredContact,
      });
      setSubmitted(saved);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message.startsWith('{')
            ? 'We could not save your enquiry right now. Please try again or reach us on WhatsApp.'
            : err.message
          : 'Could not submit enquiry. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const waText = `Hello ${settings.firmName}, I just submitted enquiry ${submitted.enquiryRef} for ${submitted.serviceName}. Name: ${submitted.customerName}, Phone: ${submitted.mobileNumber}.`;
    return (
      <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-6 sm:p-8 text-center">
        <div className="w-12 h-12 mx-auto border border-emerald-200 bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="font-display text-3xl font-semibold text-[var(--brand-primary)] mb-2">
          Enquiry Received
        </h3>
        <p className="text-sm text-[var(--text-secondary)] mb-5 max-w-md mx-auto">
          Thank you, <span className="font-semibold text-[var(--brand-primary)]">{submitted.customerName}</span>.
          Your request for <span className="font-medium">{submitted.serviceName}</span> has been recorded.
        </p>

        <div className="inline-block bg-[var(--surface-subtle)] border border-[var(--surface-border)] px-5 py-3 mb-6">
          <span className="block text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-0.5">
            Reference Enquiry ID
          </span>
          <span className="font-mono-data text-base font-medium text-[var(--brand-primary)]">
            {submitted.enquiryRef}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
          <a
            href={buildWhatsAppUrl(settings.whatsapp, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#128C7E] text-white hover:bg-[#0E7266] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Continue on WhatsApp
          </a>
          <a
            href={`tel:${normalizeDigitsForTel(settings.phone)}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[var(--brand-primary)]/25 text-[var(--brand-primary)] hover:border-[var(--brand-primary)] transition-colors"
          >
            <Phone className="w-4 h-4" />
            Call {settings.phone}
          </a>
          <a
            href={`mailto:${settings.email}?subject=${encodeURIComponent(`Enquiry ${submitted.enquiryRef}: ${submitted.serviceName}`)}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[var(--surface-border)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] transition-colors"
          >
            <Mail className="w-4 h-4" />
            Email Us
          </a>
        </div>

        <button
          type="button"
          onClick={() => {
            setSubmitted(null);
            setCustomerName('');
            setMobileNumber('');
            setWhatsappNumber('');
            setEmail('');
            setMessage('');
          }}
          className="text-xs font-medium text-[var(--brand-primary)] underline underline-offset-4 hover:text-[var(--brand-accent-hover)] cursor-pointer"
        >
          Submit another enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`bg-[var(--surface-card)] border border-[var(--surface-border)] border-t-0 ${compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'}`}
      noValidate
    >
      {heading && (
        <div className="mb-6">
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--brand-primary)] mb-1.5">
            {heading}
          </h3>
          {subheading && (
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{subheading}</p>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 px-4 py-3 text-sm text-red-800 bg-red-50 border border-red-200"
        >
          {error}
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? 'gap-4' : 'sm:grid-cols-2 gap-4'}`}>
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            Customer Name *
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] focus-ring"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            Mobile Number *
          </label>
          <input
            type="tel"
            required
            maxLength={24}
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] focus-ring tabular-nums"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              WhatsApp Number
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={sameAsMobile}
                onChange={(e) => setSameAsMobile(e.target.checked)}
                className="accent-[var(--brand-primary)]"
              />
              Same as mobile
            </label>
          </div>
          <input
            type="tel"
            maxLength={24}
            disabled={sameAsMobile}
            value={sameAsMobile ? mobileNumber : whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] disabled:bg-[var(--surface-subtle)] disabled:text-[var(--text-muted)] text-[var(--text-primary)] focus-ring tabular-nums"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            required
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] focus-ring"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            Service Category
          </label>
          <select
            value={serviceCategory}
            onChange={(e) => setServiceCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] focus-ring"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.code}. {cat.name}
              </option>
            ))}
            <option value="General Consultation">General Consultation</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            Required Service *
          </label>
          <select
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] focus-ring"
          >
            {filteredServices.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
            <option value="General Consultation">General Legal / Accounting Consultation</option>
          </select>
        </div>

        <div className={compact ? '' : 'sm:col-span-2'}>
          <span className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
            Preferred Contact Method
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(['WhatsApp', 'Call', 'Email'] as PreferredContact[]).map((method) => {
              const active = preferredContact === method;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPreferredContact(method)}
                  className={`py-2 px-3 text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                      : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--surface-border)] hover:border-[var(--brand-primary)]/40'
                  }`}
                >
                  {method}
                </button>
              );
            })}
          </div>
        </div>

        <div className={compact ? '' : 'sm:col-span-2'}>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            Message / Requirement Details
          </label>
          <textarea
            rows={compact ? 3 : 4}
            maxLength={2000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Briefly describe your business type, state, timeline, or question..."
            className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] focus-ring resize-y"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="group inline-flex items-center justify-center gap-2 px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.09em] bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-accent)] hover:text-[var(--brand-primary-deep)] disabled:opacity-60 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4 text-[var(--brand-accent)] group-hover:text-[var(--brand-primary-deep)]" />
          {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
        </button>

        <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
          <a
            href={buildWhatsAppUrl(
              settings.whatsapp,
              `Hello ${settings.firmName}, I need assistance with ${serviceName || 'your services'}.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[var(--brand-primary)] hover:text-[var(--brand-accent-hover)]"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp
          </a>
          <a
            href={`tel:${normalizeDigitsForTel(settings.phone)}`}
            className="inline-flex items-center gap-1 font-medium text-[var(--brand-primary)] hover:text-[var(--brand-accent-hover)]"
          >
            <Phone className="w-3.5 h-3.5" />
            Call
          </a>
        </div>
      </div>
    </form>
  );
};

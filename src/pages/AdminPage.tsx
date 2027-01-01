import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Palette,
  ShieldCheck,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import { AdminServicesTab } from './admin/AdminServicesTab';
import { AdminDocumentsTab } from './admin/AdminDocumentsTab';
import { AdminOffersTab } from './admin/AdminOffersTab';
import { AdminClientsTab } from './admin/AdminClientsTab';
import { AdminReviewsTab } from './admin/AdminReviewsTab';
import { AdminEnquiriesTab } from './admin/AdminEnquiriesTab';
import { AdminSettingsTab } from './admin/AdminSettingsTab';
import { AdminSecurityTab } from './admin/AdminSecurityTab';
import { ASSET_IMAGES, formatDateTimeDisplay, isOfferExpired } from '../lib/utils';

type AdminTab =
  | 'overview'
  | 'services'
  | 'documents'
  | 'offers'
  | 'clients'
  | 'reviews'
  | 'enquiries'
  | 'settings'
  | 'security';

interface AdminPageProps {
  onNavigate: (path: string) => void;
}

const SIDEBAR_ITEMS: {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'services', label: 'Services & Pricing', icon: Briefcase },
  { id: 'documents', label: 'Required Documents', icon: FileText },
  { id: 'offers', label: 'Special Offers', icon: Tag },
  { id: 'clients', label: 'Our Clients', icon: Building2 },
  { id: 'reviews', label: 'Reviews & Feedback', icon: Star },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'settings', label: 'Website Customisation', icon: Palette },
  { id: 'security', label: 'Account & Security', icon: KeyRound },
];

function computePasswordStrength(password: string): { pct: number; label: string; color: string } {
  if (!password) return { pct: 0, label: '', color: 'bg-slate-200' };
  let score = 0;
  if (password.length >= 10) score += 1;
  if (password.length >= 14) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (score <= 2) return { pct: 33, label: 'Weak', color: 'bg-red-500' };
  if (score <= 4) return { pct: 66, label: 'Good', color: 'bg-amber-500' };
  return { pct: 100, label: 'Strong', color: 'bg-emerald-600' };
}

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate }) => {
  const {
    settings,
    allServices,
    allOffers,
    allClients,
    allReviews,
    enquiries,
    authReady,
    authStatus,
    adminSession,
    isAdmin,
    authError,
    authNotice,
    clearAuthMessages,
    setupAdminAccount,
    signInAdminWithCredentials,
    signOutAdmin,
  } = useAppData();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [identifier, setIdentifier] = useState('Companydocx');
  const [setupEmail, setSetupEmail] = useState('admin@companydocx.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setIdentifier(authStatus.adminUsername || 'Companydocx');
    setSetupEmail(authStatus.adminEmail || 'admin@companydocx.com');
  }, [authStatus.adminUsername, authStatus.adminEmail]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  // Loading Auth Gate
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[var(--brand-primary-deep)] flex items-center justify-center px-4">
        <div className="inline-flex items-center gap-3 text-white text-sm tracking-wide">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--brand-accent)]" />
          Checking administrator security status...
        </div>
      </div>
    );
  }

  // Protected Route Gate: Render Sign-In or First-Run Setup when unauthenticated
  if (!isAdmin || !adminSession) {
    const isSetupMode = authStatus.setupRequired;
    const displayError = localError || authError;
    const strength = computePasswordStrength(password);

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLocalError(null);
      clearAuthMessages();

      if (isSetupMode) {
        if (password.length < 10) {
          setLocalError('Password must be at least 10 characters long.');
          return;
        }
        if (password !== confirmPassword) {
          setLocalError('Passwords do not match.');
          return;
        }
        setAuthBusy(true);
        try {
          const ok = await setupAdminAccount(identifier, setupEmail, password);
          if (ok) {
            setPassword('');
            setConfirmPassword('');
          }
        } finally {
          setAuthBusy(false);
        }
        return;
      }

      if (!password) {
        setLocalError('Please enter your password.');
        return;
      }
      setAuthBusy(true);
      try {
        const ok = await signInAdminWithCredentials(identifier, password);
        if (ok) setPassword('');
      } finally {
        setAuthBusy(false);
      }
    };

    return (
      <div className="min-h-screen bg-[var(--brand-primary-deep)] flex flex-col relative overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSET_IMAGES.royalHero}
            alt="Executive chamber backdrop"
            className="w-full h-full object-cover opacity-22"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, rgba(3, 15, 31, 0.96) 0%, rgba(5, 25, 51, 0.9) 55%, rgba(3, 15, 31, 0.98) 100%)',
            }}
          />
        </div>

        <header className="relative z-10 px-6 py-4 flex items-center justify-between border-b border-[var(--brand-accent)]/45 bg-[var(--brand-primary-deep)]/80 backdrop-blur-sm">
          <BrandLogo
            logoUrl={settings.logoUrl}
            firmName={settings.firmName}
            variant="dark"
            size="sm"
          />
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-slate-200 hover:text-[var(--brand-accent)] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </button>
        </header>

        <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-md w-full bg-white border border-[var(--brand-accent)]/40 border-t-4 border-t-[var(--brand-accent)] p-7 sm:p-9 shadow-2xl">
            <div className="w-12 h-12 bg-[var(--brand-primary)] text-[var(--brand-accent)] flex items-center justify-center mb-5 ring-1 ring-[var(--brand-accent)]/40">
              {isSetupMode ? (
                <KeyRound className="w-6 h-6" strokeWidth={1.7} />
              ) : (
                <ShieldCheck className="w-6 h-6" strokeWidth={1.7} />
              )}
            </div>

            <p className="eyebrow mb-1.5">
              {isSetupMode ? 'One-Time Initialization' : 'Protected Admin Portal'}
            </p>
            <h1 className="font-display text-3xl font-bold text-[var(--brand-primary)] mb-2 leading-tight">
              {isSetupMode ? 'Set Up Administrator Password' : 'Administrator Sign In'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
              {isSetupMode
                ? `Create your secure administrator password for ${settings.firmName}. This one-time setup locks permanently after saving.`
                : `Sign in to manage services, fees, offers, clients, reviews, and confidential customer enquiries.`}
            </p>

            {displayError && (
              <div
                role="alert"
                className="mb-4 p-3 text-xs text-red-800 bg-red-50 border border-red-200 leading-relaxed"
              >
                {displayError}
              </div>
            )}

            {authNotice && (
              <div
                role="status"
                className="mb-4 p-3 text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 leading-relaxed"
              >
                {authNotice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-login-id"
                  className="block text-xs font-bold uppercase tracking-[0.06em] text-[var(--brand-primary)] mb-1.5"
                >
                  {isSetupMode ? 'Admin Username' : 'Username or Email'}
                </label>
                <input
                  id="admin-login-id"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Companydocx or admin@companydocx.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DDD5C4] text-[var(--text-primary)] focus-ring"
                  required
                />
              </div>

              {isSetupMode && (
                <div>
                  <label
                    htmlFor="admin-setup-email"
                    className="block text-xs font-bold uppercase tracking-[0.06em] text-[var(--brand-primary)] mb-1.5"
                  >
                    Admin Email
                  </label>
                  <input
                    id="admin-setup-email"
                    type="email"
                    autoComplete="email"
                    value={setupEmail}
                    onChange={(e) => setSetupEmail(e.target.value)}
                    placeholder="admin@companydocx.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DDD5C4] text-[var(--text-primary)] focus-ring"
                    required
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-login-password"
                  className="block text-xs font-bold uppercase tracking-[0.06em] text-[var(--brand-primary)] mb-1.5"
                >
                  {isSetupMode ? 'Create Strong Password' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    id="admin-login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      isSetupMode
                        ? 'Min 10 chars, upper/lower, number & symbol'
                        : 'Enter your administrator password'
                    }
                    className="w-full px-3.5 py-2.5 pr-10 text-sm border border-[#DDD5C4] text-[var(--text-primary)] focus-ring"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 px-3 text-slate-500 hover:text-[var(--brand-primary)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {isSetupMode && password && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${strength.color}`}
                        style={{ width: `${strength.pct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Strength: <strong>{strength.label}</strong>
                    </p>
                  </div>
                )}
              </div>

              {isSetupMode && (
                <div>
                  <label
                    htmlFor="admin-login-confirm"
                    className="block text-xs font-bold uppercase tracking-[0.06em] text-[var(--brand-primary)] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-login-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DDD5C4] text-[var(--text-primary)] focus-ring"
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 px-4 text-xs font-extrabold uppercase tracking-[0.09em] bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-accent)] hover:text-[var(--brand-primary-deep)] transition-colors cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {authBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                )}
                {isSetupMode ? 'Save Password & Enter Dashboard' : 'Sign In Securely'}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-[#E7E1D6] flex items-center gap-2.5 text-[11px] text-slate-500 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
              <span>
                Passwords are salted and hashed server-side using scrypt. Sessions are verified by
                the server on every protected request and kept only in memory.
              </span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Dashboard KPI Calculations
  const totalServices = allServices.length;
  const activeServices = allServices.filter((s) => s.active && !s.deleted).length;
  const hiddenServices = totalServices - activeServices;
  const totalEnquiries = enquiries.length;
  const newEnquiries = enquiries.filter((e) => e.status === 'new').length;
  const pendingEnquiries = enquiries.filter((e) => e.status === 'pending').length;
  const completedEnquiries = enquiries.filter((e) => e.status === 'completed').length;
  const activeOffers = allOffers.filter(
    (o) => o.active && !o.deleted && !isOfferExpired(o.validUntil),
  ).length;
  const activeClients = allClients.filter((c) => c.active && !c.deleted).length;
  const publishedReviews = allReviews.filter((r) => r.active && !r.deleted).length;
  const priceHiddenCount = allServices.filter((s) => !s.showPrice).length;

  const kpis = [
    { label: 'Total Services', value: totalServices },
    { label: 'Active Services', value: activeServices },
    { label: 'Hidden Services', value: hiddenServices },
    { label: 'Total Enquiries', value: totalEnquiries },
    { label: 'New Enquiries', value: newEnquiries },
    { label: 'Pending Enquiries', value: pendingEnquiries },
    { label: 'Completed Enquiries', value: completedEnquiries },
    { label: 'Active Offers', value: activeOffers },
    { label: 'Active Clients', value: activeClients },
    { label: 'Published Reviews', value: publishedReviews },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col lg:flex-row">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[var(--brand-primary-deep)] text-white flex flex-col shrink-0 transition-transform duration-200 border-r border-[var(--brand-accent)]/25 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <BrandLogo
            logoUrl={settings.logoUrl}
            firmName={settings.firmName}
            variant="dark"
            size="sm"
          />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const showNewBadge = item.id === 'enquiries' && newEnquiries > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--brand-accent)] text-[var(--brand-primary-deep)] font-bold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {showNewBadge && (
                  <span
                    className={`font-mono-data text-[11px] font-semibold px-1.5 py-0.5 shrink-0 ${
                      active
                        ? 'bg-[var(--brand-primary-deep)] text-[var(--brand-accent)]'
                        : 'bg-[var(--brand-accent)] text-[var(--brand-primary-deep)]'
                    }`}
                  >
                    {newEnquiries}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2.5">
          <div className="text-xs text-slate-300 truncate font-medium" title={adminSession.email}>
            {adminSession.username}
            <span className="block text-[11px] text-slate-400 font-normal truncate">
              {adminSession.email}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-white/90 border border-white/20 hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            View Public Website
          </button>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-slate-300 hover:text-[var(--brand-accent)] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#E2E6EC] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-[var(--brand-primary)] hover:bg-[#F4F6F9] cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-semibold text-[var(--brand-primary)] truncate">
              Admin Console /{' '}
              <span className="text-slate-500 font-normal">
                {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary)] border border-[#E2E6EC] hover:border-[var(--brand-accent)] cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              Security
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold border border-[#E2E6EC] text-[var(--brand-primary)] hover:bg-[#F4F6F9] whitespace-nowrap cursor-pointer"
            >
              Open Live Site
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {toast && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between gap-3 px-4 py-3 bg-[var(--brand-primary-deep)] text-white text-xs font-medium border-t-2 border-[var(--brand-accent)]"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
                {toast}
              </span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--brand-primary)]">
                    Dashboard Overview
                  </h1>
                  <p className="text-xs text-slate-600 mt-1">
                    Protected website management console for {settings.firmName}. All enquiries sync
                    securely to the server.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="px-4 py-2 text-xs font-semibold border border-[var(--brand-primary)]/25 bg-white text-[var(--brand-primary)] hover:border-[var(--brand-primary)] cursor-pointer whitespace-nowrap self-start sm:self-auto"
                >
                  Edit Firm Name & Address
                </button>
              </div>

              <div className="bg-white border border-[#E2E6EC] border-t-2 border-t-[var(--brand-accent)] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--brand-accent-hover)] mb-1">
                    Active Company Profile
                  </p>
                  <p className="font-display text-xl font-bold text-[var(--brand-primary)]">
                    {settings.firmName}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{settings.address}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs text-slate-600">
                  <span className="tabular-nums">{settings.phone}</span>
                  <span>·</span>
                  <span>{settings.email}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {kpis.map((k) => (
                  <div key={k.label} className="bg-white border border-[#E2E6EC] p-5">
                    <span className="block text-xs font-medium text-slate-500 mb-1.5">
                      {k.label}
                    </span>
                    <span className="font-display text-3xl font-bold text-[var(--brand-primary)] tabular-nums">
                      {k.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Recent Enquiries */}
                <div className="lg:col-span-8 bg-white border border-[#E2E6EC]">
                  <div className="px-5 py-4 border-b border-[#E2E6EC] flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-[var(--brand-primary)]">
                      Recent Enquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('enquiries')}
                      className="text-xs font-semibold text-[var(--brand-primary)] underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>

                  {enquiries.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No customer enquiries recorded yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E2E6EC] bg-[#F4F6F9] text-slate-600">
                            <th className="py-2.5 px-4">ID</th>
                            <th className="py-2.5 px-3">Customer</th>
                            <th className="py-2.5 px-3">Service</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-4 text-right">Submitted</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E6EC]">
                          {enquiries.slice(0, 6).map((e) => (
                            <tr key={e.id} className="hover:bg-[#F8FAFC]">
                              <td className="py-2.5 px-4 font-mono-data text-[var(--brand-primary)] whitespace-nowrap">
                                {e.enquiryRef}
                              </td>
                              <td className="py-2.5 px-3 font-medium text-slate-800">
                                {e.customerName}
                              </td>
                              <td className="py-2.5 px-3 text-slate-600 truncate max-w-[180px]">
                                {e.serviceName}
                              </td>
                              <td className="py-2.5 px-3 capitalize text-slate-700">{e.status}</td>
                              <td className="py-2.5 px-4 text-right tabular-nums text-slate-500 whitespace-nowrap">
                                {formatDateTimeDisplay(e.submittedAtIso)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Quick Actions */}
                <div className="lg:col-span-4 bg-white border border-[#E2E6EC] p-5 space-y-3">
                  <h2 className="font-display text-lg font-bold text-[var(--brand-primary)] mb-2">
                    Quick Controls
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('services')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[var(--brand-primary)] cursor-pointer flex items-center justify-between"
                  >
                    <span>Manage Price Display ON/OFF</span>
                    <span className="font-mono-data text-slate-500">{priceHiddenCount} hidden</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('documents')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[var(--brand-primary)] cursor-pointer"
                  >
                    Edit Required Document Checklists
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('offers')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[var(--brand-primary)] cursor-pointer"
                  >
                    Add or Update Special Offers
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('clients')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[var(--brand-primary)] cursor-pointer flex items-center justify-between"
                  >
                    <span>Manage Our Clients</span>
                    <span className="font-mono-data text-slate-500">{activeClients} live</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[var(--brand-primary)] cursor-pointer flex items-center justify-between"
                  >
                    <span>Manage Reviews & WhatsApp Feedback</span>
                    <span className="font-mono-data text-slate-500">{publishedReviews} live</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[var(--brand-primary)] cursor-pointer"
                  >
                    Customize Colors, Theme & Content
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('security')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[var(--brand-accent)] cursor-pointer flex items-center justify-between"
                  >
                    <span>Change Password & Sessions</span>
                    <KeyRound className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'services' && <AdminServicesTab onToast={showToast} />}
          {activeTab === 'documents' && <AdminDocumentsTab onToast={showToast} />}
          {activeTab === 'offers' && <AdminOffersTab onToast={showToast} />}
          {activeTab === 'clients' && <AdminClientsTab onToast={showToast} />}
          {activeTab === 'reviews' && <AdminReviewsTab onToast={showToast} />}
          {activeTab === 'enquiries' && <AdminEnquiriesTab onToast={showToast} />}
          {activeTab === 'settings' && <AdminSettingsTab onToast={showToast} />}
          {activeTab === 'security' && <AdminSecurityTab onToast={showToast} />}
        </main>
      </div>
    </div>
  );
};

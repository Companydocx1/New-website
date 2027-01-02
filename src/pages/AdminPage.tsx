import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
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
import { AdminCategoriesTab } from './admin/AdminCategoriesTab';
import { AdminServicesTab } from './admin/AdminServicesTab';
import { AdminDocumentsTab } from './admin/AdminDocumentsTab';
import { AdminOffersTab } from './admin/AdminOffersTab';
import { AdminClientsTab } from './admin/AdminClientsTab';
import { AdminReviewsTab } from './admin/AdminReviewsTab';
import { AdminEnquiriesTab } from './admin/AdminEnquiriesTab';
import { AdminSettingsTab } from './admin/AdminSettingsTab';
import { AdminSecurityTab } from './admin/AdminSecurityTab';
import { AdminDashboardTab } from './admin/AdminDashboardTab';
import { ASSET_IMAGES } from '../lib/utils';

type AdminTab =
  | 'overview'
  | 'categories'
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

interface NavGroup {
  title: string;
  items: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Workspace',
    items: [
      { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'enquiries', label: 'Enquiries', icon: Inbox },
    ],
  },
  {
    title: 'Catalog & Content',
    items: [
      { id: 'categories', label: 'Categories', icon: FolderKanban },
      { id: 'services', label: 'Services & Pricing', icon: Briefcase },
      { id: 'documents', label: 'Required Documents', icon: FileText },
      { id: 'offers', label: 'Special Offers', icon: Tag },
    ],
  },
  {
    title: 'Brand & Reputation',
    items: [
      { id: 'clients', label: 'Our Clients', icon: Building2 },
      { id: 'reviews', label: 'Reviews & Feedback', icon: Star },
    ],
  },
  {
    title: 'System & Theme',
    items: [
      { id: 'settings', label: 'Theme & Customisation', icon: Palette },
      { id: 'security', label: 'Account & Security', icon: KeyRound },
    ],
  },
];

const FLAT_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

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
    categories,
    allServices,
    enquiries,
    authReady,
    authStatus,
    adminSession,
    isAdmin,
    authError,
    authNotice,
    backendError,
    backendErrorCode,
    clearAuthMessages,
    refreshAuthStatus,
    refreshPublicData,
    setupAdminAccount,
    signInAdminWithCredentials,
    signInAdminWithGoogle,
    signOutAdmin,
  } = useAppData();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [identifier, setIdentifier] = useState('admin@companydocx.com');
  const [setupEmail, setSetupEmail] = useState('admin@companydocx.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (authStatus.adminEmail) {
      setIdentifier(authStatus.adminEmail);
      setSetupEmail(authStatus.adminEmail);
    } else if (authStatus.adminUsername) {
      setIdentifier(authStatus.adminUsername);
    }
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
          Preparing executive admin console...
        </div>
      </div>
    );
  }

  // Protected Route Gate: Sign-In or One-Time Setup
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
            src={settings.heroImageUrl || ASSET_IMAGES.royalHero}
            alt="Executive chamber backdrop"
            className="w-full h-full object-cover opacity-22"
          />
          <div aria-hidden="true" className="absolute inset-0 royal-hero-overlay" />
        </div>

        <header className="relative z-10 px-6 py-4 flex items-center justify-between border-b border-[var(--brand-accent)]/40 bg-[var(--brand-primary-deep)]/80 backdrop-blur-sm">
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
          <div className="max-w-md w-full bg-[var(--surface-card)] border border-[var(--brand-accent)]/40 border-t-4 border-t-[var(--brand-accent)] p-7 sm:p-9 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div className="w-12 h-12 bg-[var(--brand-primary)] text-[var(--brand-accent)] flex items-center justify-center ring-1 ring-[var(--brand-accent)]/40">
                {isSetupMode ? (
                  <KeyRound className="w-6 h-6" strokeWidth={1.7} />
                ) : (
                  <ShieldCheck className="w-6 h-6" strokeWidth={1.7} />
                )}
              </div>
              <span className="font-mono-data text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Executive Console
              </span>
            </div>

            <p className="eyebrow mb-1.5">
              {isSetupMode ? 'One-Time Initialization' : 'Protected Admin Portal'}
            </p>
            <h1 className="font-display text-3xl font-bold text-[var(--brand-primary)] mb-2 leading-tight">
              {isSetupMode ? 'Set Up Administrator Password' : 'Administrator Sign In'}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
              {isSetupMode
                ? `Create your secure administrator password for ${settings.firmName}. This setup permanently locks once saved.`
                : `Authorized access only. Manage categories, services, pricing, website theme colours, and confidential enquiries.`}
            </p>

            {backendError && (
              <div
                role="alert"
                className="mb-4 p-3.5 text-xs text-amber-950 bg-amber-50 border border-amber-300 leading-relaxed space-y-2"
              >
                <p className="font-bold uppercase tracking-[0.06em] text-amber-900">
                  Backend Setup Required ({backendErrorCode || 'CONNECTION_ERROR'})
                </p>
                <p>{backendError}</p>
                <button
                  type="button"
                  onClick={() => {
                    void refreshAuthStatus();
                    void refreshPublicData();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] bg-amber-900 text-white hover:bg-amber-800 cursor-pointer"
                >
                  Retry Connection
                </button>
              </div>
            )}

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
                  placeholder="Enter admin username or email"
                  className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] focus-ring"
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
                    className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] focus-ring"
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
                    className="w-full px-3.5 py-2.5 pr-10 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] focus-ring"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 px-3 text-[var(--text-muted)] hover:text-[var(--brand-primary)] cursor-pointer"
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
                    <p className="text-[11px] text-[var(--text-muted)]">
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
                    className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] focus-ring"
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy || googleBusy}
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

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[var(--surface-border)]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Or
              </span>
              <div className="h-px flex-1 bg-[var(--surface-border)]" />
            </div>

            <button
              type="button"
              disabled={authBusy || googleBusy}
              onClick={async () => {
                setLocalError(null);
                clearAuthMessages();
                setGoogleBusy(true);
                try {
                  await signInAdminWithGoogle();
                } finally {
                  setGoogleBusy(false);
                }
              }}
              className="w-full py-2.5 px-4 text-xs font-bold tracking-[0.03em] bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--surface-border)] hover:border-[var(--brand-primary)] hover:bg-[var(--surface-subtle)]/50 transition-colors cursor-pointer inline-flex items-center justify-center gap-2.5 disabled:opacity-60"
            >
              {googleBusy ? (
                <Loader2 className="w-4 h-4 animate-spin text-[var(--brand-primary)]" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              Continue with Google / Gmail
            </button>

            <div className="mt-6 pt-4 border-t border-[var(--surface-border)] flex items-center gap-2.5 text-[11px] text-[var(--text-muted)] leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
              <span>
                Verified server-side with salted password hashing, lockout protection, and
                revocable Bearer sessions.
              </span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Sidebar Badge Counts
  const totalServices = allServices.length;
  const newEnquiries = enquiries.filter((e) => e.status === 'new').length;
  const currentNavItem = FLAT_NAV_ITEMS.find((i) => i.id === activeTab);

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--text-primary)] flex flex-col lg:flex-row">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/55 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Executive Grouped Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-[var(--brand-primary-deep)] text-white flex flex-col shrink-0 transition-transform duration-200 border-r border-[var(--brand-accent)]/25 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-18 px-5 border-b border-white/10 flex items-center justify-between">
          <div className="min-w-0">
            <BrandLogo
              logoUrl={settings.logoUrl}
              firmName={settings.firmName}
              variant="dark"
              size="sm"
            />
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-5 overflow-y-auto" aria-label="Admin navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1">
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand-accent)]/85">
                {group.title}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                const badgeCount =
                  item.id === 'enquiries'
                    ? newEnquiries
                    : item.id === 'categories'
                      ? categories.length
                      : item.id === 'services'
                        ? totalServices
                        : 0;
                const highlightBadge = item.id === 'enquiries' && newEnquiries > 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`relative w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--brand-accent)] text-[var(--brand-primary-deep)] font-bold'
                        : 'text-slate-300 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {badgeCount > 0 && (
                      <span
                        className={`font-mono-data text-[10px] font-semibold px-1.5 py-0.5 shrink-0 ${
                          active
                            ? 'bg-[var(--brand-primary-deep)] text-[var(--brand-accent)]'
                            : highlightBadge
                              ? 'bg-[var(--brand-accent)] text-[var(--brand-primary-deep)]'
                              : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2.5 bg-black/15">
          <div className="flex items-center gap-2.5 min-w-0 pb-1">
            <div className="w-8 h-8 bg-[var(--brand-accent)]/20 border border-[var(--brand-accent)]/50 text-[var(--brand-accent)] flex items-center justify-center font-display font-bold text-sm shrink-0">
              {(adminSession.username || 'A').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{adminSession.username}</p>
              <p className="text-[11px] text-slate-400 truncate" title={adminSession.email}>
                {adminSession.email}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center justify-center gap-1.5 py-2 text-[11px] font-semibold text-white/90 border border-white/20 hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)] transition-colors cursor-pointer"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              Live Site
            </button>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="flex items-center justify-center gap-1.5 py-2 text-[11px] font-semibold text-slate-300 border border-white/15 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[var(--surface-card)] border-b border-[var(--surface-border)] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-[var(--brand-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="font-semibold text-[var(--brand-primary)] hidden sm:inline">
                Admin Console
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] hidden sm:inline shrink-0" />
              <span className="font-semibold text-[var(--text-secondary)] truncate">
                {currentNavItem?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary)] border border-[var(--surface-border)] hover:border-[var(--brand-accent)] bg-[var(--surface-card)] cursor-pointer"
            >
              <Palette className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              Theme
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary)] border border-[var(--surface-border)] hover:border-[var(--brand-accent)] bg-[var(--surface-card)] cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              Security
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.04em] bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] whitespace-nowrap cursor-pointer"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              <span className="hidden sm:inline">View Site</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {toast && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between gap-3 px-4 py-3 bg-[var(--brand-primary-deep)] text-white text-xs font-medium border-t-2 border-[var(--brand-accent)] shadow-sm"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
                {toast}
              </span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-white/70 hover:text-white cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div key={activeTab} className="tab-enter">
            {activeTab === 'overview' && (
              <AdminDashboardTab
                onNavigateTab={setActiveTab}
                onNavigateSite={onNavigate}
                onToast={showToast}
              />
            )}
            {activeTab === 'categories' && <AdminCategoriesTab onToast={showToast} />}
            {activeTab === 'services' && <AdminServicesTab onToast={showToast} />}
            {activeTab === 'documents' && <AdminDocumentsTab onToast={showToast} />}
            {activeTab === 'offers' && <AdminOffersTab onToast={showToast} />}
            {activeTab === 'clients' && <AdminClientsTab onToast={showToast} />}
            {activeTab === 'reviews' && <AdminReviewsTab onToast={showToast} />}
            {activeTab === 'enquiries' && <AdminEnquiriesTab onToast={showToast} />}
            {activeTab === 'settings' && <AdminSettingsTab onToast={showToast} />}
            {activeTab === 'security' && <AdminSecurityTab onToast={showToast} />}
          </div>
        </main>
      </div>
    </div>
  );
};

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
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Palette,
  RefreshCw,
  ShieldCheck,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { BrandLogo } from '../components/BrandLogo';
import { AdminServicesTab } from './admin/AdminServicesTab';
import { AdminDocumentsTab } from './admin/AdminDocumentsTab';
import { AdminOffersTab } from './admin/AdminOffersTab';
import { AdminClientsTab } from './admin/AdminClientsTab';
import { AdminReviewsTab } from './admin/AdminReviewsTab';
import { AdminEnquiriesTab } from './admin/AdminEnquiriesTab';
import { AdminSettingsTab } from './admin/AdminSettingsTab';
import { formatDateTimeDisplay, isOfferExpired } from '../lib/utils';

type AdminTab =
  | 'overview'
  | 'services'
  | 'documents'
  | 'offers'
  | 'clients'
  | 'reviews'
  | 'enquiries'
  | 'settings';

interface AdminPageProps {
  onNavigate: (path: string) => void;
}

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'services', label: 'Services & Pricing', icon: Briefcase },
  { id: 'documents', label: 'Required Documents', icon: FileText },
  { id: 'offers', label: 'Special Offers', icon: Tag },
  { id: 'clients', label: 'Our Clients', icon: Building2 },
  { id: 'reviews', label: 'Reviews & Feedback', icon: Star },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'settings', label: 'Website Customisation', icon: Palette },
];

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate }) => {
  const {
    settings,
    allServices,
    allOffers,
    allClients,
    allReviews,
    enquiries,
    authReady,
    user,
    isAdmin,
    authError,
    authNotice,
    clearAuthMessages,
    signInAdmin,
    signInAdminWithCredentials,
    registerAdminAccount,
    sendAdminPasswordReset,
    resendAdminVerification,
    refreshAdminSession,
    signOutAdmin,
  } = useAppData();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [authMode, setAuthMode] = useState<'signin' | 'setup'>('signin');
  const [identifier, setIdentifier] = useState('Companydocx');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  // Loading Auth Gate
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#061D38] flex items-center justify-center px-4">
        <div className="text-white text-sm tracking-wide">Verifying admin session...</div>
      </div>
    );
  }

  // Unauthenticated or Unauthorized Admin Login Screen
  if (!user || !isAdmin) {
    const needsVerification = Boolean(user && !user.emailVerified);
    const displayError = localError || authError;

    const handleCredentialSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLocalError(null);
      clearAuthMessages();
      if (authMode === 'setup') {
        if (password.length < 8) {
          setLocalError('Choose a password that is at least 8 characters long.');
          return;
        }
        if (password !== confirmPassword) {
          setLocalError('Passwords do not match.');
          return;
        }
        setAuthBusy(true);
        try {
          await registerAdminAccount(identifier, password);
          setPassword('');
          setConfirmPassword('');
        } finally {
          setAuthBusy(false);
        }
        return;
      }

      setAuthBusy(true);
      try {
        await signInAdminWithCredentials(identifier, password);
        setPassword('');
      } finally {
        setAuthBusy(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#F4F6F9] flex flex-col">
        <div className="bg-[#061D38] text-white px-6 py-4 flex items-center justify-between border-b-[2px] border-[#C99A32]">
          <BrandLogo logoUrl={settings.logoUrl} firmName={settings.firmName} variant="dark" size="sm" />
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-[#C99A32] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-[#E2E6EC] border-t-4 border-t-[#C99A32] p-7 sm:p-8 rounded-sm">
            <div className="w-11 h-11 rounded-sm bg-[#061D38] text-[#C99A32] flex items-center justify-center mb-5">
              <ShieldCheck className="w-6 h-6" strokeWidth={1.6} />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#061D38] mb-1.5">
              Administrator Sign In
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
              Sign in with your {settings.firmName} username/email and password, or continue with
              Google.
            </p>

            {displayError && (
              <div
                role="alert"
                className="mb-4 p-3 text-xs text-red-800 bg-red-50 border border-red-200 leading-relaxed rounded-sm"
              >
                {displayError}
              </div>
            )}

            {authNotice && (
              <div
                role="status"
                className="mb-4 p-3 text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 leading-relaxed rounded-sm"
              >
                {authNotice}
              </div>
            )}

            {user && !isAdmin && !needsVerification && (
              <div className="mb-4 p-3 text-xs text-amber-900 bg-amber-50 border border-amber-200 leading-relaxed rounded-sm">
                Signed in as <strong>{user.email}</strong>, which does not have administrator access.
              </div>
            )}

            {needsVerification ? (
              <div className="space-y-3">
                <div className="p-3.5 text-xs text-[#061D38] bg-[#FAFBFD] border border-[#E2E6EC] rounded-sm space-y-1.5">
                  <div className="font-semibold inline-flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-[#C99A32]" />
                    Email Verification Required
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    Please click the verification link sent to <strong>{user?.email}</strong> to
                    unlock full database access.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={async () => {
                    setAuthBusy(true);
                    try {
                      await refreshAdminSession();
                    } finally {
                      setAuthBusy(false);
                    }
                  }}
                  className="w-full py-2.5 px-4 text-xs font-semibold bg-[#061D38] text-white hover:bg-[#0A2B52] rounded-sm cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${authBusy ? 'animate-spin' : ''}`} />
                  I&apos;ve Verified — Refresh
                </button>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={async () => {
                    setAuthBusy(true);
                    try {
                      await resendAdminVerification();
                    } finally {
                      setAuthBusy(false);
                    }
                  }}
                  className="w-full py-2.5 px-4 text-xs font-semibold border border-[#E2E6EC] text-[#061D38] hover:bg-[#F4F6F9] rounded-sm cursor-pointer disabled:opacity-60"
                >
                  Resend Verification Email
                </button>
                <button
                  type="button"
                  onClick={() => void signOutAdmin()}
                  className="w-full py-2 text-xs font-medium text-slate-600 hover:text-[#061D38] cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <form onSubmit={handleCredentialSubmit} className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="admin-login-id"
                      className="block text-xs font-semibold text-[#061D38] mb-1"
                    >
                      Username or Email
                    </label>
                    <input
                      id="admin-login-id"
                      type="text"
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Companydocx or admin@companydocx.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
                      required
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      Username <span className="font-mono font-semibold">Companydocx</span> maps to{' '}
                      <span className="font-mono">admin@companydocx.com</span>
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-login-password"
                      className="block text-xs font-semibold text-[#061D38] mb-1"
                    >
                      {authMode === 'setup' ? 'Create Admin Password' : 'Password'}
                    </label>
                    <div className="relative">
                      <input
                        id="admin-login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={authMode === 'setup' ? 'new-password' : 'current-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          authMode === 'setup'
                            ? 'Choose a strong password (min 8 chars)'
                            : 'Enter your password'
                        }
                        className="w-full px-3.5 py-2.5 pr-10 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-0 px-3 text-slate-500 hover:text-[#061D38] cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {authMode === 'setup' && (
                    <div>
                      <label
                        htmlFor="admin-login-confirm"
                        className="block text-xs font-semibold text-[#061D38] mb-1"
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
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
                        required
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full py-2.5 px-4 text-sm font-semibold bg-[#061D38] text-white hover:bg-[#0A2B52] rounded-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {authBusy && <Loader2 className="w-4 h-4 animate-spin text-[#C99A32]" />}
                    {authMode === 'setup' ? 'Register & Send Verification Email' : 'Sign In'}
                  </button>
                </form>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setLocalError(null);
                      clearAuthMessages();
                      setPassword('');
                      setConfirmPassword('');
                      setAuthMode((m) => (m === 'signin' ? 'setup' : 'signin'));
                    }}
                    className="font-semibold text-[#061D38] hover:text-[#9F7821] cursor-pointer"
                  >
                    {authMode === 'signin'
                      ? 'First time? Set password'
                      : 'Back to Sign In'}
                  </button>

                  {authMode === 'signin' && (
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={async () => {
                        setLocalError(null);
                        setAuthBusy(true);
                        try {
                          await sendAdminPasswordReset(identifier);
                        } finally {
                          setAuthBusy(false);
                        }
                      }}
                      className="text-slate-600 hover:text-[#061D38] cursor-pointer disabled:opacity-50"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>

                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E2E6EC]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Or
                  </span>
                  <div className="h-px flex-1 bg-[#E2E6EC]" />
                </div>

                <button
                  type="button"
                  disabled={authBusy}
                  onClick={async () => {
                    setLocalError(null);
                    setAuthBusy(true);
                    try {
                      await signInAdmin();
                    } finally {
                      setAuthBusy(false);
                    }
                  }}
                  className="w-full py-2.5 px-4 text-xs font-semibold border border-[#061D38] text-[#061D38] hover:bg-[#F4F6F9] rounded-sm transition-colors cursor-pointer disabled:opacity-60"
                >
                  Sign In with Google
                </button>

                {user && !isAdmin && (
                  <button
                    type="button"
                    onClick={() => void signOutAdmin()}
                    className="w-full mt-2.5 py-2 px-4 text-xs font-semibold border border-[#E2E6EC] text-slate-700 hover:bg-[#F4F6F9] rounded-sm cursor-pointer"
                  >
                    Sign Out Current Account
                  </button>
                )}
              </>
            )}

            <p className="text-[11px] text-slate-500 mt-5 leading-relaxed">
              Protected by Firebase Authentication and Firestore security rules. Passwords are never
              stored inside the website code.
            </p>
          </div>
        </div>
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
  const activeOffers = allOffers.filter((o) => o.active && !o.deleted && !isOfferExpired(o.validUntil)).length;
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
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#061D38] text-white flex flex-col shrink-0 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <BrandLogo logoUrl={settings.logoUrl} firmName={settings.firmName} variant="dark" size="sm" />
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
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C99A32] text-[#061D38] font-semibold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2.5">
          <div className="text-xs text-slate-400 truncate" title={user.email || ''}>
            {user.email}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-white/90 border border-white/20 hover:bg-white/10 rounded-sm cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            View Public Website
          </button>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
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
              className="lg:hidden p-2 text-[#061D38] hover:bg-[#F4F6F9] rounded-sm cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-semibold text-[#061D38] truncate">
              Admin Console /{' '}
              <span className="text-slate-500 font-normal">
                {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold border border-[#E2E6EC] text-[#061D38] hover:bg-[#F4F6F9] rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Live Site
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {toast && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between gap-3 px-4 py-3 bg-[#061D38] text-white text-xs font-medium rounded-sm"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C99A32] shrink-0" />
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
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#061D38]">
                  Dashboard Overview
                </h1>
                <p className="text-xs text-slate-600 mt-1">
                  Live snapshot of CompanyDocx services, price visibility, offers, and customer enquiries.
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {kpis.map((k) => (
                  <div key={k.label} className="bg-white border border-[#E2E6EC] p-5">
                    <span className="block text-xs font-medium text-slate-500 mb-1.5">
                      {k.label}
                    </span>
                    <span className="font-display text-3xl font-semibold text-[#061D38] tabular-nums">
                      {k.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Recent Enquiries */}
                <div className="lg:col-span-8 bg-white border border-[#E2E6EC]">
                  <div className="px-5 py-4 border-b border-[#E2E6EC] flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-[#061D38]">
                      Recent Enquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('enquiries')}
                      className="text-xs font-semibold text-[#061D38] underline cursor-pointer"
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
                              <td className="py-2.5 px-4 font-mono-data text-[#061D38] whitespace-nowrap">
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
                  <h2 className="font-display text-lg font-semibold text-[#061D38] mb-2">
                    Quick Controls
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('services')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[#061D38] rounded-sm cursor-pointer flex items-center justify-between"
                  >
                    <span>Manage Price Display ON/OFF</span>
                    <span className="font-mono-data text-slate-500">{priceHiddenCount} hidden</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('documents')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[#061D38] rounded-sm cursor-pointer"
                  >
                    Edit Required Document Checklists
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('offers')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[#061D38] rounded-sm cursor-pointer"
                  >
                    Add or Update Special Offers
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('clients')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[#061D38] rounded-sm cursor-pointer flex items-center justify-between"
                  >
                    <span>Manage Our Clients</span>
                    <span className="font-mono-data text-slate-500">{activeClients} live</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[#061D38] rounded-sm cursor-pointer flex items-center justify-between"
                  >
                    <span>Manage Reviews & WhatsApp Feedback</span>
                    <span className="font-mono-data text-slate-500">{publishedReviews} live</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="w-full py-2.5 px-4 text-left text-xs font-semibold border border-[#E2E6EC] hover:border-[#061D38] rounded-sm cursor-pointer"
                  >
                    Customize Colors, Theme & Content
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
        </main>
      </div>
    </div>
  );
};

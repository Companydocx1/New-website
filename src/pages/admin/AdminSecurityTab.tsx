import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Loader2, LogOut, ShieldCheck } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { formatDateTimeDisplay } from '../../lib/utils';

interface AdminSecurityTabProps {
  onToast: (msg: string) => void;
}

function getStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: '', color: 'bg-slate-200' };
  let score = 0;
  if (password.length >= 10) score += 1;
  if (password.length >= 14) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (score <= 2) return { score: 33, label: 'Weak', color: 'bg-red-500' };
  if (score <= 4) return { score: 66, label: 'Good', color: 'bg-amber-500' };
  return { score: 100, label: 'Strong', color: 'bg-emerald-600' };
}

export const AdminSecurityTab: React.FC<AdminSecurityTabProps> = ({ onToast }) => {
  const {
    adminSession,
    activeSessionsCount,
    authError,
    authNotice,
    clearAuthMessages,
    changeAdminPassword,
    signOutOtherSessions,
    signOutAdmin,
  } = useAppData();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const strength = getStrength(newPassword);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearAuthMessages();
    if (newPassword.length < 10) {
      setLocalError('New password must be at least 10 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setLocalError('New passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const ok = await changeAdminPassword(currentPassword, newPassword);
      if (ok) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        onToast('Administrator password updated and other sessions signed out.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRevokeOthers = async () => {
    setBusy(true);
    try {
      const revoked = await signOutOtherSessions();
      onToast(
        revoked > 0
          ? `Signed out ${revoked} other active session(s).`
          : 'No other active sessions were found.',
      );
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not revoke sessions.');
    } finally {
      setBusy(false);
    }
  };

  const isEnvManaged = adminSession?.authSource === 'env';
  const isGoogleAuth = adminSession?.authSource === 'google';

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--brand-primary)]">
          Account & Session Security
        </h2>
        <p className="text-xs text-slate-600 mt-1">
          Manage your active session, rotate your password, and review security protections for this
          administrator console.
        </p>
      </div>

      {/* Active Session Details */}
      <section className="bg-[var(--surface-card)] border border-[var(--surface-border)] border-t-2 border-t-[var(--brand-accent)] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E7E1D6]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--brand-primary)] text-[var(--brand-accent)] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[var(--brand-primary)]">
                Active Administrator Session
              </h3>
              <p className="text-xs text-slate-600">
                {adminSession?.username} · {adminSession?.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleRevokeOthers}
              className="px-3.5 py-2 text-xs font-semibold border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--brand-primary)] hover:border-[var(--brand-primary)] cursor-pointer disabled:opacity-60"
            >
              Sign Out Other Sessions
            </button>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="bg-[var(--surface-canvas)] border border-[#E7E1D6] p-3.5">
            <span className="block text-slate-500 mb-1">Role</span>
            <span className="font-semibold text-[var(--brand-primary)] uppercase tracking-wide">
              {adminSession?.role || 'admin'}
            </span>
          </div>
          <div className="bg-[var(--surface-canvas)] border border-[#E7E1D6] p-3.5">
            <span className="block text-slate-500 mb-1">Credential Source</span>
            <span className="font-semibold text-[var(--brand-primary)]">
              {isGoogleAuth
                ? 'Google Account'
                : isEnvManaged
                  ? 'Environment Secret'
                  : 'Hashed Store (scrypt)'}
            </span>
          </div>
          <div className="bg-[var(--surface-canvas)] border border-[#E7E1D6] p-3.5">
            <span className="block text-slate-500 mb-1">Active Sessions</span>
            <span className="font-mono-data font-semibold text-[var(--brand-primary)] tabular-nums">
              {activeSessionsCount}
            </span>
          </div>
          <div className="bg-[var(--surface-canvas)] border border-[#E7E1D6] p-3.5">
            <span className="block text-slate-500 mb-1">Session Expires</span>
            <span className="font-mono-data font-medium text-[var(--brand-primary)] tabular-nums">
              {adminSession?.expiresAt ? formatDateTimeDisplay(adminSession.expiresAt) : '—'}
            </span>
          </div>
        </div>

        <div className="text-xs text-slate-600 leading-relaxed bg-[var(--surface-canvas)] border border-[#E7E1D6] p-4">
          Your session token lives strictly in browser memory (never in localStorage or cookies) and
          automatically times out after <strong>30 minutes of inactivity</strong> or{' '}
          <strong>8 hours</strong> maximum lifetime. Closing or refreshing the browser tab requires
          signing in again.
        </div>
      </section>

      {/* Change Password */}
      <section className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#E7E1D6]">
          <KeyRound className="w-4 h-4 text-[var(--brand-accent)]" />
          <h3 className="font-display text-lg font-bold text-[var(--brand-primary)]">
            Change Administrator Password
          </h3>
        </div>

        {isGoogleAuth ? (
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            You are signed in with your verified Google account ({adminSession?.email}). Manage your
            password and 2-Step Verification directly in your Google Account security settings.
          </p>
        ) : isEnvManaged ? (
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Your administrator password is currently controlled by the{' '}
            <span className="font-mono font-semibold text-[var(--brand-primary)]">
              ADMIN_PASSWORD
            </span>{' '}
            server environment variable. To rotate it, update{' '}
            <span className="font-mono">ADMIN_PASSWORD</span> in your hosting environment settings
            and restart the server.
          </p>
        ) : (
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
            {(localError || authError) && (
              <div
                role="alert"
                className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 leading-relaxed"
              >
                {localError || authError}
              </div>
            )}

            {authNotice && (
              <div
                role="status"
                className="p-3 text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 leading-relaxed"
              >
                {authNotice}
              </div>
            )}

            <div>
              <label
                htmlFor="sec-current-password"
                className="block text-xs font-semibold text-[var(--brand-primary)] mb-1"
              >
                Current Password
              </label>
              <div className="relative">
                <input
                  id="sec-current-password"
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-10 text-sm border border-[var(--surface-border)] focus-ring"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((v) => !v)}
                  aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                  className="absolute inset-y-0 right-0 px-3 text-slate-500 hover:text-[var(--brand-primary)] cursor-pointer"
                >
                  {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="sec-new-password"
                className="block text-xs font-semibold text-[var(--brand-primary)] mb-1"
              >
                New Password
              </label>
              <input
                id="sec-new-password"
                type={showPasswords ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 10 chars, mix of cases, numbers & symbols"
                className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] focus-ring"
                required
              />
              {newPassword && (
                <div className="mt-2 space-y-1">
                  <div className="h-1.5 w-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${strength.color}`}
                      style={{ width: `${strength.score}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Password strength: <strong>{strength.label}</strong>
                  </p>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="sec-confirm-password"
                className="block text-xs font-semibold text-[var(--brand-primary)] mb-1"
              >
                Confirm New Password
              </label>
              <input
                id="sec-confirm-password"
                type={showPasswords ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[var(--surface-border)] focus-ring"
                required
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.07em] bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-accent)] hover:text-[var(--brand-primary-deep)] transition-colors cursor-pointer disabled:opacity-60"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password & Revoke Others
            </button>
          </form>
        )}
      </section>
    </div>
  );
};

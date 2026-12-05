/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import {DashboardCard} from './components/DashboardCard';
import {LoginCard} from './components/LoginCard';
import {PasswordReset} from './components/PasswordReset';
import {RecoveryCard} from './components/RecoveryCard';
import {RecoveryFooter} from './components/RecoveryFooter';
import {RecoveryHeader, ThemeMode} from './components/RecoveryHeader';
import {Toast, ToastData} from './components/Toast';

export interface ActiveAccount {
  id: string;
  email: string;
}

type AppView = 'login' | 'recovery' | 'reset' | 'dashboard';

function isRecoveryUrl(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return (
    window.location.hash.includes('type=recovery') ||
    window.location.hash.includes('reset-password') ||
    window.location.search.includes('type=recovery')
  );
}

function getInitialThemeMode(): ThemeMode {
  if (typeof window === 'undefined') {
    return 'system';
  }
  try {
    const stored = window.localStorage?.getItem('theme');
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // Ignore storage access failures
  }
  return 'system';
}

function readDevicePrefersDark(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false;
  }
  return Boolean(window.matchMedia('(prefers-color-scheme: dark)')?.matches);
}

export default function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(getInitialThemeMode);
  const [devicePrefersDark, setDevicePrefersDark] = useState<boolean>(
    readDevicePrefersDark,
  );
  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && devicePrefersDark);

  const [view, setView] = useState<AppView>(() =>
    isRecoveryUrl() ? 'reset' : 'recovery',
  );
  const [activeAccount, setActiveAccount] = useState<ActiveAccount | null>(null);
  const [recoveryEmail, setRecoveryEmail] = useState<string>('');
  const [otpForwarded, setOtpForwarded] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const nextToastIdRef = useRef(1);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    if (!mediaQuery) {
      return;
    }
    setDevicePrefersDark(Boolean(mediaQuery.matches));

    const handleChange = (event: MediaQueryListEvent) => {
      setDevicePrefersDark(event.matches);
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', isDark);
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage?.setItem('theme', themeMode);
    } catch {
      // Ignore storage access failures
    }
  }, [themeMode]);

  const showToast = useCallback((message: string, title?: string) => {
    setToast({
      id: nextToastIdRef.current++,
      title,
      message,
    });
  }, []);

  useEffect(() => {
    if (!activeAccount && view === 'dashboard') {
      setView('login');
    }
  }, [activeAccount, view]);

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f0f10] text-[#262626] dark:text-[#f3f4f6] font-[Arial,sans-serif] transition-colors">
      <Toast toast={toast} onDismiss={() => setToast(null)} />
      <RecoveryHeader
        themeMode={themeMode}
        onChangeThemeMode={setThemeMode}
      />

      {view === 'dashboard' && activeAccount ? (
        <DashboardCard
          userId={activeAccount.id}
          userEmail={activeAccount.email}
          onLoggedOut={() => {
            setActiveAccount(null);
            setOtpForwarded(false);
            setRecoveryEmail('');
            setView('login');
          }}
          onResetPassword={() => setView('reset')}
          onNotify={showToast}
        />
      ) : view === 'recovery' ? (
        <RecoveryCard
          onBackToLogin={() => {
            setOtpForwarded(false);
            setRecoveryEmail('');
            if (typeof window !== 'undefined' && window.location.hash) {
              window.history.replaceState(null, '', window.location.pathname);
            }
            setView('login');
          }}
          onOtpVerified={(email) => {
            setRecoveryEmail(email);
            setOtpForwarded(true);
            if (typeof window !== 'undefined') {
              window.history.replaceState(null, '', '#reset-password');
            }
            setView('reset');
          }}
          onNotify={showToast}
        />
      ) : view === 'reset' ? (
        <PasswordReset
          accountEmail={activeAccount?.email || recoveryEmail || undefined}
          hasRecoverySession={Boolean(activeAccount)}
          otpForwarded={otpForwarded}
          onBackToLogin={() => {
            setOtpForwarded(false);
            setRecoveryEmail('');
            if (typeof window !== 'undefined' && window.location.hash) {
              window.history.replaceState(null, '', window.location.pathname);
            }
            setView(activeAccount ? 'dashboard' : 'login');
          }}
          onRequestNewLink={() => {
            setOtpForwarded(false);
            setRecoveryEmail('');
            if (typeof window !== 'undefined' && window.location.hash) {
              window.history.replaceState(null, '', window.location.pathname);
            }
            setView('recovery');
          }}
          onResetSuccess={() => {
            showToast('Password changed successfully.', 'Password updated');
          }}
        />
      ) : (
        <LoginCard
          onForgotPassword={() => setView('recovery')}
          onAuthSuccess={(account) => {
            setActiveAccount(account);
            setView('dashboard');
          }}
          onNotify={showToast}
        />
      )}

      <RecoveryFooter />
    </div>
  );
}

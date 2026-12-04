import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ClipboardList,
  FilePlus2,
  FolderArchive,
  Home,
  Info,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RotateCcw,
  ScrollText,
  X,
} from 'lucide-react';
import { AgencyStaff } from '../models/AgencyStaff';

export type AppView =
  | 'home'
  | 'tariff'
  | 'overview'
  | 'new-request'
  | 'track-status'
  | 'records'
  | 'about';

interface AppShellProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  activeStaff: AgencyStaff | null;
  pendingUsersCount: number;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onResetData: () => Promise<void>;
  signingIn: boolean;
  authError?: string | null;
  onDismissAuthError?: () => void;
  children: React.ReactNode;
}

export function GoogleMark() {
  return (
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
  );
}

export function AppShell({
  activeView,
  onNavigate,
  activeStaff,
  pendingUsersCount,
  onGoogleSignIn,
  onSignOut,
  onResetData,
  signingIn,
  authError,
  onDismissAuthError,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const isApprovedStaff = activeStaff?.isActiveStaff() ?? false;
  const isAdmin = activeStaff?.isAdmin() ?? false;

  const navItems: {
    id: AppView;
    code: string;
    label: string;
    shortLabel: string;
    icon: typeof Home;
    requiresStaff?: boolean;
    badge?: number;
  }[] = [
    { id: 'home', code: '01', label: 'Home', shortLabel: 'Home', icon: Home },
    { id: 'tariff', code: '02', label: 'Public Service Tariff', shortLabel: 'Tariff', icon: ScrollText },
    { id: 'overview', code: '03', label: 'Overview', shortLabel: 'Overview', icon: LayoutDashboard, requiresStaff: true },
    { id: 'new-request', code: '04', label: 'New Request', shortLabel: 'New', icon: FilePlus2, requiresStaff: true },
    { id: 'track-status', code: '05', label: 'Track Status', shortLabel: 'Track', icon: ClipboardList, requiresStaff: true },
    {
      id: 'records',
      code: '06',
      label: isAdmin ? 'Records & Admin' : 'Records & Releases',
      shortLabel: isAdmin ? 'Admin' : 'Records',
      icon: FolderArchive,
      requiresStaff: true,
      badge: isAdmin && pendingUsersCount > 0 ? pendingUsersCount : undefined,
    },
    { id: 'about', code: '07', label: 'About Us', shortLabel: 'About', icon: Info },
  ];

  const visibleNavItems = navItems
    .filter((item) => !item.requiresStaff || isApprovedStaff)
    .map((item, idx) => ({
      ...item,
      code: String(idx + 1).padStart(2, '0'),
    }));

  const handleSelectNav = (view: AppView) => {
    onNavigate(view);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-dvh flex flex-col text-white">
      {/* Primary Editorial Masthead & Horizontal Command Rail */}
      <header className="no-print sticky top-0 z-30 bg-[#071326]/95 backdrop-blur-md border-b border-[#1C345E]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Hamburger Drawer + Seal & Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-label="Open agency navigation drawer"
              aria-expanded={drawerOpen}
              className="w-9 h-9 inline-flex items-center justify-center border border-[#1C345E] bg-[#09172E] text-slate-200 hover:border-[#FACC15] hover:text-[#FACC15] rounded-[2px] transition-colors shrink-0"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </motion.button>

            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left group shrink-0"
            >
              <div className="w-8 h-8 bg-[#FACC15] text-[#050E1D] flex items-center justify-center rounded-[2px] transition-transform duration-150 group-hover:scale-105">
                <Landmark className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-white block leading-none">
                  CivicDesk
                </span>
                <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#FACC15] block mt-0.5">
                  Registry &amp; Operations
                </span>
              </div>
            </button>
          </div>

          {/* Center: Desktop Horizontal Institutional Navigation Rail */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-stretch h-full gap-0.5 2xl:gap-1"
          >
            {visibleNavItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`relative px-2.5 2xl:px-3.5 h-full inline-flex items-center gap-1.5 2xl:gap-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#FACC15] font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <span className="font-mono text-[10px] text-slate-400">
                    {item.code}
                  </span>
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-[#FACC15] text-[#050E1D] rounded-[2px] tabular-nums">
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="masthead-active-rule"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute bottom-0 inset-x-2 h-[2px] bg-[#FACC15]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Contextual Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            {!activeStaff ? (
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                disabled={signingIn}
                onClick={onGoogleSignIn}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-60 rounded-[2px] transition-colors whitespace-nowrap"
              >
                <GoogleMark />
                <span className="hidden sm:inline">
                  {signingIn ? 'Connecting...' : 'Sign in with Google'}
                </span>
                <span className="sm:hidden">{signingIn ? '...' : 'Sign in'}</span>
              </motion.button>
            ) : !isApprovedStaff ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white border border-[#1C345E] bg-[#09172E] hover:border-[#FACC15] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </motion.button>
            ) : (
              <div className="flex items-center gap-2">
                {activeView !== 'new-request' ? (
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate('new-request')}
                    className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px] transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">File Application</span>
                    <span className="sm:hidden">New</span>
                  </motion.button>
                ) : (
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate('track-status')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white border border-[#1C345E] bg-[#09172E] hover:border-[#FACC15] rounded-[2px] transition-colors whitespace-nowrap"
                  >
                    <ClipboardList className="w-3.5 h-3.5 text-[#FACC15]" aria-hidden="true" />
                    <span className="hidden sm:inline">Case Tracker</span>
                    <span className="sm:hidden">Track</span>
                  </motion.button>
                )}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={onSignOut}
                  title={`Sign out (${activeStaff.email})`}
                  aria-label="Sign out"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 border border-[#1C345E] bg-[#09172E] hover:border-[#FACC15] hover:text-[#FACC15] rounded-[2px] transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden xl:inline">Sign Out</span>
                </motion.button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Slide-out Dossier Drawer (All devices via Hamburger Menu) */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="no-print fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-[#02060D]/80 backdrop-blur-[2px]"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-50 w-[300px] max-w-[86vw] h-full bg-[#071326] border-r border-[#1C345E] flex flex-col justify-between shadow-2xl"
            >
              <div>
                <div className="px-5 py-5 border-b border-[#1C345E] flex items-center justify-between">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#FACC15] uppercase">
                      Navigation Index
                    </p>
                    <p className="font-serif text-lg font-bold text-white mt-0.5">
                      CivicDesk Bureau
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-8 h-8 inline-flex items-center justify-center border border-[#1C345E] text-slate-300 hover:border-[#FACC15] hover:text-white rounded-[2px]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <nav className="p-3 space-y-1" aria-label="Drawer Navigation">
                  {visibleNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeView === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectNav(item.id)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm rounded-[2px] border transition-colors ${
                          isActive
                            ? 'bg-[#FACC15] text-[#050E1D] border-[#FACC15] font-semibold'
                            : 'text-slate-200 border-transparent hover:bg-[#0F2242] hover:border-[#1C345E]'
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span
                            className={`font-mono text-[10px] ${
                              isActive ? 'text-[#050E1D]/70' : 'text-slate-400'
                            }`}
                          >
                            {item.code}
                          </span>
                          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] tabular-nums ${
                              isActive
                                ? 'bg-[#050E1D] text-[#FACC15]'
                                : 'bg-[#FACC15] text-[#050E1D]'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Drawer Footer: Staff Profile & Admin Reset */}
              <div className="p-4 border-t border-[#1C345E] bg-[#050E1D] space-y-3">
                {activeStaff ? (
                  <>
                    <div className="flex items-center gap-2.5">
                      {activeStaff.photoURL ? (
                        <img
                          src={activeStaff.photoURL}
                          alt={activeStaff.displayName}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-[2px] object-cover border border-[#1C345E] shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-[2px] bg-[#0F2242] border border-[#1C345E] text-[#FACC15] flex items-center justify-center text-xs font-bold shrink-0">
                          {activeStaff.displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {activeStaff.displayName}
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#FACC15] truncate">
                          {activeStaff.getRoleLabel()}
                        </p>
                      </div>
                    </div>
                    <p className="font-mono text-[11px] text-slate-400 truncate">
                      {activeStaff.email}
                    </p>

                    <div className="pt-2 border-t border-[#1C345E] space-y-1.5">
                      {activeStaff.isAdmin() && (
                        <>
                          {!confirmReset ? (
                            <button
                              type="button"
                              onClick={() => setConfirmReset(true)}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-[#FACC15] hover:bg-[#09172E] rounded-[2px] transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Reset Sample Records</span>
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 pt-0.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await onResetData();
                                  setConfirmReset(false);
                                }}
                                className="flex-1 px-2.5 py-1.5 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] rounded-[2px]"
                              >
                                Confirm Reset
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmReset(false)}
                                className="px-2.5 py-1.5 text-xs font-medium text-slate-200 border border-[#1C345E] hover:bg-[#09172E] rounded-[2px]"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setDrawerOpen(false);
                          onSignOut();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-[#09172E] rounded-[2px] transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={() => {
                      setDrawerOpen(false);
                      onGoogleSignIn();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-[#050E1D] bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-60 rounded-[2px]"
                  >
                    <GoogleMark />
                    <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                  </button>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Canvas */}
      <main className="flex-1 min-w-0 px-3.5 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8 pb-24 xl:pb-12">
        <div className="max-w-[1440px] mx-auto space-y-5">
          {authError && activeView !== 'home' && (
            <div
              role="alert"
              className="no-print px-4 py-3 text-xs sm:text-sm text-red-200 bg-red-950/80 border border-red-700/70 rounded-[2px] flex items-start justify-between gap-3"
            >
              <span>{authError}</span>
              {onDismissAuthError && (
                <button
                  type="button"
                  onClick={onDismissAuthError}
                  aria-label="Dismiss authentication notice"
                  className="p-0.5 text-red-200 hover:text-white shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
          {children}
        </div>
      </main>

      {/* Mobile & Tablet Bottom Architectural Dock */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="no-print xl:hidden fixed bottom-0 inset-x-0 z-30 bg-[#071326]/95 backdrop-blur-md border-t border-[#1C345E] pb-[env(safe-area-inset-bottom)]"
      >
        <div
          className="grid items-stretch h-16 max-w-2xl mx-auto"
          style={{
            gridTemplateColumns: `repeat(${visibleNavItems.length}, minmax(0, 1fr))`,
          }}
        >
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 px-0.5 sm:px-1 transition-colors ${
                  isActive ? 'text-[#FACC15]' : 'text-slate-300 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-dock-rule"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute top-0 inset-x-1.5 sm:inset-x-2 h-[2px] bg-[#FACC15]"
                    aria-hidden="true"
                  />
                )}
                <div className="relative">
                  <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 px-1 min-w-[14px] h-[14px] text-[9px] font-mono font-bold bg-[#FACC15] text-[#050E1D] rounded-[2px] flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[9px] sm:text-[11px] font-medium truncate max-w-full">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

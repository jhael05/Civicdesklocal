import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ClipboardList,
  FilePlus2,
  FolderArchive,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RotateCcw,
  Shield,
  X,
} from 'lucide-react';
import { AgencyStaff } from '../models/AgencyStaff';
import { StaffRole } from '../models/types';

export type AppView =
  | 'home'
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
  children: React.ReactNode;
}

const VIEW_LABELS: Record<AppView, string> = {
  home: 'Home',
  overview: 'Agency Overview',
  'new-request': 'New Service Request',
  'track-status': 'Application & Case Tracking',
  records: 'Records, Releases & Admin',
  about: 'About Us',
};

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
  children,
}: AppShellProps) {
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const isApprovedStaff = activeStaff?.isActiveStaff() ?? false;
  const isAdmin = activeStaff?.isAdmin() ?? false;

  const navItems: {
    id: AppView;
    label: string;
    icon: typeof Home;
    requiresStaff?: boolean;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, requiresStaff: true },
    { id: 'new-request', label: 'New Request', icon: FilePlus2, requiresStaff: true },
    { id: 'track-status', label: 'Track Status', icon: ClipboardList, requiresStaff: true },
    {
      id: 'records',
      label: isAdmin ? 'Records & Admin' : 'Records & Releases',
      icon: FolderArchive,
      requiresStaff: true,
      badge: isAdmin && pendingUsersCount > 0 ? pendingUsersCount : undefined,
    },
    { id: 'about', label: 'About Us', icon: Info },
  ];

  const visibleNavItems = navItems.filter((item) => !item.requiresStaff || isApprovedStaff);

  const handleToggleMenu = () => {
    if (window.innerWidth < 1024) {
      setMobileDrawerOpen((prev) => !prev);
    } else {
      setDesktopSidebarOpen((prev) => !prev);
    }
  };

  const handleSelectNav = (view: AppView) => {
    onNavigate(view);
    setMobileDrawerOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F213B] border-r border-[#233554] select-none">
      <div className="px-5 py-5 border-b border-[#233554]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-[#FACC15] text-[#0A192F] flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-white truncate">
              City Public Services
            </p>
            <p className="text-xs text-slate-300 truncate">
              Civil Records & Licensing
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] ${
                isActive
                  ? 'bg-[#FACC15] text-[#0A192F] font-semibold'
                  : 'text-slate-200 hover:bg-[#173054] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded tabular-nums ${
                    isActive
                      ? 'bg-[#0A192F] text-[#FACC15]'
                      : 'bg-[#FACC15] text-[#0A192F]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#233554] space-y-3 bg-[#0A192F]/60">
        {activeStaff ? (
          <>
            <div className="flex items-center gap-2.5">
              {activeStaff.photoURL ? (
                <img
                  src={activeStaff.photoURL}
                  alt={activeStaff.displayName}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-md object-cover border border-[#233554] shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-md bg-[#173054] border border-[#233554] text-[#FACC15] flex items-center justify-center text-xs font-bold shrink-0">
                  {activeStaff.displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {activeStaff.displayName}
                </p>
                <p className="text-[11px] font-medium text-[#FACC15] truncate">
                  {activeStaff.getRoleLabel()}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {activeStaff.email}
            </p>

            <div className="pt-2 border-t border-[#233554] space-y-1.5">
              {activeStaff.isAdmin() && (
                <>
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-white hover:bg-[#173054] rounded-md transition-colors whitespace-nowrap"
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
                        className="flex-1 px-2.5 py-1.5 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] rounded-md transition-colors whitespace-nowrap"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-[#112240] border border-[#233554] hover:bg-[#173054] rounded-md transition-colors whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={onSignOut}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-[#173054] rounded-md transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-300 leading-relaxed">
              Sign in with your agency Google account to process requests and manage records.
            </p>
            <button
              type="button"
              disabled={signingIn}
              onClick={onGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#0A192F] bg-white hover:bg-slate-100 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
            >
              <GoogleMark />
              <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#0A192F] text-white">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-30 h-16 bg-[#0F213B] border-b border-[#233554] px-4 lg:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleToggleMenu}
            aria-label="Toggle navigation menu"
            aria-expanded={desktopSidebarOpen || mobileDrawerOpen}
            className="w-10 h-10 inline-flex items-center justify-center rounded-md text-slate-200 hover:bg-[#173054] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] shrink-0"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-lg font-bold tracking-tight text-white hover:text-[#FACC15] transition-colors whitespace-nowrap shrink-0"
            >
              CivicDesk
            </button>
            <span className="text-[#233554] hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="text-sm font-medium text-slate-300 truncate hidden sm:inline">
              {VIEW_LABELS[activeView]}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {!activeStaff ? (
            <button
              type="button"
              disabled={signingIn}
              onClick={onGoogleSignIn}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
            >
              <GoogleMark />
              <span>{signingIn ? 'Connecting...' : 'Sign in with Google'}</span>
            </button>
          ) : !isApprovedStaff ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#173054] border border-[#233554] hover:bg-[#1E3A5F] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          ) : activeView !== 'new-request' ? (
            <button
              type="button"
              onClick={() => onNavigate('new-request')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0A192F] bg-[#FACC15] hover:bg-[#EAB308] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New Service Request</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('track-status')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#173054] border border-[#233554] hover:bg-[#1E3A5F] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
              <span>Track Applications</span>
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 flex min-h-0 relative">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`no-print hidden lg:block shrink-0 transition-[width] duration-200 ease-out overflow-hidden ${
            desktopSidebarOpen ? 'w-[260px]' : 'w-0'
          }`}
        >
          <div className="w-[260px] h-[calc(100vh-4rem)] sticky top-16">
            {sidebarContent}
          </div>
        </aside>

        {/* Mobile / Tablet Animated Slide-over Drawer */}
        <AnimatePresence>
          {mobileDrawerOpen && (
            <div className="no-print lg:hidden fixed inset-0 z-40 flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 bg-[#040C18]/70 backdrop-blur-[1px]"
                onClick={() => setMobileDrawerOpen(false)}
                aria-hidden="true"
              />
              <motion.div
                initial={{ x: -272 }}
                animate={{ x: 0 }}
                exit={{ x: -272 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-50 w-[272px] max-w-[85vw] h-full bg-[#0F213B] shadow-2xl flex flex-col"
              >
                <div className="absolute top-3 right-3 z-10">
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-300 hover:bg-[#173054] hover:text-white"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                {sidebarContent}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Main Screen Viewport */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1200px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { AppShell, AppView } from './components/AppShell';
import { RequestManager } from './models/RequestManager';
import { RequestStatus, SERVICE_CATALOG, StaffRole } from './models/types';
import { AboutUsView } from './views/AboutUsView';
import { HomeView } from './views/HomeView';
import { NewRequestView } from './views/NewRequestView';
import { OverviewView } from './views/OverviewView';
import { RecordsAndReleasesView } from './views/RecordsAndReleasesView';
import { TariffView } from './views/TariffView';
import { TrackStatusView } from './views/TrackStatusView';

export default function App() {
  const managerRef = useRef<RequestManager | null>(null);
  if (!managerRef.current) {
    managerRef.current = new RequestManager();
  }
  const manager = managerRef.current;

  const [version, setVersion] = useState(0);
  const [activeView, setActiveView] = useState<AppView>('home');
  const [recordsTab, setRecordsTab] = useState<'directory' | 'releases' | 'admin'>('directory');
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [preselectedServiceCode, setPreselectedServiceCode] = useState<string>(
    SERVICE_CATALOG[0].code
  );
  const [pendingServiceRedirect, setPendingServiceRedirect] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  useEffect(() => {
    const unsub = manager.subscribe(
      () => setVersion((v) => v + 1),
      (err) => {
        const msg = err.message || '';
        if (
          msg.includes('client is offline') ||
          msg.includes('unavailable') ||
          msg.includes('did not return an email')
        ) {
          setAuthError(
            'Unable to sync your staff profile with Firebase right now. Please check your internet connection and try signing in again.'
          );
          return;
        }
        setFatalError(err);
      }
    );
    return unsub;
  }, [manager]);

  if (fatalError) {
    throw fatalError;
  }

  const refresh = () => setVersion((v) => v + 1);

  const snapshot = useMemo(() => {
    const activeStaff = manager.getActiveStaff();
    const staffList = manager.getStaffList();
    return {
      authReady: manager.isAuthReady(),
      activeStaff,
      isApprovedStaff: manager.isActiveStaff(),
      summary: manager.getAgencySummary(),
      requests: manager.getAllRequests(),
      citizens: manager.getCitizens(),
      releaseLogs: manager.getReleaseLogs(),
      suggestedOrNumber: manager.getSuggestedNextOrNumber(),
      staffList,
      pendingUsersCount: staffList.filter((s) => s.role === StaffRole.Pending).length,
    };
  }, [manager, version]);

  // If user signs out or loses staff role while on a protected view, return to Home
  const effectiveView: AppView =
    activeView === 'home' ||
    activeView === 'tariff' ||
    activeView === 'about' ||
    snapshot.isApprovedStaff
      ? activeView
      : 'home';

  const formatAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    if (msg.includes('popup-closed-by-user')) {
      return 'Google sign-in window was closed before completing authentication.';
    }
    if (msg.includes('cancelled-popup-request')) {
      return 'Sign-in pop-up was interrupted. Close any extra login tabs and tap Sign in with Google again.';
    }
    if (msg.includes('popup-blocked')) {
      return 'Browser blocked the Google sign-in pop-up. Please allow pop-ups for this site, or open this link directly in Chrome or Safari.';
    }
    if (msg.includes('unauthorized-domain')) {
      return `Domain "${host}" is not authorized in Firebase Authentication. Open the official App URL or add "${host}" under Firebase Console → Authentication → Settings → Authorized domains.`;
    }
    if (
      msg.includes('operation-not-supported-in-this-environment') ||
      msg.includes('web-storage-unsupported')
    ) {
      return 'This browser or in-app viewer (e.g. Messenger/Facebook) restricts Google sign-in storage. Tap the browser menu and select "Open in Chrome" or "Open in Safari".';
    }
    if (msg.includes('internal-error')) {
      return 'Google sign-in could not connect from this browser context. If you opened this link inside Messenger/an in-app browser or strict privacy mode, open it directly in Chrome or Safari and allow pop-ups.';
    }
    if (msg.includes('network-request-failed')) {
      return 'Network error while reaching Firebase Authentication. Please check your internet connection and try again.';
    }
    if (msg.includes('user-disabled')) {
      return 'This Google account has been disabled in Firebase Authentication.';
    }
    return msg;
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await manager.signInWithGoogle();
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    await manager.signOut();
    setSelectedRequestId(null);
    setActiveView('home');
    refresh();
  };

  const handleInspectRequest = (requestId: string) => {
    setSelectedRequestId(requestId);
    setActiveView('track-status');
  };

  const handleResetData = async () => {
    await manager.resetToSampleData();
    setSelectedRequestId(null);
  };

  const handleCreateCitizen = async (
    input: Parameters<RequestManager['registerCitizen']>[0]
  ) => {
    return manager.registerCitizen(input);
  };

  const handleUpdateCitizen = async (
    citizenId: string,
    updates: Parameters<RequestManager['updateCitizenContact']>[1]
  ) => {
    return manager.updateCitizenContact(citizenId, updates);
  };

  const handleDeleteCitizen = async (citizenId: string) => {
    await manager.deleteCitizen(citizenId);
  };

  const handleSubmitRequest = async (
    input: Parameters<RequestManager['createServiceRequest']>[0]
  ) => {
    const req = await manager.createServiceRequest(input);
    setSelectedRequestId(req.id);
    return req;
  };

  const handleUpdateStatus = async (
    requestId: string,
    nextStatus: RequestStatus,
    remarks: string,
    claimDetails?: { claimedBy: string; orNumber: string }
  ) => {
    await manager.transitionRequestStatus(requestId, nextStatus, remarks, claimDetails);
  };

  const handleUpdateNotes = async (requestId: string, notes: string) => {
    await manager.updateRequestNotes(requestId, notes);
  };

  const handleDeleteRequest = async (requestId: string) => {
    await manager.deleteRequest(requestId);
    setSelectedRequestId((prev) => (prev === requestId ? null : prev));
  };

  const handleUpdateUserAccess = async (
    targetUid: string,
    updates: Parameters<RequestManager['updateUserAccessByAdmin']>[1]
  ) => {
    await manager.updateUserAccessByAdmin(targetUid, updates);
  };

  const handleOpenAdminControl = () => {
    setRecordsTab('admin');
    setActiveView('records');
  };

  useEffect(() => {
    if (pendingServiceRedirect && snapshot.isApprovedStaff) {
      setPendingServiceRedirect(false);
      setActiveView('new-request');
    }
  }, [pendingServiceRedirect, snapshot.isApprovedStaff]);

  const handleRequestService = async (serviceCode: string) => {
    setPreselectedServiceCode(serviceCode);
    if (snapshot.isApprovedStaff) {
      setActiveView('new-request');
      return;
    }
    if (!snapshot.activeStaff) {
      setPendingServiceRedirect(true);
      await handleGoogleSignIn();
      return;
    }
    setAuthError(
      'Your Google account is currently pending Administrator approval. An Admin must activate your role before you can submit service requests.'
    );
  };

  if (!snapshot.authReady) {
    return (
      <div className="min-h-dvh bg-[#050E1D] text-white flex items-center justify-center p-6">
        <div className="bg-[#071326] border border-[#1C345E] border-t-2 border-t-[#FACC15] rounded-[2px] px-6 py-5 font-mono text-xs uppercase tracking-wider text-slate-200">
          Initializing CivicDesk Portal...
        </div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        activeView={effectiveView}
        onNavigate={setActiveView}
        activeStaff={snapshot.activeStaff}
        pendingUsersCount={snapshot.pendingUsersCount}
        onGoogleSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
        onResetData={handleResetData}
        signingIn={signingIn}
        authError={authError}
        onDismissAuthError={() => setAuthError(null)}
      >
        <AnimatePresence mode="wait">
          {effectiveView === 'home' && (
            <HomeView
              key="home"
              activeStaff={snapshot.activeStaff}
              pendingUsersCount={snapshot.pendingUsersCount}
              signingIn={signingIn}
              authError={authError}
              onGoogleSignIn={handleGoogleSignIn}
              onNavigate={setActiveView}
              onOpenAdminControl={handleOpenAdminControl}
            />
          )}

          {effectiveView === 'tariff' && (
            <TariffView key="tariff" onRequestService={handleRequestService} />
          )}

          {effectiveView === 'overview' && snapshot.isApprovedStaff && (
            <OverviewView
              key="overview"
              summary={snapshot.summary}
              recentRequests={snapshot.requests}
              getCitizen={(id) => manager.getCitizenById(id)}
              onNavigate={setActiveView}
              onInspectRequest={handleInspectRequest}
            />
          )}

          {effectiveView === 'new-request' && snapshot.isApprovedStaff && (
            <NewRequestView
              key="new-request"
              citizens={snapshot.citizens}
              initialServiceCode={preselectedServiceCode}
              onCreateCitizen={handleCreateCitizen}
              onSubmitRequest={handleSubmitRequest}
              onTrackCreated={handleInspectRequest}
            />
          )}

          {effectiveView === 'track-status' &&
            snapshot.isApprovedStaff &&
            snapshot.activeStaff && (
              <TrackStatusView
                key="track-status"
                requests={snapshot.requests}
                selectedRequestId={selectedRequestId}
                onSelectRequest={setSelectedRequestId}
                getCitizen={(id) => manager.getCitizenById(id)}
                activeStaff={snapshot.activeStaff}
                suggestedOrNumber={snapshot.suggestedOrNumber}
                onUpdateStatus={handleUpdateStatus}
                onUpdateNotes={handleUpdateNotes}
                onDeleteRequest={handleDeleteRequest}
                onNavigateNewRequest={() => setActiveView('new-request')}
              />
            )}

          {effectiveView === 'records' &&
            snapshot.isApprovedStaff &&
            snapshot.activeStaff && (
              <RecordsAndReleasesView
                key="records"
                citizens={snapshot.citizens}
                releaseLogs={snapshot.releaseLogs}
                staffList={snapshot.staffList}
                activeStaff={snapshot.activeStaff}
                activeTab={recordsTab}
                onTabChange={setRecordsTab}
                getCitizen={(id) => manager.getCitizenById(id)}
                getRequestsByCitizen={(citizenId) =>
                  manager.getRequestsByCitizen(citizenId)
                }
                onRegisterCitizen={handleCreateCitizen}
                onUpdateCitizen={handleUpdateCitizen}
                onDeleteCitizen={handleDeleteCitizen}
                onUpdateUserAccess={handleUpdateUserAccess}
                onInspectRequest={handleInspectRequest}
              />
            )}

          {effectiveView === 'about' && <AboutUsView key="about" />}
        </AnimatePresence>
      </AppShell>
    </MotionConfig>
  );
}

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LabProvider, useLab } from './context/LabContext';
import { WelcomeScreen } from './components/robot/WelcomeScreen';
import { LandingPage } from './pages/LandingPage';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { OverviewPage } from './pages/OverviewPage';
import { PersonasPage } from './pages/PersonasPage';
import { ExperimentsPage } from './pages/ExperimentsPage';
import { WebsiteTestingPage } from './pages/WebsiteTestingPage';
import { IssueDetectionPage } from './pages/IssueDetectionPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { ShareModal } from './components/common/ShareModal';
import { LabCompanionWidget } from './components/common/LabCompanionWidget';
import { pageTransition } from './lib/motionVariants';

const PageContent: React.FC = () => {
  const { activePage, isOwner } = useLab();

  const pages: Record<string, React.ReactElement> = {
    overview: <OverviewPage />,
    personas: <PersonasPage />,
    experiments: <ExperimentsPage />,
    testing: <WebsiteTestingPage />,
    issues: <IssueDetectionPage />,
    analytics: <AnalyticsPage />,
    reports: <ReportsPage />,
    settings: <SettingsPage />,
    admin: isOwner ? <AdminDashboardPage /> : <AdminLoginPage />,
    login: <AdminLoginPage />,
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activePage}
        variants={pageTransition}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {pages[activePage] ?? <OverviewPage />}
      </motion.div>
    </AnimatePresence>
  );
};

const RootView: React.FC = () => {
  const { viewMode, isOwner, isShareModalOpen, closeShareModal } = useLab();
  const isOwnerRoute = typeof window !== 'undefined' && window.location.pathname.startsWith('/owner');
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/owner')) {
      return false;
    }
    try {
      return !localStorage.getItem('sul_welcomed');
    } catch {
      return true;
    }
  });

  const handleWelcomeEnter = () => {
    try { localStorage.setItem('sul_welcomed', '1'); } catch { /* ignore */ }
    setShowWelcome(false);
  };

  return (
    <>
      {/* Global Share Modal */}
      <ShareModal isOpen={isShareModalOpen} onClose={closeShareModal} />

      {/* Welcome screen (first visit only) */}
      <AnimatePresence>
        {showWelcome && (
          <WelcomeScreen onEnter={handleWelcomeEnter} />
        )}
      </AnimatePresence>

      {/* Main views */}
      {!showWelcome && isOwnerRoute ? (
        <div className="min-h-screen w-screen overflow-y-auto bg-gradient-to-br from-[#211511] via-[#261914] to-[#1C120E] text-[#F5EBDD] font-sans antialiased px-6 py-10">
          <div className="max-w-5xl mx-auto">
            {isOwner ? <AdminDashboardPage /> : <AdminLoginPage />}
          </div>
        </div>
      ) : !showWelcome && (
        <AnimatePresence mode="wait">
          {viewMode === 'landing' ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <LandingPage />
            </motion.div>
          ) : (
            <motion.div
              key="app"
              className="flex h-screen w-screen overflow-hidden bg-[#211511] text-[#F5EBDD] font-sans antialiased"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* Persistent Luxury Sidebar */}
              <Sidebar />

              {/* Main Work Area */}
              <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-gradient-to-br from-[#211511] via-[#261914] to-[#1C120E]">
                <Navbar />
                <main className="flex-1 overflow-y-auto px-8 py-8 selection:bg-[#D6B477]/30 selection:text-[#F5EBDD]">
                  <PageContent />
                </main>
                <LabCompanionWidget />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <LabProvider>
      <RootView />
    </LabProvider>
  );
};

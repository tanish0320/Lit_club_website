import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { initSmoothScroll } from './utils/animations';

// Public Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { EventsPage } from './pages/EventsPage';
import { InitiumPage } from './pages/InitiumPage';
import { NHMUNPage } from './pages/NHMUNPage';
import { LiteraryWallPage } from './pages/LiteraryWallPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { PeoplePage } from './pages/PeoplePage';
import { GalleryPage } from './pages/GalleryPage';
import { WordplayPage } from './pages/WordplayPage';

// Admin CMS Pages
import { AdminLogin } from './admin/AdminLogin';
import { AdminLayout } from './admin/AdminLayout';
import { AdminDashboard } from './admin/AdminDashboard';
import { AdminEvents } from './admin/AdminEvents';
import { AdminInitium } from './admin/AdminInitium';
import { AdminNHMUN } from './admin/AdminNHMUN';
import { AdminLiteraryWall } from './admin/AdminLiteraryWall';
import { AdminAchievements } from './admin/AdminAchievements';
import { AdminCommittee } from './admin/AdminCommittee';
import { AdminGallery } from './admin/AdminGallery';
import { AdminMedia } from './admin/AdminMedia';
import { AdminHomepage } from './admin/AdminHomepage';
import { AdminWordplay } from './admin/AdminWordplay';
import { AdminAnnouncements } from './admin/AdminAnnouncements';
import { AdminAuditLog } from './admin/AdminAuditLog';

// Protected Route Guard Component
const ProtectedAdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white font-mono">Authenticating session...</div>;
  }

  if (!user) {
    return <Navigate to="/admin" replace />;
  }

  return <AdminLayout>{children}</AdminLayout>;
};

// Admin Root Route Handler
const AdminRoot = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white font-mono">Verifying credentials...</div>;
  }

  if (user) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <AdminLogin />;
};

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const lenisRef = useRef(null);

  // Disable browser automatic scroll restoration so tabs always open at the top
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Maintain a single Lenis instance for public routes (cleanly destroyed on admin switch/unmount)
  useEffect(() => {
    if (!isAdminRoute) {
      const lenis = initSmoothScroll();
      lenisRef.current = lenis;
      return () => {
        if (lenis) lenis.destroy();
        lenisRef.current = null;
      };
    }
  }, [isAdminRoute]);

  // Force scroll to top immediately on every route / tab navigation
  useLayoutEffect(() => {
    const scrollToTop = () => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true, force: true });
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    scrollToTop();
    const rafId = requestAnimationFrame(scrollToTop);
    return () => cancelAnimationFrame(rafId);
  }, [location.pathname, location.search, location.key]);

  return (
    <div className="min-h-screen flex flex-col font-body-md bg-surface text-on-surface">
      {!isAdminRoute && <Header />}

      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/activities" element={<HomePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:slug" element={<EventsPage />} />
          <Route path="/initium" element={<InitiumPage />} />
          <Route path="/initium/:slug" element={<InitiumPage />} />
          <Route path="/nhmun" element={<NHMUNPage />} />
          <Route path="/nhmun/:slug" element={<NHMUNPage />} />
          <Route path="/literary-wall" element={<LiteraryWallPage />} />
          <Route path="/literary-wall/:slug" element={<LiteraryWallPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/committee" element={<PeoplePage />} />
          <Route path="/people" element={<PeoplePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/wordplay" element={<WordplayPage />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminRoot />} />
          <Route path="/admin/dashboard" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
          <Route path="/admin/events" element={<ProtectedAdminRoute><AdminEvents /></ProtectedAdminRoute>} />
          <Route path="/admin/initium" element={<ProtectedAdminRoute><AdminInitium /></ProtectedAdminRoute>} />
          <Route path="/admin/nhmun" element={<ProtectedAdminRoute><AdminNHMUN /></ProtectedAdminRoute>} />
          <Route path="/admin/literary-wall" element={<ProtectedAdminRoute><AdminLiteraryWall /></ProtectedAdminRoute>} />
          <Route path="/admin/achievements" element={<ProtectedAdminRoute><AdminAchievements /></ProtectedAdminRoute>} />
          <Route path="/admin/committee" element={<ProtectedAdminRoute><AdminCommittee /></ProtectedAdminRoute>} />
          <Route path="/admin/gallery" element={<ProtectedAdminRoute><AdminGallery /></ProtectedAdminRoute>} />
          <Route path="/admin/media" element={<ProtectedAdminRoute><AdminMedia /></ProtectedAdminRoute>} />
          <Route path="/admin/homepage" element={<ProtectedAdminRoute><AdminHomepage /></ProtectedAdminRoute>} />
          <Route path="/admin/wordplay" element={<ProtectedAdminRoute><AdminWordplay /></ProtectedAdminRoute>} />
          <Route path="/admin/announcements" element={<ProtectedAdminRoute><AdminAnnouncements /></ProtectedAdminRoute>} />
          <Route path="/admin/audit-log" element={<ProtectedAdminRoute><AdminAuditLog /></ProtectedAdminRoute>} />

          {/* Fallback Catch-all Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}

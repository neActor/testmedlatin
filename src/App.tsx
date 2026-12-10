import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

// Dynamic code-splitting of routes for fast initial loading
const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const BlockSelectionPage = lazy(() => import('./pages/BlockSelectionPage').then((m) => ({ default: m.BlockSelectionPage })));
const TypeSelectionPage = lazy(() => import('./pages/TypeSelectionPage').then((m) => ({ default: m.TypeSelectionPage })));
const TestPage = lazy(() => import('./pages/TestPage').then((m) => ({ default: m.TestPage })));
const ResultsPage = lazy(() => import('./pages/ResultsPage').then((m) => ({ default: m.ResultsPage })));
const StatisticsPage = lazy(() => import('./pages/StatisticsPage').then((m) => ({ default: m.StatisticsPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

const RouteLoadingFallback: React.FC = () => (
  <div className="flex flex-col items-center justify-center min-h-[45vh] space-y-3">
    <div className="w-8 h-8 rounded-full border-2 border-medic-500 border-t-transparent animate-spin" />
    <span className="text-xs font-medium text-[#77746E] dark:text-slate-400">
      Загрузка...
    </span>
  </div>
);

const routerBase = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <BrowserRouter basename={routerBase}>
        <div className="flex flex-col min-h-screen bg-[#F5F3EF] dark:bg-slate-950 text-[#353535] dark:text-slate-100 transition-colors duration-200">
          <Header />
          <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6">
            <ErrorBoundary>
              <Suspense fallback={<RouteLoadingFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/blocks" element={<BlockSelectionPage />} />
                  <Route path="/types" element={<TypeSelectionPage />} />
                  <Route path="/test" element={<TestPage />} />
                  <Route path="/results" element={<ResultsPage />} />
                  <Route path="/statistics" element={<StatisticsPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;

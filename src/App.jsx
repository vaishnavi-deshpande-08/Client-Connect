import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  analyzePipelineDemo,
  fetchDashboard,
  logoutUser,
  resetDemoWorkspace,
  restoreDemoSession,
  submitNewLead,
  submitNewTask,
  toggleTaskComplete,
} from './services/api.js';
import { AuthPage } from './components/auth/AuthPage.jsx';
import { Sidebar } from './components/layout/Sidebar.jsx';
import { TopHeader } from './components/layout/TopHeader.jsx';
import { DashboardView } from './components/dashboard/DashboardView.jsx';
import { LeadsView } from './components/leads/LeadsView.jsx';
import { ContactsView } from './components/contacts/ContactsView.jsx';
import { NotesView } from './components/notes/NotesView.jsx';
import { TasksView } from './components/tasks/TasksView.jsx';
import { PipelineView } from './components/pipeline/PipelineView.jsx';
import { SettingsView } from './components/settings/SettingsView.jsx';
import { AddLeadModal } from './components/modals/AddLeadModal.jsx';
import { AddTaskModal } from './components/modals/AddTaskModal.jsx';

const VALID_PAGES = [
  'dashboard',
  'leads',
  'contacts',
  'pipeline',
  'notes',
  'tasks',
  'settings',
];

function pathnameToPage(pathname) {
  const segment = pathname.replace(/^\//, '').split('/')[0];
  return VALID_PAGES.includes(segment) ? segment : 'dashboard';
}

function Toast({ message }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs font-medium shadow-lg"
    >
      {message}
    </div>
  );
}

function WorkspaceShell({ authUser, onLogout, showToast }) {
  const location = useLocation();
  const navigate = useNavigate();
  const activePage = pathnameToPage(location.pathname);

  const [range, setRange] = useState('This Month');
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [leadRefreshSignal, setLeadRefreshSignal] = useState(0);
  const [taskRefreshSignal, setTaskRefreshSignal] = useState(0);

  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState(null);
  const [insights, setInsights] = useState(null);
  const [insightsGeneratedAt, setInsightsGeneratedAt] = useState(null);

  const handleNavigate = useCallback(
    (page) => {
      navigate(`/${page}`);
    },
    [navigate]
  );

  const loadDashboard = useCallback(async (selectedRange) => {
    try {
      setError(null);
      setLoading(true);
      const data = await fetchDashboard(selectedRange);
      setSnapshot(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(range);
  }, [range, loadDashboard]);

  const handleAddLead = async (payload) => {
    await submitNewLead(payload);
    await loadDashboard(range);
    setLeadRefreshSignal((n) => n + 1);
    showToast(`Added lead for ${payload.company}`);
  };

  const handleDataChanged = useCallback(
    (message) => {
      loadDashboard(range);
      showToast(message);
    },
    [loadDashboard, range, showToast]
  );

  const handleAddTask = async (payload) => {
    await submitNewTask(payload);
    await loadDashboard(range);
    setTaskRefreshSignal((n) => n + 1);
    showToast('Follow-up task added');
  };

  const handleToggleTask = async (taskId) => {
    try {
      await toggleTaskComplete(taskId);
      await loadDashboard(range);
      setTaskRefreshSignal((n) => n + 1);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update task.');
    }
  };

  const handleAnalyzePipeline = async () => {
    setInsightsLoading(true);
    setInsightsError(null);
    try {
      const result = await analyzePipelineDemo(range);
      setInsights(result.insights);
      setInsightsGeneratedAt(result.generatedAt);
    } catch (err) {
      setInsightsError(err instanceof Error ? err.message : 'Pipeline analysis failed.');
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleResetDemoData = async () => {
    try {
      await resetDemoWorkspace();
      setInsights(null);
      setInsightsError(null);
      setInsightsGeneratedAt(null);
      await loadDashboard(range);
      setLeadRefreshSignal((n) => n + 1);
      setTaskRefreshSignal((n) => n + 1);
      showToast('Demo data restored to defaults');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not reset demo data.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#0F172A]">
      <Sidebar activePage={activePage} onNavigate={handleNavigate} onLogout={onLogout} />

      <div className="pl-[68px] flex flex-col min-h-screen">
        <TopHeader
          user={authUser}
          activePage={activePage}
          onNavigate={handleNavigate}
          onLogout={onLogout}
          leads={snapshot?.allLeads ?? []}
          contacts={snapshot?.allContacts ?? []}
          tasks={snapshot?.allTasks ?? snapshot?.upcomingTasks ?? []}
        />

        <main className="flex-1 w-full max-w-[1520px] mx-auto px-5 lg:px-7 py-6">
          {loading && !snapshot ? (
            <div className="grid grid-cols-1 xl:grid-cols-[0.92fr_1.65fr_0.98fr] gap-5 animate-pulse">
              <div className="space-y-5">
                <div className="h-[176px] rounded-2xl bg-[#E2EAF5]" />
                <div className="h-[112px] rounded-2xl bg-white border border-[#E6ECF5]" />
                <div className="h-[150px] rounded-2xl bg-white border border-[#E6ECF5]" />
                <div className="h-[240px] rounded-2xl bg-white border border-[#E6ECF5]" />
              </div>
              <div className="space-y-5">
                <div className="h-[290px] rounded-2xl bg-white border border-[#E6ECF5]" />
                <div className="h-[340px] rounded-2xl bg-white border border-[#E6ECF5]" />
                <div className="h-[260px] rounded-2xl bg-white border border-[#E6ECF5]" />
              </div>
              <div className="space-y-5">
                <div className="h-[270px] rounded-2xl bg-white border border-[#E6ECF5]" />
                <div className="h-[190px] rounded-2xl bg-white border border-[#E6ECF5]" />
                <div className="h-[320px] rounded-2xl bg-white border border-[#E6ECF5]" />
              </div>
            </div>
          ) : error && !snapshot ? (
            <div className="bg-white border border-[#FECACA] rounded-2xl p-8 text-center max-w-md mx-auto mt-12">
              <p className="text-sm font-semibold text-[#0F172A]">Unable to load dashboard</p>
              <p className="text-xs text-[#64748B] mt-1.5">{error}</p>
              <button
                type="button"
                onClick={() => loadDashboard(range)}
                className="mt-4 px-4 py-2 text-xs font-medium text-white rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : snapshot ? (
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route
                path="/dashboard"
                element={
                  <DashboardView
                    user={authUser}
                    snapshot={snapshot}
                    range={range}
                    onRangeChange={setRange}
                    onOpenAddLead={() => setLeadModalOpen(true)}
                    onOpenAddTask={() => setTaskModalOpen(true)}
                    onToggleTask={handleToggleTask}
                    onNavigate={handleNavigate}
                    onAnalyzePipeline={handleAnalyzePipeline}
                    aiLoading={insightsLoading}
                    aiError={insightsError}
                    aiInsights={insights}
                    aiGeneratedAt={insightsGeneratedAt}
                  />
                }
              />
              <Route
                path="/leads"
                element={
                  <LeadsView
                    onOpenAddLead={() => setLeadModalOpen(true)}
                    refreshSignal={leadRefreshSignal}
                    onDataChanged={handleDataChanged}
                  />
                }
              />
              <Route
                path="/contacts"
                element={
                  <ContactsView
                    leads={snapshot.allLeads}
                    onDataChanged={handleDataChanged}
                  />
                }
              />
              <Route
                path="/pipeline"
                element={
                  <PipelineView
                    onOpenAddLead={() => setLeadModalOpen(true)}
                    refreshSignal={leadRefreshSignal}
                    onDataChanged={handleDataChanged}
                  />
                }
              />
              <Route
                path="/notes"
                element={
                  <NotesView
                    leads={snapshot.allLeads}
                    contacts={snapshot.allContacts}
                    onDataChanged={handleDataChanged}
                  />
                }
              />
              <Route
                path="/tasks"
                element={
                  <TasksView
                    leads={snapshot.allLeads}
                    contacts={snapshot.allContacts}
                    refreshSignal={taskRefreshSignal}
                    onDataChanged={handleDataChanged}
                  />
                }
              />
              <Route
                path="/settings"
                element={
                  <SettingsView
                    user={authUser}
                    snapshot={snapshot}
                    onBack={() => handleNavigate('dashboard')}
                    onResetDemoData={handleResetDemoData}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          ) : null}
        </main>
      </div>

      <AddLeadModal
        open={leadModalOpen}
        onClose={() => setLeadModalOpen(false)}
        onSubmit={handleAddLead}
      />

      <AddTaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onSubmit={handleAddTask}
      />
    </div>
  );
}

function AppRoutes() {
  const navigate = useNavigate();
  const [authUser, setAuthUser] = useState(() => restoreDemoSession());
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const handleAuthenticated = useCallback(
    (user) => {
      setAuthUser(user);
      navigate('/dashboard', { replace: true });
      showToast(`Welcome back, ${user.name}`);
    },
    [navigate, showToast]
  );

  const handleLogout = useCallback(async () => {
    await logoutUser();
    setAuthUser(null);
    navigate('/login', { replace: true });
    showToast('Signed out of demo workspace');
  }, [navigate, showToast]);

  return (
    <>
      <Routes>
        <Route
          path="/login"
          element={
            authUser ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthPage onAuthenticated={handleAuthenticated} />
            )
          }
        />
        <Route
          path="/*"
          element={
            authUser ? (
              <WorkspaceShell
                authUser={authUser}
                onLogout={handleLogout}
                showToast={showToast}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
      <Toast message={toast} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

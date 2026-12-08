import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { StudyPlannerPage } from './pages/StudyPlannerPage';
import { AssistantPage } from './pages/AssistantPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MatchingPage } from './pages/MatchingPage';
import { SessionsPage } from './pages/SessionsPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';

function AppRouter() {
  const { currentPage, currentUser } = useApp();

  if (currentPage === 'landing') {
    return <LandingPage />;
  }

  if (currentPage === 'auth' || !currentUser) {
    return <AuthPage />;
  }

  return (
    <AppShell>
      {currentPage === 'dashboard' && <DashboardPage />}
      {currentPage === 'planner' && <StudyPlannerPage />}
      {currentPage === 'assistant' && <AssistantPage />}
      {currentPage === 'marketplace' && <MarketplacePage />}
      {currentPage === 'matching' && <MatchingPage />}
      {currentPage === 'sessions' && <SessionsPage />}
      {currentPage === 'resources' && <ResourcesPage />}
      {currentPage === 'achievements' && <AchievementsPage />}
      {currentPage === 'profile' && <ProfilePage />}
      {currentPage === 'settings' && <SettingsPage />}
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

'use client';

import { useAppStore } from '@/lib/store';
import LoginScreen from '@/components/login-screen';
import LeadIntake from '@/components/lead-intake';
import CallScreen from '@/components/call-screen';
import OutcomeScreen from '@/components/outcome-screen';
import LeadsHistory from '@/components/leads-history';
import AdminPanel from '@/components/admin-panel';

export default function Home() {
  const { currentScreen, setCurrentScreen } = useAppStore();

  const handleGoHistory = () => {
    setCurrentScreen('history');
  };

  switch (currentScreen) {
    case 'login':
      return <LoginScreen />;
    case 'lead':
      return <LeadIntake onGoHistory={handleGoHistory} />;
    case 'call':
      return <CallScreen />;
    case 'outcome':
      return <OutcomeScreen />;
    case 'history':
      return <LeadsHistory />;
    case 'admin':
      return <AdminPanel />;
    default:
      return <LoginScreen />;
  }
}

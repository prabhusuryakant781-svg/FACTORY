import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FactoryProvider } from './context/FactoryContext';
import AppShell from './components/AppShell';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import EmployeesPage from './pages/EmployeesPage';
import ShiftsPage from './pages/ShiftsPage';
import MachinesPage from './pages/MachinesPage';
import ProductionPage from './pages/ProductionPage';
import MaintenancePage from './pages/MaintenancePage';
import SafetyPage from './pages/SafetyPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <FactoryProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<AppShell />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/shifts" element={<ShiftsPage />} />
            <Route path="/machines" element={<MachinesPage />} />
            <Route path="/production" element={<ProductionPage />} />
            <Route path="/maintenance" element={<MaintenancePage />} />
            <Route path="/safety" element={<SafetyPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </FactoryProvider>
  );
}

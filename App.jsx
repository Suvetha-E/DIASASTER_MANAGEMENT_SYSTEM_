import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Core Imports
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

// Admin Strategic Pages
import AdminOverview from "./pages/AdminOverview";
import AdminDashboard from './pages/AdminDashboard'; 
import LiveMap from "./pages/LiveMap";
import OfficerActivity from "./pages/OfficerActivity";
import OfficerManagement from "./pages/OfficerManagement";
import GlobalAlerts from "./pages/GlobalAlerts";

// Officer/Responder Tactical Pages
import OfficerTasks from "./pages/OfficerTasks";      
import BroadcastAlert from "./pages/BroadcastAlert";  
import DistrictMap from "./pages/DistrictMap";        
import OfficerTeams from "./pages/OfficerTeams";      
import VolunteersList from "./pages/VolunteersList";  
import RescueOps from "./pages/RescueOps";            

// Citizen Dashboards & Pages
import CitizenDashboard from './pages/CitizenDashboard';
import ReportIncident from "./pages/ReportIncident";
import RequestRescue from "./pages/RequestRescue"; 
import MyRequests from "./pages/MyRequests"; 
import Support from "./pages/Support";
import VolunteerSignup from "./pages/VolunteerSignup";
// 1. Import at top
import SafeZones from "./pages/SafeZones";

function App() {
  return (
    <Router>
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: { background: '#020617', color: '#2dd4bf', border: '1px solid #1e293b' }
        }} 
      />

      <Routes>
        {/* --- Public Access --- */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* --- Protected Tactical Shell --- */}
        <Route element={<DashboardLayout />}>
          
          {/* --- ADMIN COMMAND CHAIN --- */}
          <Route path="/admin-dashboard" element={<ProtectedRoute allowedRole="ADMIN"><AdminOverview /></ProtectedRoute>} />
          <Route path="/global-alerts" element={<ProtectedRoute allowedRole="ADMIN"><GlobalAlerts /></ProtectedRoute>} />
          <Route path="/admin-dispatch" element={<ProtectedRoute allowedRole="ADMIN"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/officer-activity" element={<ProtectedRoute allowedRole="ADMIN"><OfficerActivity /></ProtectedRoute>} />
          <Route path="/officer-management" element={<ProtectedRoute allowedRole="ADMIN"><OfficerManagement /></ProtectedRoute>} />
          <Route path="/live-map" element={<ProtectedRoute allowedRole="ADMIN"><LiveMap /></ProtectedRoute>} />

          {/* --- OFFICER (RESPONDER) FIELD OPS --- */}
          <Route path="/officer-tasks" element={<ProtectedRoute allowedRole="RESPONDER"><OfficerTasks /></ProtectedRoute>} />
          <Route path="/broadcast-alert" element={<ProtectedRoute allowedRole="RESPONDER"><BroadcastAlert /></ProtectedRoute>} />
          <Route path="/district-map" element={<ProtectedRoute allowedRole="RESPONDER"><DistrictMap /></ProtectedRoute>} />
          <Route path="/officer-teams" element={<ProtectedRoute allowedRole="RESPONDER"><OfficerTeams /></ProtectedRoute>} />
          <Route path="/volunteers-list" element={<ProtectedRoute allowedRole="RESPONDER"><VolunteersList /></ProtectedRoute>} />
          <Route path="/rescue-ops" element={<ProtectedRoute allowedRole="RESPONDER"><RescueOps /></ProtectedRoute>} />

          {/* --- CITIZEN SAFETY HUB --- */}
          <Route path="/citizen-dashboard" element={<ProtectedRoute allowedRole="CITIZEN"><ErrorBoundary><CitizenDashboard /></ErrorBoundary></ProtectedRoute>} />
          <Route path="/report-incident" element={<ProtectedRoute allowedRole="CITIZEN"><ReportIncident /></ProtectedRoute>} />
          <Route path="/request-rescue" element={<ProtectedRoute allowedRole="CITIZEN"><RequestRescue /></ProtectedRoute>} />
          <Route path="/my-requests" element={<ProtectedRoute allowedRole="CITIZEN"><MyRequests /></ProtectedRoute>} />
          <Route path="/support" element={<ProtectedRoute allowedRole="CITIZEN"><Support /></ProtectedRoute>} />
          <Route path="/volunteer-signup" element={<ProtectedRoute allowedRole="CITIZEN"><VolunteerSignup /></ProtectedRoute>} />
          <Route path="/safe-zones" element={<ProtectedRoute allowedRole="CITIZEN"><SafeZones /></ProtectedRoute>} />
          {/* Fallback Redirects */}
          <Route path="/officer-dashboard" element={<Navigate to="/officer-tasks" replace />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
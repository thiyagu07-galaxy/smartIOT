import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import PublicLayout from './layouts/PublicLayout';
import UserLayout from './layouts/UserLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import Home from './pages/Public/Home';
import About from './pages/Public/About';
import Features from './pages/Public/Features';
import Contact from './pages/Public/Contact';
import Login from './pages/Public/Login';
import Register from './pages/Public/Register';
import SystemLogin from './pages/Public/SystemLogin';

// User Pages
import UserDashboard from './pages/User/Dashboard';
import UserDevices from './pages/User/Devices';
import UserLiveMonitoring from './pages/User/LiveMonitoring';
import UserReports from './pages/User/Reports';
import UserAlerts from './pages/User/Alerts';
import UserProfile from './pages/User/Profile';
import UserSettings from './pages/User/Settings';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminManageUsers from './pages/Admin/ManageUsers';
import AdminManageDevices from './pages/Admin/ManageDevices';
import AdminEnergyLogs from './pages/Admin/EnergyLogs';
import AdminReports from './pages/Admin/Reports';
import AdminAnalytics from './pages/Admin/Analytics';
import AdminAlerts from './pages/Admin/Alerts';
import AdminProfile from './pages/Admin/Profile';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="features" element={<Features />} />
            
            <Route path="contact" element={<Contact />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
          </Route>

          {/* Hidden Admin Portal — not linked from public UI */}
          <Route path="/system/login" element={<SystemLogin />} />

          {/* User Routes */}
          <Route path="/user" element={<UserLayout />}>
            <Route index element={<Navigate replace to="/user/dashboard" />} />
            <Route path="dashboard" element={<UserDashboard />} />
            <Route path="devices" element={<UserDevices />} />
            <Route path="live" element={<UserLiveMonitoring />} />
            <Route path="reports" element={<UserReports />} />
            <Route path="alerts" element={<UserAlerts />} />
            <Route path="profile" element={<UserProfile />} />
            <Route path="settings" element={<UserSettings />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate replace to="/admin/dashboard" />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminManageUsers />} />
            <Route path="devices" element={<AdminManageDevices />} />
            <Route path="logs" element={<AdminEnergyLogs />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="alerts" element={<AdminAlerts />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>

          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

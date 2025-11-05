/*import logo from './logo.svg';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          Edit <code>src/App.js</code> and save to reload.
        </p>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn React
        </a>
      </header>
    </div>
  );
}

export default App;*/

// ==================================================
// App.js - Main Application Component
// ==================================================
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import CampusAlert from './pages/CampusAlert';
import ReportHistory from './pages/ReportHistory';
import UserInformation from './pages/UserInformation';
import ReportManagement from './pages/ReportManagement';
import Login from './pages/Login';
import Landing from './pages/Landing';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/campus-alert" element={<CampusAlert />} />
        <Route path="/report-history" element={<ReportHistory />} />
        <Route path="/user-information" element={<UserInformation />} />
        <Route path="/report-management" element={<ReportManagement />} />
         <Route path="/login" element={<Login />} />
        <Route path="/landing" element={<Landing />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
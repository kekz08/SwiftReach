// src/components/AdminSidebar.js
// =========================

import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MdLogout } from 'react-icons/md';

const AdminSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { 
      path: '/dashboard', 
      label: 'Dashboard', 
      icon: require('../images/dashi.png') 
    // icon: require('../images/aw.webp') 
    },
    { 
      path: '/report-management', 
      label: 'Report Management', 
      icon: require('../images/files.png')
    },
    { 
      path: '/campus-alert', 
      label: 'Campus Alert', 
      icon: require('../images/sis.png')
    },
    { 
      path: '/report-history', 
      label: 'Report History', 
      icon: require('../images/folder1.png')
    },
    { 
      path: '/user-information', 
      label: 'User Information', 
      icon: require('../images/user1.png')
    }
  ];

  const handleLogout = () => {
    // Add your logout logic here
    localStorage.removeItem('adminToken');
    navigate('/landing');
  };

  const styles = {
    sidebar: {
      width: '250px',
      height: '100vh',
      background: 'linear-gradient(180deg, #FF9B9B 0%, #F25454 100%)',
      color: 'white',
      padding: '0',
      boxShadow: '2px 0 10px rgba(0, 0, 0, 0.1)',
      position: 'fixed',
      left: '0',
      top: '0',
      zIndex: 999,
      display: 'flex',
      flexDirection: 'column'
    },
    header: {
      padding: '30px 20px 0 20px',
      textAlign: 'center'
    },
    title: {
      position:'relative',
      bottom:'34px',
      fontSize: '28px',
      fontWeight: 'bold',
      marginBottom: '15px',
      textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)'
    },
    divider: {
      height: '2px',
      backgroundColor: 'rgba(255, 255, 255, 0.3)',
      margin: '0 20px 30px 20px',
      position:'relative',
      bottom:'30px',
    },
    logo: {
      margin: '0 20px 30px 20px',
    
      width: '170px',
      height: '170px',
      position: 'relative',
      bottom: '50px',
      objectFit: 'contain',
     // marginBottom: '10px',
      transition: 'transform 0.3s ease',
      '&:hover': {
        transform: 'scale(1.05)'
      }
    },
    menu: {
      listStyle: 'none',
      padding: '0',
      margin: '0',
      flex: 1
    },
    menuItem: {
       position: 'relative',
      bottom: '70px',
      padding: '0',
      margin: '0'
    },
    menuLink: {
      display: 'flex',
      alignItems: 'center',
      padding: '20px 25px',
      color: 'white',
      textDecoration: 'none',
      transition: 'all 0.3s ease',
      borderRight: '4px solid transparent', // changed from borderLeft
      cursor: 'pointer',
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        transform: 'translateY(-3px)',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
      }
    },
    menuLinkActive: {
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      borderRight: '4px solid white' // changed from borderLeft
    },
    menuIcon: {
      width: '32px',
      height: '32px',
      marginRight: '12px',
      objectFit: 'contain'
    },
    menuText: {
      fontSize: '16px',
      fontWeight: '500'
    },
    footer: {
      padding: '20px',
      borderTop: '1px solid rgba(255, 255, 255, 0.3)'
    },
    logoutButton: {
      width: '100%',
      padding: '12px',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      borderRadius: '6px',
      color: 'white',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.3s ease',
      fontSize: '16px',
      fontWeight: 'bold'  // Add this line
    },
    logoutIcon: {
      marginRight: '8px'
     
    }
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <div style={styles.sidebar}>
      <div style={styles.header}>
        <h2 style={styles.title}>Admin Panel</h2>
        <div style={styles.divider}></div>
        <img 
          src={require('../alogo.png')} 
          alt="Logo" 
          style={styles.logo}
          onError={(e) => {
            console.error('Failed to load logo image');
            e.target.style.display = 'none';
          }}
        />
      </div>
      
      <ul style={styles.menu}>
        {menuItems.map((item, index) => (
          <li key={index} style={styles.menuItem}>
            <div
              style={{
                ...styles.menuLink,
                ...(location.pathname === item.path ? styles.menuLinkActive : {})
              }}
              onClick={() => handleNavigation(item.path)}
              onMouseEnter={(e) => {
                if (location.pathname !== item.path) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                }
              }}
              onMouseLeave={(e) => {
                if (location.pathname !== item.path) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              <img src={item.icon} alt={item.label} style={styles.menuIcon} />
              <span style={styles.menuText}>{item.label}</span>
            </div>
          </li>
        ))}
      </ul>

      <div style={styles.footer}>
        <button 
          style={styles.logoutButton}
          onClick={handleLogout}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
            e.currentTarget.style.transform = 'scale(1.02)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <MdLogout style={{ marginRight: '8px', fontSize: '20px' }} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;
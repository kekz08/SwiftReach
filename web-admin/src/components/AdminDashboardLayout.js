import React from 'react';
import AdminHeader from './AdminHeader';
import AdminSidebar from './AdminSidebar';

const AdminDashboardLayout = ({ children, title }) => {
  const styles = {
    container: {
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5'
    },
    mainContent: {
      flex: 1,
      marginLeft: '250px',
      display: 'flex',
      flexDirection: 'column',
      paddingTop: '80px' // Add padding to prevent content from being covered
    },
    pageContent: {
      flex: 1,
      padding: '20px'
    }
  };

  return (
    <div style={styles.container}>
      <AdminSidebar />
      <div style={styles.mainContent}>
        <AdminHeader title={title} />
        <div style={styles.pageContent}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardLayout;

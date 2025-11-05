import React, { useState, useEffect } from 'react';
import AdminHeader from '../components/AdminHeader';
import AdminSidebar from '../components/AdminSidebar';
import { FaPaperPlane, FaTrash } from 'react-icons/fa';
import api from '../config/api';

const CampusAlert = () => {
  const [showModal, setShowModal] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [alertForm, setAlertForm] = useState({
    title: '',
    message: '',
    deliveryMethods: {
      sms: false,
      email: false,
      mobileApp: false
    }
  });

  // Fetch alerts from backend
  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await api.get('/admin/campus-alerts');
      setAlerts(response.data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAlertForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCheckboxChange = (method) => {
    setAlertForm(prev => ({
      ...prev,
      deliveryMethods: {
        ...prev.deliveryMethods,
        [method]: !prev.deliveryMethods[method]
      }
    }));
  };

  const handleSendAlert = async () => {
    try {
      const deliveryMethodsArray = Object.keys(alertForm.deliveryMethods)
        .filter(method => alertForm.deliveryMethods[method]);

      if (deliveryMethodsArray.length === 0) {
        alert('Please select at least one delivery method');
        return;
      }

      if (!alertForm.title.trim() || !alertForm.message.trim()) {
        alert('Please fill in all required fields');
        return;
      }

      const alertData = {
        title: alertForm.title,
        message: alertForm.message,
        delivery_methods: deliveryMethodsArray,
        created_at: new Date().toISOString()
      };

      const response = await api.post('/admin/campus-alerts', alertData);
      
      // Check for success status codes (200-299)
      if (response.status >= 200 && response.status < 300) {
        fetchAlerts(); // Refresh the alerts list
        setShowModal(false);
        
        // Format delivery methods for success message
        const methodNames = deliveryMethodsArray.map(method => {
          switch(method) {
            case 'sms': return 'SMS';
            case 'email': return 'Email';
            case 'mobileApp':
            case 'mobile_app': return 'Mobile App';
            default: return method;
          }
        }).join(', ');
        
        // Clear form
        setAlertForm({
          title: '',
          message: '',
          deliveryMethods: {
            sms: false,
            email: false,
            mobileApp: false
          }
        });
        
        // Show success toast notification
        setSuccessMessage(`Alert "${alertData.title}" sent successfully via ${methodNames}!`);
        setShowSuccessToast(true);
        
        // Auto-hide toast after 5 seconds
        setTimeout(() => {
          setShowSuccessToast(false);
        }, 5000);
      }
    } catch (error) {
      console.error('Error sending alert:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Unknown error occurred';
      alert(`❌ Error sending campus alert:\n\n${errorMessage}\n\nPlease try again.`);
    }
  };

  const handleDeleteAlert = async (alertId) => {
    if (window.confirm('Are you sure you want to delete this alert?')) {
      try {
        const response = await api.delete(`/admin/campus-alerts/${alertId}`);
        
        if (response.status >= 200 && response.status < 300) {
          fetchAlerts(); // Refresh the alerts list
          
          // Show success toast
          setSuccessMessage('Alert deleted successfully!');
          setShowSuccessToast(true);
          
          // Auto-hide toast after 3 seconds
          setTimeout(() => {
            setShowSuccessToast(false);
          }, 3000);
        }
      } catch (error) {
        console.error('Error deleting alert:', error);
        const errorMessage = error.response?.data?.message || error.message || 'Unknown error occurred';
        alert(`❌ Error deleting alert:\n\n${errorMessage}\n\nPlease try again.`);
      }
    }
  };

  const formatDeliveryMethods = (methods) => {
    if (!methods || methods.length === 0) return 'None';
    return methods.map(method => {
      switch(method) {
        case 'sms': return 'SMS';
        case 'email': return 'Email';
        case 'mobileApp':
        case 'mobile_app': return 'Mobile App';
        default: return method;
      }
    }).join(', ');
  };

  const styles = {
    container: {
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5'
    },
    mainContent: {
      flex: 1,
      marginLeft: '250px',
      padding: '20px'
    },
    pageTitle: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#333',
      marginBottom: '20px',
      textAlign: 'center'
    },
    sendButton: {
      backgroundColor: '#4CAF50',
      color: 'white',
      padding: '12px 24px',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: 'bold',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '30px',
      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
      transition: 'all 0.3s ease'
    },
    tableContainer: {
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
      overflow: 'hidden'
    },
    tableTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#333',
      padding: '20px',
      borderBottom: '1px solid #e0e0e0',
      backgroundColor: '#f8f9fa'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    tableHeader: {
      backgroundColor: '#f1f3f4',
      fontWeight: 'bold',
      padding: '15px',
      textAlign: 'left',
      borderBottom: '2px solid #e0e0e0',
      color: '#333'
    },
    tableCell: {
      padding: '15px',
      borderBottom: '1px solid #e0e0e0',
      color: '#555'
    },
    deleteButton: {
      backgroundColor: '#f44336',
      color: 'white',
      border: 'none',
      padding: '8px 12px',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      transition: 'background-color 0.3s ease'
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: 'white',
      padding: '30px',
      borderRadius: '12px',
      width: '500px',
      maxWidth: '90vw',
      boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
    },
    modalTitle: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#333',
      marginBottom: '20px',
      textAlign: 'center'
    },
    formGroup: {
      marginBottom: '20px'
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: 'bold',
      color: '#333',
      marginBottom: '8px'
    },
    input: {
      width: '100%',
      padding: '12px',
      border: '1px solid #ddd',
      borderRadius: '6px',
      fontSize: '14px',
      boxSizing: 'border-box'
    },
    textarea: {
      width: '100%',
      padding: '12px',
      border: '1px solid #ddd',
      borderRadius: '6px',
      fontSize: '14px',
      minHeight: '100px',
      resize: 'vertical',
      boxSizing: 'border-box'
    },
    checkboxGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '10px'
    },
    checkboxItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    checkbox: {
      width: '18px',
      height: '18px',
      cursor: 'pointer'
    },
    checkboxLabel: {
      fontSize: '14px',
      color: '#333',
      cursor: 'pointer'
    },
    modalButtons: {
      display: 'flex',
      gap: '10px',
      justifyContent: 'flex-end',
      marginTop: '30px'
    },
    cancelButton: {
      backgroundColor: '#6c757d',
      color: 'white',
      padding: '10px 20px',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px'
    },
    confirmButton: {
      backgroundColor: '#4CAF50',
      color: 'white',
      padding: '10px 20px',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    emptyState: {
      textAlign: 'center',
      padding: '40px',
      color: '#666',
      fontSize: '16px'
    },
    successToast: {
      position: 'fixed',
      top: '100px',
      right: '20px',
      backgroundColor: '#4CAF50',
      color: 'white',
      padding: '16px 24px',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      zIndex: 10000,
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      minWidth: '300px',
      maxWidth: '500px',
      animation: 'slideInRight 0.3s ease-out',
      cursor: 'pointer'
    },
    successIcon: {
      fontSize: '24px',
      flexShrink: 0
    },
    successText: {
      flex: 1,
      fontSize: '15px',
      fontWeight: '500',
      lineHeight: '1.4'
    },
    closeButton: {
      background: 'none',
      border: 'none',
      color: 'white',
      fontSize: '20px',
      cursor: 'pointer',
      padding: '0',
      width: '24px',
      height: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      opacity: 0.8,
      transition: 'opacity 0.2s'
    }
  };

  return (
    <div style={styles.container}>
      <AdminSidebar />
      <div style={styles.mainContent}>
        <AdminHeader title="Campus Alert" />
        
        <h1 style={styles.pageTitle}>Campus Alert Management</h1>
        
        <button 
          style={styles.sendButton}
          onClick={() => setShowModal(true)}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#4CAF50'}
        >
          <FaPaperPlane />
          Send Campus Alert
        </button>

        <div style={styles.tableContainer}>
          <div style={styles.tableTitle}>Recent Alerts</div>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.tableHeader}>Alert Title</th>
                <th style={styles.tableHeader}>Date & Time</th>
                <th style={styles.tableHeader}>Delivery Method</th>
                <th style={styles.tableHeader}>Action</th>
              </tr>
            </thead>
            <tbody>
              {alerts.length === 0 ? (
                <tr>
                  <td colSpan="4" style={styles.emptyState}>
                    No campus alerts found. Send your first alert to get started.
                  </td>
                </tr>
              ) : (
                alerts.map((alert, index) => (
                  <tr key={index}>
                    <td style={styles.tableCell}>{alert.title}</td>
                    <td style={styles.tableCell}>
                      {new Date(alert.created_at).toLocaleString()}
                    </td>
                    <td style={styles.tableCell}>
                      {formatDeliveryMethods(alert.delivery_methods)}
                    </td>
                    <td style={styles.tableCell}>
                      <button
                        style={styles.deleteButton}
                        onClick={() => handleDeleteAlert(alert.id)}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#d32f2f'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#f44336'}
                      >
                        <FaTrash />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div style={styles.modal}>
            <div style={styles.modalContent}>
              <h2 style={styles.modalTitle}>Send Campus Alert</h2>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>Alert Title *</label>
                <input
                  type="text"
                  name="title"
                  value={alertForm.title}
                  onChange={handleInputChange}
                  style={styles.input}
                  placeholder="Enter alert title"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Alert Message *</label>
                <textarea
                  name="message"
                  value={alertForm.message}
                  onChange={handleInputChange}
                  style={styles.textarea}
                  placeholder="Enter alert message"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Delivery Method *</label>
                <div style={styles.checkboxGroup}>
                  <div style={styles.checkboxItem}>
                    <input
                      type="checkbox"
                      id="sms"
                      checked={alertForm.deliveryMethods.sms}
                      onChange={() => handleCheckboxChange('sms')}
                      style={styles.checkbox}
                    />
                    <label htmlFor="sms" style={styles.checkboxLabel}>SMS</label>
                  </div>
                  <div style={styles.checkboxItem}>
                    <input
                      type="checkbox"
                      id="email"
                      checked={alertForm.deliveryMethods.email}
                      onChange={() => handleCheckboxChange('email')}
                      style={styles.checkbox}
                    />
                    <label htmlFor="email" style={styles.checkboxLabel}>Email</label>
                  </div>
                  <div style={styles.checkboxItem}>
                    <input
                      type="checkbox"
                      id="mobileApp"
                      checked={alertForm.deliveryMethods.mobileApp}
                      onChange={() => handleCheckboxChange('mobileApp')}
                      style={styles.checkbox}
                    />
                    <label htmlFor="mobileApp" style={styles.checkboxLabel}>Mobile App</label>
                  </div>
                </div>
              </div>

              <div style={styles.modalButtons}>
                <button
                  style={styles.cancelButton}
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  style={styles.confirmButton}
                  onClick={handleSendAlert}
                >
                  <FaPaperPlane />
                  Send Alert
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success Toast Notification */}
        {showSuccessToast && (
          <div 
            style={styles.successToast}
            onClick={() => setShowSuccessToast(false)}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
          >
            <div style={styles.successIcon}>✅</div>
            <div style={styles.successText}>{successMessage}</div>
            <button
              style={styles.closeButton}
              onClick={(e) => {
                e.stopPropagation();
                setShowSuccessToast(false);
              }}
              onMouseEnter={(e) => e.target.style.opacity = '1'}
              onMouseLeave={(e) => e.target.style.opacity = '0.8'}
            >
              ×
            </button>
          </div>
        )}
      </div>
      <style>
        {`
          @keyframes slideInRight {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </div>
  );
};

export default CampusAlert;


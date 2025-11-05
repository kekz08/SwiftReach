import React, { useState, useEffect } from 'react';
import AdminDashboardLayout from '../components/AdminDashboardLayout';
import api from '../config/api';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    activeEmergencies: 0,
    totalReports: 0,
    alertsSent: 0,
    registeredUsers: 0,
    recentReports: [],
    activityTimeline: []
  });
  const [loading, setLoading] = useState(true);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    // Set up real-time updates
    const interval = setInterval(fetchDashboardData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [stats, reports, activity] = await Promise.all([
        api.get('/admin/dashboard/stats'),
        api.get('/admin/dashboard/recent-reports'),
        api.get('/admin/dashboard/activity-timeline')
      ]);

      setDashboardData({
        activeEmergencies: stats.data?.activeEmergencies || 0,
        totalReports: stats.data?.totalReports || 0,
        alertsSent: stats.data?.alertsSent || 0,
        registeredUsers: stats.data?.registeredUsers || 0,
        recentReports: Array.isArray(reports.data) ? reports.data : [],
        activityTimeline: Array.isArray(activity.data) ? activity.data : []
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return '#FFA500';
      case 'in progress': return '#2196F3';
      case 'resolved': return '#4CAF50';
      case 'rejected': return '#F44336';
      default: return '#757575';
    }
  };

  const getStatusStyle = (status) => ({
    backgroundColor: getStatusColor(status),
    color: 'white',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '500',
    textAlign: 'center',
    minWidth: '80px',
    display: 'inline-block'
  });

  const formatDateTime = (dateTime) => {
    if (!dateTime) return 'N/A';
    const date = new Date(dateTime);
    return date.toLocaleString();
  };

  const getActivityIcon = (activity) => {
    const activityType = activity.toLowerCase();
    if (activityType.includes('user registered') || activityType.includes('user logged')) return '👤';
    if (activityType.includes('emergency') || activityType.includes('report')) return '🚨';
    if (activityType.includes('campus alert')) return '📢';
    if (activityType.includes('admin')) return '👨‍💼';
    return '📋';
  };

  const handleImageClick = (imageUrl) => {
    if (imageUrl) {
      setSelectedImageUrl(imageUrl);
      setShowImageModal(true);
    }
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
      display: 'flex',
      flexDirection: 'column'
    },
    pageContent: {
      flex: 1,
      padding: '20px',
      marginTop: '80px'
    },
    pageTitle: {
      fontSize: '28px',
      fontWeight: 'bold',
      marginBottom: '30px',
      color: '#333'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '20px',
      marginBottom: '20px'
    },
    statCard: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '25px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
      gap: '15px'
    },
    statCardHover: {
      transform: 'translateY(-5px)',
      boxShadow: '0 8px 15px rgba(0, 0, 0, 0.2)'
    },
    statHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '15px'
    },
    statIconContainer: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.3s ease'
    },
    statIcon: {
      width: '28px',
      height: '28px',
      objectFit: 'contain'
    },
    statContent: {
      flex: 1
    },
    statNumber: {
      marginLeft:'15px',
      fontSize: '36px',
      fontWeight: 'bold',
      color: '#F25454',
      marginTop: '10px'
    },
    statLabel: {
      fontSize: '16px',
      color: '#666',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    contentGrid: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '30px',
      marginTop: '20px'
    },
    section: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '25px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
    },
    sectionTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      marginBottom: '20px',
      color: '#333',
      borderBottom: '2px solid #F25454',
      paddingBottom: '10px'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    tableHeader: {
      backgroundColor: '#f8f9fa',
      borderBottom: '2px solid #e9ecef'
    },
    th: {
      padding: '12px 8px',
      textAlign: 'left',
      fontWeight: '600',
      fontSize: '14px',
      color: '#495057',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    td: {
      padding: '12px 8px',
      borderBottom: '1px solid #e9ecef',
      fontSize: '14px',
      color: '#333'
    },
    tr: {
      transition: 'background-color 0.2s ease'
    },
    imageCell: {
      width: '50px',
      height: '50px',
      borderRadius: '8px',
      objectFit: 'cover',
      cursor: 'pointer'
    },
    noImage: {
      width: '50px',
      height: '50px',
      backgroundColor: '#f0f0f0',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '12px',
      color: '#666'
    },
    activityTimeline: {
      maxHeight: '400px',
      overflowY: 'auto'
    },
    activityItem: {
      display: 'flex',
      alignItems: 'flex-start',
      marginBottom: '15px',
      padding: '10px',
      borderRadius: '8px',
      transition: 'background-color 0.2s ease'
    },
    activityIcon: {
      fontSize: '20px',
      marginRight: '12px',
      marginTop: '2px',
      minWidth: '30px'
    },
    activityContent: {
      flex: 1
    },
    activityText: {
      fontSize: '14px',
      color: '#333',
      marginBottom: '4px',
      lineHeight: '1.4'
    },
    activityTime: {
      fontSize: '12px',
      color: '#666',
      fontStyle: 'italic'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '200px',
      fontSize: '18px',
      color: '#666'
    },
    noDataContainer: {
      textAlign: 'center',
      padding: '40px',
      color: '#666',
      fontSize: '16px'
    },
    imageModalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 9999,
      cursor: 'pointer'
    },
    imageModalContent: {
      position: 'relative',
      maxWidth: '90%',
      maxHeight: '90%',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    },
    fullScreenImage: {
      maxWidth: '100%',
      maxHeight: '90vh',
      objectFit: 'contain',
      borderRadius: '8px'
    },
    imageModalClose: {
      position: 'absolute',
      top: '-40px',
      right: 0,
      background: 'transparent',
      border: 'none',
      color: 'white',
      fontSize: '40px',
      cursor: 'pointer',
      fontWeight: 'bold',
      lineHeight: '1',
      padding: '0',
      width: '40px',
      height: '40px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000
    }
  };

  return (
    <AdminDashboardLayout title="Dashboard">
      {loading && (
        <div style={styles.loadingContainer}>
          Loading dashboard data...
        </div>
      )}

      {!loading && (
        <>
          {/* Stats Cards */}
          <div style={styles.statsGrid}>
            <div 
              style={styles.statCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 15px rgba(0, 0, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
              }}
            >
              <div style={styles.statHeader}>
                <div style={{...styles.statIconContainer, backgroundColor: 'rgba(255, 82, 82, 0.1)'}}>
                  <img src={require('../images/emergency1.png')} alt="Active Emergencies" style={styles.statIcon} />
                </div>
                <div style={styles.statLabel}>Active Emergencies</div>
              </div>
              <div style={styles.statNumber}>{dashboardData.activeEmergencies}</div>
            </div>
            
            <div 
              style={styles.statCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 15px rgba(0, 0, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
              }}
            >
              <div style={styles.statHeader}>
                <div style={{...styles.statIconContainer, backgroundColor: 'rgba(33, 150, 243, 0.1)'}}>
                  <img src={require('../images/file.png')} alt="Total Reports" style={styles.statIcon} />
                </div>
                <div style={styles.statLabel}>Total Reports</div>
              </div>
              <div style={styles.statNumber}>{dashboardData.totalReports}</div>
            </div>
            
            <div 
              style={styles.statCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 15px rgba(0, 0, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
              }}
            >
              <div style={styles.statHeader}>
                <div style={{...styles.statIconContainer, backgroundColor: 'rgba(255, 193, 7, 0.1)'}}>
                  <img src={require('../images/sent.png')} alt="Alerts Sent" style={styles.statIcon} />
                </div>
                <div style={styles.statLabel}>Alerts Sent</div>
              </div>
              <div style={styles.statNumber}>{dashboardData.alertsSent}</div>
            </div>
            
            <div 
              style={styles.statCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 15px rgba(0, 0, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
              }}
            >
              <div style={styles.statHeader}>
                <div style={{...styles.statIconContainer, backgroundColor: 'rgba(76, 175, 80, 0.1)'}}>
                  <img src={require('../images/user1.png')} alt="Registered Users" style={styles.statIcon} />
                </div>
                <div style={styles.statLabel}>Registered Users</div>
              </div>
              <div style={styles.statNumber}>{dashboardData.registeredUsers}</div>
            </div>
          </div>

          {/* Content Grid */}
          <div style={styles.contentGrid}>
            {/* Recent Reports */}
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Recent Reports</h2>
              {dashboardData.recentReports.length === 0 ? (
                <div style={styles.noDataContainer}>
                  No recent reports
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={styles.table}>
                    <thead style={styles.tableHeader}>
                      <tr>
                        <th style={styles.th}>ID</th>
                        <th style={styles.th}>Type</th>
                        <th style={styles.th}>Location</th>
                        <th style={styles.th}>Attachment</th>
                        <th style={styles.th}>Time</th>
                        <th style={styles.th}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData.recentReports.map((report, index) => (
                        <tr 
                          key={report.id || index}
                          style={styles.tr}
                          onMouseEnter={(e) => e.target.parentNode.style.backgroundColor = '#f8f9fa'}
                          onMouseLeave={(e) => e.target.parentNode.style.backgroundColor = 'transparent'}
                        >
                          <td style={styles.td}>{report.id}</td>
                          <td style={styles.td}>{report.emergency_type}</td>
                          <td style={styles.td}>{report.location}</td>
                          <td style={styles.td}>
                            {(() => {
                              // Get base URL from API config (remove /api suffix)
                              const getBaseUrl = () => {
                                const baseURL = api.defaults.baseURL || 'http://192.168.254.200:8000/api';
                                return baseURL.replace('/api', '');
                              };
                              
                              // Use image_url if available, otherwise construct from image_path
                              let imageUrl = report.image_url;
                              
                              // Fix localhost references in image_url
                              if (imageUrl && imageUrl.includes('localhost')) {
                                imageUrl = imageUrl.replace('http://localhost:8000', 'http://192.168.254.200:8000');
                              }
                              
                              // If image_url is not provided but image_path is, construct the URL
                              if (!imageUrl && report.image_path) {
                                const baseUrl = getBaseUrl();
                                // Remove leading slash if present and ensure proper format
                                const path = report.image_path.startsWith('/') 
                                  ? report.image_path.substring(1) 
                                  : report.image_path;
                                imageUrl = `${baseUrl}/${path}`;
                              }
                              
                              const hasImage = !!imageUrl;
                              const hasGdrive = !!report.gdrive_link;
                              
                              // If both exist, show both
                              if (hasImage && hasGdrive) {
                                return (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                    <img 
                                      src={imageUrl} 
                                      alt="Emergency" 
                                      style={styles.imageCell}
                                      onClick={() => handleImageClick(imageUrl)}
                                      onError={(e) => {
                                        console.error('Image load error:', imageUrl);
                                        e.target.style.display = 'none';
                                      }}
                                    />
                                    <a 
                                      href={report.gdrive_link} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      style={{ 
                                        display: 'inline-flex', 
                                        alignItems: 'center', 
                                        gap: '4px',
                                        color: '#4285F4',
                                        textDecoration: 'none'
                                      }}
                                      title="Open Google Drive"
                                    >
                                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M7.71 10.5L12 2.5L16.29 10.5H7.71Z" fill="#4285F4"/>
                                        <path d="M16.29 10.5L12 18.5L7.71 10.5H16.29Z" fill="#34A853"/>
                                        <path d="M12 18.5L7.71 10.5L2.43 18.5H12Z" fill="#FBBC04"/>
                                        <path d="M12 18.5L16.29 10.5L21.57 18.5H12Z" fill="#EA4335"/>
                                      </svg>
                                    </a>
                                  </div>
                                );
                              }
                              
                              if (hasImage) {
                                return (
                                  <img 
                                    src={imageUrl} 
                                    alt="Emergency" 
                                    style={styles.imageCell}
                                    onClick={() => handleImageClick(imageUrl)}
                                    onError={(e) => {
                                      console.error('Image load error:', imageUrl);
                                      e.target.style.display = 'none';
                                      // Only replace if parent element exists and is a TD
                                      const parent = e.target.parentElement;
                                      if (parent && parent.tagName === 'TD') {
                                        parent.innerHTML = '<div style="color: #999; font-size: 12px;">No Image</div>';
                                      }
                                    }}
                                  />
                                );
                              }
                              
                              if (hasGdrive) {
                                return (
                                  <a 
                                    href={report.gdrive_link} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    style={{ 
                                      display: 'inline-flex', 
                                      alignItems: 'center', 
                                      gap: '4px',
                                      color: '#4285F4',
                                      textDecoration: 'none'
                                    }}
                                    title="Open Google Drive"
                                  >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M7.71 10.5L12 2.5L16.29 10.5H7.71Z" fill="#4285F4"/>
                                      <path d="M16.29 10.5L12 18.5L7.71 10.5H16.29Z" fill="#34A853"/>
                                      <path d="M12 18.5L7.71 10.5L2.43 18.5H12Z" fill="#FBBC04"/>
                                      <path d="M12 18.5L16.29 10.5L21.57 18.5H12Z" fill="#EA4335"/>
                                    </svg>
                                  </a>
                                );
                              }
                              
                              return <div style={styles.noImage}>No Image</div>;
                            })()}
                          </td>
                          <td style={styles.td}>{formatDateTime(report.created_at)}</td>
                          <td style={styles.td}>
                            <span style={getStatusStyle(report.status)}>
                              {report.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Activity Timeline */}
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Activity Timeline</h2>
              {dashboardData.activityTimeline.length === 0 ? (
                <div style={styles.noDataContainer}>
                  No recent activity
                </div>
              ) : (
                <div style={styles.activityTimeline}>
                  {dashboardData.activityTimeline.map((activity, index) => (
                    <div 
                      key={index}
                      style={styles.activityItem}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <div style={styles.activityIcon}>
                        {getActivityIcon(activity.activity)}
                      </div>
                      <div style={styles.activityContent}>
                        <div style={styles.activityText}>
                          {activity.activity}
                        </div>
                        <div style={styles.activityTime}>
                          {formatDateTime(activity.timestamp)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Full-screen Image Modal */}
      {showImageModal && selectedImageUrl && (
        <div 
          style={styles.imageModalOverlay}
          onClick={() => {
            setShowImageModal(false);
            setSelectedImageUrl(null);
          }}
        >
          <div style={styles.imageModalContent} onClick={(e) => e.stopPropagation()}>
            <button
              style={styles.imageModalClose}
              onClick={() => {
                setShowImageModal(false);
                setSelectedImageUrl(null);
              }}
            >
              ×
            </button>
            <img 
              src={selectedImageUrl} 
              alt="Emergency Report" 
              style={styles.fullScreenImage}
              onError={(e) => {
                console.error('Full screen image load error:', selectedImageUrl);
                e.target.style.display = 'none';
              }}
            />
          </div>
        </div>
      )}
    </AdminDashboardLayout>
  );
};

export default Dashboard;
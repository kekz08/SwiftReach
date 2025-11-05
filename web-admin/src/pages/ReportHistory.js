// src/pages/ReportHistory.js
// =========================

import React, { useState, useEffect } from 'react';
import AdminDashboardLayout from '../components/AdminDashboardLayout';
import SearchBar from '../components/SearchBar';
import api from '../config/api';

const ReportHistory = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState(null);

  const emergencyTypes = [
    'Medical Emergency',
    'Fire & Emergency',
    'Security Threats',
    'Natural Disaster',
    'Public Safety Hazard',
    'Sexual Assault & Harassment',
    'Laboratory & Chemical Hazards',
    'Student Unrest',
    'Missing Persons & Kidnapping'
  ];

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    filterReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reports, searchTerm, selectedFilter, timeFilter]);

  const fetchReports = async () => {
    try {
      const response = await api.get('/admin/reports/history');
      // The API returns the array directly, not wrapped in data
      const reportsData = Array.isArray(response.data) ? response.data : [];
      // Debug: Log first report to see attachment data
      if (reportsData.length > 0) {
        console.log('ReportHistory - Sample report data:', {
          id: reportsData[0].id,
          image: reportsData[0].image,
          image_url: reportsData[0].image_url,
          gdrive_link: reportsData[0].gdrive_link,
        });
      }
      setReports(reportsData);
    } catch (error) {
      console.error('Error fetching report history:', error);
    }
  };

  const filterReports = () => {
    let filtered = reports.filter(report => 
      report.status === 'resolved' || report.status === 'rejected'
    );
    
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(report => report.emergency_type === selectedFilter);
    }
    
    if (timeFilter !== 'all') {
      const now = new Date();
      let filterDate = new Date();
      
      switch (timeFilter) {
        case 'last7days':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'last30days':
          filterDate.setDate(now.getDate() - 30);
          break;
        default:
          filterDate = null;
      }
      
      if (filterDate) {
        filtered = filtered.filter(report => 
          new Date(report.created_at) >= filterDate
        );
      }
    }
    
    if (searchTerm) {
      filtered = filtered.filter(report =>
        report.emergency_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.reported_by.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredReports(filtered);
  };

  const deleteReport = async (reportId) => {
    if (window.confirm('Are you sure you want to permanently delete this report? This action cannot be undone.')) {
      try {
        const response = await api.delete(`/admin/reports/${reportId}`);
        
        if (response.status === 200) {
          // Remove the deleted report from the local state
          setReports(prevReports => prevReports.filter(report => report.id !== reportId));
          // Refresh the filtered reports
          filterReports();
        }
      } catch (error) {
        console.error('Error deleting report:', error);
        alert('Failed to delete report. Please try again.');
      }
    }
  };

  const viewReport = (report) => {
    setSelectedReport(report);
    setShowModal(true);
  };

  const handleImageClick = (imageUrl, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (imageUrl) {
      setSelectedImageUrl(imageUrl);
      setShowImageModal(true);
    }
  };

  const renderAttachmentCell = (report) => {
    // Get base URL from API config (remove /api suffix)
    const getBaseUrl = () => {
      const baseURL = api.defaults.baseURL || 'http://192.168.254.200:8000/api';
      return baseURL.replace('/api', '');
    };
    
    // Use image_url if available, otherwise construct from image_path
    let imageUrl = report.image_url && report.image_url.trim() !== '' ? report.image_url : null;
    
    // Fix localhost references in image_url
    if (imageUrl && imageUrl.includes('localhost')) {
      imageUrl = imageUrl.replace('http://localhost:8000', 'http://192.168.254.200:8000');
    }
    
    // If image_url is not provided but image_path is, construct the URL
    if (!imageUrl && report.image_path && report.image_path.trim() !== '') {
      const baseUrl = getBaseUrl();
      // Remove leading slash if present and ensure proper format
      const path = report.image_path.startsWith('/') 
        ? report.image_path.substring(1) 
        : report.image_path;
      imageUrl = `${baseUrl}/${path}`;
    }
    
    // If still no imageUrl, try the image field
    if (!imageUrl && report.image && report.image.trim() !== '') {
      const baseUrl = getBaseUrl();
      // Remove leading slash if present
      const path = report.image.startsWith('/') 
        ? report.image.substring(1) 
        : report.image;
      // Ensure storage prefix if not already present
      const finalPath = path.startsWith('storage/') ? path : `storage/${path}`;
      imageUrl = `${baseUrl}/${finalPath}`;
    }
    
    const hasImage = !!imageUrl;
    const hasGdrive = !!(report.gdrive_link && report.gdrive_link.trim() !== '');
    
    // If both exist, show both
    if (hasImage && hasGdrive) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <a 
            href={imageUrl} 
            onClick={(e) => handleImageClick(imageUrl, e)}
            style={{ cursor: 'pointer', display: 'inline-block' }}
          >
            <img 
              src={imageUrl} 
              alt="Report" 
              style={styles.reportImage}
              onError={(e) => {
                console.error('Image load error:', imageUrl);
                e.target.style.display = 'none';
              }}
            />
          </a>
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
        <a 
          href={imageUrl} 
          onClick={(e) => handleImageClick(imageUrl, e)}
          style={{ cursor: 'pointer' }}
        >
          <img 
            src={imageUrl} 
            alt="Report" 
            style={styles.reportImage}
            onError={(e) => {
              console.error('Image load error:', imageUrl);
              e.target.style.display = 'none';
            }}
          />
        </a>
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
    return null;
  };

  const renderAttachmentDetail = (report) => {
    // Get base URL from API config (remove /api suffix)
    const getBaseUrl = () => {
      const baseURL = api.defaults.baseURL || 'http://192.168.254.200:8000/api';
      return baseURL.replace('/api', '');
    };
    
    // Use image_url if available, otherwise construct from image_path
    let imageUrl = report.image_url && report.image_url.trim() !== '' ? report.image_url : null;
    
    // Fix localhost references in image_url
    if (imageUrl && imageUrl.includes('localhost')) {
      imageUrl = imageUrl.replace('http://localhost:8000', 'http://192.168.254.200:8000');
    }
    
    // If image_url is not provided but image_path is, construct the URL
    if (!imageUrl && report.image_path && report.image_path.trim() !== '') {
      const baseUrl = getBaseUrl();
      // Remove leading slash if present and ensure proper format
      const path = report.image_path.startsWith('/') 
        ? report.image_path.substring(1) 
        : report.image_path;
      imageUrl = `${baseUrl}/${path}`;
    }
    
    // If still no imageUrl, try the image field
    if (!imageUrl && report.image && report.image.trim() !== '') {
      const baseUrl = getBaseUrl();
      // Remove leading slash if present
      const path = report.image.startsWith('/') 
        ? report.image.substring(1) 
        : report.image;
      // Ensure storage prefix if not already present
      const finalPath = path.startsWith('storage/') ? path : `storage/${path}`;
      imageUrl = `${baseUrl}/${finalPath}`;
    }
    
    const hasImage = !!imageUrl;
    const hasGdrive = !!(report.gdrive_link && report.gdrive_link.trim() !== '');
    
    if (hasImage && hasGdrive) {
      return (
        <>
          <div style={styles.reportDetail}>
            <span style={styles.detailLabel}>Image:</span>
            <img 
              src={imageUrl} 
              alt="Report" 
              style={{...styles.modalImage, cursor: 'pointer'}}
              onClick={(e) => handleImageClick(imageUrl, e)}
              onError={(e) => {
                console.error('Image load error:', imageUrl);
                e.target.style.display = 'none';
              }}
            />
          </div>
          <div style={styles.reportDetail}>
            <span style={styles.detailLabel}>Attachment:</span>
            <a 
              href={report.gdrive_link} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '8px',
                color: '#4285F4',
                textDecoration: 'none',
                fontWeight: '500'
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.71 10.5L12 2.5L16.29 10.5H7.71Z" fill="#4285F4"/>
                <path d="M16.29 10.5L12 18.5L7.71 10.5H16.29Z" fill="#34A853"/>
                <path d="M12 18.5L7.71 10.5L2.43 18.5H12Z" fill="#FBBC04"/>
                <path d="M12 18.5L16.29 10.5L21.57 18.5H12Z" fill="#EA4335"/>
              </svg>
              Open Google Drive link
            </a>
          </div>
        </>
      );
    }
    
    if (hasImage) {
      return (
        <div style={styles.reportDetail}>
          <span style={styles.detailLabel}>Image:</span>
          <img 
            src={imageUrl} 
            alt="Report" 
            style={{...styles.modalImage, cursor: 'pointer'}}
            onClick={(e) => handleImageClick(imageUrl, e)}
            onError={(e) => {
              console.error('Image load error:', imageUrl);
              e.target.style.display = 'none';
            }}
          />
        </div>
      );
    }
    if (hasGdrive) {
      return (
        <div style={styles.reportDetail}>
          <span style={styles.detailLabel}>Attachment:</span>
          <a 
            href={report.gdrive_link} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px',
              color: '#4285F4',
              textDecoration: 'none',
              fontWeight: '500'
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.71 10.5L12 2.5L16.29 10.5H7.71Z" fill="#4285F4"/>
              <path d="M16.29 10.5L12 18.5L7.71 10.5H16.29Z" fill="#34A853"/>
              <path d="M12 18.5L7.71 10.5L2.43 18.5H12Z" fill="#FBBC04"/>
              <path d="M12 18.5L16.29 10.5L21.57 18.5H12Z" fill="#EA4335"/>
            </svg>
            Open Google Drive link
          </a>
        </div>
      );
    }
    return null;
  };

  const styles = {
    container: {
      padding: '1px',
      backgroundColor: '#f5f5f5'
    },
    topSection: {
      display: 'flex',
      gap: '20px',
     // marginTop: '20px',
     // marginBottom: '20px',
      alignItems: 'stretch',
    },
    searchContainer: {
      flex: 1,
      display: 'flex',
      alignItems: 'stretch',
    },
    searchBarOverride: {
      width: '62vw', // 75% of the viewport width
      padding: '12px 16px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: '14px',
      backgroundColor: 'white',
      outline: 'none',
      height: '44px',
      boxSizing: 'border-box',
    },
    dropdown: {
      width: '268px',
      padding: '12px 16px',
     // paddingRight: '32px', // Extra space for dropdown icon
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: '14px',
      backgroundColor: 'white',
      cursor: 'pointer',
      outline: 'none',
      height: '41px',
      boxSizing: 'border-box',
      alignSelf: 'stretch',
    },
    filterButtons: {
      display: 'flex',
      gap: '10px',
      marginBottom: '20px',
        position: 'relative',
      bottom: '3px'
    },
    filterButton: {
      padding: '8px 20px',
      borderRadius: '20px',
      border: '1px solid #ddd',
      backgroundColor: 'white',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    activeFilterButton: {
      backgroundColor: '#dc3545',
      color: 'white',
      border: '1px solid #FF9B9B'
    },
    tableContainer: {
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden',
        position: 'relative',
      bottom: '3px'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    th: {
      padding: '15px',
      textAlign: 'left',
      fontWeight: '600',
      color: '#333',
      backgroundColor: '#f8f9fa',
      borderBottom: '2px solid #e0e0e0'
    },
    td: {
      padding: '15px',
      borderBottom: '1px solid #e0e0e0'
    },
    actionButton: {
      padding: '6px 12px',
      margin: '0 3px',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '12px',
      fontWeight: 'bold',
      transition: 'all 0.2s ease'
    },
    viewButton: {
      backgroundColor: '#3498db',
      color: 'white'
    },
    deleteButton: {
      backgroundColor: '#e74c3c',
      color: 'white'
    },
    statusBadge: {
      padding: '5px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: 'bold',
      textTransform: 'uppercase'
    },
    modal: {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: showModal ? 'flex' : 'none',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: 'white',
      padding: '30px',
      borderRadius: '12px',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '80vh',
      overflowY: 'auto',
      position: 'relative'
    },
    closeButton: {
      position: 'absolute',
      top: '15px',
      right: '20px',
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#666'
    },
    emptyState: {
      textAlign: 'center',
      padding: '40px',
      color: '#666'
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
      zIndex: 10000,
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
      zIndex: 10001
    },
    reportImage: {
      width: '40px',
      height: '40px',
      objectFit: 'cover',
      borderRadius: '6px'
    },
    modalImage: {
      maxWidth: '200px',
      maxHeight: '200px',
      objectFit: 'cover',
      borderRadius: '8px',
      marginTop: '8px'
    },
    reportDetail: {
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '10px'
    },
    detailLabel: {
      minWidth: '120px',
      color: '#374151',
      fontWeight: 'bold'
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'resolved':
        return { backgroundColor: '#00b894', color: '#ffffff' };
      case 'rejected':
        return { backgroundColor: '#e74c3c', color: '#ffffff' };
      default:
        return { backgroundColor: '#ddd', color: '#333' };
    }
  };

  return (
    <AdminDashboardLayout title="Report History">
      <div style={styles.container}>
        {/* Search and Type Filter */}
        <div style={styles.topSection}>
          <div style={styles.searchContainer}>
            <div style={{width: '62vw'}}>
              <SearchBar 
                onSearch={setSearchTerm}
                inputStyle={styles.searchBarOverride}
              />
            </div>
          </div>
          <select
            style={styles.dropdown}
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
          >
            <option value="all">All Emergency Types</option>
            {emergencyTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* Time Filter Buttons */}
        <div style={styles.filterButtons}>
          <button
            style={{
              ...styles.filterButton,
              ...(timeFilter === 'all' ? styles.activeFilterButton : {})
            }}
            onClick={() => setTimeFilter('all')}
          >
            All Time
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(timeFilter === 'last7days' ? styles.activeFilterButton : {})
            }}
            onClick={() => setTimeFilter('last7days')}
          >
            Last 7 Days
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(timeFilter === 'last30days' ? styles.activeFilterButton : {})
            }}
            onClick={() => setTimeFilter('last30days')}
          >
            Last 30 Days
          </button>
        </div>

        {/* Table Container */}
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>Location</th>
                <th style={styles.th}>Description</th>
                <th style={styles.th}>Reported By</th>
                <th style={styles.th}>Time</th>
                <th style={styles.th}>Attachment</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.length > 0 ? (
                filteredReports.map((report) => (
                  <tr key={report.id}>
                    <td style={styles.td}>{report.id}</td>
                    <td style={styles.td}>{report.emergency_type}</td>
                    <td style={styles.td}>{report.location}</td>
                    <td style={styles.td}>
                      {report.description.length > 50 
                        ? `${report.description.substring(0, 50)}...` 
                        : report.description}
                    </td>
                    <td style={styles.td}>{report.reported_by}</td>
                    <td style={styles.td}>
                      {new Date(report.created_at).toLocaleString()}
                    </td>
                    <td style={styles.td}>{renderAttachmentCell(report)}</td>
                    <td style={styles.td}>
                      <span style={{...styles.statusBadge, ...getStatusColor(report.status)}}>
                        {report.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button
                        style={{...styles.actionButton, ...styles.viewButton}}
                        onClick={() => viewReport(report)}
                      >
                        View
                      </button>
                      <button
                        style={{...styles.actionButton, ...styles.deleteButton}}
                        onClick={() => deleteReport(report.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" style={styles.emptyState}>
                    No report history available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Modal */}
        <div style={styles.modal} onClick={() => setShowModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button style={styles.closeButton} onClick={() => setShowModal(false)}>
              ×
            </button>
            {selectedReport && (
              <div>
                <h2>Report Details</h2>
                <p><strong>ID:</strong> {selectedReport.id}</p>
                <p><strong>Type:</strong> {selectedReport.emergency_type}</p>
                <p><strong>Location:</strong> {selectedReport.location}</p>
                <p><strong>Description:</strong> {selectedReport.description}</p>
                <p><strong>Reported By:</strong> {selectedReport.reported_by}</p>
                <p><strong>Time:</strong> {new Date(selectedReport.created_at).toLocaleString()}</p>
                <p><strong>Status:</strong> {selectedReport.status}</p>
                {renderAttachmentDetail(selectedReport)}
              </div>
            )}
          </div>
        </div>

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
      </div>
    </AdminDashboardLayout>
  );
};

export default ReportHistory;
import React, { useState, useEffect } from 'react';
import api from '../config/api';
import AdminHeader from '../components/AdminHeader';
import AdminSidebar from '../components/AdminSidebar';
import hourglassIcon from '../images/hourglass.png';
import circularIcon from '../images/circular1.png';
import checkIcon from '../images/check1.png';
import wrongIcon from '../images/wrong.png';

const ReportManagement = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('All Emergency Types');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [deletedReports, setDeletedReports] = useState(new Set());
  const [hoveredCard, setHoveredCard] = useState(null); // Add this line
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState(null);

  const emergencyTypes = [
    'All Emergency Types',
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

  const styles = {
    adminLayout: {
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5'
    },
    adminContent: {
      marginLeft: '250px',
      marginTop: '80px',
      padding: '20px',
      width: 'calc(100% - 250px)',
      minHeight: 'calc(100vh - 80px)'
    },
    pageHeader: {
      marginBottom: '5px' // reduced from 30px to 10px
    //  position: 'relative',
     // bottom
    },
    pageTitle: {
      fontSize: '2rem',
      fontWeight: 'bold',
      color: '#333',
      margin: 0
    },
    controls: {
      display: 'flex',
      gap: '20px',
      marginBottom: '16px', // reduced from 30px to 16px
      alignItems: 'flex-start', // changed from 'center' to 'flex-start'
      flexWrap: 'wrap', // added to prevent overlap on smaller screens
      position: 'relative',
      bottom: '9px'
    },
    searchBar: {
      flex: 1,
      
    },
    searchInput: {
      width: '98%',
      padding: '12px 16px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: '14px',
      backgroundColor: 'white',
      outline: 'none'
    },
    filterDropdown: {
      minWidth: '200px'
    },
    filterSelect: {
      width: '100%',
      padding: '12px 16px',
      marginRight: '16px', // Add margin right for dropdown icon spacing
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: '14px',
      backgroundColor: 'white',
      cursor: 'pointer',
      outline: 'none'
    },
    statusCards: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '20px',
      marginBottom: '15px'
    },
    statusCard: {
      background: 'white',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      borderLeft: '4px solid',
      transition: 'box-shadow 0.2s, transform 0.2s', // Add transition
      cursor: 'pointer', // Add pointer cursor for hover effect
       position: 'relative',
      bottom: '9px'

    },
    statusCardHover: {
      boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
      transform: 'translateY(-4px) scale(1.03)'
    },
    pendingCard: {
      borderLeftColor: '#f59e0b'
    },
    progressCard: {
      borderLeftColor: '#3b82f6'
    },
    resolvedCard: {
      borderLeftColor: '#10b981'
    },
    rejectedCard: {
      borderLeftColor: '#ef4444'
    },
    cardTitle: {
      fontSize: '20px',
      color: '#666',
      margin: '0 0 8px 0',
      fontWeight: '600'
    },
    cardCount: {
      fontSize: '2rem',
      fontWeight: 'bold',
      color: '#333'
    },
    reportsTableContainer: {
      background: 'white',
      borderRadius: '12px',
      overflow: 'hidden',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      overflowX: 'auto'
    },
    reportsTable: {
      width: '100%',
      borderCollapse: 'collapse',
      minWidth: '1000px'
    },
    tableHeader: {
      backgroundColor: '#f8f9fa',
      padding: '16px 12px',
      textAlign: 'left',
      fontWeight: '600',
      color: '#333',
      borderBottom: '1px solid #e5e7eb'
    },
    tableCell: {
      padding: '16px 12px',
      borderBottom: '1px solid #e5e7eb',
      verticalAlign: 'middle'
    },
    tableRow: {
      transition: 'background-color 0.2s'
    },
    descriptionCell: {
      maxWidth: '200px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    reportImage: {
      width: '40px',
      height: '40px',
      objectFit: 'cover',
      borderRadius: '6px'
    },
    statusBadge: {
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500',
      textTransform: 'capitalize'
    },
    pendingBadge: {
      backgroundColor: '#fef3c7',
      color: '#d97706'
    },
    progressBadge: {
      backgroundColor: '#dbeafe',
      color: '#2563eb'
    },
    resolvedBadge: {
      backgroundColor: '#d1fae5',
      color: '#065f46'
    },
    rejectedBadge: {
      backgroundColor: '#fee2e2',
      color: '#dc2626'
    },
    actionButtons: {
      display: 'flex',
      gap: '8px',
      flexWrap: 'wrap'
    },
    button: {
      padding: '6px 12px',
      border: 'none',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s'
    },
    btnView: {
      backgroundColor: '#f3f4f6',
      color: '#374151'
    },
    btnAccept: {
      backgroundColor: '#10b981',
      color: 'white'
    },
    btnReject: {
      backgroundColor: '#ef4444',
      color: 'white'
    },
    btnUpdate: {
      backgroundColor: '#3b82f6',
      color: 'white'
    },
    btnDelete: {
      backgroundColor: '#ef4444',
      color: 'white'
    },
    loading: {
      textAlign: 'center',
      padding: '40px 20px',
      color: '#666',
      fontSize: '16px'
    },
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modalContent: {
      background: 'white',
      borderRadius: '12px',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '80vh',
      overflowY: 'auto',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '20px',
      borderBottom: '1px solid #e5e7eb'
    },
    modalTitle: {
      margin: 0,
      fontSize: '1.5rem',
      color: '#333'
    },
    closeButton: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#666',
      padding: 0,
      width: '30px',
      height: '30px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    modalBody: {
      padding: '20px'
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
    },
    modalImage: {
      maxWidth: '200px',
      maxHeight: '200px',
      objectFit: 'cover',
      borderRadius: '8px',
      marginTop: '8px'
    },
    statusIconCircle: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '48px',
      height: '48px',
      borderRadius: '50%',
      marginBottom: '10px',
    },
    pendingCircle: {
      backgroundColor: '#FFF9E5', // light yellow
    },
    progressCircle: {
      backgroundColor: '#E6F0FF', // light blue
    },
    resolvedCircle: {
      backgroundColor: '#E6FCE6', // light green
    },
    rejectedCircle: {
      backgroundColor: '#FFE6E6', // light red
    },
    statusIconImg: {
      width: '28px',
      height: '28px',
      objectFit: 'contain',
    },
    statusCardContent: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      justifyContent: 'center',
      height: '100%',
    },
    statusCardTopRow: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: '12px',
    },
    statusCardText: {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      

    },
    statusCardCount: {
      marginTop: '5px',
      fontSize: '2rem',
      fontWeight: 'bold',
      color: '#333',
      textAlign: 'left',
      marginLeft: '15px'
    },
    // Full-screen image modal styles
    imageModalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.95)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000,
      cursor: 'pointer'
    },
    imageModalContent: {
      position: 'relative',
      maxWidth: '95vw',
      maxHeight: '95vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    fullScreenImage: {
      maxWidth: '100%',
      maxHeight: '95vh',
      objectFit: 'contain',
      borderRadius: '8px'
    },
    imageModalClose: {
      position: 'absolute',
      top: '20px',
      right: '20px',
      background: 'rgba(255, 255, 255, 0.9)',
      border: 'none',
      borderRadius: '50%',
      width: '40px',
      height: '40px',
      fontSize: '24px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10001,
      fontWeight: 'bold',
      color: '#333'
    },
  };

  // Fetch reports from API
  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/reports');
      setReports(response.data);
      setFilteredReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  // Update report status
  const updateReportStatus = async (reportId, newStatus) => {
    try {
      await api.put(`/admin/reports/${reportId}/status`, { status: newStatus });
      // Refresh reports after update
      fetchReports();
    } catch (error) {
      console.error('Error updating report status:', error);
    }
  };

  // Delete report from view (only in UI, not from database)
  const deleteReport = (reportId) => {
    setDeletedReports(prev => new Set([...prev, reportId]));
    setReports(prev => prev.filter(report => report.id !== reportId));
  };

  // Filter reports based on selected filter and search term
  useEffect(() => {
    let filtered = reports.filter(report => !deletedReports.has(report.id));
    
    if (selectedFilter && selectedFilter !== 'All Emergency Types') {
      filtered = filtered.filter(report => report.emergency_type === selectedFilter);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(report =>
        (report.description && report.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (report.location && report.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (report.user && report.user.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (report.username && report.username.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    setFilteredReports(filtered);
  }, [reports, selectedFilter, searchTerm, deletedReports]);

  // Load reports on component mount
  useEffect(() => {
    fetchReports();
  }, []);

  // Calculate status counts
  const getStatusCounts = () => {
    return {
      pending: reports.filter(report => report.status === 'pending').length,
      inProgress: reports.filter(report => report.status === 'in_progress').length,
      resolved: reports.filter(report => report.status === 'resolved').length,
      rejected: reports.filter(report => report.status === 'rejected').length
    };
  };

  const statusCounts = getStatusCounts();

  const handleImageClick = (imageUrl, e) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedImageUrl(imageUrl);
    setShowImageModal(true);
  };

  const renderAttachmentCell = (report) => {
    // Use image_url if available, otherwise construct from image path
    let imageUrl = report.image_url || (report.image ? `http://192.168.254.200:8000/${report.image}` : null);
    
    // Fix localhost references
    if (imageUrl && imageUrl.includes('localhost')) {
      imageUrl = imageUrl.replace('http://localhost:8000', 'http://192.168.254.200:8000');
    }
    
    const hasImage = !!imageUrl;
    const hasGdrive = !!report.gdrive_link;
    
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
    // Use image_url if available, otherwise construct from image path
    let imageUrl = report.image_url || (report.image ? `http://192.168.254.200:8000/${report.image}` : null);
    
    // Fix localhost references
    if (imageUrl && imageUrl.includes('localhost')) {
      imageUrl = imageUrl.replace('http://localhost:8000', 'http://192.168.254.200:8000');
    }
    
    const hasImage = !!imageUrl;
    const hasGdrive = !!report.gdrive_link;
    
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

  const handleAction = (action, report) => {
    switch (action) {
      case 'view':
        setSelectedReport(report);
        setShowModal(true);
        break;
      case 'accept':
        updateReportStatus(report.id, 'in_progress');
        break;
      case 'reject':
        updateReportStatus(report.id, 'rejected');
        break;
      case 'update':
        updateReportStatus(report.id, 'resolved');
        break;
      default:
        break;
    }
  };

  const getStatusBadgeStyle = (status) => {
    const baseStyle = styles.statusBadge;
    switch (status.toLowerCase()) {
      case 'pending':
        return { ...baseStyle, ...styles.pendingBadge };
      case 'in progress':
        return { ...baseStyle, ...styles.progressBadge };
      case 'resolved':
        return { ...baseStyle, ...styles.resolvedBadge };
      case 'rejected':
        return { ...baseStyle, ...styles.rejectedBadge };
      default:
        return baseStyle;
    }
  };

  const renderActionButtons = (report) => {
    if (report.status === 'rejected' || report.status === 'resolved') {
      return (
        <div style={styles.actionButtons}>
          <button 
            style={{ ...styles.button, ...styles.btnView }}
            onClick={() => handleAction('view', report)}
            onMouseOver={(e) => e.target.style.backgroundColor = '#e5e7eb'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#f3f4f6'}
          >
            View
          </button>
          <button 
            style={{ ...styles.button, ...styles.btnDelete }}
            onClick={() => deleteReport(report.id)}
            onMouseOver={(e) => e.target.style.backgroundColor = '#dc2626'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#ef4444'}
          >
            Delete
          </button>
        </div>
      );
    } else if (report.status === 'pending') {
      return (
        <div style={styles.actionButtons}>
          <button 
            style={{ ...styles.button, ...styles.btnView }}
            onClick={() => handleAction('view', report)}
            onMouseOver={(e) => e.target.style.backgroundColor = '#e5e7eb'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#f3f4f6'}
          >
            View
          </button>
          <button 
            style={{ ...styles.button, ...styles.btnAccept }}
            onClick={() => handleAction('accept', report)}
            onMouseOver={(e) => e.target.style.backgroundColor = '#059669'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#10b981'}
          >
            Accept
          </button>
          <button 
            style={{ ...styles.button, ...styles.btnReject }}
            onClick={() => handleAction('reject', report)}
            onMouseOver={(e) => e.target.style.backgroundColor = '#dc2626'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#ef4444'}
          >
            Reject
          </button>
        </div>
      );
    } else if (report.status === 'in_progress') {
      return (
        <div style={styles.actionButtons}>
          <button 
            style={{ ...styles.button, ...styles.btnView }}
            onClick={() => handleAction('view', report)}
            onMouseOver={(e) => e.target.style.backgroundColor = '#e5e7eb'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#f3f4f6'}
          >
            View
          </button>
          <button 
            style={{ ...styles.button, ...styles.btnUpdate }}
            onClick={() => handleAction('update', report)}
            onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
          >
            Update
          </button>
        </div>
      );
    } else {
      return (
        <button 
          style={{ ...styles.button, ...styles.btnView }}
          onClick={() => handleAction('view', report)}
          onMouseOver={(e) => e.target.style.backgroundColor = '#e5e7eb'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#f3f4f6'}
        >
          View
        </button>
      );
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'N/A';
    
    const date = new Date(timestamp);
    
    // Check if date is valid
    if (isNaN(date.getTime())) return 'Invalid Date';
    
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div style={styles.adminLayout}>
      <AdminSidebar />
      <AdminHeader title="Report Management"/>
      <div style={styles.adminContent}>
        <div style={styles.pageHeader}>
          
        </div>

        {/* Search and Filter */}
        <div style={styles.controls}>
          <div style={styles.searchBar}>
            <input
              type="text"
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          <div style={styles.filterDropdown}>
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              style={styles.filterSelect}
            >
              {emergencyTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Cards */}
        <div style={styles.statusCards}>
          <div
            style={{
              ...styles.statusCard,
              ...styles.pendingCard,
              ...(hoveredCard === 'pending' ? styles.statusCardHover : {})
            }}
            onMouseEnter={() => setHoveredCard('pending')}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div style={styles.statusCardContent}>
              <div style={styles.statusCardTopRow}>
                <div style={{ ...styles.statusIconCircle, ...styles.pendingCircle }}>
                  <img src={hourglassIcon} alt="Pending" style={styles.statusIconImg} />
                </div>
                <div style={styles.statusCardText}>
                  <h3 style={styles.cardTitle}>Pending</h3>
                </div>
              </div>
              <span style={styles.statusCardCount}>{statusCounts.pending}</span>
            </div>
          </div>
          <div
            style={{
              ...styles.statusCard,
              ...styles.progressCard,
              ...(hoveredCard === 'progress' ? styles.statusCardHover : {})
            }}
            onMouseEnter={() => setHoveredCard('progress')}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div style={styles.statusCardContent}>
              <div style={styles.statusCardTopRow}>
                <div style={{ ...styles.statusIconCircle, ...styles.progressCircle }}>
                  <img src={circularIcon} alt="In Progress" style={styles.statusIconImg} />
                </div>
                <div style={styles.statusCardText}>
                  <h3 style={styles.cardTitle}>In Progress</h3>
                </div>
              </div>
              <span style={styles.statusCardCount}>{statusCounts.inProgress}</span>
            </div>
          </div>
          <div
            style={{
              ...styles.statusCard,
              ...styles.resolvedCard,
              ...(hoveredCard === 'resolved' ? styles.statusCardHover : {})
            }}
            onMouseEnter={() => setHoveredCard('resolved')}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div style={styles.statusCardContent}>
              <div style={styles.statusCardTopRow}>
                <div style={{ ...styles.statusIconCircle, ...styles.resolvedCircle }}>
                  <img src={checkIcon} alt="Resolved" style={styles.statusIconImg} />
                </div>
                <div style={styles.statusCardText}>
                  <h3 style={styles.cardTitle}>Resolved</h3>
                </div>
              </div>
              <span style={styles.statusCardCount}>{statusCounts.resolved}</span>
            </div>
          </div>
          <div
            style={{
              ...styles.statusCard,
              ...styles.rejectedCard,
              ...(hoveredCard === 'rejected' ? styles.statusCardHover : {})
            }}
            onMouseEnter={() => setHoveredCard('rejected')}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div style={styles.statusCardContent}>
              <div style={styles.statusCardTopRow}>
                <div style={{ ...styles.statusIconCircle, ...styles.rejectedCircle }}>
                  <img src={wrongIcon} alt="Rejected" style={styles.statusIconImg} />
                </div>
                <div style={styles.statusCardText}>
                  <h3 style={styles.cardTitle}>Rejected</h3>
                </div>
              </div>
              <span style={styles.statusCardCount}>{statusCounts.rejected}</span>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <div style={styles.reportsTableContainer}>
          {loading ? (
            <div style={styles.loading}>Loading reports...</div>
          ) : (
            <table style={styles.reportsTable}>
              <thead>
                <tr>
                  <th style={styles.tableHeader}>ID</th>
                  <th style={styles.tableHeader}>Type</th>
                  <th style={styles.tableHeader}>Location</th>
                  <th style={styles.tableHeader}>Description</th>
                  <th style={styles.tableHeader}>Reported By</th>
                  <th style={styles.tableHeader}>Time</th>
                  <th style={styles.tableHeader}>Attachment</th>
                  <th style={styles.tableHeader}>Status</th>
                  <th style={styles.tableHeader}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.length > 0 ? (
                  filteredReports.map(report => (
                    <tr 
                      key={report.id} 
                      style={styles.tableRow}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={styles.tableCell}>{report.id}</td>
                      <td style={styles.tableCell}>{report.emergency_type}</td>
                      <td style={styles.tableCell}>{report.location}</td>
                      <td style={{ ...styles.tableCell, ...styles.descriptionCell }}>
                        {report.description}
                      </td>
                      <td style={styles.tableCell}>{report.user || report.username}</td>
                      <td style={styles.tableCell}>{formatTime(report.created_at)}</td>
                      <td style={styles.tableCell}>{renderAttachmentCell(report)}</td>
                      <td style={styles.tableCell}>
                        <span style={getStatusBadgeStyle(report.status)}>
                          {report.status}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        {renderActionButtons(report)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" style={{ ...styles.tableCell, ...styles.loading }}>
                      No reports found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal for viewing report details */}
      {showModal && selectedReport && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Emergency Report Details</h2>
              <button 
                style={styles.closeButton}
                onClick={() => setShowModal(false)}
                onMouseOver={(e) => e.target.style.color = '#333'}
                onMouseOut={(e) => e.target.style.color = '#666'}
              >
                ×
              </button>
            </div>
            <div style={styles.modalBody}>
              <div style={styles.reportDetail}>
                <span style={styles.detailLabel}>ID:</span> {selectedReport.id}
              </div>
              <div style={styles.reportDetail}>
                <span style={styles.detailLabel}>Type:</span> {selectedReport.emergency_type}
              </div>
              <div style={styles.reportDetail}>
                <span style={styles.detailLabel}>Location:</span> {selectedReport.location}
              </div>
              <div style={styles.reportDetail}>
                <span style={styles.detailLabel}>Description:</span> {selectedReport.description}
              </div>
              <div style={styles.reportDetail}>
                <span style={styles.detailLabel}>Reported By:</span> {selectedReport.user || selectedReport.username}
              </div>
              <div style={styles.reportDetail}>
                <span style={styles.detailLabel}>Time:</span> {formatTime(selectedReport.created_at)}
              </div>
              <div style={styles.reportDetail}>
                <span style={styles.detailLabel}>Status:</span>
                <span style={getStatusBadgeStyle(selectedReport.status)}>
                  {selectedReport.status}
                </span>
              </div>
              {renderAttachmentDetail(selectedReport)}
            </div>
          </div>
        </div>
      )}

      {/* Full-screen Image Modal */}
      {showImageModal && selectedImageUrl && (
        <div 
          style={styles.imageModalOverlay}
          onClick={() => setShowImageModal(false)}
        >
          <div 
            style={styles.imageModalContent}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              style={styles.imageModalClose}
              onClick={() => setShowImageModal(false)}
              onMouseOver={(e) => e.target.style.background = 'rgba(255, 255, 255, 1)'}
              onMouseOut={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.9)'}
            >
              ×
            </button>
            <img
              src={selectedImageUrl}
              alt="Full Screen Report"
              style={styles.fullScreenImage}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportManagement;
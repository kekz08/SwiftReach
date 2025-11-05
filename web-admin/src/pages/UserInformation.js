import React, { useState, useEffect } from 'react';
import AdminHeader from '../components/AdminHeader';
import AdminSidebar from '../components/AdminSidebar';
import { FaEye, FaSearch, FaTimes } from 'react-icons/fa';
import api from '../config/api';

const UserInformation = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Fetch users from backend
  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.contact_person.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.contact_number.includes(searchTerm) ||
        user.address.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  }, [searchTerm, users]);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/admin/user-information');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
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
    searchContainer: {
      marginBottom: '30px',
      position: 'relative'
    },
    searchInput: {
      width: '100%',
      padding: '12px 45px 12px 15px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      fontSize: '16px',
      boxSizing: 'border-box',
      backgroundColor: 'white',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    searchIcon: {
      position: 'absolute',
      right: '15px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#666',
      fontSize: '18px'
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
      color: '#555',
      maxWidth: '200px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    viewButton: {
      backgroundColor: '#2196F3',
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
      width: '600px',
      maxWidth: '90vw',
      maxHeight: '80vh',
      overflowY: 'auto',
      boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
      position: 'relative'
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px',
      paddingBottom: '15px',
      borderBottom: '2px solid #e0e0e0'
    },
    modalTitle: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#333',
      margin: 0
    },
    closeButton: {
      backgroundColor: 'transparent',
      border: 'none',
      fontSize: '20px',
      cursor: 'pointer',
      color: '#666',
      padding: '5px',
      borderRadius: '4px',
      transition: 'background-color 0.3s ease'
    },
    userDetails: {
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '20px'
    },
    sectionHeader: {
      marginTop: '10px',
      marginBottom: '10px'
    },
    sectionTitle: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#333',
      margin: '0',
      paddingBottom: '8px',
      borderBottom: '2px solid #e9ecef'
    },
    sectionSeparator: {
      height: '1px',
      backgroundColor: '#dee2e6',
      margin: '20px 0',
      border: 'none'
    },
    detailGroup: {
      backgroundColor: '#f8f9fa',
      padding: '15px',
      borderRadius: '8px',
      border: '1px solid #e9ecef'
    },
    detailLabel: {
      fontSize: '14px',
      fontWeight: 'bold',
      color: '#495057',
      marginBottom: '5px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    detailValue: {
      fontSize: '16px',
      color: '#333',
      wordBreak: 'break-word'
    },
    emptyState: {
      textAlign: 'center',
      padding: '40px',
      color: '#666',
      fontSize: '16px'
    },
    noResults: {
      textAlign: 'center',
      padding: '40px',
      color: '#666',
      fontSize: '16px'
    }
  };

  return (
    <div style={styles.container}>
      <AdminSidebar />
      <div style={styles.mainContent}>
        <AdminHeader title="User Information" />
        
        <h1 style={styles.pageTitle}>User Information Management</h1>
        
        <div style={styles.searchContainer}>
          <input
            type="text"
            placeholder="Search users by username, name, email, contact person, phone, or address..."
            value={searchTerm}
            onChange={handleSearchChange}
            style={styles.searchInput}
          />
          <FaSearch style={styles.searchIcon} />
        </div>

        <div style={styles.tableContainer}>
          <div style={styles.tableTitle}>
            Registered Users ({filteredUsers.length})
          </div>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.tableHeader}>Username</th>
                <th style={styles.tableHeader}>Full Name</th>
                <th style={styles.tableHeader}>Email</th>
                <th style={styles.tableHeader}>Contact Person</th>
                <th style={styles.tableHeader}>Contact Number</th>
                <th style={styles.tableHeader}>Address</th>
                <th style={styles.tableHeader}>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="7" style={styles.emptyState}>
                    No registered users found.
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="7" style={styles.noResults}>
                    No users match your search criteria. Try different keywords.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user, index) => (
                  <tr key={index}>
                    <td style={styles.tableCell} title={user.username}>
                      {user.username}
                    </td>
                    <td style={styles.tableCell} title={user.fullname}>
                      {user.fullname}
                    </td>
                    <td style={styles.tableCell} title={user.email}>
                      {user.email}
                    </td>
                    <td style={styles.tableCell} title={user.contact_person}>
                      {user.contact_person}
                    </td>
                    <td style={styles.tableCell} title={user.contact_number}>
                      {user.contact_number}
                    </td>
                    <td style={styles.tableCell} title={user.address}>
                      {user.address}
                    </td>
                    <td style={styles.tableCell}>
                      <button
                        style={styles.viewButton}
                        onClick={() => handleViewUser(user)}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#1976D2'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#2196F3'}
                      >
                        <FaEye />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {showModal && selectedUser && (
          <div style={styles.modal} onClick={closeModal}>
            <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>User Details</h2>
                <button
                  style={styles.closeButton}
                  onClick={closeModal}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#f0f0f0'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  <FaTimes />
                </button>
              </div>
              
              <div style={styles.userDetails}>
                {/* Personal Information Section */}
                <div style={styles.sectionHeader}>
                  <h3 style={styles.sectionTitle}>Personal Information</h3>
                </div>
                
                <div style={styles.detailGroup}>
                  <div style={styles.detailLabel}>Username</div>
                  <div style={styles.detailValue}>{selectedUser.username}</div>
                </div>
                
                <div style={styles.detailGroup}>
                  <div style={styles.detailLabel}>Full Name</div>
                  <div style={styles.detailValue}>{selectedUser.fullname}</div>
                </div>
                
                <div style={styles.detailGroup}>
                  <div style={styles.detailLabel}>Email Address</div>
                  <div style={styles.detailValue}>{selectedUser.email}</div>
                </div>
                
                <div style={styles.detailGroup}>
                  <div style={styles.detailLabel}>Contact Number</div>
                  <div style={styles.detailValue}>{selectedUser.personal_contact_number || selectedUser.contact_number || 'N/A'}</div>
                </div>
                
                <div style={styles.detailGroup}>
                  <div style={styles.detailLabel}>Home Address</div>
                  <div style={styles.detailValue}>{selectedUser.address}</div>
                </div>
                
                {selectedUser.created_at && (
                  <div style={styles.detailGroup}>
                    <div style={styles.detailLabel}>Registration Date</div>
                    <div style={styles.detailValue}>
                      {new Date(selectedUser.created_at).toLocaleString()}
                    </div>
                  </div>
                )}
                
                {/* Separator */}
                <div style={styles.sectionSeparator}></div>
                
                {/* In Case of Emergency Section */}
                <div style={styles.sectionHeader}>
                  <h3 style={styles.sectionTitle}>In Case of Emergency</h3>
                </div>
                
                <div style={styles.detailGroup}>
                  <div style={styles.detailLabel}>Guardian Name</div>
                  <div style={styles.detailValue}>{selectedUser.guardian_contact_person || 'N/A'}</div>
                </div>
                
                <div style={styles.detailGroup}>
                  <div style={styles.detailLabel}>Guardian Contact Number</div>
                  <div style={styles.detailValue}>{selectedUser.guardian_contact_number || 'N/A'}</div>
                </div>
                
                <div style={styles.detailGroup}>
                  <div style={styles.detailLabel}>Guardian Address</div>
                  <div style={styles.detailValue}>{selectedUser.guardian_address || 'N/A'}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserInformation; 

/*import React, { useState, useEffect } from 'react';
import AdminHeader from '../components/AdminHeader';
import AdminSidebar from '../components/AdminSidebar';
import { FaEye, FaSearch } from 'react-icons/fa';

const UserInformation = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const styles = {
    container: {
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5'
    },
    mainContent: {
      flex: 1,
      marginLeft: '280px',
      padding: '0'
    },
    contentArea: {
      padding: '30px',
      marginTop: '80px'
    },
    pageTitle: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#333',
      marginBottom: '30px',
      textAlign: 'left'
    },
    searchContainer: {
      marginBottom: '30px',
      position: 'relative'
    },
    searchInput: {
      width: '100%',
      padding: '12px 45px 12px 15px',
      fontSize: '16px',
      border: '2px solid #ddd',
      borderRadius: '8px',
      outline: 'none',
      transition: 'border-color 0.3s ease'
    },
    searchIcon: {
      position: 'absolute',
      right: '15px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#666',
      fontSize: '18px'
    },
    tableContainer: {
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    tableHeader: {
      backgroundColor: '#f8f9fa',
      fontWeight: 'bold',
      color: '#333'
    },
    tableHeaderCell: {
      padding: '15px 12px',
      textAlign: 'left',
      borderBottom: '2px solid #dee2e6',
      fontSize: '14px',
      fontWeight: '600'
    },
    tableRow: {
      borderBottom: '1px solid #dee2e6',
      transition: 'background-color 0.2s ease'
    },
    tableRowHover: {
      backgroundColor: '#f8f9fa'
    },
    tableCell: {
      padding: '12px',
      fontSize: '14px',
      color: '#555'
    },
    actionButton: {
      backgroundColor: '#007bff',
      color: 'white',
      border: 'none',
      padding: '8px 12px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '12px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '5px',
      transition: 'all 0.3s ease'
    },
    actionButtonHover: {
      backgroundColor: '#0056b3',
      transform: 'translateY(-1px)'
    },
    modal: {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: 'white',
      padding: '30px',
      borderRadius: '12px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
      maxWidth: '500px',
      width: '90%',
      maxHeight: '80vh',
      overflowY: 'auto'
    },
    modalHeader: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#333',
      marginBottom: '20px',
      textAlign: 'center',
      borderBottom: '2px solid #f0f0f0',
      paddingBottom: '10px'
    },
    modalRow: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '15px',
      padding: '10px',
      backgroundColor: '#f8f9fa',
      borderRadius: '6px'
    },
    modalLabel: {
      fontWeight: 'bold',
      color: '#555',
      fontSize: '14px'
    },
    modalValue: {
      color: '#333',
      fontSize: '14px',
      textAlign: 'right',
      wordBreak: 'break-word'
    },
    closeButton: {
      backgroundColor: '#dc3545',
      color: 'white',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      marginTop: '20px',
      width: '100%',
      transition: 'background-color 0.3s ease'
    },
    closeButtonHover: {
      backgroundColor: '#c82333'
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
      padding: '50px',
      color: '#666',
      fontSize: '16px'
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/user-information');
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    if (!searchTerm) {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.contact_person.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.contact_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.address.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  };

  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  return (
    <div style={styles.container}>
      <AdminSidebar />
      <div style={styles.mainContent}>
        <AdminHeader title="User Information" />
        <div style={styles.contentArea}>
          <h1 style={styles.pageTitle}>User Information</h1>

          <div style={styles.searchContainer}>
            <input
              type="text"
              placeholder="Search users..."
              style={{
                ...styles.searchInput,
                borderColor: searchTerm ? '#007bff' : '#ddd'
              }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <FaSearch style={styles.searchIcon} />
          </div>

          <div style={styles.tableContainer}>
            {loading ? (
              <div style={styles.loadingContainer}>
                Loading users...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div style={styles.noDataContainer}>
                {searchTerm ? 'No users found matching your search.' : 'No users found.'}
              </div>
            ) : (
              <table style={styles.table}>
                <thead style={styles.tableHeader}>
                  <tr>
                    <th style={styles.tableHeaderCell}>Username</th>
                    <th style={styles.tableHeaderCell}>Full Name</th>
                    <th style={styles.tableHeaderCell}>Email</th>
                    <th style={styles.tableHeaderCell}>Contact Person</th>
                    <th style={styles.tableHeaderCell}>Contact Number</th>
                    <th style={styles.tableHeaderCell}>Address</th>
                    <th style={styles.tableHeaderCell}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user, index) => (
                    <tr
                      key={user.id || index}
                      style={styles.tableRow}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = styles.tableRowHover.backgroundColor;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <td style={styles.tableCell}>{user.username}</td>
                      <td style={styles.tableCell}>{user.fullname}</td>
                      <td style={styles.tableCell}>{user.email}</td>
                      <td style={styles.tableCell}>{user.contact_person}</td>
                      <td style={styles.tableCell}>{user.contact_number}</td>
                      <td style={styles.tableCell}>{user.address}</td>
                      <td style={styles.tableCell}>
                        <button
                          style={styles.actionButton}
                          onClick={() => handleViewUser(user)}
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = styles.actionButtonHover.backgroundColor;
                            e.target.style.transform = styles.actionButtonHover.transform;
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = styles.actionButton.backgroundColor;
                            e.target.style.transform = 'translateY(0)';
                          }}
                        >
                          <FaEye />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {showModal && selectedUser && (
        <div style={styles.modal} onClick={closeModal}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalHeader}>User Details</h2>
            
            <div style={styles.modalRow}>
              <span style={styles.modalLabel}>Username:</span>
              <span style={styles.modalValue}>{selectedUser.username}</span>
            </div>
            
            <div style={styles.modalRow}>
              <span style={styles.modalLabel}>Full Name:</span>
              <span style={styles.modalValue}>{selectedUser.fullname}</span>
            </div>
            
            <div style={styles.modalRow}>
              <span style={styles.modalLabel}>Email:</span>
              <span style={styles.modalValue}>{selectedUser.email}</span>
            </div>
            
            <div style={styles.modalRow}>
              <span style={styles.modalLabel}>Contact Person:</span>
              <span style={styles.modalValue}>{selectedUser.contact_person}</span>
            </div>
            
            <div style={styles.modalRow}>
              <span style={styles.modalLabel}>Contact Number:</span>
              <span style={styles.modalValue}>{selectedUser.contact_number}</span>
            </div>
            
            <div style={styles.modalRow}>
              <span style={styles.modalLabel}>Address:</span>
              <span style={styles.modalValue}>{selectedUser.address}</span>
            </div>

            <button
              style={styles.closeButton}
              onClick={closeModal}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = styles.closeButtonHover.backgroundColor;
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = styles.closeButton.backgroundColor;
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserInformation;*/
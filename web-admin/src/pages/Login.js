import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import api from '../config/api';
import alogo from '../alogo.png';
import mailIcon from '../images/mail.webp';
import lockIcon from '../images/lock.png';
import no from '../images/no.gif';


const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [buttonHover, setButtonHover] = useState(false);
  const [buttonActive, setButtonActive] = useState(false);

  const styles = {
    container: {
      height: '100vh',
      width: '100vw',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'fixed',
      top: 0,
      left: 0,
      overflow: 'hidden',
      background: 'linear-gradient(to right, #ffffff 50%, #1e40af 50%)',
      backgroundSize: '100% 100%'
    },
    backgroundEllipsis: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden'
    },
    ellipsis: {
      position: 'absolute',
      borderRadius: '50%',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      animation: 'pulse 4s ease-in-out infinite',
      backdropFilter: 'blur(5px)'
    },
    mainCard: {
      position: 'relative',
      backgroundColor: 'white',
      borderRadius: '24px',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      overflow: 'hidden',
      width: '960px',
      height: '600px', // Reduced height for better centering
      display: 'flex'
    },
    leftSide: {
      width: '56.3%',
      position: 'relative',
      overflow: 'hidden'
    },
   /* bannerImage: {
      width: '348px',
      height: '400px',
     // objectFit: 'cover',
      objectPosition: 'center',
        position: 'relative',
      top: '110px',
      left: '58px'
    }, */

     bannerImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
     position: 'relative',
    //  bottom: '10px'
    // right: '45px',
     //left: '20px'
      //objectPosition: 'center',
       // position: 'relative',
     // top: '40px',
     // left: '80px'
    },

   /* rightSide: {
      width: '40%',
      padding: '48px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      backgroundColor: 'white'
    }, */

    rightSide: {
      width: '45%',
      padding: '48px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      backgroundColor: 'white'
    },

    formContainer: {
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      marginTop: '-20px' // Pull content up
    },
    logo:{
      width: '200px',
      height: '200px',
     // margin: '0 auto 16px',
     margin: '0 auto 5px',
     // backgroundColor: '#2563eb',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      bottom: '10px'
     
    },
    logoSection: {
      textAlign: 'center',
     // marginBottom: '32px'
    },
    
    logoTitle: {
      fontSize: '32px',
      fontWeight: 'bold',
      color: '#1f2937',
      marginBottom: '8px'
    },
    logoSubtitle: {
      color: '#6b7280'
    },
    formGroup: {
      width: '85%',
      marginBottom: '20px'  // Reduced margin
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '8px'
    },
    inputContainer: {
      position: 'relative'
    },
    input: {
      width: '100%',
      paddingLeft: '40px',
      paddingRight: '16px',
      paddingTop: '12px',
      paddingBottom: '12px',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      fontSize: '16px',
      backgroundColor: '#f9fafb',
      transition: 'all 0.2s',
      outline: 'none',
      boxSizing: 'border-box'
    },
    inputIcon: {
      position: 'absolute',
      left: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      width: '20px',
      height: '20px',
      objectFit: 'contain'
    },
    passwordInput: {
      paddingRight: '48px'
    },
    eyeButton: {
      position: 'absolute',
      right: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#6b7280',
      transition: 'color 0.2s'
    },
    eyeButtonHover: {
      color: '#2563eb'
    },
    errorMessage: {
      backgroundColor: '#fef2f2',
      border: '1px solid #fecaca',
      color: '#dc2626',
     // padding: '12px 16px',
     padding: '10px 14px',
      borderRadius: '8px',
      fontSize: '14px',
      marginBottom: '5px', // Reduced margin
      marginTop: '0px',
     // position: 'relative',
     // bottom: '70px',
       position: 'relative',
      bottom: '20px'
    },
    loginButton: {
      width: '85%',
      background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
      color: 'white',
      padding: '12px 16px',
      borderRadius: '8px',
      fontWeight: '600',
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.2s',
      fontSize: '16px',
      boxSizing: 'border-box',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 2px 4px rgba(37, 99, 235, 0.15)', // Reduced shadow
      letterSpacing: '0.5px'
    },
    loginButtonHover: {
      background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
      transform: 'scale(1.02)',
      boxShadow: '0 3px 5px rgba(37, 99, 235, 0.2)' // Reduced hover shadow
    },
    footer: {
      marginTop: '15px',
      textAlign: 'center',
      width: '100%',
      position: 'relative',
      bottom: '5px' // Pull footer up from bottom
    },
    loadingContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px'
    },
    spinner: {
      width: '16px',
      height: '16px',
      border: '2px solid white',
      borderTop: '2px solid transparent',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    footerAuth: {
      fontSize: '12px',
      color: '#6b7280',
      marginBottom: '8px'
    },
    footerCopyright: {
      fontSize: '12px',
      color: '#9ca3af'
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const handleSubmit = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    setError('');

    try {
      const response = await api.post('/admin/login', formData);
      
      if (response.status === 200) {
        localStorage.setItem('admin_token', response.data.token);
        window.location.href = '/dashboard';
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.mainCard}>
        <div style={styles.leftSide}>
          <img src={no} alt="Banner" style={styles.bannerImage} />
        </div>

        {/* Right Side - Login Form */}
        <div style={styles.rightSide}>
          <div style={styles.formContainer}>
            
            {/* Logo Section */}
            <div style={styles.logoSection}>
              <img 
                src={alogo}
                alt="SwiftReach Logo" 
                style={styles.logo}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div style={styles.errorMessage}>
                {error}
              </div>
            )}

            {/* Email Input */}
            <div style={styles.formGroup}>
              <label htmlFor="email" style={styles.label}>
                Email Address
              </label>
              <div style={styles.inputContainer}>
                <img
                  src={mailIcon}
                  alt="email"
                  style={styles.inputIcon}
                />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  style={styles.input}
                  placeholder="admin@ssct.edu.ph"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div style={styles.formGroup}>
              <label htmlFor="password" style={styles.label}>
                Password
              </label>
              <div style={styles.inputContainer}>
                <img
                  src={lockIcon}
                  alt="password"
                  style={styles.inputIcon}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  style={{...styles.input, ...styles.passwordInput}}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  style={styles.eyeButton}
                >
                  {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              style={{
                ...styles.loginButton,
                ...(buttonHover ? styles.loginButtonHover : {}),
                ...(buttonActive ? styles.loginButtonActive : {}),
                ...(isLoading ? styles.loginButtonDisabled : {})
              }}
              onMouseEnter={() => setButtonHover(true)}
              onMouseLeave={() => setButtonHover(false)}
              onMouseDown={() => setButtonActive(true)}
              onMouseUp={() => setButtonActive(false)}
            >
              {isLoading ? (
                <div style={styles.loadingContainer}>
                  <div style={styles.spinner}></div>
                  <span>Logging In...</span>
                </div>
              ) : (
                'Login'
              )}
            </button>

            {/* Footer */}
            <div style={styles.footer}>
              <div style={styles.footerAuth}>
                Authorized personnel only
              </div>
              <div style={styles.footerCopyright}>
                © 2025 SwiftReach : University Emergency Response System
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
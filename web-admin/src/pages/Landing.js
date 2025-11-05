/*import React from 'react';

const Landing = () => {
  return (
    <div>
      <h1>Landing</h1>
     
    </div>
  );
};

export default Landing;*/

// LandingPage.js
 
import React from 'react';
import { useNavigate } from 'react-router-dom';
import alogo from '../alogo.png'; // Add this import

const Landing = () => {
  const navigate = useNavigate();

  const styles = {
    container: {
      height: '100vh', // Changed from minHeight to fixed height
      width: '100vw',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #F6D6D6 0%, #FC6969 16%, #EF1317 50%)',
      fontFamily: '"Inter", "Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      overflow: 'hidden',
      position: 'fixed', // Fix the container
      top: 0,
      left: 0
    },
    ellipse: {
      position: 'absolute',
      backgroundColor: '#FFFFFF',
      borderRadius: '80%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      width: '110vw', // Wider than viewport
      height: '87vh',
      border: '1px solid #E2E2E2',
      boxShadow: '0 15px 30px rgba(0, 0, 0, 0.1)'
      // Removed animation property
    },
    logoContainer: {
      marginBottom: '2.5rem',
      opacity: '0',
      animation: 'fadeInUp 1s ease-out 0.3s forwards'
    },
    logo: {
      height: '420px', // Even larger logo
      width: 'auto',
      objectFit: 'contain',
       position: 'relative',
      bottom: '40px',
     // marginBottom: '2rem',
     marginTop:'20px',
      filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1))'
    },
    tagline: {
      fontSize: '1.7rem',
      fontWeight: '700',
      color: '#2d3748',
      textAlign: 'center',
      //marginBottom: '3rem',
      position: 'relative',
      bottom: '145px',
      lineHeight: '1.2',
      letterSpacing: '-0.02em',
      opacity: '0',
      animation: 'fadeInUp 1s ease-out 0.6s forwards',
      background: 'linear-gradient(135deg, #2d3748 0%, #4a5568 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text'
    },
    button: {
      padding: '1.2rem 3.5rem', // Larger button
      fontSize: '1.55rem', // Larger text
      fontWeight: 'bold',
      color: '#FFFFFF',
      background: 'linear-gradient(to right, #00F908 0%, #018C1F 100%)',
      border: '1px solid #ffffff',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      boxShadow: '0 4px 6px rgba(1, 140, 31, 0.2)', // Reduced shadow
     // letterSpacing: '0.05em',
      textTransform: 'uppercase',
     // marginTop: '2rem'
      position: 'relative',
      bottom: '70px',
      height: '95px', // Even larger logo
      width: 'auto',
    },
    buttonHover: {
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 8px rgba(1, 140, 31, 0.3)' // Subtle shadow increase on hover
    },
    buttonActive: {
      transform: 'translateY(0) scale(0.98)'
    }
  };

  const keyframes = `
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `; // Removed float keyframe

  const [buttonHover, setButtonHover] = React.useState(false);
  const [buttonActive, setButtonActive] = React.useState(false);

  const handleGetStarted = () => {
    navigate('/login');
  };

  return (
    <>
      <style>{keyframes}</style>
      <div style={styles.container}>
        <div style={styles.ellipse}>
          <div style={styles.logoContainer}>
            <img 
              src={alogo}
              alt="SwiftReach Logo" 
              style={styles.logo}
            />
          </div>

          <h1 style={styles.tagline}>
            Respond with Speed, Care with Compassion.
          </h1>

          <button
            style={{
              ...styles.button,
              ...(buttonHover ? styles.buttonHover : {}),
              ...(buttonActive ? styles.buttonActive : {})
            }}
            onMouseEnter={() => setButtonHover(true)}
            onMouseLeave={() => setButtonHover(false)}
            onMouseDown={() => setButtonActive(true)}
            onMouseUp={() => setButtonActive(false)}
            onClick={handleGetStarted}
          >
            GET STARTED
          </button>
        </div>
      </div>
    </>
  );
};

export default Landing;
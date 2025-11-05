// src/components/SearchBar.js
// =========================

import React, { useState } from 'react';

const SearchBar = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchTerm);
    }
  };

  const styles = {
    searchContainer: {
      marginBottom: '20px'
    },
    searchForm: {
      display: 'flex',
      alignItems: 'center',
      position: 'relative'
    },
    iconWrapper: {
      position: 'absolute',
      left: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      display: 'flex',
      alignItems: 'center',
      pointerEvents: 'none',
      color: '#aaa'
    },
    searchInput: {
      flex: 1,
      padding: '10px 15px 10px 40px', // left padding for icon
      borderRadius: '8px',
      border: '1px solid #ddd',
      fontSize: '16px',
      outline: 'none'
    }
  };

  return (
    <div style={styles.searchContainer}>
      <form style={styles.searchForm} onSubmit={handleSearch}>
        <span style={styles.iconWrapper}>
          {/* Simple search SVG icon */}
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <circle cx="9" cy="9" r="7" stroke="#aaa" strokeWidth="2"/>
            <line x1="14.4142" y1="14" x2="18" y2="17.5858" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </span>
        <input
          type="text"
          placeholder="Search reports..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              handleSearch(e);
            }
          }}
        />
        {/* Removed search button */}
      </form>
    </div>
  );
};

export default SearchBar;

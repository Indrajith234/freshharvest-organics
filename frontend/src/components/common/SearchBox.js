import React, { useState } from 'react';

const SearchBox = ({ 
  onSearch, 
  placeholder = "Search products...", 
  delay = 300,
  className = "" 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [timeoutId, setTimeoutId] = useState(null);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    // Clear existing timeout
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    // Set new timeout for delayed search
    if (onSearch) {
      const newTimeoutId = setTimeout(() => {
        onSearch(value);
      }, delay);
      setTimeoutId(newTimeoutId);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    if (onSearch) {
      onSearch(searchTerm);
    }
  };

  const handleClear = () => {
    setSearchTerm('');
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    if (onSearch) {
      onSearch('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`d-flex gap-1 ${className}`}>
      <div style={{ position: 'relative', flex: 1 }}>
        <input
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          className="form-control"
          placeholder={placeholder}
          style={{ paddingRight: searchTerm ? '2.5rem' : '1rem' }}
        />
        {searchTerm && (
          <button
            type="button"
            onClick={handleClear}
            style={{
              position: 'absolute',
              right: '0.5rem',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              fontSize: '1.2rem',
              cursor: 'pointer',
              color: '#666'
            }}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>
      <button type="submit" className="btn btn-primary">
        🔍 Search
      </button>
    </form>
  );
};

export default SearchBox;
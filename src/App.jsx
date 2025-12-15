import React, { useState, useEffect } from 'react';

function App() {
  const [backendStatus, setBackendStatus] = useState('Checking...');

  useEffect(() => {
    // Test backend connection
    fetch('http://localhost:5000/api')
      .then(res => res.json())
      .then(data => {
        setBackendStatus(`✅ Connected: ${data.message}`);
      })
      .catch(err => {
        setBackendStatus('❌ Error: ' + err.message);
      });
  }, []);

  return (
    <div style={styles.container}>
      <h1>🏠 SMART HOME DASHBOARD</h1>
      <div style={styles.card}>
        <h2>Frontend Status</h2>
        <p>✅ Running on: http://localhost:3000</p>
      </div>
      <div style={styles.card}>
        <h2>Backend Status</h2>
        <p>{backendStatus}</p>
        <p>API: http://localhost:5000/api</p>
      </div>
      <button 
        onClick={() => alert('Smart Home System is Working!')}
        style={styles.button}
      >
        Test System
      </button>
    </div>
  );
}

const styles = {
  container: {
    padding: '40px',
    fontFamily: 'Arial, sans-serif',
    maxWidth: '800px',
    margin: '0 auto'
  },
  card: {
    background: '#f5f5f5',
    padding: '20px',
    borderRadius: '10px',
    margin: '20px 0',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
  },
  button: {
    background: '#4CAF50',
    color: 'white',
    padding: '15px 30px',
    border: 'none',
    borderRadius: '5px',
    fontSize: '16px',
    cursor: 'pointer',
    marginTop: '20px'
  }
};

export default App;
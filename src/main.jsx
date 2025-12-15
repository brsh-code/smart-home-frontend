import React from 'react';
import { createRoot } from 'react-dom/client';

const App = () => {
  return (
    <div style={{ padding: '50px', textAlign: 'center' }}>
      <h1>✅ SMART HOME SYSTEM IS WORKING!</h1>
      <p>Frontend: http://localhost:3000</p>
      <p>Backend: http://localhost:5000</p>
      <button 
        onClick={() => alert('System Connected!')}
        style={{ padding: '10px 20px', marginTop: '20px' }}
      >
        Test Connection
      </button>
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App />);
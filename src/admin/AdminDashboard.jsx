
import { useState } from 'react';
import ProductManagement from './ProductManagement';
import AdminOrderManagement from './AdminOrderManagement';
import AdminCustomerManagement from './AdminCustomerManagement';

export default function AdminDashboard({ onLogout }) {
  const [activePage, setActivePage] = useState('Dashboard');

  const menu = [
    { name: 'Dashboard', icon: '📊' },
    { name: 'Products', icon: '📦' },
    { name: 'Orders', icon: '🛒' },
    { name: 'Customers', icon: '👥' }
  ];

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: '#f4f6fa'
    }}>

      <aside style={{
        width: '230px',
        background: '#172033',
        color: 'white',
        padding: '25px 15px',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0
      }}>
        <h2>Admin Panel</h2>

        <p style={{ color: '#aaa', fontSize: '12px' }}>
          E-Commerce Management
        </p>

        <div style={{ marginTop: '30px' }}>
          {menu.map(item => (
            <button
              key={item.name}
              onClick={() => setActivePage(item.name)}
              style={{
                display: 'block',
                width: '100%',
                padding: '14px',
                marginBottom: '10px',
                border: 'none',
                borderRadius: '7px',
                textAlign: 'left',
                cursor: 'pointer',
                color: 'white',
                background:
                  activePage === item.name
                    ? '#354b70'
                    : 'transparent'
              }}
            >
              {item.icon} &nbsp; {item.name}
            </button>
          ))}
        </div>

        <button
          onClick={onLogout}
          style={{
            marginTop: 'auto',
            padding: '13px',
            border: 'none',
            background: '#a83232',
            color: 'white',
            borderRadius: '7px',
            cursor: 'pointer'
          }}
        >
          🚪 Logout
        </button>
      </aside>

      <main style={{
        flex: 1,
        padding: '25px',
        minWidth: 0,
        overflowX: 'auto'
      }}>

        {activePage === 'Dashboard' && (
          <>
            <h2>Dashboard</h2>
            <h3>Welcome to Admin Dashboard</h3>
            <p>Manage your e-commerce application.</p>

            <div style={{
              display: 'flex',
              gap: '20px',
              flexWrap: 'wrap',
              marginTop: '25px'
            }}>
              {menu.slice(1).map(item => (
                <div
                  key={item.name}
                  onClick={() => setActivePage(item.name)}
                  style={{
                    background: 'white',
                    padding: '25px',
                    borderRadius: '10px',
                    minWidth: '160px',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px #ddd'
                  }}
                >
                  <h1>{item.icon}</h1>
                  <h3>{item.name}</h3>
                  <p>Manage {item.name}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {activePage === 'Products' && (
          <ProductManagement />
        )}

        {activePage === 'Orders' && (
          <AdminOrderManagement />
        )}

        {activePage === 'Customers' && (
          <AdminCustomerManagement />
        )}

      </main>
    </div>
  );
}


import { useState, useEffect, useCallback } from 'react';

const API_URL = 'https://reglogbackendapp.onrender.com/api/admin/customers';

export default function AdminCustomerManagement() {

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  // GET ADMIN TOKEN
  const getToken = () => {
    return localStorage.getItem('adminToken');
  };

  // LOAD CUSTOMERS
  const fetchCustomers = useCallback(async () => {

    setLoading(true);
    setMessage('');

    const token = getToken();

    if (!token) {
      setMessage('Admin token not found. Please login again.');
      setMessageType('error');
      setLoading(false);
      return;
    }

    try {

      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(
          response.status === 403
            ? 'Access denied. Admin permission required.'
            : response.status === 401
              ? 'Session expired. Please login again.'
              : 'Failed to load customers.'
        );
      }

      const data = await response.json();

      setCustomers(Array.isArray(data) ? data : []);

    } catch (error) {

      console.error(error);
      setMessage(error.message);
      setMessageType('error');

    } finally {
      setLoading(false);
    }

  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // DELETE CUSTOMER
  const handleDeleteCustomer = async (customer) => {

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${customer.fullName}?\n\n` +
      'Their account, cart items and wishlist items will be deleted. ' +
      'Customers with existing orders cannot be deleted.'
    );

    if (!confirmDelete) return;

    const token = getToken();

    if (!token) {
      setMessage('Admin token not found. Please login again.');
      setMessageType('error');
      return;
    }

    setDeletingId(customer.id);
    setMessage('');

    try {

      const response = await fetch(`${API_URL}/${customer.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const responseText = await response.text();

      let result = {};

      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        result = { message: responseText };
      }

      if (!response.ok) {
        throw new Error(
          result.message ||
          (response.status === 409
            ? 'Cannot delete customer because existing orders were found.'
            : response.status === 403
              ? 'Access denied. Admin permission required.'
              : response.status === 401
                ? 'Session expired. Please login again.'
                : 'Customer deletion failed.')
        );
      }

      // UPDATE CUSTOMER LIST
      setCustomers(previous =>
        previous.filter(item => item.id !== customer.id)
      );

      // CLOSE DETAILS POPUP IF OPEN
      setSelectedCustomer(previous =>
        previous?.id === customer.id ? null : previous
      );

      setMessage(result.message || 'Customer deleted successfully.');
      setMessageType('success');

    } catch (error) {

      console.error('Delete customer error:', error);
      setMessage(error.message);
      setMessageType('error');

    } finally {
      setDeletingId(null);
    }
  };

  // SEARCH CUSTOMERS
  const filteredCustomers = customers.filter(customer => {

    const searchText = search.toLowerCase();

    return (
      String(customer.id).toLowerCase().includes(searchText) ||
      (customer.fullName || '').toLowerCase().includes(searchText) ||
      (customer.email || '').toLowerCase().includes(searchText) ||
      (customer.username || '').toLowerCase().includes(searchText) ||
      (customer.phoneNumber || '').toLowerCase().includes(searchText)
    );

  });

  return (

    <div style={{
      padding: '25px',
      width: '100%',
      boxSizing: 'border-box',
      color: '#333'
    }}>

      {/* PAGE HEADING */}
      <h2 style={{
        fontSize: '26px',
        fontWeight: '700',
        marginBottom: '8px'
      }}>
        Customer Management
      </h2>

      <p style={{
        color: '#777',
        marginBottom: '25px'
      }}>
        View and manage all registered customers.
      </p>

      {/* CUSTOMER COUNT */}
      <div style={{
        background: '#fff',
        padding: '20px',
        borderRadius: '10px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        marginBottom: '25px',
        maxWidth: '250px'
      }}>

        <div>Total Registered Customers</div>

        <h2 style={{
          fontSize: '30px',
          color: '#2563eb',
          margin: '8px 0 0'
        }}>
          {customers.length}
        </h2>

      </div>

      {/* SUCCESS / ERROR MESSAGE */}
      {message && (

        <div style={{
          padding: '12px 15px',
          borderRadius: '7px',
          marginBottom: '18px',
          background: messageType === 'success' ? '#dcfce7' : '#fee2e2',
          color: messageType === 'success' ? '#166534' : '#991b1b'
        }}>
          {message}
        </div>

      )}

      {/* SEARCH AND REFRESH */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap',
        marginBottom: '20px'
      }}>

        <input
          type="text"
          placeholder="Search customers..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            padding: '11px 14px',
            border: '1px solid #ddd',
            borderRadius: '7px',
            width: '280px',
            maxWidth: '100%',
            boxSizing: 'border-box'
          }}
        />

        <button
          onClick={fetchCustomers}
          disabled={loading}
          style={{
            background: '#2563eb',
            color: '#fff',
            border: 'none',
            padding: '10px 18px',
            borderRadius: '7px',
            cursor: 'pointer'
          }}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>

      </div>

      {/* CUSTOMER TABLE */}
      <div style={{
        overflowX: 'auto',
        background: '#fff',
        borderRadius: '10px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.07)'
      }}>

        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          minWidth: '800px'
        }}>

          <thead>

            <tr style={{ background: '#f5f6fa' }}>
              {['ID', 'Full Name', 'Email', 'Username', 'Phone Number', 'Actions'].map(header => (
                <th
                  key={header}
                  style={{
                    padding: '15px',
                    textAlign: 'left',
                    borderBottom: '1px solid #eee',
                    fontSize: '13px'
                  }}
                >
                  {header}
                </th>
              ))}
            </tr>

          </thead>

          <tbody>

            {loading && customers.length === 0 ? (

              <tr>
                <td colSpan="6" style={{ padding: '20px', textAlign: 'center' }}>
                  Loading customers...
                </td>
              </tr>

            ) : filteredCustomers.length === 0 ? (

              <tr>
                <td colSpan="6" style={{ padding: '20px', textAlign: 'center' }}>
                  No customers found.
                </td>
              </tr>

            ) : (

              filteredCustomers.map(customer => (

                <tr key={customer.id}>

                  <td style={{ padding: '15px', borderBottom: '1px solid #eee' }}>
                    {customer.id}
                  </td>

                  <td style={{ padding: '15px', borderBottom: '1px solid #eee' }}>
                    {customer.fullName}
                  </td>

                  <td style={{ padding: '15px', borderBottom: '1px solid #eee' }}>
                    {customer.email}
                  </td>

                  <td style={{ padding: '15px', borderBottom: '1px solid #eee' }}>
                    {customer.username}
                  </td>

                  <td style={{ padding: '15px', borderBottom: '1px solid #eee' }}>
                    {customer.phoneNumber || 'N/A'}
                  </td>

                  {/* ACTIONS */}
                  <td style={{
                    padding: '15px',
                    borderBottom: '1px solid #eee',
                    whiteSpace: 'nowrap'
                  }}>

                    <button
                      onClick={() => setSelectedCustomer(customer)}
                      style={{
                        background: '#2563eb',
                        color: '#fff',
                        border: 'none',
                        padding: '8px 12px',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        marginRight: '8px'
                      }}
                    >
                      View Details
                    </button>

                    <button
                      onClick={() => handleDeleteCustomer(customer)}
                      disabled={deletingId === customer.id}
                      style={{
                        background: '#dc2626',
                        color: '#fff',
                        border: 'none',
                        padding: '8px 12px',
                        borderRadius: '5px',
                        cursor: deletingId === customer.id ? 'not-allowed' : 'pointer',
                        opacity: deletingId === customer.id ? 0.6 : 1
                      }}
                    >
                      {deletingId === customer.id ? 'Deleting...' : 'Delete'}
                    </button>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

      {/* VIEW CUSTOMER DETAILS POPUP */}
      {selectedCustomer && (

        <div
          onClick={() => setSelectedCustomer(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '15px'
          }}
        >

          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#fff',
              padding: '25px',
              borderRadius: '12px',
              width: '400px',
              maxWidth: '100%',
              boxSizing: 'border-box'
            }}
          >

            <h3>Customer Details</h3>

            <p><strong>Customer ID:</strong> {selectedCustomer.id}</p>
            <p><strong>Full Name:</strong> {selectedCustomer.fullName}</p>
            <p><strong>Email:</strong> {selectedCustomer.email}</p>
            <p><strong>Username:</strong> {selectedCustomer.username}</p>
            <p><strong>Phone Number:</strong> {selectedCustomer.phoneNumber || 'N/A'}</p>

            <button
              onClick={() => setSelectedCustomer(null)}
              style={{
                background: '#2563eb',
                color: '#fff',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '6px',
                cursor: 'pointer',
                marginTop: '10px'
              }}
            >
              Close
            </button>

          </div>

        </div>

      )}

    </div>

  );

}

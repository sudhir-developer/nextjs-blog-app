/**
 * Client-side utilities for admin authentication
 */

// Check if user is logged in as admin
export const isAdminLoggedIn = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const adminToken = localStorage.getItem('adminToken');
  return !!adminToken;
};

// Get admin data from localStorage
export const getAdminData = () => {
  if (typeof window === 'undefined') return null;
  
  try {
    const adminData = localStorage.getItem('adminData');
    return adminData ? JSON.parse(adminData) : null;
  } catch (error) {
    console.error('Error parsing admin data:', error);
    return null;
  }
};

// Get admin token
export const getAdminToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('adminToken');
};

// Admin logout
export const adminLogout = () => {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminData');
  
  // Dispatch event to trigger UI updates
  window.dispatchEvent(new Event('storage'));
};

// Verify admin token validity with server
export const verifyAdminToken = async (): Promise<boolean> => {
  try {
    const token = getAdminToken();
    if (!token) return false;
    
    const response = await fetch('/api/admin/verify', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    return response.ok;
  } catch (error) {
    console.error('Error verifying admin token:', error);
    return false;
  }
}; 
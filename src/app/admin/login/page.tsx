'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Container,
  Paper,
  Snackbar,
  Alert,
  Link,
} from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useRouter } from 'next/navigation';
import { isAdminLoggedIn } from '@/lib/adminAuth';

export default function AdminLoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({
    email: '',
    password: '',
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });
  
  // Check if user is already logged in
  useEffect(() => {
    const checkUserStatus = async () => {
      // Check if regular user is logged in first (immediate redirect)
      const regularToken = localStorage.getItem('token');
      if (regularToken) {
        // Regular user is logged in, redirect to home immediately
        router.push('/');
        return;
      }
      
      // Check if admin is already logged in
      if (isAdminLoggedIn()) {
        router.push('/admin');
        return;
      }
    };

    checkUserStatus();
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      email: '',
      password: '',
    };

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        // Store the admin token in localStorage
        localStorage.setItem('adminToken', data.token);
        
        // Store admin data in localStorage
        if (data.user) {
          localStorage.setItem('adminData', JSON.stringify({
            firstName: data.user.firstName,
            lastName: data.user.lastName,
            email: data.user.email,
            isAdmin: true
          }));
        }
        
        // Dispatch a storage event to trigger any header/UI updates
        window.dispatchEvent(new Event('storage'));
        
        setSnackbar({
          open: true,
          message: 'Admin login successful!',
          severity: 'success',
        });
        
        // Wait for 2 seconds before redirecting to admin dashboard
        setTimeout(() => {
          router.push('/admin');
        }, 2000);
      } else {
        setSnackbar({
          open: true,
          message: data.message || 'Admin login failed',
          severity: 'error',
        });
      }
    } catch (error) {
      console.error('Admin login error:', error);
      setSnackbar({
        open: true,
        message: 'An error occurred during admin login',
        severity: 'error',
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  return (
    <Container component="main" maxWidth="sm">
      <Paper 
        elevation={3} 
        sx={{ 
          p: 4, 
          mt: 8, 
          borderTop: '5px solid #de0266'
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <AdminPanelSettingsIcon sx={{ fontSize: '3rem', color: '#de0266' }} />
          <Typography component="h1" variant="h4" sx={{ fontWeight: 'bold' }}>
            Admin Login
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Secure access for administrators only
          </Typography>
        </Box>
        
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Admin Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email}
            sx={{ mb: 2 }}
          />
          
          <TextField
            fullWidth
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            error={!!errors.password}
            helperText={errors.password}
            sx={{ mb: 3 }}
          />
          
          <Button
            type="submit"
            fullWidth
            style={{color:'#fff', backgroundColor:'#de0266'}}
            variant="contained"
            sx={{ 
              py: 1.5, 
              mb: 2, 
              fontWeight: 'bold', 
              fontSize: '1rem',
              textTransform: 'none'
            }}
          >
            Sign In to Admin Panel
          </Button>
          
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Link href="/" variant="body2">
              Return to homepage
            </Link>
          </Box>
        </Box>
      </Paper>
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
} 
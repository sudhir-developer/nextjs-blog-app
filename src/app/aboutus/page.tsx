'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Container, Typography, Box, Grid, Snackbar, Alert, FormControl, TextField, Button } from '@mui/material';


export default function AboutUsPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ firstName: string; email: string } | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      try {
        // Decode the token to get user info
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        const userData = JSON.parse(jsonPayload);
        // Extract first name from full name or use email prefix
        let firstName = 'User';
        if (userData.name) {
          firstName = userData.name.split(' ')[0];
        } else if (userData.firstName) {
          firstName = userData.firstName;
        } else if (userData.email) {
          firstName = userData.email.split('@')[0];
        }

        setUser({
          firstName: firstName,
          email: userData.email || ''
        });
      } catch (error) {
        console.error('Error decoding token:', error);
        setIsLoggedIn(false);
      }
    }
  }, [router]);


  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    acknowledgement: false
  });
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    acknowledgement: ''
  });
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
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
      name: '',
      email: '',
      phone: '',
      message: '',
      acknowledgement: ''
    };

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
      isValid = false;
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required ex. example@gmail.com';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
      isValid = false;
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
      isValid = false;
    } else if (!/^\d{10}$/.test(formData.phone.replace(/[^0-9]/g, ''))) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
      isValid = false;
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
      isValid = false;
    }

    if (!formData.acknowledgement) {
      newErrors.acknowledgement = 'You must acknowledge the privacy policy';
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

    setLoading(true);

    try {
      const response = await fetch('/api/aboutus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSnackbar({
          open: true,
          message: 'Thank you for your message! We will get back to you soon.',
          severity: 'success',
        });
        // Reset form data
        setFormData({
          name: '',
          email: '',
          phone: '',
          message: '',
          acknowledgement: false
        });
      } else {
        setSnackbar({
          open: true,
          message: data.message || 'Failed to send message. Please try again later.',
          severity: 'error',
        });
      }
    } catch (error) {
      console.error('Contact submission error:', error);
      setSnackbar({
        open: true,
        message: 'An error occurred while sending your message. Please try again later.',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  return (
    <>
      <Container maxWidth="lg">
        <Box sx={{ my: 6 }}>
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
              About Wyzard
            </Typography>
            {isLoggedIn && user ? (
              <Typography variant="h5" color="primary" gutterBottom>
                Hello, {user.firstName}!
              </Typography>
            ) : (
              <Typography variant="h5" color="primary" gutterBottom>
                Welcome to our story
              </Typography>
            )}
          </Box>
        </Box>

        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid size={12}>
                  <TextField
                    fullWidth
                    label="Name"
                    variant="outlined"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    error={!!errors.name}
                    helperText={errors.name}
                  />
                </Grid>
                <Grid size={12}>
                  <TextField
                    fullWidth
                    label="Email"
                    variant="outlined"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    error={!!errors.email}
                    helperText={errors.email}
                  />
                </Grid>
                <Grid size={12}>
                  <TextField
                    fullWidth
                    label="Mobile Number"
                    variant="outlined"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    error={!!errors.phone}
                    helperText={errors.phone}
                  />
                </Grid>
                <Grid size={12}>
                  <TextField
                    fullWidth
                    label="Message"
                    variant="outlined"
                    multiline
                    rows={4}
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    error={!!errors.message}
                    helperText={errors.message}
                  />
                </Grid>
                <Grid size={12}>
                  <FormControl fullWidth error={!!errors.acknowledgement}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <input
                        type="checkbox"
                        id="acknowledgement"
                        name="acknowledgement"
                        checked={formData.acknowledgement}
                        onChange={handleChange}
                        style={{ cursor: 'pointer' }}
                      />
                      <Typography variant="body2" component="label" htmlFor="acknowledgement" sx={{ cursor: 'pointer' }}>
                        I acknowledge that my information will be used as per the <a href="/privacy-policy" style={{ color: 'blue', textDecoration: 'underline' }}>privacy policy</a>
                      </Typography>
                    </Box>
                    {errors.acknowledgement && (
                      <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 3 }}>
                        {errors.acknowledgement}
                      </Typography>
                    )}
                  </FormControl>
                </Grid>
                <Grid size={12}>
                  <Button
                    type="submit"
                    fullWidth
                    color="error"
                    variant="contained"
                    sx={{ mt: 0, fontWeight: 'bold', fontSize: '1.2rem' }}
                    disabled={loading}
                  >
                    {loading ? 'Submitting...' : 'Submit'}
                  </Button>
                </Grid>
                <Grid size={12}>
                  <Snackbar
                    open={snackbar.open}
                    autoHideDuration={6000}
                    onClose={handleCloseSnackbar}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                  >
                    <Alert
                      onClose={handleCloseSnackbar}
                      severity={snackbar.severity}
                      variant="filled"
                      sx={{ width: '100%' }}
                    >
                      {snackbar.message}
                    </Alert>
                  </Snackbar>
                </Grid>
              </Grid>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="h4" component="h2" gutterBottom fontWeight="bold">
              
            </Typography>
          </Grid>
        </Grid>
      </Container>
    </>
  );
} 
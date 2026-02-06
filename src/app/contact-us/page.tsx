'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Container,
    Typography,
    Box,
    TextField,
    Grid,
    Button,
    FormControl,
    Snackbar,
    Alert
} from '@mui/material';
import styled from '@emotion/styled';

const Div = styled.div`
 .contactus_page{
  
 }

`;

export default function ContactUs() {
    const router = useRouter();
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
            const response = await fetch('/api/contact', {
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
        <Div>
            <div className='contactus_page'>
                <Box
                    sx={{
                        backgroundImage: 'url("/contact-banner.jpg")',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        height: '300px',
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        mb: 4,
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: 'rgb(45 20 94)',
                        }
                    }}
                >
                    <Box sx={{ position: 'relative', textAlign: 'center', color: 'white', px: 2 }}>
                        <Typography variant="h2" component="h1" className='contact_heading'
                            sx={{
                                fontWeight: 700,
                                mb: 2,
                                fontSize: { xs: '2rem', md: '3.5rem' }
                            }}
                        >
                            Contact Us
                        </Typography>
                        <Typography variant="h6" className='getin'
                            sx={{
                                maxWidth: '800px',
                                mx: 'auto',
                                fontSize: { xs: '1rem', md: '1.25rem' }
                            }}
                        >
                            Let's get in touch
                        </Typography>
                    </Box>
                </Box>

                <Container maxWidth="lg">
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 0, my: 4 }}>
                        <Box sx={{
                            flex: 1,
                            p: 0,
                            backgroundColor: '#f5f5f5',
                            borderTopLeftRadius: { xs: '8px', md: '8px' },
                            borderTopRightRadius: { xs: '8px', md: '0' },
                            borderBottomLeftRadius: { xs: '0', md: '8px' },
                            borderBottomRightRadius: { xs: '0', md: '0' },
                            boxShadow: 1,
                            height: { xs: '300px', md: 'auto' },
                            minHeight: { md: '500px' }
                        }}>
                            <Box sx={{ height: '100%', width: '100%', position: 'relative' }}>
                               
                                <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d112178.64480204455!2d77.40182545!3d28.5222018!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce5a43173357b%3A0x37ffce30c87cc03f!2sNoida%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1770372380881!5m2!1sen!2sin"
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: '100%',
                                        border: 0,
                                        borderRadius: '8px 0 0 8px'
                                    }}
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                />
                            </Box>
                        </Box>

                        <Box sx={{
                            flex: 1,
                            p: 4,
                            backgroundColor: '#f5f5f5',
                            borderTopLeftRadius: { xs: '0', md: '0' },
                            borderTopRightRadius: { xs: '0', md: '8px' },
                            borderBottomLeftRadius: { xs: '8px', md: '0' },
                            borderBottomRightRadius: { xs: '8px', md: '8px' },
                            boxShadow: 1
                        }}>
                            <Typography variant="h5" gutterBottom>
                                Tell us how we can help
                            </Typography>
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
                                                    I acknowledge that my information will be used as per the privacy policy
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
                                </Grid>
                            </Box>
                        </Box>
                    </Box>

                    <Box sx={{ mt: 8, mb: 4 }}>
                        <Grid container spacing={4}>
                            <Grid size={4}>
                                <Box className='emailbox bluebg1'>
                                    <div>
                                        <Box className="emailiconbox">
                                            <Box component="img" src="/emailmessage.png" alt="Email Icon" />
                                        </Box>
                                    </div>
                                    <div>
                                        <Typography variant="body1" gutterBottom>
                                            Email us at:
                                        </Typography>
                                        <a href="mailto:info@gmail.com">info@gmail.com</a>
                                    </div>
                                </Box>
                            </Grid>
                            <Grid size={4}>
                                <Box className='emailbox bluebg2'>
                                    <div>
                                        <Box className="emailiconbox">
                                            <Box component="img" src="/cntp.png" alt="Phone Icon" />
                                        </Box>
                                    </div>
                                    <div>
                                        <Typography variant="body1" gutterBottom>
                                            Phone Number:
                                        </Typography>
                                        <a href="tel:+910000000000">+91 000 000 0000</a>
                                    </div>
                                </Box>
                            </Grid>
                            <Grid size={4}>
                                <Box className='emailbox bluebg3'>
                                    <div>
                                        <Box className="emailiconbox">
                                            <Box component="img" src="/addressicon.png" alt="Address Icon" />
                                        </Box>
                                    </div>
                                    <div>
                                        <Typography variant="body1" gutterBottom>
                                            Address:
                                        </Typography>
                                        <Typography component="span" className='adressss' variant="body2">
                                            448, Enkey Tower, Gurugram, Haryana - 000000.
                                        </Typography>
                                    </div>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                </Container>
                
                {/* Success/Error Notification */}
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
            </div>
        </Div>
    );
}
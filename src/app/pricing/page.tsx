'use client';

import { useRouter } from 'next/navigation';
import { Container, Typography, Box, Slider, TextField, Checkbox,FormControl,Snackbar, Alert, FormControlLabel, Button, Paper, Switch, Grid } from '@mui/material';
import { useState } from 'react';
import { useEffect } from 'react';
export default function PricingPage() {
    const router = useRouter();
    const [emails, setEmails] = useState(340);
    const [conversations, setConversations] = useState(340);
    const [visitors, setVisitors] = useState([]);
    const [leadScoring, setLeadScoring] = useState(false);
    const [customIntegrations, setCustomIntegrations] = useState(false);

    const emailCostPerUnit = 2;
    const conversationCostPerUnit = 0.1;

    const emailCost = emails * emailCostPerUnit;
    const conversationCost = conversations * conversationCostPerUnit;

    const visitorOptions = [
        { value: 5, label: 'Upto 5 ($100/pm)', cost: 100 },
        { value: 10, label: 'Upto 10 ($200/pm)', cost: 200 },
        { value: 11, label: '> 10 ($500/pm)', cost: 500 },
    ];

    const visitorCost = visitors.reduce((acc, val) => {
        const option = visitorOptions.find((opt) => opt.value === val);
        return acc + (option ? option.cost : 0);
    }, 0);

    const leadScoreCost = leadScoring ? 100 : 0;
    const integrationCost = customIntegrations ? 200 : 0;

    const total = emailCost + conversationCost + visitorCost + leadScoreCost + integrationCost;

    const handleVisitorChange = (value: number) => {
        setVisitors((prev: number[]) =>
            prev.includes(value) ? prev.filter((v: number) => v !== value) : [...prev, value]
        );
    };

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
        const response = await fetch('/api/pricing', {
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
                <Box sx={{ mb: 6 }}>
                    <Typography variant="h3" component="h1" sx={{textAlign: 'center'}} gutterBottom fontWeight="bold">
                        Pricing
                    </Typography>

                    <Box display="flex" flexWrap="wrap" p={4} gap={1} bgcolor="#121212" color="white">
                        <Box flex={1} minWidth={300} maxWidth={500}>
                            <Typography variant="h4" gutterBottom>Simulate Your Cost</Typography>

                            <Box mb={3}>
                              <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" p={0} gap={1}>
                                <Typography gutterBottom>Number of emails</Typography>
                                <Typography className='breakdown' variant="body2">Email Cost: ${emailCost.toFixed(2)}</Typography>
                                <Typography gutterBottom>
                                <TextField
                                    type="number"
                                    value={emails}
                                    onChange={(e) => setEmails(Number(e.target.value))}
                                    variant="outlined"
                                    size="small"
                                    sx={{ mt: 1, width: '100px',height:'42px', border:'1px solid #2d2d2d', borderRadius:'5px', input: { color: 'white' } }}
                                    InputProps={{ style: { color: 'white' } }}
                                />
                                </Typography>
                               
                                </Box>
                                <Slider  value={emails} onChange={(e, v) => setEmails(v)} min={0} max={1000}  sx={{width:'100%', height:'12px', '& .MuiSlider-thumb': { height: 24, width: 24, backgroundColor:'#fff' }, '& .MuiSlider-track': { height: 12, border:'0', background: 'linear-gradient(to right, rgb(117, 87, 237) 100%, rgb(117, 87, 237) 100%)',boxShadow: '0px 1px 0px 0px rgba(255, 255, 255, 0.30), 0px 2px 3px 0px rgb(255 255 255 / 50%) inset', }}}/>
                                
                            </Box>

                            <Box mb={3}>
                            <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" sx={{p:0}} gap={1}>
                                <Typography gutterBottom>Number of conversations</Typography>
                                <Typography className='breakdown' variant="body2">Conversation Cost: ${conversationCost.toFixed(2)}</Typography>
                                <TextField
                                    type="number"
                                    value={conversations}
                                    onChange={(e) => setConversations(Number(e.target.value))}
                                    variant="outlined"
                                    size="small"
                                    sx={{ mt: 1, width: '100px',height:'42px', border:'1px solid #2d2d2d', borderRadius:'5px',  input: { color: 'white' } }}
                                    InputProps={{ style: { color: 'white' } }}
                                />
                                </Box>
                                <Slider  value={conversations} onChange={(e, v) => setConversations(v)} min={0} max={1000} sx={{width:'100%', height:'12px', '& .MuiSlider-thumb': { height: 24, width: 24, backgroundColor:'#fff' }, '& .MuiSlider-track': { height: 12,border:'0', background: 'linear-gradient(to right, rgb(117, 87, 237) 100%, rgb(117, 87, 237) 100%, rgb(44, 46, 47) 100%, rgb(64, 65, 66) 100%)',boxShadow: '0px 1px 0px 0px rgba(255, 255, 255, 0.30), 0px 2px 3px 0px rgb(255 255 255 / 50%) inset', }}}/>
                                
                            </Box>

                            <Box mb={3}>
                                <Typography gutterBottom>Concurrent website visitors engaged</Typography>
                                {visitorOptions.map((option: { value: number, label: string, cost: number }) => (
                                    <FormControlLabel
                                        key={option.value}
                                        control={
                                            <Checkbox
                                                checked={visitors.includes(option.value)}
                                                onChange={() => handleVisitorChange(option.value)}
                                            />
                                           
                                        }
                                        label={option.label}
                                    />
                                ))}
                            </Box>

                            <Box mb={2}>
                            <FormControlLabel
            control={
              <Switch
                checked={leadScoring}
                onChange={() => setLeadScoring(!leadScoring)}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': {
                    color: '#05a38e',
                    '& + .MuiSwitch-track': {
                      backgroundColor: '#02b197',
                    },
                  },
                  '& .MuiSwitch-track': {
                    backgroundColor: '#898989',
                  },
                }}
              />
            }
            label="Dynamic Lead Scoring mechanism ($100/pm)"
          />
                                
                            </Box>

                            <Box mb={2}>
                            <FormControlLabel
            control={
              <Switch
                checked={customIntegrations}
                onChange={() => setCustomIntegrations(!customIntegrations)}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': {
                    color: '#05a38e',
                    '& + .MuiSwitch-track': {
                      backgroundColor: '#02b197',
                    },
                  },
                  '& .MuiSwitch-track': {
                    backgroundColor: '#898989',
                  },
                }}
              />
            }
            label="Custom Integrations ($200/pm)"
          />
                            </Box>
                        </Box>

                        <Paper elevation={6} sx={{ bgcolor: 'black', p: 4, borderRadius: 4, minWidth: 300, textAlign: 'center' }}>
                            <Typography variant="h6" color="gray">Estimated total</Typography>
                            <Typography variant="body2" color="gray" gutterBottom>for one month</Typography>
                            <Typography variant="h3" sx={{ background: 'linear-gradient(to right, #a855f7, #38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', mb: 3 }}>
                                ${total.toFixed(2)}
                            </Typography>
                           
                        </Paper>
                    </Box>

                </Box>
            </Box>
        </Container>
         <Container maxWidth="lg">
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
       </Container>
       </>
    );
} 
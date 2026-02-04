'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Button,
  Card,
  CardContent,
  CardActions,
  CircularProgress,
  Alert
} from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import ArticleIcon from '@mui/icons-material/Article';
import MessageIcon from '@mui/icons-material/Message';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

import { getAdminData, adminLogout } from '@/lib/adminAuth';

export default function AdminDashboard() {
  const router = useRouter();
  const [adminData, setAdminData] = useState<any>(null);
  
  useEffect(() => {
    // Just get admin data, authentication is handled by layout
    setAdminData(getAdminData());
  }, []);

  const handleLogout = () => {
    adminLogout();
    router.push('/admin/login');
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AdminPanelSettingsIcon sx={{ fontSize: '2.5rem', color: '#de0266', mr: 2 }} />
            <Typography variant="h4" component="h1" fontWeight="bold">
              Admin Dashboard
            </Typography>
          </Box>
          
          <Box>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              Welcome, {adminData?.firstName || 'Admin Dashboard'}
            </Typography>
            <Button 
              variant="outlined" 
              sx={{ color: '#de0266' }}
              size="small"
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PeopleIcon sx={{ color: '#de0266', mr: 1 }} />
                  <Typography variant="h6">User Management</Typography>
                </Box>
                <Typography variant="body2" color="text.error">
                  Manage user accounts, permissions, and roles
                </Typography>
              </CardContent>
              <CardActions>
                <Button size="small" variant='contained' sx={{ color: '#fff', backgroundColor: '#de0266', textTransform: 'capitalize' }} onClick={() => router.push('/admin/users')}>
                  Manage Users
                </Button>
              </CardActions>
            </Card>
          </Grid>
      
          
         
        </Grid>
      </Box>
    </Container>
  );
} 
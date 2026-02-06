'use client';

import React, { useState, useEffect } from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  IconButton, 
  Drawer, 
  List, 
  ListItem, 
  Container,
  Box, 
  ListItemIcon, 
  ListItemText,
  useMediaQuery,
  useTheme,
  Divider,
  Avatar,
  Menu,
  MenuItem,
  Chip
} from '@mui/material';
import Link from 'next/link';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import HomeIcon from '@mui/icons-material/Home';
import ArticleIcon from '@mui/icons-material/Article';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import AddIcon from '@mui/icons-material/Add';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useRouter } from 'next/navigation';
import { isAdminLoggedIn, getAdminData, adminLogout } from '@/lib/adminAuth';

export default function Header() {
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  
  // Profile dropdown state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  
  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    // Check authentication status
    const checkAuth = () => {
      // Check regular user authentication
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('userData');
      
      // Check admin authentication
      const adminToken = localStorage.getItem('adminToken');
      const adminData = localStorage.getItem('adminData');
      
      // Set admin status if admin is logged in
      const adminLoggedIn = !!adminToken && adminToken.trim() !== '';
      setIsAdmin(adminLoggedIn);
      
      // Set logged in if either regular user or admin is logged in
      setIsLoggedIn(!!token && token.trim() !== '' || adminLoggedIn);
      
      // Set user data based on who is logged in
      if (adminLoggedIn && adminData) {
        try {
          const admin = JSON.parse(adminData);
          setUserName(admin.firstName ? `${admin.firstName} ${admin.lastName || ''}` : 'Admin');
          setUserEmail(admin.email || '');
        } catch (e) {
          console.error('Error parsing admin data:', e);
          setUserName('Admin');
          setUserEmail('');
        }
      } else if (userData) {
        try {
          const user = JSON.parse(userData);
          setUserName(user.firstName ? `${user.firstName} ${user.lastName || ''}` : 'User');
          setUserEmail(user.email || '');
        } catch (e) {
          console.error('Error parsing user data:', e);
          setUserName('User');
          setUserEmail('');
        }
      }
    };
    checkAuth();
    const handleStorageChange = () => {
      checkAuth();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    
    window.dispatchEvent(new Event('storage'));
    setIsLoggedIn(false);
    setIsAdmin(false);
    setDrawerOpen(false);
    setAnchorEl(null);
    
    // Redirect to homepage after logout
    router.push('/');
  };

  const handleNavigation = (path: string) => {
    router.push(path);
    setDrawerOpen(false);
  };

  return (
    <>
      <AppBar 
        position="fixed" 
        sx={{ 
          zIndex: theme.zIndex.drawer + 1,
          background: 'linear-gradient(to right, #000000, #333333)',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}
      >
        <Container maxWidth="lg" className='padding_mobile'>
        <Toolbar>
          <Link
            href="/"
            style={{
              textDecoration: 'none',
              color: 'white',
              flexGrow: 1,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Typography 
              variant="h6" 
              component="div" 
              sx={{ 
                display: 'flex', 
                alignItems: 'center',
                '&:hover': { opacity: 0.8 }
              }}
            >
              {/* <Box component="img" src="/w-logo.svg" alt="Wyzard Logo" sx={{ height: 32, mr: 1 }} /> */}
              Logo
            </Typography>
          </Link>
          
          {/* Desktop Navigation */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2 }}>
            <Link 
              href="/"
              style={{ 
                textDecoration: 'none',
                color: 'white',
                padding: '6px 8px',
                borderRadius: '4px',
                display: 'inline-block',
              }}
              className="nav-link"
            >
              <Box sx={{ '&:hover': { opacity: 0.8 } }}>Home</Box>
            </Link>
            <Link 
              href="/aboutus"
              style={{ 
                textDecoration: 'none',
                color: 'white',
                padding: '6px 8px',
                borderRadius: '4px',
                display: 'inline-block',
              }}
              className="nav-link"
            >
              <Box sx={{ '&:hover': { opacity: 0.8 } }}>About Us</Box>
            </Link>
            <Link 
              href="/pricing"
              style={{ 
                textDecoration: 'none',
                color: 'white',
                padding: '6px 8px',
                borderRadius: '4px',
                display: 'inline-block',
              }}
              className="nav-link"
            >
              <Box sx={{ '&:hover': { opacity: 0.8 } }}>Pricing</Box>
            </Link>
            <Link 
                  href="/contact-us"
                  style={{ 
                    textDecoration: 'none',
                    color: 'white',
                    padding: '6px 8px',
                    borderRadius: '4px',
                    display: 'inline-block',
                  }}
                  className="nav-link"
                >
                  <Box sx={{ '&:hover': { opacity: 0.8 } }}>Contact Us</Box>
                </Link>
            <Link 
              href="/blog"
              style={{ 
                textDecoration: 'none',
                color: 'white',
                padding: '6px 8px',
                borderRadius: '4px',
                display: 'inline-block',
              }}
              className="nav-link"
            >
              <Box sx={{ '&:hover': { opacity: 0.8 } }}>Blog</Box>
            </Link>
            
            {isLoggedIn ? (
              <>
               
                <Box 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    cursor: 'pointer',
                    '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
                    borderRadius: 1,
                    px: 1,
                  }}
                  onClick={handleProfileMenuOpen}
                  aria-controls={open ? 'profile-menu' : undefined}
                  aria-haspopup="true"
                  aria-expanded={open ? 'true' : undefined}
                >
                  <Avatar 
                    sx={{ 
                      width: 32, 
                      height: 32,
                      bgcolor: isAdmin ? 'secondary.main' : 'primary.main',
                      fontSize: '0.875rem',
                      fontWeight: 'bold',
                    }}
                  >
                    {isAdmin ? 'A' : userName.charAt(0)}
                  </Avatar>
                  <Typography sx={{ ml: 1, color: 'white' }}>
                    {userName}
                  </Typography>
                  {isAdmin && (
                    <Chip
                      size="small"
                      label="Admin"
                      color="secondary"
                      sx={{ ml: 1, height: 20, fontSize: '0.625rem' }}
                    />
                  )}
                  <KeyboardArrowDownIcon sx={{ ml: 0.5, color: 'white' }} />
                </Box>
                <Menu
                  id="profile-menu"
                  anchorEl={anchorEl}
                  open={open}
                  onClose={handleProfileMenuClose}
                  MenuListProps={{
                    'aria-labelledby': 'profile-button',
                  }}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                  }}
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  PaperProps={{
                    elevation: 3,
                    sx: {
                      minWidth: 200,
                      mt: 0.5,
                      '& .MuiMenuItem-root': {
                        padding: 2,
                      },
                    },
                  }}
                >
                  <Box sx={{ px: 2, py: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {userName}
                      </Typography>
                      {isAdmin && (
                        <Chip
                          size="small"
                          label="Admin"
                          color="secondary"
                          sx={{ ml: 1, height: 20, fontSize: '0.625rem' }}
                        />
                      )}
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {userEmail}
                    </Typography>
                  </Box>
                  <Divider />
                  
                  {/* <MenuItem onClick={() => {
                    handleProfileMenuClose();
                    handleNavigation('/profile');
                  }}>
                    <ListItemIcon>
                      <PersonIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>My Profile</ListItemText>
                  </MenuItem> */}
                  
                  {isAdmin && (
                    <MenuItem onClick={() => {
                      handleProfileMenuClose();
                      handleNavigation('/admin');
                    }}>
                      <ListItemIcon>
                        <AdminPanelSettingsIcon fontSize="small" color="secondary" />
                      </ListItemIcon>
                      <ListItemText>Admin Dashboard</ListItemText>
                    </MenuItem>
                  )}
                   {isAdmin && (
                  <MenuItem onClick={() => {
                    handleProfileMenuClose();
                    handleNavigation('/admin/contacts');
                  }}>
                    <ListItemIcon>
                      <PersonIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Admin Contacts</ListItemText>
                  </MenuItem>
                  )}
                  <MenuItem onClick={() => {
                    handleProfileMenuClose();
                    handleNavigation('/create-blog');
                  }}>
                    <ListItemIcon>
                      <AddIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Create Blog</ListItemText>
                  </MenuItem>
                  
                  <MenuItem onClick={handleLogout}>
                    <ListItemIcon>
                      <LogoutIcon fontSize="small" color="error" />
                    </ListItemIcon>
                    <ListItemText primary="Logout" primaryTypographyProps={{ color: 'error' }} />
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <>
                {/* <Link 
                  href="/login"
                  style={{ 
                    textDecoration: 'none',
                    color: 'white',
                    padding: '6px 8px',
                    borderRadius: '4px',
                    display: 'inline-block',
                  }}
                  className="nav-link"
                >
                  <Box sx={{ '&:hover': { opacity: 0.8 } }}>Login</Box>
                </Link> */}
                {/* <Link 
                  href="/register"
                  style={{ 
                    textDecoration: 'none',
                    color: 'white',
                    padding: '6px 8px',
                    borderRadius: '4px',
                    display: 'inline-block',
                  }}
                  className="nav-link"
                >
                  <Box sx={{ '&:hover': { opacity: 0.8 } }}>Register</Box>
                </Link> */}
                <Link 
                  href="/admin/login"
                  style={{ 
                    textDecoration: 'none',
                    color: 'white',
                    padding: '6px 8px',
                    borderRadius: '4px',
                    display: 'inline-block',
                    backgroundColor: 'rgba(156, 39, 176, 0.6)'
                  }}
                  className="nav-link"
                >
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    '&:hover': { opacity: 0.8 } 
                  }}>
                    <AdminPanelSettingsIcon fontSize="small" sx={{ mr: 0.5 }} />
                    Admin
                  </Box>
                </Link>
              </>
            )}
          </Box>
          
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="end"
            onClick={handleDrawerToggle}
            sx={{ 
              display: { md: 'none' },
              '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' }
            }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
        </Container>
      </AppBar>
      
      {/* Toolbar placeholder to push content below app bar */}
      <Toolbar />
      
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={drawerOpen}
        onClose={handleDrawerToggle}
        anchor="right"
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { 
            width: 280,
            backgroundImage: 'linear-gradient(to bottom, #f5f5f5, #ffffff)'
          },
        }}
      >
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            p: 1,
            backgroundColor: '#000000',
            color: 'white'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', p: 1 }}>
            Logo
            {/* <Box component="img" src="/w-logo.svg" alt="Wyzard Logo" sx={{ height: 24, mr: 1 }} /> */}
            <Typography variant="subtitle1">Menu</Typography>
          </Box>
          <IconButton onClick={handleDrawerToggle} sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />
        
        {isLoggedIn && (
          <Box sx={{ p: 2, backgroundColor: '#f0f0f0' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>Welcome, {userName}</Typography>
              {isAdmin && (
                <Chip
                  size="small"
                  label="Admin"
                  color="secondary"
                  sx={{ ml: 1, height: 20, fontSize: '0.625rem' }}
                />
              )}
            </Box>
            <Typography variant="body2" color="text.secondary">
              {userEmail}
            </Typography>
          </Box>
        )}
        
        <List sx={{ pt: 0 }}>
          <ListItem 
            component={Link}
            href="/"
            sx={{ 
              '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
              borderRadius: 1,
              m: 1,
              textDecoration: 'none',
              color: 'inherit'
            }}
            onClick={handleDrawerToggle}
          >
            <ListItemIcon><HomeIcon color="primary" /></ListItemIcon>
            <ListItemText primary="Home" />
          </ListItem>
          
          <ListItem 
            component={Link}
            href="/blog"
            sx={{ 
              '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
              borderRadius: 1,
              m: 1,
              textDecoration: 'none',
              color: 'inherit'
            }}
            onClick={handleDrawerToggle}
          >
            <ListItemIcon><ArticleIcon color="primary" /></ListItemIcon>
            <ListItemText primary="Blog" />
          </ListItem>
          
          {isLoggedIn ? (
            <>
              <ListItem 
                component={Link}
                href="/contact-us"
                sx={{ 
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                  borderRadius: 1,
                  m: 1,
                  textDecoration: 'none',
                  color: 'inherit'
                }}
                onClick={handleDrawerToggle}
              >
                <ListItemIcon><AddIcon color="primary" /></ListItemIcon>
                <ListItemText primary="Contact Us" />
              </ListItem>
              
              <ListItem 
                component={Link}
                href="/create-blog"
                sx={{ 
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                  borderRadius: 1,
                  m: 1,
                  textDecoration: 'none',
                  color: 'inherit'
                }}
                onClick={handleDrawerToggle}
              >
                <ListItemIcon><AddIcon color="primary" /></ListItemIcon>
                <ListItemText primary="Create Blog" />
              </ListItem>

              {isAdmin && (
                <ListItem 
                  component={Link}
                  href="/admin"
                  sx={{ 
                    '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                    borderRadius: 1,
                    m: 1,
                    textDecoration: 'none',
                    color: 'inherit'
                  }}
                  onClick={handleDrawerToggle}
                >
                  <ListItemIcon><AdminPanelSettingsIcon color="secondary" /></ListItemIcon>
                  <ListItemText primary="Admin Dashboard" />
                </ListItem>
              )}
              
              <ListItem 
                component={Link}
                href="/admin/contacts"
                sx={{ 
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                  borderRadius: 1,
                  m: 1,
                  textDecoration: 'none',
                  color: 'inherit'
                }}
                onClick={handleDrawerToggle}
              >
                <ListItemIcon><AddIcon color="primary" /></ListItemIcon>
                <ListItemText primary="Admin Contacts" />
              </ListItem>
              
              <Divider sx={{ my: 1 }} />
              
              <ListItem 
                component="div" 
                onClick={handleLogout}
                sx={{ 
                  '&:hover': { backgroundColor: 'rgba(255, 0, 0, 0.04)' },
                  borderRadius: 1,
                  m: 1
                }}
              >
                <ListItemIcon><LogoutIcon color="error" /></ListItemIcon>
                <ListItemText primary="Logout" primaryTypographyProps={{ color: 'error' }} />
              </ListItem>
            </>
          ) : (
            <>
              <Divider sx={{ my: 1 }} />
              
              <ListItem 
                component={Link}
                href="/login"
                sx={{ 
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                  borderRadius: 1,
                  m: 1,
                  textDecoration: 'none',
                  color: 'inherit'
                }}
                onClick={handleDrawerToggle}
              >
                <ListItemIcon><LoginIcon color="primary" /></ListItemIcon>
                <ListItemText primary="Login" />
              </ListItem>
              <ListItem 
                component={Link}
                href="/register"
                sx={{ 
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                  borderRadius: 1,
                  m: 1,
                  textDecoration: 'none',
                  color: 'inherit'
                }}
                onClick={handleDrawerToggle}
              >
                <ListItemIcon><PersonIcon color="primary" /></ListItemIcon>
                <ListItemText primary="Register" />
              </ListItem>
              <ListItem 
                component={Link}
                href="/admin/login"
                sx={{ 
                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                  borderRadius: 1,
                  m: 1,
                  textDecoration: 'none',
                  color: 'inherit'
                }}
                onClick={handleDrawerToggle}
              >
                <ListItemIcon><AdminPanelSettingsIcon color="secondary" /></ListItemIcon>
                <ListItemText primary="Admin Login" />
              </ListItem>
            </>
          )}
        </List>
      </Drawer>

      <style jsx global>{`
        .nav-link:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </>
  );
} 
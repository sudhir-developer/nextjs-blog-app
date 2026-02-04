'use client';

import { useState } from 'react';
import { 
  Box, 
  Menu, 
  MenuItem, 
  Typography,
  Divider,
  Stack,
  IconButton,
  Link
} from '@mui/material';
import { useRouter } from 'next/navigation';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import PersonIcon from '@mui/icons-material/Person';
import CreateIcon from '@mui/icons-material/Create';
import LogoutIcon from '@mui/icons-material/Logout';

interface UserProfileProps {
  name: string;
  email: string;
}

export default function UserProfile({ name, email }: UserProfileProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const router = useRouter();

  // Extract first name from full name and capitalize first letter
  const firstName = name.split(' ')[0];
  const capitalizedFirstName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    console.log('Menu clicked');
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    console.log('Menu closed');
    setAnchorEl(null);
  };

  const handleLogout = () => {
    console.log('Logging out');
    localStorage.removeItem('token');
    // Dispatch a storage event to trigger the header update
    window.dispatchEvent(new Event('storage'));
    router.push('/login');
    handleClose();
  };

  return (
    <Box sx={{ position: 'relative' }}>
      <Stack 
        direction="row" 
        alignItems="center" 
        spacing={1}
        onClick={handleMenu}
        sx={{ 
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: 1
          },
          p: 1
        }}
      >
        <IconButton 
          sx={{ 
            color: 'white',
            p: 0.5,
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.1)'
            }
          }}
        >
          <PersonIcon sx={{ fontSize: 28 }} />
        </IconButton>
        <Typography variant="body1" sx={{ color: 'white' }}>
          {capitalizedFirstName}
        </Typography>
        <KeyboardArrowDownIcon sx={{ color: 'white' }} />
      </Stack>
      <Menu
        id="menu-appbar"
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        keepMounted
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        sx={{ 
          mt: 1,
          '& .MuiPaper-root': {
            minWidth: 200,
            boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)',
            borderRadius: 2
          }
        }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="subtitle1" fontWeight="bold">
            {name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem 
          component={Link}
          href="/create-blog"
          onClick={handleClose}
          sx={{ 
            py: 1.5,
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)'
            }
          }}
        >
          <CreateIcon sx={{ mr: 1, fontSize: 20 }} />
          Create Blog
        </MenuItem>
        <MenuItem 
          onClick={handleLogout}
          sx={{ 
            py: 1.5,
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)'
            }
          }}
        >
          <LogoutIcon sx={{ mr: 1, fontSize: 20 }} />
          Logout
        </MenuItem>
      </Menu>
    </Box>
  );
} 
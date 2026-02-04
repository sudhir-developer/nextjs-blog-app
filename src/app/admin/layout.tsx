'use client';

import { useState, useEffect, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Box, CircularProgress } from '@mui/material';
import { isAdminLoggedIn, verifyAdminToken } from '@/lib/adminAuth';

// Pages that don't require authentication
const PUBLIC_PATHS = ['/admin/login'];

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      // If the path is public, don't check authentication
      if (PUBLIC_PATHS.includes(pathname)) {
        setLoading(false);
        return;
      }

      // Check if regular user is logged in first
      const regularToken = localStorage.getItem('token');
      if (regularToken) {
        // Regular user is logged in, redirect to home page
        router.push('/');
        return;
      }

      // Check if admin user is logged in
      const loggedIn = isAdminLoggedIn();
      if (!loggedIn) {
        router.push('/admin/login');
        return;
      }

      // Verify the admin token with the server
      try {
        const isValid = await verifyAdminToken();
        if (!isValid) {
          router.push('/admin/login');
          return;
        }
        
        setIsAuthenticated(true);
        setLoading(false);
      } catch (error) {
        console.error('Authentication error:', error);
        router.push('/admin/login');
      }
    };

    checkAuth();
  }, [pathname, router]);

  // Show loading spinner while checking authentication
  if (loading && !PUBLIC_PATHS.includes(pathname)) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  // For public paths or authenticated users, render children
  return <>{children}</>;
} 
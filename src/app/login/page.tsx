'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import LoginForm from '@/components/LoginForm';

export default function LoginPage() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkUserStatus = async () => {
      try {
        // Check if user is already logged in
        const token = localStorage.getItem('token');
        if (token) {
          // Check if the logged-in user is an admin
          const adminResponse = await fetch('/api/admin/verify', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          if (adminResponse.ok) {
            // User is an admin, redirect to admin panel
            router.push('/admin');
            return;
          } else {
            // User is not an admin, redirect to home
            router.push('/');
            return;
          }
        }
      } catch (error) {
        console.error('Error checking user status:', error);
        // If there's an error, just redirect to home
        router.push('/');
        return;
      } finally {
        setIsChecking(false);
      }
    };

    checkUserStatus();
  }, [router]);

  // Show loading while checking user status
  if (isChecking) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px'
      }}>
        Checking user status...
      </div>
    );
  }

  return <LoginForm />;
} 
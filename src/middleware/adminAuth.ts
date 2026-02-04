import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verify } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

/**
 * Middleware to verify admin authentication
 * This can be used in server actions or route handlers
 */
export async function verifyAdminAuth(request: Request) {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : null;
    
    if (!token) {
      return {
        success: false,
        message: 'Authentication required',
        status: 401
      };
    }
    
    // Verify token
    const decoded = verify(token, JWT_SECRET) as {
      userId: string;
      email: string;
      isAdmin: boolean;
    };
    
    // Check if user has admin privileges
    if (!decoded.isAdmin) {
      return {
        success: false,
        message: 'Admin privileges required',
        status: 403
      };
    }
    
    return {
      success: true,
      userId: decoded.userId,
      email: decoded.email,
      isAdmin: true
    };
  } catch (error) {
    console.error('Admin authentication error:', error);
    return {
      success: false,
      message: 'Invalid or expired token',
      status: 401
    };
  }
}

/**
 * Helper function to get admin user data from a token
 * This can be used in client components via a fetch call to an API
 */
export async function getAdminFromToken(token: string) {
  try {
    const decoded = verify(token, JWT_SECRET) as {
      userId: string;
      email: string;
      isAdmin: boolean;
    };
    
    if (!decoded.isAdmin) {
      return null;
    }
    
    return {
      userId: decoded.userId,
      email: decoded.email,
      isAdmin: true
    };
  } catch (error) {
    return null;
  }
} 
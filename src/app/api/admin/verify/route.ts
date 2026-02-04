import { NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/middleware/adminAuth';

export async function GET(request: Request) {
  const authResult = await verifyAdminAuth(request);
  
  if (!authResult.success) {
    return NextResponse.json(
      { message: authResult.message }, 
      { status: authResult.status }
    );
  }
  
  return NextResponse.json({
    message: 'Admin token is valid',
    user: {
      userId: authResult.userId,
      email: authResult.email,
      isAdmin: true
    }
  });
} 
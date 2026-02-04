import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

export async function GET() {
  try {
    await connectDB();
    
    // Create a test user
    const testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
    });

    return NextResponse.json({ 
      message: 'Database connection successful',
      user: testUser 
    });
  } catch (error) {
    return NextResponse.json({ 
      error: 'Database connection failed',
      details: error 
    }, { status: 500 });
  }
} 
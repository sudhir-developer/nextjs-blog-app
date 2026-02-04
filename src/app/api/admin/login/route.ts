import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    // Connect to MongoDB
    const { db } = await connectToDatabase();
    
    // Get users collection
    const usersCollection = db.collection('users');
    
    // Find user by email and check if they have admin role
    const user = await usersCollection.findOne({ 
      email,
      isAdmin: true // Only allow users with admin role
    });
    
    if (!user) {
      return NextResponse.json(
        { message: 'Invalid admin credentials or insufficient permissions' },
        { status: 401 }
      );
    }

    // Compare passwords
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: 'Invalid admin credentials' },
        { status: 401 }
      );
    }

    // Create JWT token with admin claim
    const token = jwt.sign(
      { 
        userId: user._id.toString(), 
        email: user.email,
        isAdmin: true
      },
      JWT_SECRET,
      { expiresIn: '8h' } // Shorter expiration for admin tokens
    );

    // Create user object without password
    const userWithoutPassword = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      isAdmin: true
    };

    return NextResponse.json({
      message: 'Admin login successful',
      user: userWithoutPassword,
      token
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { message: 'Error during admin login', error: String(error) },
      { status: 500 }
    );
  }
} 
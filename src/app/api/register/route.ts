import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const { firstName, lastName, email, password } = await request.json();

    // Connect to MongoDB
    const { db } = await connectToDatabase();

    // Check if user already exists - using direct collection access for consistency
    const usersCollection = db.collection('users');
    const existingUser = await usersCollection.findOne({ email });
    
    if (existingUser) {
      return NextResponse.json(
        { message: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user using the collection directly
    const result = await usersCollection.insertOne({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      createdAt: new Date()
    });

    // Get the inserted user without password
    const newUser = {
      _id: result.insertedId,
      firstName,
      lastName,
      email,
      createdAt: new Date()
    };

    return NextResponse.json(
      { 
        message: 'User registered successfully',
        user: newUser 
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Registration error:', error);
    
    // Handle specific MongoDB errors
    if (error.name === 'MongoServerError') {
      if (error.code === 8000) {
        return NextResponse.json(
          { message: 'Database authentication failed. Please check your connection settings.' },
          { status: 500 }
        );
      }
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { message: 'Invalid data provided', details: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: 'Error registering user', details: error.message },
      { status: 500 }
    );
  }
} 
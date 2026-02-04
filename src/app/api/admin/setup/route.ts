import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import bcrypt from 'bcryptjs';

// IMPORTANT: This endpoint should be secured or disabled in production
// It's meant to be used only for initial setup

export async function POST(request: Request) {
  try {
    // Check if request has a setup key
    const { adminEmail, adminPassword, firstName, lastName, setupKey } = await request.json();

    // Verify setup key (should match an environment variable in production)
    const expectedKey = process.env.ADMIN_SETUP_KEY || 'wyzard-secure-setup-key';
    if (setupKey !== expectedKey) {
      return NextResponse.json(
        { message: 'Invalid setup key' },
        { status: 401 }
      );
    }

    // Validate input
    if (!adminEmail || !adminPassword || !firstName || !lastName) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    const { db } = await connectToDatabase();
    
    // Get users collection
    const usersCollection = db.collection('users');
    
    // Check if an admin user already exists
    const existingAdmin = await usersCollection.findOne({ isAdmin: true });
    if (existingAdmin) {
      return NextResponse.json(
        { message: 'An admin user already exists' },
        { status: 400 }
      );
    }

    // Check if email is already in use
    const existingUser = await usersCollection.findOne({ email: adminEmail });
    if (existingUser) {
      return NextResponse.json(
        { message: 'Email is already in use' },
        { status: 400 }
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    // Create admin user
    const newAdmin = {
      firstName,
      lastName,
      email: adminEmail,
      password: hashedPassword,
      isAdmin: true,
      createdAt: new Date()
    };

    const result = await usersCollection.insertOne(newAdmin);

    return NextResponse.json({
      message: 'Admin user created successfully',
      userId: result.insertedId
    });
  } catch (error) {
    console.error('Admin setup error:', error);
    return NextResponse.json(
      { message: 'Error during admin setup', error: String(error) },
      { status: 500 }
    );
  }
} 
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';

export async function GET() {
  try {
    await connectDB();
    
    // Create a test document
    const testDoc = await Test.create({
      message: 'Test connection to MongoDB Atlas',
    });

    // Fetch all test documents
    const testDocs = await Test.find().sort({ createdAt: -1 });

    return NextResponse.json({ 
      success: true,
      message: 'Successfully connected to MongoDB Atlas',
      createdDoc: testDoc,
      allDocs: testDocs
    });
  } catch (error) {
    console.error('MongoDB Atlas test error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to connect to MongoDB Atlas',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 
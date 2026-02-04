import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';

export async function POST() {
  try {
    await connectDB();
    
    const testData = await Test.create({
      message: 'Test data created successfully',
    });

    return NextResponse.json({ 
      success: true,
      data: testData 
    });
  } catch (error) {
    console.error('Error creating test data:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to create test data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function GET() {
  try {
    await connectDB();
    
    const testData = await Test.find().sort({ createdAt: -1 });
    
    return NextResponse.json({ 
      success: true,
      data: testData 
    });
  } catch (error) {
    console.error('Error fetching test data:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch test data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

interface AboutUsFormData {
    name: string;
    email: string;
    phone: string;
    message: string;
    acknowledgement: boolean;
}

export async function POST(req: Request) {
    try {

        const formData: AboutUsFormData = await req.json();
        const { db } = await connectToDatabase();
        const aboutUsSubmission = {
            ...formData,
            createdAt: new Date(),
            status: 'new', 
            ipAddress: req.headers.get('x-forwarded-for') || 'unknown',
            userAgent: req.headers.get('user-agent') || 'unknown'
        };
        const result = await db.collection('aboutus').insertOne(aboutUsSubmission);
        if (result.acknowledged) {
            return NextResponse.json(
                {
                    message: 'Contact form submitted successfully',
                    id: result.insertedId
                },
                { status: 201 }
            );
        } else {
            throw new Error('Failed to insert contact submission');
        }
    } catch (error) {
        console.error('Error submitting contact form:', error);
        return NextResponse.json(
            { message: 'An error occurred while processing your request' },
            { status: 500 }
        );
    }
}

export async function GET(req: Request) {
    try {
      // Extract authorization token
      const authHeader = req.headers.get('authorization');
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return NextResponse.json(
          { message: 'Unauthorized' },
          { status: 401 }
        );
      }

      const token = authHeader.split(' ')[1];
      
      try {
        // Verify JWT token
        const decoded = jwt.verify(token, JWT_SECRET) as { 
          userId: string, 
          email: string,
          isAdmin?: boolean 
        };

        // Check if user is admin
        if (!decoded.isAdmin) {
          return NextResponse.json(
            { message: 'Admin privileges required' },
            { status: 403 }
          );
        }
        
        // Connect to MongoDB
        const { db } = await connectToDatabase();
        
        // Get all aboutus submissions, sorted by creation date (newest first)
        const aboutus = await db
          .collection('aboutus')
          .find({})
          .sort({ createdAt: -1 })
          .toArray();
        
        return NextResponse.json(aboutus);
        
      } catch (err) {
        console.error('Token verification error:', err);
        return NextResponse.json(
          { message: 'Invalid or expired token' },
          { status: 401 }
        );
      }
      
    } catch (error) {
      console.error('Error retrieving aboutus submissions:', error);
      
      return NextResponse.json(
        { message: 'An error occurred while retrieving aboutus submissions' },
        { status: 500 }
      );
    }
} 
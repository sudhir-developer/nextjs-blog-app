import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  message: string;
  acknowledgement: boolean;
}

export async function POST(req: Request) {
  try {
    const formData: ContactFormData = await req.json();
    if (!formData.name || !formData.email || !formData.phone || !formData.message) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(formData.email)) {
      return NextResponse.json(
        { message: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate phone number (simple 10-digit validation)
    const phoneNumber = formData.phone.replace(/[^0-9]/g, '');
    if (phoneNumber.length !== 10) {
      return NextResponse.json(
        { message: 'Phone number must be 10 digits' },
        { status: 400 }
      );
    }

    // Check acknowledgement
    if (!formData.acknowledgement) {
      return NextResponse.json(
        { message: 'You must acknowledge the privacy policy' },
        { status: 400 }
      );
    }
    const { db } = await connectToDatabase();
    
    // Create contact submission with timestamp
    const contactSubmission = {
      ...formData,
      createdAt: new Date(),
      status: 'new', // For tracking if the inquiry has been addressed
      ipAddress: req.headers.get('x-forwarded-for') || 'unknown',
      userAgent: req.headers.get('user-agent') || 'unknown'
    };
    
    const result = await db.collection('contacts').insertOne(contactSubmission);
    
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
      
      const { db } = await connectToDatabase();
      
      // Get all contact submissions, sorted by creation date (newest first)
      const contacts = await db
        .collection('contacts')
        .find({})
        .sort({ createdAt: -1 })
        .toArray();
      
      return NextResponse.json(contacts);
      
    } catch (err) {
      console.error('Token verification error:', err);
      return NextResponse.json(
        { message: 'Invalid or expired token' },
        { status: 401 }
      );
    }
    
  } catch (error) {
    console.error('Error retrieving contact submissions:', error);
    
    return NextResponse.json(
      { message: 'An error occurred while retrieving contact submissions' },
      { status: 500 }
    );
  }
} 
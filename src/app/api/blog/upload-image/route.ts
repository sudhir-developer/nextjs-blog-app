import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function POST(request: Request) {
  try {
    // Check authentication
    const token = request.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    // Get the request body
    const body = await request.json();
    const { image, filename, contentType } = body;

    if (!image || !filename || !contentType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    // Generate unique filename
    const uniqueFilename = `${Date.now()}-${filename}`;
    const filePath = join(uploadsDir, uniqueFilename);

    // Convert base64 to buffer and save file
    const buffer = Buffer.from(image, 'base64');
    await writeFile(filePath, buffer);

    // Return the URL of the uploaded image
    const imageUrl = `/uploads/${uniqueFilename}`;
    return NextResponse.json({ url: imageUrl });
  } catch (error) {
    console.error('Error uploading image:', error);
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    );
  }
} 
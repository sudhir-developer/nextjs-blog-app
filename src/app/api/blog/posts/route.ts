import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { unstable_cache } from 'next/cache';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const CACHE_TAG_POSTS = 'posts';
const CACHE_REVALIDATION_TIME = 60; // 60 seconds
const DB_CONNECTION_TIMEOUT = 5000; // 5 seconds

// Function to generate a slug from the title
function generateSlug(title: string): string {
  // Remove any special characters, replace spaces with hyphens
  const baseSlug = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')    // Remove special chars except spaces and hyphens
    .replace(/\s+/g, '-')        // Replace spaces with hyphens
    .replace(/-+/g, '-')         // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, '');    // Remove leading/trailing hyphens
    
  // Truncate slug if it's too long (keep it under 60 chars for URLs)
  const maxSlugLength = 60;
  return baseSlug.length <= maxSlugLength ? 
    baseSlug : 
    baseSlug.substring(0, maxSlugLength).replace(/-+$/g, ''); // Remove trailing hyphens
}

// Wrapper to handle DB connection with timeout
const connectToDatabaseWithTimeout = async () => {
  try {
    // Create a promise that rejects after timeout
    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Database connection timeout')), DB_CONNECTION_TIMEOUT);
    });
    
    // Race between the actual connection and the timeout
    const result = await Promise.race([connectToDatabase(), timeout]);
    return result as { db: any }; // Type assertion to match expected structure
  } catch (error) {
    console.error('Error connecting to database:', error);
    throw new Error('Failed to connect to database. Please try again later.');
  }
};

// Cached function to get published posts
const getPublishedPosts = unstable_cache(
  async () => {
    try {
      const { db } = await connectToDatabaseWithTimeout();
      const postsCollection = db.collection('posts');
      
      // Project only necessary fields to reduce data transfer
      return await postsCollection
        .find({ status: 'published' })
        .project({
          title: 1,
          excerpt: 1,
          author: 1,
          tags: 1,
          category: 1,
          status: 1,
          createdAt: 1,
          updatedAt: 1,
          slug: 1,
          // Only include image data if it exists, using conditional projection
          image: { $cond: [{ $ifNull: ['$image', false] }, '$image', '$$REMOVE'] }
        })
        .sort({ createdAt: -1 })
        .toArray();
    } catch (error) {
      console.error('Error in getPublishedPosts:', error);
      return []; // Return empty array instead of crashing
    }
  },
  ['published-posts'],
  { 
    tags: [CACHE_TAG_POSTS],
    revalidate: CACHE_REVALIDATION_TIME
  }
);

// Cached function to get user's posts
const getUserPosts = unstable_cache(
  async (userId: string) => {
    try {
      const { db } = await connectToDatabaseWithTimeout();
      const postsCollection = db.collection('posts');
      
      return await postsCollection
        .find({ authorId: userId })
        .project({
          title: 1,
          excerpt: 1,
          author: 1,
          tags: 1,
          category: 1,
          status: 1,
          createdAt: 1,
          updatedAt: 1,
          slug: 1,
          image: { $cond: [{ $ifNull: ['$image', false] }, '$image', '$$REMOVE'] }
        })
        .sort({ createdAt: -1 })
        .toArray();
    } catch (error) {
      console.error('Error in getUserPosts:', error);
      return []; // Return empty array instead of crashing
    }
  },
  [],
  { 
    tags: [CACHE_TAG_POSTS],
    revalidate: CACHE_REVALIDATION_TIME
  }
);

export async function POST(req: Request) {
  try {
    // Try to get token from Authorization header
    const token = req.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    try {
      // Verify JWT token
      const decoded = jwt.verify(token, JWT_SECRET) as { 
        userId: string, 
        email: string,
        isAdmin?: boolean
      };
      
      const { db } = await connectToDatabaseWithTimeout();
      
      // Get user data to check permissions
      const usersCollection = db.collection('users');
      const user = await usersCollection.findOne({ _id: new ObjectId(decoded.userId) });
      
      if (!user) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        );
      }

      // Check if user has permission to create blog posts
      if (!user.isAdmin && !user.canCreateBlog) {
        return NextResponse.json(
          { error: 'You do not have permission to create blog posts' },
          { status: 403 }
        );
      }
      
      const { title, content, excerpt, tags, status, category, image } = await req.json();
      
      console.log('Received POST request with tags:', tags);
      
      if (!title || !content || !excerpt) {
        return NextResponse.json(
          { error: 'Title, content, and excerpt are required' },
          { status: 400 }
        );
      }

      const postsCollection = db.collection('posts');
      
      const authorName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || 
        (decoded.email || 'Anonymous User');
      
      // Generate slug from title
      const slug = generateSlug(title);

      // Create new post document
      const postData = {
        title,
        content,
        excerpt,
        author: authorName,
        authorId: decoded.userId,
        tags: Array.isArray(tags) ? tags.filter(tag => tag && tag.trim() !== '') : [],
        status: status || 'draft',
        category: category || 'Other',
        image,
        slug,
        createdAt: new Date(),
        updatedAt: new Date(),
        isAdminPost: !!decoded.isAdmin
      };
      
      console.log('Saving post with tags:', postData.tags);
      
      // Insert the post
      const result = await postsCollection.insertOne(postData);
      
      // Return the newly created post with its ID
      const responseData = {
        ...postData,
        _id: result.insertedId
      };
      
      console.log('Responding with post data including tags:', responseData.tags);
      
      // Set cache headers
      return NextResponse.json(responseData, {
        headers: {
          'Cache-Control': 'no-store'
        }
      });
    } catch (err) {
      console.error('Error verifying token or creating post:', err);
      
      // Check for database connection error vs. authentication error
      const isDbError = err instanceof Error && 
        (err.message.includes('database') || err.message.includes('connection') || err.message.includes('timeout'));
      
      if (isDbError) {
        return NextResponse.json(
          { error: 'Database connection issue. Please try again later.' }, 
          { status: 503 }
        );
      }
      
      return NextResponse.json(
        { error: 'Invalid token or authorization error' }, 
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Error creating blog post:', error);
    return NextResponse.json(
      { error: 'Failed to create blog post' },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    // Set response headers for performance
    const headers = {
      'Cache-Control': 'max-age=0, s-maxage=30, stale-while-revalidate=59'
    };

    // Check if user is authenticated
    const token = req.headers.get('Authorization')?.split(' ')[1];
    let userId = null;
    let isAdmin = false;
    
    if (token) {
      try {
        // Verify JWT token
        const decoded = jwt.verify(token, JWT_SECRET) as { 
          userId: string,
          isAdmin?: boolean
        };
        userId = decoded.userId;
        isAdmin = !!decoded.isAdmin;
      } catch (err) {
        console.warn('Invalid token provided:', err);
        // Continue without userId - will return public posts
      }
    }
    
    try {
      // If user is authenticated, get their posts from cache
      // Otherwise, get all published posts from cache
      const posts = userId 
        ? await getUserPosts(userId)
        : await getPublishedPosts();
        
      return NextResponse.json(posts, { headers });
    } catch (dbError) {
      console.error('Database error in GET /api/blog/posts:', dbError);
      
      // Return an empty array with a 503 Service Unavailable status
      return NextResponse.json(
        [], 
        { 
          status: 503,
          headers: {
            ...headers,
            'Retry-After': '30'
          }
        }
      );
    }
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return NextResponse.json(
      [],  // Return empty array instead of error to allow client to work with demo data
      { 
        status: 500,
        headers: {
          'Retry-After': '30'
        } 
      }
    );
  }
} 
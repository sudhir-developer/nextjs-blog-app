import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Get a single blog post
export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = params.slug;
    console.log('GET handler received slug:', slug);
    
    // Connect to MongoDB directly
    const { db } = await connectToDatabase();
    const postsCollection = db.collection('posts');
    
    // Check if user is authenticated
    const token = request.headers.get('Authorization')?.split(' ')[1];
    let userId = null;
    
    if (token) {
      try {
        // Verify JWT token
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
        userId = decoded.userId;
      } catch (err) {
        console.warn('Invalid token provided:', err);
        // Continue without userId - will only return published posts
      }
    }
    
    // Try to find the post by slug first
    let query: any = { slug };
    
    // For non-authenticated users, only show published posts
    if (!userId) {
      query.status = 'published';
    }
    
    let post = await postsCollection.findOne(query);
    
    // If not found by slug, check if it's a valid ObjectId and try that
    if (!post && ObjectId.isValid(slug)) {
      query = { _id: new ObjectId(slug) };
      // For non-authenticated users, only show published posts
      if (!userId) {
        query.status = 'published';
      }
      post = await postsCollection.findOne(query);
    }

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    // If post belongs to a different user and is not published,
    // only allow the author to view it
    if (post.authorId !== userId && post.status !== 'published') {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error('Error fetching blog post:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blog post' },
      { status: 500 }
    );
  }
}

// Update a blog post
export async function PUT(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = params.slug;
    console.log('PUT handler received slug:', slug);
    
    const token = request.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
      // Verify JWT token
      const decoded = jwt.verify(token, JWT_SECRET) as { 
        userId: string;
        isAdmin?: boolean;
      };
      console.log('User authenticated, userId:', decoded.userId);
      
      const body = await request.json();
      console.log('Received update request body:', JSON.stringify(body).substring(0, 200) + '...');
      const { title, content, excerpt, tags, status, category, image } = body;
      
      // Connect to MongoDB directly
      const { db } = await connectToDatabase();
      const postsCollection = db.collection('posts');
      
      // Try to find the post by slug first
      console.log('Searching for post with slug:', slug);
      let post = await postsCollection.findOne({ slug });
      
      // If not found by slug, check if it's a valid ObjectId and try that
      if (!post && ObjectId.isValid(slug)) {
        console.log('Post not found by slug, trying by ObjectId');
        post = await postsCollection.findOne({ _id: new ObjectId(slug) });
      }

      if (!post) {
        console.log('Post not found for update');
        return NextResponse.json(
          { error: 'Post not found' },
          { status: 404 }
        );
      }

      console.log('Found post for update:', post._id.toString());

      // Check authorization - allow if admin or author of the post
      const isAdmin = decoded.isAdmin === true;
      const isAuthor = post.authorId === decoded.userId;
      
      if (!isAdmin && !isAuthor) {
        return NextResponse.json(
          { error: 'Unauthorized to update this post' },
          { status: 403 }
        );
      }

      // Calculate new slug if title changed
      let newSlug = post.slug;
      if (title && title !== post.title) {
        newSlug = title
          .toLowerCase()
          .trim()
          .replace(/[^\w\s-]/g, '')    // Remove special chars except spaces and hyphens
          .replace(/\s+/g, '-')        // Replace spaces with hyphens
          .replace(/-+/g, '-')         // Replace multiple hyphens with single hyphen
          .replace(/^-+|-+$/g, '');    // Remove leading/trailing hyphens
          
        // Truncate slug if it's too long (keep it under 60 chars for URLs)
        const maxSlugLength = 60;
        newSlug = newSlug.length <= maxSlugLength ? 
          newSlug : 
          newSlug.substring(0, maxSlugLength).replace(/-+$/g, ''); // Remove trailing hyphens
          
        console.log('Title changed, new slug:', newSlug);
      }

      // Update the post
      const updateData: any = {
        $set: {
          updatedAt: new Date()
        }
      };
      
      if (title) updateData.$set.title = title;
      if (content) updateData.$set.content = content;
      if (excerpt) updateData.$set.excerpt = excerpt;
      if (tags) updateData.$set.tags = Array.isArray(tags) ? tags.filter(tag => tag && tag.trim() !== '') : [];
      if (status) updateData.$set.status = status;
      if (category) updateData.$set.category = category;
      if (newSlug !== post.slug) updateData.$set.slug = newSlug;
      if (image) updateData.$set.image = image;

      console.log('Update data keys:', Object.keys(updateData.$set));

      try {
        console.log('Executing update with post ID:', post._id);
        console.log('Post ID type:', typeof post._id);
        
        // Ensure we're using the correct _id format
        const objectId = typeof post._id === 'string' ? new ObjectId(post._id) : post._id;
        
        // Use updateOne instead of findOneAndUpdate for more reliability
        const updateResult = await postsCollection.updateOne(
          { _id: objectId },
          updateData
        );

        if (!updateResult.acknowledged) {
          console.error('Update operation not acknowledged');
          return NextResponse.json(
            { error: 'Failed to update post - operation not acknowledged' },
            { status: 500 }
          );
        }

        if (updateResult.matchedCount === 0) {
          console.error('Update operation matched no documents');
          return NextResponse.json(
            { error: 'Failed to update post - no matching document found' },
            { status: 404 }
          );
        }

        if (updateResult.modifiedCount === 0) {
          console.warn('Update operation matched document but made no changes');
        }

        // Fetch the updated document
        const updatedPost = await postsCollection.findOne({ _id: objectId });
        
        if (!updatedPost) {
          console.error('Could not retrieve updated post after update');
          return NextResponse.json(
            { error: 'Failed to retrieve updated post' },
            { status: 500 }
          );
        }

        console.log('Update successful, returning updated post');
        return NextResponse.json(updatedPost);
      } catch (updateError) {
        console.error('Error during MongoDB update operation:', updateError);
        return NextResponse.json(
          { error: 'Database update operation failed', details: String(updateError) },
          { status: 500 }
        );
      }
    } catch (err) {
      console.error('Error verifying token or processing update:', err);
      return NextResponse.json({ error: 'Invalid token or database error', details: String(err) }, { status: 401 });
    }
  } catch (error) {
    console.error('Error updating blog post:', error);
    return NextResponse.json(
      { error: 'Failed to update blog post', details: String(error) },
      { status: 500 }
    );
  }
}

// Delete a blog post
export async function DELETE(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = params.slug;
    
    const token = request.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
      // Verify JWT token
      const decoded = jwt.verify(token, JWT_SECRET) as { 
        userId: string;
        isAdmin?: boolean;
      };
      
      // Connect to MongoDB directly
      const { db } = await connectToDatabase();
      const postsCollection = db.collection('posts');
      
      // Try to find the post by slug first
      let post = await postsCollection.findOne({ slug });
      
      // If not found by slug, check if it's a valid ObjectId and try that
      if (!post && ObjectId.isValid(slug)) {
        post = await postsCollection.findOne({ _id: new ObjectId(slug) });
      }

      if (!post) {
        return NextResponse.json(
          { error: 'Post not found' },
          { status: 404 }
        );
      }

      // Allow deletion if user is admin or is the post author
      const isAdmin = decoded.isAdmin === true;
      const isAuthor = post.authorId === decoded.userId;
      
      if (!isAdmin && !isAuthor) {
        return NextResponse.json(
          { error: 'Unauthorized to delete this post' },
          { status: 403 }
        );
      }

      // Delete the post
      await postsCollection.deleteOne({ _id: post._id });

      return NextResponse.json({ message: 'Post deleted successfully' });
    } catch (err) {
      console.error('Error verifying token or deleting post:', err);
      return NextResponse.json({ error: 'Invalid token or database error' }, { status: 401 });
    }
  } catch (error) {
    console.error('Error deleting blog post:', error);
    return NextResponse.json(
      { error: 'Failed to delete blog post' },
      { status: 500 }
    );
  }
} 
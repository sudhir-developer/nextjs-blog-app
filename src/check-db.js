// Simple script to check MongoDB database and list blog posts
const { MongoClient } = require('mongodb');
require('dotenv').config();

async function checkDatabase() {
  console.log('Starting database check...');
  
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI not found in environment variables');
    return;
  }
  
  const uri = process.env.MONGODB_URI;
  console.log('MongoDB URI format check:', 
    uri.startsWith('mongodb+srv://') || uri.startsWith('mongodb://') ? 
    'Valid format' : 'Invalid format'
  );
  
  let client;
  
  try {
    console.log('Connecting to MongoDB...');
    client = new MongoClient(uri, {
      connectTimeoutMS: 5000,
      socketTimeoutMS: 30000,
    });
    
    await client.connect();
    console.log('Successfully connected to MongoDB!');
    
    const db = client.db();
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('Collections in database:', collections.map(c => c.name).join(', '));
    
    // Check if posts collection exists
    if (!collections.some(c => c.name === 'posts')) {
      console.log('Posts collection not found in database!');
      
      // Create posts collection with a sample post
      console.log('Creating posts collection with a sample post...');
      await db.createCollection('posts');
      
      const samplePost = {
        title: 'Welcome to My Blog',
        content: 'This is your first blog post created by the database check script!',
        excerpt: 'Get started with your new blog platform.',
        author: 'System',
        authorId: 'system',
        tags: ['Welcome', 'Getting Started'],
        status: 'published',
        category: 'Other',
        slug: 'welcome-to-my-blog',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await db.collection('posts').insertOne(samplePost);
      console.log('Sample post created successfully!');
    }
    
    // Count and list blog posts
    const postsCollection = db.collection('posts');
    const totalPosts = await postsCollection.countDocuments();
    console.log(`Total blog posts in database: ${totalPosts}`);
    
    const publishedPosts = await postsCollection.countDocuments({ status: 'published' });
    console.log(`Published blog posts: ${publishedPosts}`);
    
    const draftPosts = await postsCollection.countDocuments({ status: 'draft' });
    console.log(`Draft blog posts: ${draftPosts}`);
    
    // List all posts
    console.log('\nListing all posts:');
    const posts = await postsCollection.find().toArray();
    
    posts.forEach((post, index) => {
      console.log(`\n[Post ${index + 1}]`);
      console.log(`Title: ${post.title}`);
      console.log(`Status: ${post.status}`);
      console.log(`Author: ${post.author}`);
      console.log(`Created: ${post.createdAt}`);
      console.log(`ID: ${post._id}`);
    });
    
    if (posts.length === 0) {
      console.log('No posts found in the database!');
    }
    
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('MongoDB connection closed');
    }
  }
}

// Run the check
checkDatabase().catch(console.error); 
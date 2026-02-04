'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Container,
  Typography,
  Box,
  Chip,
  Divider,
  Button,
  Stack,
  Paper,
  CircularProgress,
  Alert
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

interface BlogPost {
  _id: string;
  title: string;
  content: string;
  excerpt: string;
  author: string;
  authorId?: string;
  tags: string[];
  category?: string;
  createdAt: string;
  updatedAt: string;
  slug: string;
  image?: {
    data: string;
    contentType: string;
  };
}

export default function BlogPostPage() {
  const router = useRouter();
  const { slug } = useParams();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const adminToken = localStorage.getItem('adminToken');
    
    // Check if either user or admin is logged in
    setIsLoggedIn(!!token || !!adminToken);
    
    // Check if admin is logged in
    setIsAdmin(!!adminToken);
    
    // Extract user ID from token if possible
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUserId(payload.userId);
      } catch (err) {
        console.error('Error parsing token:', err);
      }
    } else if (adminToken) {
      try {
        const payload = JSON.parse(atob(adminToken.split('.')[1]));
        setUserId(payload.userId);
        // This ensures we know it's an admin user
        setIsAdmin(true);
      } catch (err) {
        console.error('Error parsing admin token:', err);
      }
    }
    
    const fetchPost = async () => {
      try {
        // Log for debugging
        console.log(`Fetching post with slug: ${slug}`);
        
        // Prepare request options - include token if available
        const headers: HeadersInit = {};
        const authToken = adminToken || token;
        if (authToken) {
          headers['Authorization'] = `Bearer ${authToken}`;
        }

        const response = await fetch(`/api/blog/posts/${slug}`, { headers });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch post');
        }

        const data = await response.json();
        console.log('Post data:', data);
        console.log('Post tags:', data.tags);
        setPost(data);
      } catch (err) {
        console.error('Error fetching post:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchPost();
    }
  }, [slug, router]);

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Button
          color='error'
          startIcon={<ArrowBackIcon />}
          onClick={() => router.push('/blog')}
          sx={{ mb: 4 }}
        >
          Back to Blog
        </Button>
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  if (!post) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Button
          color='error'
          startIcon={<ArrowBackIcon />}
          onClick={() => router.push('/blog')}
          sx={{ mb: 4 }}
        >
          Back to Blog
        </Button>
        <Alert severity="warning">
          Post not found
        </Alert>
      </Container>
    );
  }

  // Check if the user is the author of the post
  const isAuthor = isLoggedIn && userId && post.authorId === userId;
  // Allow access if user is admin or author
  const canEdit = isAdmin || isAuthor;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button
        color='error'
        startIcon={<ArrowBackIcon />}
        onClick={() => router.push('/blog')}
        sx={{ mb: 4 }}
      >
        Back to Blog
      </Button>

      <Paper elevation={3} sx={{ p: 4 }}>
        {post.image && (
          <Box sx={{ mb: 4, borderRadius: 1, overflow: 'hidden' }}>
            <img
              src={`data:${post.image.contentType};base64,${post.image.data}`}
              alt={post.title}
              style={{ width: '100%', height: 'auto', maxHeight: '500px', objectFit: 'cover' }}
            />
          </Box>
        )}

        <Typography className='blog_title' variant="h3" component="h1" gutterBottom>
          {post.title}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Typography variant="subtitle1" fontWeight="500" >
            <b style={{color:'#4b5df4'}}>Author:</b>{post.author || 'Anonymous'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
            • {new Date(post.createdAt).toLocaleDateString('en-US', {
              year: 'numeric', 
              month: 'long', 
              day: 'numeric'
            })}
          </Typography>
          {post.category && (
            <Chip
              label={post.category}
              size="small"
              color="secondary"
              sx={{ ml: 2, borderRadius: '4px' }}
            />
          )}
        </Box>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', my: 2 }}>
          {post.tags && post.tags.length > 0 ? post.tags.map((tag) => (
            <Chip 
              key={tag} 
              label={tag} 
              size="medium" 
              color="error" 
              sx={{ borderRadius: '4px' }}
            />
          )) : (
            <Typography variant="body2" color="text.secondary">No tags</Typography>
          )}
        </Box>

        {post.excerpt && (
          <Typography variant="h6" color="text.secondary" sx={{ mb: 4, fontStyle: 'italic' }}>
            {post.excerpt}
          </Typography>
        )}

        <Divider sx={{ my: 4 }} />

        <Box 
          sx={{ 
            '& p': { mb: 2 },
            '& ul, & ol': { pl: 2, mb: 2 },
            '& li': { mb: 1 },
            '& h1, & h2, & h3, & h4, & h5, & h6': { mb: 2, mt: 3 },
            '& img': { maxWidth: '100%', height: 'auto' },
            '& blockquote': { 
              borderLeft: '4px solid #ccc',
              pl: 2,
              py: 1,
              my: 2,
              fontStyle: 'italic'
            },
            '& a': {
              color: 'primary.main',
              textDecoration: 'none',
              '&:hover': {
                textDecoration: 'underline'
              }
            },
            '& pre': {
              backgroundColor: '#f5f5f5',
              p: 2,
              borderRadius: 1,
              overflowX: 'auto'
            },
            '& code': {
              backgroundColor: '#f5f5f5',
              px: 0.5,
              py: 0.2,
              borderRadius: 0.5,
              fontFamily: 'monospace'
            },
            '& table': {
              width: '100%',
              borderCollapse: 'collapse',
              mb: 2
            },
            '& th, & td': {
              border: '1px solid #ddd',
              p: 1,
              textAlign: 'left'
            },
            '& th': {
              backgroundColor: '#f5f5f5'
            }
          }}
        >
          <div className="preview_content" dangerouslySetInnerHTML={{ __html: post.content }} />
        </Box>
        
        {canEdit && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
            <Button
              variant="contained"
              color="error"
              onClick={() => router.push(`/blog/edit/${post.slug || post._id}`)}
            >
              Edit Post
            </Button>
          </Box>
        )}
      </Paper>
    </Container>
  );
} 
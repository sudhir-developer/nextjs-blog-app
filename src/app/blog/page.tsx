'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardHeader,
  CardMedia,
  Box,
  Chip,
  Button,
  Alert,
  CircularProgress,
  TextField,
  InputAdornment,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Snackbar,
  Skeleton,
  Pagination
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import DeleteIcon from '@mui/icons-material/Delete';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';

interface BlogPost {
  _id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  tags: string[];
  category?: string;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
  slug: string;
  image?: {
    data: string;
    contentType: string;
  };
}

// Create a separate BlogCard component to improve rendering performance
interface BlogCardProps {
  post: BlogPost;
  isLoggedIn: boolean;
  onDeleteClick: (e: React.MouseEvent, post: BlogPost) => void;
  onCardClick: (postId: string, slug?: string) => void;
}

const BlogCard = React.memo(({ post, isLoggedIn, onDeleteClick, onCardClick }: BlogCardProps) => {
  return (
    <Card 
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        cursor: 'pointer',
        position: 'relative',
        '&:hover': {
          boxShadow: 6,
          transform: 'translateY(-4px)',
          transition: 'transform 0.3s ease-in-out'
        },
      }}
      onClick={() => onCardClick(post._id, post.slug)}
    >
      {isLoggedIn && (
        <Box 
          sx={{ 
            position: 'absolute', 
            top: 5, 
            right: 5, 
            zIndex: 1,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderRadius: 2,
            padding: '2px 5px',
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            border: '1px solid rgba(0, 0, 0, 0.1)',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <IconButton 
            size="small" 
            onClick={(e) => onDeleteClick(e, post)}
            sx={{ 
              color: 'error.main',
              '&:hover': { backgroundColor: 'rgba(255, 0, 0, 0.1)' } 
            }}
            title="Delete Post"
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      )}
      {post.image ? (
        <CardMedia
          component="img"
          height="200"
          image={`data:${post.image.contentType};base64,${post.image.data}`}
          alt={post.title}
          sx={{ 
            objectFit: 'cover',
            maxHeight:'200px',
            width:'100%',
            height:'100%',
          }}
          loading="lazy"
        />
      ) : null}
      <CardHeader
        title={post.title.length > 30 ? `${post.title.substring(0, 30)}...` : post.title}
        subheader={
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
            <Typography variant="body2" color="text.primary">
             <b style={{color:'#4b5df4'}}>Author:</b> {post.author ? `${post.author} • ` : ''}{new Date(post.createdAt).toLocaleDateString()}
            </Typography>
            {post.category && (
              <Chip
                label={post.category}
                size="small"
                color="secondary"
                sx={{ ml: 1, borderRadius: '4px' }}
              />
            )}
          </Box>
        }
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="body2" color="text.secondary" paragraph>
          {post.excerpt.length > 50 ? `${post.excerpt.substring(0,50)}...`:post.excerpt}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 'auto' }}>
          {post.tags && post.tags.length > 0 ? (
            post.tags.map((tag) => (
              <Chip 
                key={tag} 
                label={tag} 
                size="small" 
                color="primary" 
                variant="outlined"
                sx={{ borderRadius: '4px' }}
              />
            ))
          ) : (
            <Typography variant="caption" color="text.secondary">No tags</Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
});

BlogCard.displayName = 'BlogCard';

// Loading skeleton placeholder component
const BlogCardSkeleton = () => (
  <Box sx={{ 
    width: { 
      xs: '100%', 
      sm: 'calc(50% - 12px)',
      md: 'calc(33.33% - 16px)', 
      lg: 'calc(25% - 18px)' 
    }
  }}>
    <Card sx={{ height: '100%' }}>
      <Skeleton variant="rectangular" height={200} />
      <CardHeader
        title={<Skeleton width="80%" />}
        subheader={<Skeleton width="60%" />}
      />
      <CardContent>
        <Skeleton variant="text" sx={{ fontSize: '1rem' }} />
        <Skeleton variant="text" sx={{ fontSize: '1rem' }} />
        <Skeleton variant="text" width="80%" />
        <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
          <Skeleton variant="rounded" width={60} height={24} />
          <Skeleton variant="rounded" width={80} height={24} />
        </Box>
      </CardContent>
    </Card>
  </Box>
);

// Extract filter controls to a separate component for code splitting
interface FilterControlsProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  allTags: string[];
  selectedTags: string[];
  handleTagClick: (tag: string) => void;
  handleClearFilters: () => void;
}

const FilterControlsComponent = ({ 
  searchQuery, 
  setSearchQuery, 
  allTags, 
  selectedTags, 
  handleTagClick, 
  handleClearFilters 
}: FilterControlsProps) => {
  return (
    <Box sx={{ mb: 4 }}>
      <TextField
        fullWidth
        placeholder="Search by title or author..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2 }}
      />
      
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle1" sx={{ mr: 2 }}>
          Filter by tags:
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {allTags.map((tag: string) => (
            <Chip
              key={tag}
              label={tag}
              color={selectedTags.includes(tag) ? "error" : "default"}
              onClick={() => handleTagClick(tag)}
              clickable
            />
          ))}
        </Box>
        {(selectedTags.length > 0 || searchQuery) && (
          <Button 
            variant="outlined" 
            color="error"
            onClick={handleClearFilters}
            sx={{ ml: 2 }}
          >
            Clear Filters
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default function BlogPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<BlogPost | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [useDemoData, setUseDemoData] = useState(false);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  const [lastActivity, setLastActivity] = useState<number>(Date.now());
  const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds

  // Demo data for when database is unavailable
  const demoData: BlogPost[] = useMemo(() => [
    {
      _id: 'demo1',
      title: 'Demo Post: Getting Started with React',
      excerpt: 'Learn the basics of React in this demonstration post that shows how blog entries would look.',
      content: 'This is a demo post only shown when the database connection isn\'t available.',
      author: 'Demo User',
      tags: ['React', 'Frontend', 'Demo'],
      status: 'published',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      slug: 'demo-post-1',
      category: 'Technology'
    },
    {
      _id: 'demo2',
      title: 'Demo Post: Working with MUI Components',
      excerpt: 'Explore Material-UI components and how to use them in your Next.js applications.',
      content: 'This is another demo post only shown when the database connection isn\'t available.',
      author: 'Demo User',
      tags: ['MUI', 'Design', 'Demo'],
      status: 'published',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      slug: 'demo-post-2',
      category: 'Design'
    }
  ], []);

  // Check auth status on mount - use memoized callback
  const checkAuthStatus = useCallback(() => {
    const token = localStorage.getItem('token');
    const adminToken = localStorage.getItem('adminToken');
    // Set logged in if either user token or admin token exists
    setIsLoggedIn(!!(token && token.trim() !== '') || !!(adminToken && adminToken.trim() !== ''));
  }, []);

  // Fetch posts function with optimization
  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      
      // Retry logic for network issues
      const fetchWithRetry = async (retries = 2, delay = 1500) => {
        try {
          // Use AbortController for better timeout handling
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 15000); // Increase timeout to 15 seconds
          
          const response = await fetch('/api/blog/posts', {
            signal: controller.signal,
            headers: {
              'Cache-Control': 'max-age=0, s-maxage=30'
            }
          });
          
          clearTimeout(timeoutId);
          
          if (!response.ok) {
            throw new Error(`Failed to fetch posts: ${response.status} ${response.statusText}`);
          }
          
          return await response.json();
        } catch (err) {
          // Don't retry on HTTP errors, only on network/timeout issues
          if (err instanceof Error) {
            const isNetworkError = err.name === 'AbortError' || 
                                  err.message.includes('network') || 
                                  err.message.includes('failed to fetch');
                                  
            if (retries > 0 && isNetworkError) {
              console.log(`Retrying fetch, ${retries} attempts left. Waiting ${delay}ms...`);
              await new Promise(resolve => setTimeout(resolve, delay));
              return fetchWithRetry(retries - 1, delay * 1.5);
            }
          }
          throw err;
        }
      };
      
      // Try to fetch with retry logic
      const data = await fetchWithRetry();
      setPosts(data);
      setFilteredPosts(data);
      
      // Extract all unique tags
      const tags = new Set<string>();
      data.forEach((post: BlogPost) => {
        if (post.tags && Array.isArray(post.tags)) {
          post.tags.forEach((tag: string) => tags.add(tag));
        }
      });
      setAllTags(Array.from(tags));
    } catch (error: unknown) {
      console.error('Error fetching posts:', error);
      let errorMessage = 'An error occurred connecting to the database. Please try again later.';
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = 'Request timed out. The server might be experiencing high load or network issues.';
        } else if (error.message.includes('network') || error.message.includes('failed to fetch')) {
          errorMessage = 'Network error. Please check your internet connection and try again.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
      
      // Use demo data when connection fails
      setUseDemoData(true);
      setPosts(demoData);
      setFilteredPosts(demoData);
      
      // Extract tags from demo data
      const tags = new Set<string>();
      demoData.forEach(post => {
        if (post.tags && Array.isArray(post.tags)) {
          post.tags.forEach((tag: string) => tags.add(tag));
        }
      });
      setAllTags(Array.from(tags));
    } finally {
      setLoading(false);
    }
  }, [demoData]);

  useEffect(() => {
    checkAuthStatus();
    fetchPosts();
  }, [checkAuthStatus, fetchPosts]);

  // Filter posts when search query or selected tags change - use memoized filteredPosts
  useEffect(() => {
    let result = [...posts];
    
    // Filter by search query (title or author)
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        post => 
          post.title.toLowerCase().includes(query) || 
          (post.author && post.author.toLowerCase().includes(query))
      );
    }
    
    // Filter by selected tags
    if (selectedTags.length > 0) {
      result = result.filter(post => 
        post.tags && selectedTags.every(tag => post.tags.includes(tag))
      );
    }
    
    setFilteredPosts(result);
    setPage(1); // Reset to first page when filters change
  }, [searchQuery, selectedTags, posts]);

  // Get paginated posts
  const currentPosts = useMemo(() => {
    const startIndex = (page - 1) * itemsPerPage;
    return filteredPosts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredPosts, page, itemsPerPage]);

  // Handler functions - use memoized callbacks
  const handleTagClick = useCallback((tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag)
        ? prev.filter(t => t !== tag) // Remove tag if already selected
        : [...prev, tag] // Add tag if not already selected
    );
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedTags([]);
  }, []);

  const handlePageChange = useCallback((event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    // Scroll to top for better UX
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }, []);

  const handleDeleteClick = useCallback((e: React.MouseEvent, post: BlogPost) => {
    e.stopPropagation(); // Prevent card click event
    
    // Verify user is authenticated first
    const token = localStorage.getItem('token');
    const adminToken = localStorage.getItem('adminToken');
    
    if ((!token || token.trim() === '') && (!adminToken || adminToken.trim() === '')) {
      setError('Please log in to delete posts');
      return;
    }
    
    setPostToDelete(post);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!postToDelete || isDeleting) return;
    
    setIsDeleting(true);
    
    try {
      const token = localStorage.getItem('token');
      const adminToken = localStorage.getItem('adminToken');
      const authToken = adminToken || token;
      
      if (!authToken || authToken.trim() === '') {
        setError('Authentication required. Please log in again.');
        setDeleteDialogOpen(false);
        setIsDeleting(false);
        return;
      }
      
      const response = await fetch(`/api/blog/posts/${postToDelete.slug || postToDelete._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });

      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('token');
          localStorage.removeItem('adminToken');
          setError('Your session has expired. Please log in again.');
          router.push('/admin/login');
        } else if (response.status === 403) {
          setError('You do not have permission to delete this post.');
        } else {
          throw new Error(responseData.error || 'Failed to delete post');
        }
        setDeleteDialogOpen(false);
        return;
      }

      // Remove the deleted post from state
      setPosts(prevPosts => prevPosts.filter(post => post._id !== postToDelete._id));
      setFilteredPosts(prevFilteredPosts => 
        prevFilteredPosts.filter(post => post._id !== postToDelete._id)
      );
      
      const trimmedTitle = postToDelete.title.length > 40 ? 
        `${postToDelete.title.substring(0, 40)}...` : 
        postToDelete.title;
        
      setSuccessMessage(`Post "${trimmedTitle}" was successfully deleted`);
      setDeleteDialogOpen(false);
      setPostToDelete(null);
    } catch (error) {
      console.error('Error deleting post:', error);
      setError(error instanceof Error ? error.message : 'An error occurred while deleting the post');
      setDeleteDialogOpen(false);
    } finally {
      setIsDeleting(false);
    }
  }, [postToDelete, isDeleting, router]);

  const handleDeleteCancel = useCallback(() => {
    if (isDeleting) return; // Prevent closing while operation is in progress
    setDeleteDialogOpen(false);
    setPostToDelete(null);
  }, [isDeleting]);

  const handleCardClick = useCallback((postId: string, slug?: string) => {
    router.push(`/blog/${slug || postId}`);
  }, [router]);

  const handleCloseSuccessMessage = useCallback(() => {
    setSuccessMessage(null);
  }, []);

  // Add storage event listener to update login state when token changes
  useEffect(() => {
    const handleStorageChange = () => {
      const token = localStorage.getItem('token');
      const adminToken = localStorage.getItem('adminToken');
      setIsLoggedIn(!!(token && token.trim() !== '') || !!(adminToken && adminToken.trim() !== ''));
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Clean up
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Function to handle user activity
  const handleUserActivity = useCallback(() => {
    setLastActivity(Date.now());
  }, []);

  // Function to handle logout
  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
    router.push('/admin/login');
  }, [router]);

  // Set up activity listeners
  useEffect(() => {
    const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    
    const handleActivity = () => {
      handleUserActivity();
    };

    // Add event listeners
    activityEvents.forEach(event => {
      window.addEventListener(event, handleActivity);
    });

    // Check for inactivity
    const inactivityCheck = setInterval(() => {
      const currentTime = Date.now();
      if (currentTime - lastActivity > INACTIVITY_TIMEOUT) {
        handleLogout();
      }
    }, 60000); // Check every minute

    return () => {
      // Clean up event listeners
      activityEvents.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
      clearInterval(inactivityCheck);
    };
  }, [lastActivity, handleUserActivity, handleLogout]);

  // Render loading skeletons while fetching data
  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Skeleton variant="text" width={200} height={40} />
          <Skeleton variant="rounded" width={150} height={40} />
        </Box>
        
        <Box sx={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: 3 
        }}>
          {Array.from(new Array(8)).map((_, index) => (
            <BlogCardSkeleton key={index} />
          ))}
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1">
          Blog Posts 
        </Typography>
        {isLoggedIn ? (
          <Button
            variant="contained"
            color="error"
            startIcon={<AddIcon />}
            onClick={() => router.push('/create-blog')}
          >
            Create Blog
          </Button>
        ) : (
          <Button
            variant="contained"
            color="error"
            onClick={() => router.push('/admin/login')}
          >
            Create Blogs
          </Button>
        )}
      </Box>

      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 4 }}
          action={
            <Button 
              color="inherit" 
              size="small"
              onClick={() => {
                setError(null);
                setLoading(true);
                setUseDemoData(false);
                fetchPosts();
              }}
            >
              Retry Connection
            </Button>
          }
        >
          <Typography variant="body2">
            {error.includes("timed out") || error.includes("connect") ? 
              "Database connection issue. This could be due to network problems or server maintenance." :
              error}
          </Typography>
        </Alert>
      )}
      
      {useDemoData && (
        <Alert 
          severity="info" 
          sx={{ mb: 4 }}
        >
          <Typography variant="body2">
            Showing demo content. Database connection is currently unavailable. 
            Some features may be limited.
          </Typography>
        </Alert>
      )}

      <FilterControlsComponent
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        allTags={allTags}
        selectedTags={selectedTags}
        handleTagClick={handleTagClick}
        handleClearFilters={handleClearFilters}
      />

      <Divider sx={{ mb: 4 }} />

      {filteredPosts.length === 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {selectedTags.length > 0 || searchQuery 
              ? 'No matching blog posts found' 
              : 'You don\'t have any blog posts yet'}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            {selectedTags.length > 0 || searchQuery 
              ? 'Try adjusting your search or filters' 
              : 'Create your first blog post to get started'}
          </Typography>
          {!(selectedTags.length > 0 || searchQuery) && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => router.push('/create-blog')}
            >
              Create New Post
            </Button>
          )}
        </Box>
      ) : (
        <>
          <Box sx={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: 3 
          }}>
            {currentPosts.map((post) => (
              <Box 
                key={post._id}
                sx={{ 
                  width: { 
                    xs: '100%', 
                    sm: 'calc(50% - 12px)',
                    md: 'calc(33.33% - 16px)', 
                    lg: 'calc(25% - 18px)' 
                  }
                }}
              >
                <BlogCard 
                  post={post} 
                  isLoggedIn={isLoggedIn}
                  onDeleteClick={handleDeleteClick}
                  onCardClick={handleCardClick}
                />
              </Box>
            ))}
          </Box>
          
          {/* Pagination */}
          {filteredPosts.length > itemsPerPage && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
              <Pagination 
                count={Math.ceil(filteredPosts.length / itemsPerPage)} 
                page={page}
                onChange={handlePageChange}
                color="error"
                size="large"
                showFirstButton
                showLastButton
              />
            </Box>
          )}
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">
          Delete Blog Post
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete "{postToDelete?.title && (postToDelete.title.length > 40 ? `${postToDelete.title.substring(0, 40)}...` : postToDelete.title)}"? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleDeleteCancel} 
            color="primary"
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Success Notification */}
      <Snackbar
        open={!!successMessage}
        autoHideDuration={6000}
        onClose={handleCloseSuccessMessage}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSuccessMessage} 
          severity="success"
          variant="filled"
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
} 
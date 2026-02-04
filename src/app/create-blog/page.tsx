'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container,
  Typography,
  Box,
  TextField,
  Grid,
  Button,
  Paper,
  Chip,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  Snackbar,
  Alert,
  CircularProgress
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { isAdminLoggedIn, getAdminToken } from '@/lib/adminAuth';
import { Editor } from '@tinymce/tinymce-react';
import type { Editor as TinyMCEEditor } from 'tinymce';
import type { BlobInfo } from 'tinymce/core/api/file/BlobInfo';

interface BlogPostForm {
  title: string;
  excerpt: string;
  content: string;
  tags: string[];
  status: 'draft' | 'published';
  category: string;
  image?: File;
}

export default function CreateBlogPost() {
  const router = useRouter();
  const [tagInput, setTagInput] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });
  const [error, setError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [canCreateBlog, setCanCreateBlog] = useState(false);
  
  const categories = ["Technology", "Food", "SaaS", "Health", "Education", "Travel", "Business", "Finance", "Marketing", "Design", "Other"];

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<BlogPostForm>({
    defaultValues: {
      title: '',
      excerpt: '',
      content: '',
      tags: [],
      status: 'draft',
      category: ''
    }
  });

  const tags = watch('tags');

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check if user is admin
        const isAdmin = isAdminLoggedIn();
        if (isAdmin) {
          setIsAuthenticated(true);
          setCanCreateBlog(true);
          setChecking(false);
          return;
        }

        // Check if user is logged in
        const token = localStorage.getItem('token');
        if (!token) {
          router.push('/admin/login');
          return;
        }

        // Verify token and check permissions
        const response = await fetch('/api/auth/verify', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Invalid token');
        }

        const data = await response.json();
        if (!data.canCreateBlog) {
          router.push('/');
          return;
        }

        setIsAuthenticated(true);
        setCanCreateBlog(true);
      } catch (error) {
        console.error('Token validation error:', error);
        localStorage.removeItem('token');
        router.push('/admin/login');
      } finally {
        setChecking(false);
      }
    };
    
    checkAuth();
  }, [router]);

  useEffect(() => {
    const fetchAllTags = async () => {
      try {
        const response = await fetch('/api/blog/posts');
        if (response.ok) {
          const data = await response.json();
          
          // Extract all unique tags
          const tags = new Set<string>();
          data.forEach((post: any) => {
            if (post.tags && Array.isArray(post.tags)) {
              post.tags.forEach((tag: string) => tags.add(tag));
            }
          });
          setAllTags(Array.from(tags));
        }
      } catch (error) {
        console.error('Error fetching tags:', error);
      }
    };

    fetchAllTags();
  }, []);

  const onSubmit = async (data: BlogPostForm) => {
    try {
      // Get the appropriate token based on auth type
      const token = isAdminLoggedIn() ? getAdminToken() : localStorage.getItem('token');
        
      if (!token) {
        router.push('/admin/login');
        return;
      }

      // Convert image to base64 if it exists
      let imageData = null;
      if (data.image) {
        const reader = new FileReader();
        imageData = await new Promise<string | ArrayBuffer | null>((resolve) => {
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(data.image as Blob);
        });
      }

      // Create payload with explicit tags field initialization
      const payload = {
        title: data.title,
        excerpt: data.excerpt,
        content: data.content,
        tags: Array.isArray(data.tags) ? data.tags : [],
        status: data.status,
        category: data.category,
        image: imageData && data.image ? {
          data: (imageData as string).split(',')[1],
          contentType: data.image.type
        } : undefined
      };

      const response = await fetch('/api/blog/posts', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 403) {
          throw new Error('You do not have permission to create blog posts. Please contact an administrator.');
        } else if (response.status === 401) {
          throw new Error('Your session has expired. Please log in again.');
        } else {
          throw new Error(errorData.error || 'Failed to create blog post');
        }
      }

      const responseData = await response.json();
      console.log("API response:", responseData);

      setSnackbar({
        open: true,
        message: 'Blog post created successfully!',
        severity: 'success',
      });
      setTimeout(() => {
        router.push('/blog');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'An error occurred while creating the post',
        severity: 'error',
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (checking) {
    return (
      <Container maxWidth="md" sx={{ py: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', minHeight: '50vh' }}>
        <CircularProgress size={40} sx={{ mb: 2 }} />
        <Typography variant="h6">
          Checking permissions...
        </Typography>
      </Container>
    );
  }

  if (!isAuthenticated || !canCreateBlog) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">
          You don't have permission to create blog posts. Please contact an administrator.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Create New Blog
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 3 }}>
          <Box sx={{ gridColumn: { xs: '1', sm: 'span 2' } }}>
            <Controller
              name="title"
              control={control}
              rules={{ required: 'Title is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Title"
                  fullWidth
                  error={!!errors.title}
                  helperText={errors.title?.message}
                />
              )}
            />
          </Box>
          
          <Box sx={{ gridColumn: { xs: '1', sm: 'span 2' } }}>
            <Controller
              name="excerpt"
              control={control}
              rules={{ 
                required: 'Excerpt is required',
                maxLength: {
                  value: 200,
                  message: 'Excerpt should not exceed 200 characters'
                }
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Excerpt"
                  multiline
                  rows={3}
                  fullWidth
                  error={!!errors.excerpt}
                  helperText={errors.excerpt?.message}
                  placeholder="A short summary of your blog post (max 200 characters)"
                />
              )}
            />
          </Box>
          
          <Box sx={{ gridColumn: { xs: '1', sm: 'span 2' } }}>
            <Controller
              name="content"
              control={control}
              rules={{ required: 'Content is required' }}
              render={({ field }) => (
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    Content
                  </Typography>
                  <Editor
                    apiKey="zjumbrla43zcvs3r9x7picayu2bv52d3174vqzwcy3xrvf1m"
                    init={{
                      height: 500,
                      menubar: true,
                      plugins: [
                        'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                        'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                        'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount',
                        'mediaembed', 'template'
                      ],
                      toolbar: 'undo redo | blocks | ' +
                        'bold italic forecolor | alignleft aligncenter ' +
                        'alignright alignjustify | bullist numlist outdent indent | ' +
                        'image media mediaembed | removeformat | help',
                      media_live_embeds: true,
                      media_url_resolver: function (data: any, resolve: any) {
                        let url = data.url;
                        // Handle YouTube URLs
                        if (url.includes('youtube.com') || url.includes('youtu.be')) {
                          const videoId = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i)?.[1];
                          if (videoId) {
                            url = `https://www.youtube.com/embed/${videoId}`;
                          }
                        }
                        // Handle Vimeo URLs
                        else if (url.includes('vimeo.com')) {
                          const videoId = url.match(/(?:vimeo\.com\/)(\d+)/i)?.[1];
                          if (videoId) {
                            url = `https://player.vimeo.com/video/${videoId}`;
                          }
                        }
                        resolve({
                          html: `<iframe src="${url}" width="560" height="314" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
                        });
                      },
                      media_alt_source: false,
                      media_poster: false,
                      media_dimensions: true,
                      media_filter_html: false,
                      extended_valid_elements: 'iframe[src|frameborder|style|scrolling|class|width|height|name|align|allow|allowfullscreen|allowtransparency|sandbox|srcdoc|loading],video[*],source[*]',
                      valid_elements: 'p[style],br,b,strong,i,em,u,h1,h2,h3,h4,h5,h6,ul,ol,li,a[href],img[src|alt|width|height],blockquote,pre,code,table,thead,tbody,tr,td,th,iframe[src|frameborder|style|scrolling|class|width|height|name|align|allow|allowfullscreen|allowtransparency|sandbox|srcdoc|loading],video[*],source[*]',
                      content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
                      setup: (editor: TinyMCEEditor) => {
                        editor.on('init', () => {
                          editor.setContent(field.value || '');
                        });
                        editor.on('change', () => {
                          const content = editor.getContent({
                            format: 'html',
                            get_inner: true,
                            no_events: true
                          });
                          field.onChange(content);
                        });
                      },
                      images_upload_handler: async (blobInfo: any) => {
                        try {
                          // Convert blob to base64
                          const base64 = await new Promise<string>((resolve) => {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              const base64String = reader.result as string;
                              resolve(base64String.split(',')[1]);
                            };
                            reader.readAsDataURL(blobInfo.blob());
                          });

                          // Get the appropriate token based on auth type
                          const token = isAdminLoggedIn() ? getAdminToken() : localStorage.getItem('token');
                          
                          if (!token) {
                            throw new Error('Authentication required');
                          }

                          // Upload image to your API
                          const response = await fetch('/api/blog/upload-image', {
                            method: 'POST',
                            headers: {
                              'Authorization': `Bearer ${token}`,
                              'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                              image: base64,
                              filename: blobInfo.filename(),
                              contentType: blobInfo.blob().type
                            })
                          });

                          if (!response.ok) {
                            const errorData = await response.json();
                            throw new Error(errorData.error || 'Failed to upload image');
                          }

                          const data = await response.json();
                          return data.url; // Return the URL of the uploaded image
                        } catch (error) {
                          console.error('Error uploading image:', error);
                          throw new Error('Failed to upload image');
                        }
                      },
                      images_upload_base_path: '/api/blog/upload-image',
                      automatic_uploads: true,
                      file_picker_types: 'image',
                      images_reuse_filename: true,
                      images_upload_credentials: true,
                      image_title: true,
                      image_dimensions: true,
                      image_advtab: true,
                      image_uploadtab: true,
                      image_class_list: [
                        {title: 'None', value: ''},
                        {title: 'Responsive', value: 'img-fluid'},
                        {title: 'Thumbnail', value: 'img-thumbnail'}
                      ],
                      formats: {
                        bold: { inline: 'strong' },
                        italic: { inline: 'em' }
                      },
                      cleanup: true,
                      verify_html: true,
                      convert_urls: false,
                      relative_urls: false,
                      remove_script_host: false,
                      entity_encoding: 'raw',
                      element_format: 'html'
                    }}
                    onEditorChange={(content) => {
                      field.onChange(content);
                    }}
                  />
                  {errors.content && (
                    <Typography color="error" variant="caption">
                      {errors.content.message}
                    </Typography>
                  )}
                  {/* {field.value && (
                    <Box sx={{ mt: 2, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Preview:
                      </Typography>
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
                          }
                        }}
                      >
                        <div className="preview_content" dangerouslySetInnerHTML={{ __html: field.value }} />
                      </Box>
                    </Box>
                  )} */}
                </Box>
              )}
            />
          </Box>
          
          <Box sx={{ gridColumn: { xs: '1', sm: 'span 2' } }}>
            <Controller
              name="image"
              control={control}
              render={({ field: { onChange, value, ...field } }) => (
                <Box>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      handleImageChange(e);
                      onChange(e.target.files?.[0]);
                    }}
                    style={{ display: 'none' }}
                    id="image-upload"
                  />
                  <label htmlFor="image-upload">
                    <Button
                      variant="outlined"
                      component="span"
                      color="error"
                    >
                      Upload Featured Image
                    </Button>
                  </label>
                  {imagePreview && (
                    <Box sx={{ mt: 2 }}>
                      <img
                        src={imagePreview}
                        alt="Preview"
                        style={{ maxWidth: '100%', maxHeight: '200px' }}
                      />
                    </Box>
                  )}
                </Box>
              )}
            />
          </Box>
          
          <Box>
            <Controller
              name="tags"
              control={control}
              render={({ field }) => (
                <Box>
                  {/* <Typography variant="subtitle1" gutterBottom>
                    Tags
                  </Typography> */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <TextField
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      
                      label="Type a tag and press Add"
                     
                      size="small"
                      sx={{ flex: 1, mr: 1 }}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (tagInput.trim()) {
                            // Initialize field.value as array if it doesn't exist
                            const currentTags = Array.isArray(field.value) ? field.value : [];
                            // Update the field value directly
                            field.onChange([...currentTags, tagInput.trim()]);
                            setTagInput('');
                          }
                        }
                      }}
                    />
                    <Button
                      variant="contained"
                      color="error"
                      onClick={() => {
                        if (tagInput.trim()) {
                          // Initialize field.value as array if it doesn't exist
                          const currentTags = Array.isArray(field.value) ? field.value : [];
                          // Update the field value directly
                          field.onChange([...currentTags, tagInput.trim()]);
                          setTagInput('');
                        }
                      }}
                      size="medium"
                    >
                      Add
                    </Button>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {field.value && field.value.length > 0 ? (
                      field.value.map((tag: string) => (
                        <Chip
                          key={tag}
                          label={tag}
                          onDelete={() => {
                            // Update the field value directly
                            field.onChange(field.value.filter((t: string) => t !== tag));
                          }}
                          size="small"
                        />
                      ))
                    ) : (
                      <Typography variant="body2" color="text.secondary">No tags added yet</Typography>
                    )}
                  </Box>
                </Box>
              )}
            />
          </Box>
          
          <Box>
            <Controller
              name="category"
              control={control}
              rules={{ required: 'Category is required' }}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select {...field} label="Category">
                    {categories.map(category => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
          </Box>
          
          <Box sx={{ gridColumn: { xs: '1', sm: 'span 2' } }}>
            <Controller
              name="status"
              control={control}
              rules={{ required: 'Status is required' }}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select {...field} label="Status">
                    <MenuItem value="draft">Draft</MenuItem>
                    <MenuItem value="published">Published</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          </Box>
          
          <Box sx={{ gridColumn: { xs: '1', sm: 'span 2' }, mt: 2, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              color="error"
              size="large"
            >
              Create Post
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              size="large"
              onClick={() => router.push('/blog')}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
} 
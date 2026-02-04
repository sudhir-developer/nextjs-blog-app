'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Container,
  Typography,
  Box,
  TextField,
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
  CircularProgress,
  Grid
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { isAdminLoggedIn, getAdminToken } from '@/lib/adminAuth';
import { Editor } from '@tinymce/tinymce-react';
import type { Editor as TinyMCEEditor } from 'tinymce';

interface BlogPostForm {
  title: string;
  excerpt: string;
  content: string;
  tags: string[];
  status: 'draft' | 'published';
  category: string;
  image?: File;
}

export default function EditBlogPost() {
  const router = useRouter();
  const { slug } = useParams();
  const [tagInput, setTagInput] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error',
  });
  const [error, setError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState<any>(null);
  const [allTags, setAllTags] = useState<string[]>([]);
  
  const categories = ["Technology", "Food", "SaaS", "Health", "Education", "Travel", "Business", "Finance", "Marketing", "Design", "Other"];

  const { control, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<BlogPostForm>({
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

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const token = localStorage.getItem('token');
        const adminToken = localStorage.getItem('adminToken');
        const authToken = adminToken || token;
        
        if (!authToken) {
          router.push('/login');
          return;
        }

        const response = await fetch(`/api/blog/posts/${slug}`, {
          headers: {
            'Authorization': `Bearer ${authToken}`
          }
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('token');
            localStorage.removeItem('adminToken');
            router.push('/login');
            return;
          }
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch post');
        }

        const data = await response.json();
        setPost(data);
        
        // Set form values
        reset({
          title: data.title,
          excerpt: data.excerpt,
          content: data.content,
          tags: data.tags || [],
          status: data.status || 'draft',
          category: data.category || ''
        });
        
        // Set image preview if exists
        if (data.image && data.image.data && data.image.contentType) {
          setImagePreview(`data:${data.image.contentType};base64,${data.image.data}`);
        }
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
  }, [slug, router, reset]);

  const onSubmit = async (data: BlogPostForm) => {
    try {
      const token = localStorage.getItem('token');
      const adminToken = localStorage.getItem('adminToken');
      const authToken = adminToken || token;
      
      if (!authToken) {
        router.push('/login');
        return;
      }

      // Create payload
      const payload: any = {
        title: data.title,
        excerpt: data.excerpt,
        content: data.content,
        tags: Array.isArray(data.tags) ? data.tags : [],
        status: data.status,
        category: data.category
      };

      // Convert image to base64 if it exists and is a new file
      if (data.image instanceof File) {
        const reader = new FileReader();
        const imageData = await new Promise<string | ArrayBuffer | null>((resolve) => {
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(data.image as Blob);
        });
        
        if (imageData) {
          payload.image = {
            data: (imageData as string).split(',')[1], // Remove the data:image/jpeg;base64, part
            contentType: data.image.type
          };
        }
      }

      console.log('Submitting update to:', `/api/blog/posts/${slug}`);
      console.log('Payload:', JSON.stringify(payload).substring(0, 200) + '...');

      const response = await fetch(`/api/blog/posts/${slug}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Update failed with status:', response.status);
        console.error('Error data:', errorData);
        throw new Error(errorData.error || 'Failed to update blog post');
      }

      const updatedPost = await response.json();
      console.log('Update successful:', updatedPost);

      setSnackbar({
        open: true,
        message: 'Blog post updated successfully!',
        severity: 'success',
      });
      
      setTimeout(() => {
        router.push(`/blog/${updatedPost.slug}`);
      }, 2000);
    } catch (err) {
      console.error('Update error details:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
      setSnackbar({
        open: true,
        message: 'An error occurred while updating the post',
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
      setValue('image', file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error && !post) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Button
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

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1">
          Edit Blog Post
        </Typography>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => router.push(`/blog/${post.slug}`)}
        >
          Back to Post
        </Button>
      </Box>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper elevation={3} sx={{ p: 4 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack spacing={3}>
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
                    initialValue={field.value}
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
                      content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
                      setup: (editor: TinyMCEEditor) => {
                        let lastCursorPosition: any = null;

                        editor.on('init', () => {
                          if (field.value) {
                            editor.setContent(field.value);
                          }
                        });

                        editor.on('change', () => {
                          const content = editor.getContent({
                            format: 'html',
                            get_inner: true,
                            no_events: true
                          });
                          field.onChange(content);
                        });

                        // Save cursor position before any operation
                        editor.on('BeforeSetContent', () => {
                          lastCursorPosition = editor.selection.getBookmark(2, true);
                        });

                        // Restore cursor position after content changes
                        editor.on('SetContent', () => {
                          if (lastCursorPosition) {
                            setTimeout(() => {
                              editor.selection.moveToBookmark(lastCursorPosition);
                            }, 0);
                          }
                        });

                        // Handle key events
                        editor.on('keyup', () => {
                          lastCursorPosition = editor.selection.getBookmark(2, true);
                        });

                        // Handle paste events
                        editor.on('paste', (e) => {
                          e.preventDefault();
                          const clipboardData = e.clipboardData;
                          if (clipboardData) {
                            const text = clipboardData.getData('text/plain');
                            const html = clipboardData.getData('text/html');
                            const content = html || text;
                            editor.insertContent(content);
                          }
                        });
                      },
                      object_resizing: true,
                      resize: false,
                      branding: false,
                      promotion: false,
                      browser_spellcheck: true,
                      contextmenu: true,
                      paste_data_images: true,
                      paste_as_text: false,
                      paste_word_valid_elements: "b,strong,i,em,h1,h2,h3,h4,h5,h6,p,br",
                      paste_retain_style_properties: "all",
                      paste_strip_class_attributes: false,
                      paste_remove_styles: false,
                      paste_remove_styles_if_webkit: false,
                      paste_preprocess: (plugin: any, args: any) => {
                        // Preserve cursor position
                        const selection = plugin.editor.selection;
                        const bookmark = selection.getBookmark(2, true);
                        args.content = args.content;
                        selection.moveToBookmark(bookmark);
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
                      valid_elements: 'p[style],br,b,strong,i,em,u,h1,h2,h3,h4,h5,h6,ul,ol,li,a[href],img[src|alt|width|height],blockquote,pre,code,table,thead,tbody,tr,td,th,iframe[src|frameborder|style|scrolling|class|width|height|name|align|allow|allowfullscreen|allowtransparency|sandbox|srcdoc|loading],video[*],source[*]',
                      valid_styles: {
                        '*': 'color,text-align,font-size,font-family,background-color,font-weight,font-style,text-decoration,text-transform,line-height,letter-spacing,word-spacing,text-indent,margin-left,margin-right,margin-top,margin-bottom,padding-left,padding-right,padding-top,padding-bottom'
                      },
                      cleanup: true,
                      verify_html: true,
                      convert_urls: false,
                      relative_urls: false,
                      remove_script_host: false,
                      entity_encoding: 'raw',
                      element_format: 'html',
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
                        <div className="preview_content" dangerouslySetInnerHTML={{ __html: field.value }} />
                      </Box>
                    </Box>
                  )} */}
                </Box>
              )}
            />

            <Box>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
                id="image-upload"
              />
              <label htmlFor="image-upload">
                <Button
                  variant="outlined"
                  component="span"
                  color='error'
                >
                  {imagePreview ? 'Change Featured Image' : 'Upload Featured Image'}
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
<Grid container spacing={2}>
  <Grid size={{xs:12, md:4}}>
  <Box>
              <Controller
                name="tags"
                control={control}
                render={({ field }) => (
                  <Box>
                    <Typography variant="subtitle1" gutterBottom>
                     Add Tags
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <TextField
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        placeholder="Press Enter or click Add to add a tag"
                        label="Press Enter or click Add to add a tag"
                       
                        size="small"
                        sx={{ flex: 1, mr: 1 }}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (tagInput.trim() && !field.value.includes(tagInput.trim())) {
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
                        color='error'
                        onClick={() => {
                          if (tagInput.trim() && !field.value.includes(tagInput.trim())) {
                            // Initialize field.value as array if it doesn't exist
                            const currentTags = Array.isArray(field.value) ? field.value : [];
                            // Update the field value directly
                            field.onChange([...currentTags, tagInput.trim()]);
                            setTagInput('');
                          }
                        }}
                        size="small"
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
  </Grid>
  <Grid size={{xs:12, md:4}}>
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
  </Grid>
  <Grid size={{xs:12, md:4}}>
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
  </Grid>
</Grid>
            

           

            

            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => router.push(`/blog/${post.slug}`)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="error"
              >
                Update Blog Post
              </Button>
            </Box>
          </Stack>
        </Box>
      </Paper>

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
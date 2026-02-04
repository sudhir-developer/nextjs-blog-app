'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  Chip,
  Button,
  Alert,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TablePagination
} from '@mui/material';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import { useRouter } from 'next/navigation';
import { styled } from '@mui/material/styles';
import { isAdminLoggedIn, getAdminToken } from '@/lib/adminAuth';

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.common.black,
    color: theme.palette.common.white,
    fontWeight: 'bold',
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));
// Contact submission type definition
interface ContactSubmission {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  acknowledgement: boolean;
  createdAt: string;
  status: 'new' | 'reviewed' | 'responded';
  ipAddress: string;
  userAgent: string;
}
interface AboutUsSubmission {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  acknowledgement: boolean;
  createdAt: string;
  status: 'new' | 'reviewed' | 'responded';
  ipAddress: string;
  userAgent: string;
}

interface PricingSubmission {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  acknowledgement: boolean;
  createdAt: string;
  status: 'new' | 'reviewed' | 'responded';
  ipAddress: string;
  userAgent: string;
}

export default function AdminContactsPage() {
  const router = useRouter();
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [aboutus, setAboutus] = useState<AboutUsSubmission[]>([]);
  const [pricing, setPricing] = useState<PricingSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedContact, setSelectedContact] = useState<ContactSubmission | null>(null);
  const [selectedAboutus, setSelectedAboutus] = useState<AboutUsSubmission | null>(null);
  const [selectedPricing, setSelectedPricing] = useState<PricingSubmission | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openDialogAboutus, setOpenDialogAboutus] = useState(false);
  const [openDialogPricing, setOpenDialogPricing] = useState(false);

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [pageAboutus, setPageAboutus] = useState(0);
  const [rowsPerPageAboutus, setRowsPerPageAboutus] = useState(10);

  const [pagePricing, setPagePricing] = useState(0);
  const [rowsPerPagePricing, setRowsPerPagePricing] = useState(10);
 
  // Check authentication and fetch contacts
  useEffect(() => {
    if (!isAdminLoggedIn()) {
      router.push('/admin/login');
      return;
    }
  
    const fetchContacts = async () => {
      try {
        setLoading(true);
        const token = getAdminToken();
        const response = await fetch('/api/contact', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (response.status === 401) {
          // Unauthorized - redirect to login
          router.push('/admin/login');
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to fetch contact submissions');
        }

        const data = await response.json();
        setContacts(data);
      } catch (error) {
        console.error('Error fetching contacts:', error);
        setError(error instanceof Error ? error.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };
    
    fetchContacts();
  }, [router]);

  // Fetch about us form submissions
  useEffect(() => {
    if (!isAdminLoggedIn()) {
      router.push('/admin/login');
      return;
    }

    const fetchAboutus = async () => {
      try {
        setLoading(true);
        const token = getAdminToken();
        const aboutusResponse = await fetch('/api/aboutus', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (aboutusResponse.status === 401) {
          router.push('/admin/login');
          return;
        }

        if (!aboutusResponse.ok) {
          throw new Error('Failed to fetch aboutus submissions');
        }

        const data = await aboutusResponse.json();
        setAboutus(data);
      } catch (error) {
        console.error('Error fetching aboutus:', error);
        setError(error instanceof Error ? error.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchAboutus();
  }, [router]);
  
  // Fetch pricing form submissions
  useEffect(() => {
    if (!isAdminLoggedIn()) {
      router.push('/admin/login');
      return;
    }

    const fetchPricing = async () => {
      try {
        setLoading(true);
        const token = getAdminToken();
        const pricingResponse = await fetch('/api/pricing', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (pricingResponse.status === 401) {
          router.push('/admin/login');
          return;
        }

        if (!pricingResponse.ok) {
          throw new Error('Failed to fetch pricing submissions');
        }

        const data = await pricingResponse.json();
        setPricing(data);
      } catch (error) {
        console.error('Error fetching pricing:', error);
        setError(error instanceof Error ? error.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchPricing();
  }, [router]);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleChangePageAboutus = (event: unknown, newPage: number) => {
    setPageAboutus(newPage);
  };

  const handleChangeRowsPerPageAboutus = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPageAboutus(parseInt(event.target.value, 10));
    setPageAboutus(0);
  };

  const handleChangePagePricing = (event: unknown, newPage: number) => {
    setPagePricing(newPage);
  };

  const handleChangeRowsPerPagePricing = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPagePricing(parseInt(event.target.value, 10));
    setPagePricing(0);
  };

    const handleViewDetails = (contact: ContactSubmission) => {
      setSelectedContact(contact);
      setOpenDialog(true);
    };

    const handleViewDetailsAboutus = (aboutus: AboutUsSubmission) => {
      setSelectedAboutus(aboutus);
      setOpenDialogAboutus(true);
    };

    const handleViewDetailsPricing = (pricingItem: PricingSubmission) => {
      setSelectedPricing(pricingItem);
      setOpenDialogPricing(true);
    };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleCloseDialogAboutus = () => {
    setOpenDialogAboutus(false);
  };

  const handleCloseDialogPricing = () => {
    setOpenDialogPricing(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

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
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="outlined" onClick={() => router.push('/')}>
          Return to Home
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Contact Form Submissions
      </Typography>
      {contacts.length === 0 ? (
        <Alert severity="info">No contact form submissions found.</Alert>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ mb: 4 }}>
            <Table sx={{ minWidth: 650 }} aria-label="contact submissions table">
              <TableHead>
                <TableRow>
                  <StyledTableCell>Sr No</StyledTableCell>
                  <StyledTableCell>Name</StyledTableCell>
                  <StyledTableCell>Email</StyledTableCell>
                  <StyledTableCell>Phone</StyledTableCell>
                  <StyledTableCell>Date</StyledTableCell>
                  <StyledTableCell>Status</StyledTableCell>
                  <StyledTableCell>Actions</StyledTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {contacts
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((contact, index) => (
                    <TableRow key={contact._id} hover>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{contact.name}</TableCell>
                      <TableCell>{contact.email}</TableCell>
                      <TableCell>{contact.phone}</TableCell>
                      <TableCell>{formatDate(contact.createdAt)}</TableCell>
                      <TableCell>
                        <Chip
                          label={contact.status}
                          color={
                            contact.status === 'new'
                              ? 'error'
                              : contact.status === 'reviewed'
                                ? 'warning'
                                : 'success'
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          color="error"
                          sx={{textTransform: 'capitalize'}}
                          onClick={() => handleViewDetails(contact)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={contacts.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Data per page:"
          />
        </>
      )}

      {/* Contact Details Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        {selectedContact && (
          <>
            <DialogTitle>Contact Details</DialogTitle>
            <DialogContent>
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Submitted on: {formatDate(selectedContact.createdAt)}
                </Typography>
                <Chip
                  label={selectedContact.status}
                  color={
                    selectedContact.status === 'new'
                      ? 'error'
                      : selectedContact.status === 'reviewed'
                        ? 'warning'
                        : 'success'
                  }
                  size="small"
                  sx={{ mb: 2 }}
                />
              </Box>

              <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Contact Information
                </Typography>
                <Typography><strong>Name:</strong> {selectedContact.name}</Typography>
                <Typography><strong>Email:</strong> {selectedContact.email}</Typography>
                <Typography><strong>Phone:</strong> {selectedContact.phone}</Typography>
              </Paper>

              <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Message
                </Typography>
                <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                  {selectedContact.message}
                </Typography>
              </Paper>

              {/* <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Technical Details
                </Typography>
                <Typography><strong>IP Address:</strong> {selectedContact.ipAddress}</Typography>
                <Typography variant="body2" sx={{ mt: 1, fontSize: '0.75rem', color: 'text.secondary' }}>
                  <strong>User Agent:</strong> {selectedContact.userAgent}
                </Typography>
              </Paper> */}
            </DialogContent>
            <DialogActions>
              <Button color='error' onClick={handleCloseDialog}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>



{/* About Us Form data table */}
      <Typography variant="h4" component="h1" gutterBottom>
        About Us Form Submissions
      </Typography>
      {aboutus.length === 0 ? (
        <Alert severity="info">No about us form submissions found.</Alert>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ mb: 4 }}>
            <Table sx={{ minWidth: 650 }} aria-label="aboutus submissions table">
              <TableHead>
                <TableRow>
                  <StyledTableCell>Sr No</StyledTableCell>
                  <StyledTableCell>Name</StyledTableCell>
                  <StyledTableCell>Email</StyledTableCell>
                  <StyledTableCell>Phone</StyledTableCell>
                  <StyledTableCell>Date</StyledTableCell>
                  <StyledTableCell>Status</StyledTableCell>
                  <StyledTableCell>Actions</StyledTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {aboutus
                  .slice(pageAboutus * rowsPerPageAboutus, pageAboutus * rowsPerPageAboutus + rowsPerPageAboutus)
                  .map((aboutusItem, index) => (
                    <TableRow key={aboutusItem._id} hover>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{aboutusItem.name}</TableCell>
                      <TableCell>{aboutusItem.email}</TableCell>
                      <TableCell>{aboutusItem.phone}</TableCell>
                      <TableCell>{formatDate(aboutusItem.createdAt)}</TableCell>
                      <TableCell>
                        <Chip
                          label={aboutusItem.status}
                          color={
                            aboutusItem.status === 'new'
                              ? 'error'
                              : aboutusItem.status === 'reviewed'
                                ? 'warning'
                                : 'success'
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                        sx={{textTransform: 'capitalize'}}
                          variant="outlined"
                          size="small"
                           color="error"
                          onClick={() => handleViewDetailsAboutus(aboutusItem)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={aboutus.length}
            rowsPerPage={rowsPerPageAboutus}
            page={pageAboutus}
            onPageChange={handleChangePageAboutus}
            onRowsPerPageChange={handleChangeRowsPerPageAboutus}
            labelRowsPerPage="Data per page:"
          />
        </>
      )}
      <Dialog
        open={openDialogAboutus}
        onClose={handleCloseDialogAboutus}
        maxWidth="md"
        fullWidth
      >
        {selectedAboutus && (
          <>
            <DialogTitle>About Us Details</DialogTitle>
            <DialogContent>
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Submitted on: {formatDate(selectedAboutus.createdAt)}
                </Typography>
                <Chip
                  label={selectedAboutus.status}
                  color={
                    selectedAboutus.status === 'new'
                      ? 'error'
                      : selectedAboutus.status === 'reviewed'
                        ? 'warning'
                        : 'success'
                  }
                  size="small"
                  sx={{ mb: 2 }}
                />
              </Box>

              <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Contact Information
                </Typography>
                <Typography><strong>Name:</strong> {selectedAboutus.name}</Typography>
                <Typography><strong>Email:</strong> {selectedAboutus.email}</Typography>
                <Typography><strong>Phone:</strong> {selectedAboutus.phone}</Typography>
              </Paper>

              <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Message
                </Typography>
                <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                  {selectedAboutus.message}
                </Typography>
              </Paper>
            </DialogContent>
            <DialogActions>
              <Button color='error' onClick={handleCloseDialogAboutus}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog> 

      {/* Pricing Form data table */}
      <Typography variant="h4" component="h1" gutterBottom sx={{ mt: 4 }}>
        Pricing Form Submissions
      </Typography>
      {pricing.length === 0 ? (
        <Alert severity="info">No pricing form submissions found.</Alert>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ mb: 4 }}>
            <Table sx={{ minWidth: 650 }} aria-label="pricing submissions table">
              <TableHead>
                <TableRow>
                  <StyledTableCell>Sr No</StyledTableCell>
                  <StyledTableCell>Name</StyledTableCell>
                  <StyledTableCell>Email</StyledTableCell>
                  <StyledTableCell>Phone</StyledTableCell>
                  <StyledTableCell>Date</StyledTableCell>
                  <StyledTableCell>Status</StyledTableCell>
                  <StyledTableCell>Actions</StyledTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pricing
                  .slice(pagePricing * rowsPerPagePricing, pagePricing * rowsPerPagePricing + rowsPerPagePricing)
                  .map((pricingItem, index) => (
                    <TableRow key={pricingItem._id} hover>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{pricingItem.name}</TableCell>
                      <TableCell>{pricingItem.email}</TableCell>
                      <TableCell>{pricingItem.phone}</TableCell>
                      <TableCell>{formatDate(pricingItem.createdAt)}</TableCell>
                      <TableCell>
                        <Chip
                          label={pricingItem.status}
                          color={
                            pricingItem.status === 'new'
                              ? 'error'
                              : pricingItem.status === 'reviewed'
                                ? 'warning'
                                : 'success'
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          sx={{textTransform: 'capitalize'}}
                           color="error"
                          onClick={() => handleViewDetailsPricing(pricingItem)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={pricing.length}
            rowsPerPage={rowsPerPagePricing}
            page={pagePricing}
            onPageChange={handleChangePagePricing}
            onRowsPerPageChange={handleChangeRowsPerPagePricing}
            labelRowsPerPage="Data per page:"
          />
        </>
      )}
      <Dialog
        open={openDialogPricing}
        onClose={handleCloseDialogPricing}
        maxWidth="md"
        fullWidth
      >
        {selectedPricing && (
          <>
            <DialogTitle>Pricing Form Details</DialogTitle>
            <DialogContent>
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Submitted on: {formatDate(selectedPricing.createdAt)}
                </Typography>
                <Chip
                  label={selectedPricing.status}
                  color={
                    selectedPricing.status === 'new'
                      ? 'error'
                      : selectedPricing.status === 'reviewed'
                        ? 'warning'
                        : 'success'
                  }
                  size="small"
                  sx={{ mb: 2 }}
                />
              </Box>

              <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Contact Information
                </Typography>
                <Typography><strong>Name:</strong> {selectedPricing.name}</Typography>
                <Typography><strong>Email:</strong> {selectedPricing.email}</Typography>
                <Typography><strong>Phone:</strong> {selectedPricing.phone}</Typography>
              </Paper>

              <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Message
                </Typography>
                <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                  {selectedPricing.message}
                </Typography>
              </Paper>
            </DialogContent>
            <DialogActions>
              <Button color='error' onClick={handleCloseDialogPricing}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
} 
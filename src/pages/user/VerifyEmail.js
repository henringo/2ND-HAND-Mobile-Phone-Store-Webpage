import React, { useEffect, useState } from 'react';
import { Box, Typography, CircularProgress, Paper } from '@mui/material';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from '../../utils/axios';

const VerifyEmail = () => {
  console.log('VerifyEmail component rendered');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      // Log all search params for debugging
      console.log('All search params:', Object.fromEntries(searchParams.entries()));
      
      const token = searchParams.get('token');
      console.log('Token from URL:', token);
      
      if (!token) {
        console.log('No token found in URL');
        setStatus('error');
        setMessage('Verification token is missing');
        return;
      }

      try {
        console.log('Making verification request to backend...');
        console.log('Request URL:', `/api/auth/verify-email?token=${token}`);
        
        const response = await axios.get(`/api/auth/verify-email?token=${token}`);
        console.log('Backend response:', response.data);
        
        setStatus('success');
        setMessage(response.data.message);
        // Redirect to login page after 3 seconds
        setTimeout(() => {
          navigate('/auth');
        }, 3000);
      } catch (error) {
        console.error('Verification error details:', {
          error: error,
          response: error.response,
          data: error.response?.data,
          status: error.response?.status
        });
        setStatus('error');
        setMessage(error.response?.data?.message || 'Verification failed');
      }
    };

    verifyEmail();
  }, [searchParams, navigate]);

  console.log('Current status:', status);
  console.log('Current message:', message);

  return (
    <Box sx={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '80vh' 
    }}>
      <Paper elevation={3} sx={{ p: 4, maxWidth: 400, width: '100%', textAlign: 'center' }}>
        {status === 'verifying' && (
          <>
            <CircularProgress />
            <Typography variant="h6" sx={{ mt: 2 }}>
              Verifying your email...
            </Typography>
          </>
        )}

        {status === 'success' && (
          <>
            <Typography variant="h6" color="primary">
              Email Verified Successfully!
            </Typography>
            <Typography sx={{ mt: 2 }}>
              {message}
            </Typography>
            <Typography sx={{ mt: 2 }}>
              Redirecting to login page...
            </Typography>
          </>
        )}

        {status === 'error' && (
          <>
            <Typography variant="h6" color="error">
              Verification Failed
            </Typography>
            <Typography sx={{ mt: 2 }}>
              {message}
            </Typography>
          </>
        )}
      </Paper>
    </Box>
  );
};

export default VerifyEmail; 
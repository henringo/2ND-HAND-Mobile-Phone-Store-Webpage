// src/pages/user/ResetPwd.js
import React, { useState, useEffect } from 'react';
import { TextField, Button, Snackbar, CircularProgress, Box, Typography } from '@mui/material';
import axios from '../../utils/axios';
import { useSearchParams } from 'react-router-dom';

const ResetPwd = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  console.log('Reset Password Token:', token); // Debug token
  console.log('Current URL:', window.location.href); // Debug URL

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [openSnackbar, setOpenSnackbar] = useState(false);

  useEffect(() => {
    console.log('Component mounted, token:', token); // Debug useEffect
    if (token) {
      // If token exists, we're in the reset password phase
      setMessage('Please enter your new password');
    }
  }, [token]);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (!email) {
      setMessage('Please enter your email address');
      setOpenSnackbar(true);
      return;
    }

    setLoading(true);
    try {
      await axios.post('/api/auth/forgot-password', { email });
      setMessage('Password reset email sent. Please check your inbox.');
      setOpenSnackbar(true);
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to send reset email');
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage("Passwords don't match");
      setOpenSnackbar(true);
      return;
    }

    setLoading(true);
    try {
      await axios.post('/api/auth/reset-password', { 
        token,
        newPassword 
      });
      setMessage('Password reset successful. You can now sign in.');
      setOpenSnackbar(true);
      // Redirect to login after successful reset
      setTimeout(() => {
        window.location.href = '/auth';
      }, 3000);
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to reset password');
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 400, mx: 'auto', mt: 4, p: 3 }}>
      <Typography variant="h4" gutterBottom>
        {token ? 'Reset Password' : 'Forgot Password'}
      </Typography>
      
      {!token ? (
        <form onSubmit={handleRequestReset}>
        <TextField
          label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
          required
          type="email"
          margin="normal"
        />
          <Button 
            type="submit" 
            disabled={loading} 
            variant="contained" 
            color="primary"
            fullWidth
            sx={{ mt: 2 }}
          >
            {loading ? <CircularProgress size={24} /> : 'Send Reset Link'}
          </Button>
        </form>
      ) : (
        <form onSubmit={handlePasswordReset}>
        <TextField
          label="New Password"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          fullWidth
          required
          margin="normal"
            helperText="Password must be at least 8 characters long and include a capital letter, a lower-case letter, a number and a symbol"
        />
        <TextField
          label="Confirm New Password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          fullWidth
          required
          margin="normal"
        />
          <Button 
            type="submit" 
            disabled={loading} 
            variant="contained" 
            color="primary"
            fullWidth
            sx={{ mt: 2 }}
          >
          {loading ? <CircularProgress size={24} /> : 'Reset Password'}
        </Button>
      </form>
      )}
      
      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={() => setOpenSnackbar(false)}
        message={message}
      />
    </Box>
  );
};

export default ResetPwd;

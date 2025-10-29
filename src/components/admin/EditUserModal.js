import React, { useState } from 'react';
import { Modal, Box, TextField, Button, Typography } from '@mui/material';

const EditUserModal = ({
  user,
  listings,
  reviews,
  formData,
  onChange,
  onSave,
  onClose
}) => {
  const [emailError, setEmailError] = useState(false);

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleChange = (e) => {
    onChange(e);
    if (e.target.name === 'email') {
      setEmailError(!emailRegex.test(e.target.value));
    }
  };

  return (
    <Modal
      open={true}
      onClose={onClose}
      aria-labelledby="edit-user-modal"
      aria-describedby="edit-user-description"
    >
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 24,
          p: 4,
          width: 400,
        }}
      >
        <Typography variant="h6" component="h2" gutterBottom>
          Edit User
        </Typography>

        <TextField
          label="First Name"
          id="firstname"
          name="firstname"
          value={formData.firstname}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />

        <TextField
          label="Last Name"
          id="lastname"
          name="lastname"
          value={formData.lastname}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />

        <TextField
          label="Email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          error={emailError}
          helperText={emailError ? "Please enter a valid email address" : ""}
          fullWidth
          margin="normal"
        />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <Button
            onClick={onSave}
            variant="contained"
            color="primary"
            sx={{ mr: 2 }}
            disabled={emailError} // Disable save if the email is invalid
          >
            Save
          </Button>
          <Button onClick={onClose} variant="outlined" color="secondary">
            Cancel
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default EditUserModal;

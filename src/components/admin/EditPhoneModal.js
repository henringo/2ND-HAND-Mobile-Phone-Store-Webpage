import React from 'react';
import { Modal, Box, TextField, Button, Typography } from '@mui/material';

const EditPhoneModal = ({
  phone,
  formData,
  onChange,
  onSave,
  onClose
}) => {
  return (
    <Modal
      open={true}
      onClose={onClose}
      aria-labelledby="edit-phone-modal"
      aria-describedby="edit-phone-description"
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
          Edit Phone Listing
        </Typography>

        <TextField
          label="Title"
          id="title"
          name="title"
          value={formData.title}
          onChange={onChange}
          fullWidth
          margin="normal"
        />

        <TextField
          label="Brand"
          id="brand"
          name="brand"
          value={formData.brand}
          onChange={onChange}
          fullWidth
          margin="normal"
        />

        <TextField
          label="Price"
          id="price"
          name="price"
          type="number"
          value={formData.price}
          onChange={onChange}
          fullWidth
          margin="normal"
        />

        <TextField
          label="Stock"
          id="stock"
          name="stock"
          type="number"
          value={formData.stock}
          onChange={onChange}
          fullWidth
          margin="normal"
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
          <Button
            onClick={onSave}
            variant="contained"
            color="primary"
            sx={{ mr: 2 }}
          >
            Save
          </Button>
          <Button onClick={onClose} variant="outlined" color="secondary">
            Cancel
          </Button>
        </div>
      </Box>
    </Modal>
  );
};

export default EditPhoneModal;

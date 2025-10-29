import React, { useState, useEffect } from "react";
import {
  Tab,
  Tabs,
  TextField,
  Button,
  CircularProgress,
  Snackbar,
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  IconButton,
  Divider,
  CardMedia
} from "@mui/material";
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon
} from "@mui/icons-material";
import api from "../../utils/axios";
import { useNavigate } from "react-router-dom";

const ProfilePage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: ""
  });
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [listingDetails, setListingDetails] = useState({
    title: "",
    brand: "",
    price: "",
    stock: "",
    image: ""
  });
  const [listings, setListings] = useState([]);
  const [comments, setComments] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogAction, setDialogAction] = useState({ type: "", data: null });
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  // Load user data on component mount
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user"));

        if (!token || !user) {
          setError("Please log in to access your profile");
          setLoading(false);
          return;
        }

        console.log("Loading user data for:", user.id);
        console.log("Current token:", token);

        const response = await api.get(`/api/user/${user.id}`);
        console.log("User data response:", response.data);

        setProfileData({
          firstName: response.data.firstname,
          lastName: response.data.lastname,
          email: response.data.email
        });

        // Load user's listings
        console.log("Loading user listings...");
        const listingsResponse = await api.get("/api/phone/user/listings");
        console.log("Listings response:", listingsResponse.data);
        setListings(listingsResponse.data);

        // Load comments for user's listings
        console.log("Loading user comments...");
        const commentsResponse = await api.get("/api/review/user/listings");
        console.log("Comments response:", commentsResponse.data);
        setComments(commentsResponse.data);
      } catch (error) {
        console.error("Error in loadUserData:", error);
        console.error("Error details:", error.response?.data);
        if (error.response?.status === 403 || error.response?.status === 401) {
          setError("Your session has expired. Please log in again.");
          // Clear local storage and redirect to login
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/auth");
        } else {
          setError(error.response?.data?.message || "Failed to load user data");
        }
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, [navigate]);

  //  tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setError("");
    // reset file input and image when switching to listing tab
    if (newValue === 2) {
      setImageFile(null);
      setFileInputKey(prev => prev + 1);
    }
  };

  // Handle profile update
  const handleProfileUpdate = async () => {
    if (!password) {
      setError("Please enter your password to update profile");
      return;
    }

    setLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      await api.put(`/api/user/${user.id}`, {
        firstname: profileData.firstName,
        lastname: profileData.lastName,
        email: profileData.email,
        password
      });
      setMessage("Profile updated successfully!");
      setShowSnackbar(true);
      setPassword("");
      setError("");
    } catch (error) {
      console.log("Profile update error:", error.response?.data, error.response?.status);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || "Failed to update profile";

      if (
        (error.response?.status === 403 || error.response?.status === 401) &&
        !/current password is incorrect/i.test(errorMsg)
      ) {
        setError("Your session has expired. Please log in again.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/auth");
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  //  password change
  const handlePasswordChange = async () => {
    // Reset states at the start
    setError("");
    setMessage("");
    setShowSnackbar(false);
    setLoading(false);

    // Validation checks
    if (!password) {
      setError("Current password is required");
      setShowSnackbar(true);
      return;
    }
    if (!newPassword) {
      setError("New password is required");
      setShowSnackbar(true);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError("Passwords don't match");
      setShowSnackbar(true);
      return;
    }

    // pwd strength check
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      setError(
        "Password must be at least 8 characters long and include a capital letter, a lower-case letter, a number and a symbol"
      );
      setShowSnackbar(true);
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      
      if (!token || !user || !user.id) {
        setError("Session expired. Please refresh the page and try again.");
        setShowSnackbar(true);
        setLoading(false);
        return;
      }

      console.log('Starting password change attempt for user:', user.id);
      
      const response = await api.put(`/api/user/${user.id}/password`, {
        currentPassword: password,
        newPassword
      });
      
      console.log('Password change successful:', response.data);
      
      // clear all fields and show success message
      setPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setMessage("Password changed successfully. You will receive a confirmation email.");
      setShowSnackbar(true);
    } catch (error) {
      console.error('Password change error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      });
      
      // handle different error cases
      if (error.response?.status === 401) {
        setError("Current password is incorrect");
        setPassword(""); // Only clear current password field
      } else if (error.response?.status === 403) {
        setError("Session expired. Please refresh the page and try again.");
      } else {
        setError(error.response?.data?.message || "Failed to change password");
      }
      
      setShowSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  // clear error when any pwd field changes
  const handlePasswordInputChange = (value, field) => {
    // reset error states
    setError("");
    setMessage("");
    setShowSnackbar(false);
    
    // update the appropriate pwd field
    switch(field) {
      case 'current':
        setPassword(value);
        break;
      case 'new':
        setNewPassword(value);
        break;
      case 'confirm':
        setConfirmNewPassword(value);
        break;
      default:
        break;
    }
  };

  // handle new listing 
  const handleAddListing = async () => {
    if (
      !listingDetails.title ||
      !listingDetails.price ||
      !listingDetails.brand ||
      !listingDetails.stock ||
      !imageFile
    ) {
      setError("All fields and image are required");
      return;
    }

    // validate stock and price are positive numbers
    if (isNaN(listingDetails.stock) || Number(listingDetails.stock) <= 0) {
      setError("Stock must be a positive number");
      return;
    }
    if (isNaN(listingDetails.price) || Number(listingDetails.price) <= 0) {
      setError("Price must be a positive number");
      return;
    }

    // check if the title is unique for the  listings
    const isTitleUnique = !listings.some(listing => listing.title === listingDetails.title);
    if (!isTitleUnique) {
      setError("A listing with this title already exists");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", listingDetails.title);
      formData.append("brand", listingDetails.brand);
      formData.append("price", listingDetails.price);
      formData.append("stock", listingDetails.stock);
      formData.append("image", imageFile);
      await api.post("/api/phone", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      const response = await api.get("/api/phone/user/listings");
      setListings(response.data);
      setMessage("Listing added successfully!");
      setShowSnackbar(true);
      setListingDetails({
        title: "",
        brand: "",
        price: "",
        stock: "",
        image: ""
      });
      setImageFile(null);
      setFileInputKey((prev) => prev + 1);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add listing");
    } finally {
      setLoading(false);
    }
  };

  // Handle listing enable/disable
  const handleToggleListing = async (listingId, currentStatus) => {
    try {
      await api.put(`/api/phone/${listingId}/toggle`);
      setListings(
        listings.map((listing) =>
          listing._id === listingId
            ? { ...listing, disabled: !currentStatus }
            : listing
        )
      );
      setMessage(
        `Listing ${currentStatus ? "enabled" : "disabled"} successfully`
      );
      setShowSnackbar(true);
    } catch (error) {
      setError("Failed to toggle listing status");
    }
  };

  //  listing deletion
  const handleDeleteListing = async (listingId) => {
    try {
      await api.delete(`/api/phone/${listingId}`);
      setListings(listings.filter((listing) => listing._id !== listingId));
      setMessage("Listing deleted successfully");
      setShowSnackbar(true);
    } catch (error) {
      setError("Failed to delete listing");
    }
  };

  //  comment visibility
  const handleToggleComment = async (commentId, currentStatus) => {
    try {
      await api.put(`/api/review/${commentId}/toggle`);
      setComments(
        comments.map((comment) =>
          comment._id === commentId
            ? { ...comment, hidden: !currentStatus }
            : comment
        )
      );
      setMessage("Comment visibility updated");
      setShowSnackbar(true);
    } catch (error) {
      setError("Failed to update comment visibility");
    }
  };

  //  sign out
  const handleSignOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("authChange"));
    navigate("/");
  };

  // Confirmation dialog
  const handleOpenDialog = (type, data) => {
    setDialogAction({ type, data });
    setOpenDialog(true);
  };

  const handleConfirmDialog = async () => {
    setOpenDialog(false);
    if (dialogAction.type === "delete") {
      await handleDeleteListing(dialogAction.data);
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Typography variant="h4">Profile</Typography>
          <Button variant="contained" color="secondary" onClick={handleSignOut}>
            Sign Out
          </Button>
        </Box>

        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}
        >
        <Tab label="Edit Profile" />
        <Tab label="Change Password" />
        <Tab label="Manage Listings" />
        <Tab label="View Comments" />
      </Tabs>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

      {/* Edit Profile Tab */}
      {activeTab === 0 && (
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
          <TextField
            label="First Name"
            value={profileData.firstName}
                onChange={(e) => {
                  setError("");
                  setProfileData({ ...profileData, firstName: e.target.value });
                }}
                fullWidth
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
          <TextField
            label="Last Name"
            value={profileData.lastName}
                onChange={(e) => {
                  setError("");
                  setProfileData({ ...profileData, lastName: e.target.value });
                }}
                fullWidth
                margin="normal"
              />
            </Grid>
            <Grid item xs={12}>
          <TextField
            label="Email"
            value={profileData.email}
                onChange={(e) => {
                  setError("");
                  setProfileData({ ...profileData, email: e.target.value });
                }}
                fullWidth
                margin="normal"
                disabled
              />
            </Grid>
            <Grid item xs={12}>
          <TextField
                label="Current Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
                fullWidth
                margin="normal"
                helperText="Enter your current password to update profile"
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="contained"
                onClick={handleProfileUpdate}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : "Update Profile"}
          </Button>
            </Grid>
          </Grid>
      )}

      {/* Change Password Tab */}
      {activeTab === 1 && (
          <Grid container spacing={2}>
            <Grid item xs={12}>
          <TextField
            label="Current Password"
            type="password"
            value={password}
                onChange={(e) => handlePasswordInputChange(e.target.value, 'current')}
                fullWidth
                margin="normal"
          />
            </Grid>
            <Grid item xs={12}>
          <TextField
            label="New Password"
            type="password"
            value={newPassword}
                onChange={(e) => handlePasswordInputChange(e.target.value, 'new')}
                fullWidth
                margin="normal"
                helperText="Password must be at least 8 characters long and include a capital letter, a lower-case letter, a number and a symbol"
          />
            </Grid>
            <Grid item xs={12}>
          <TextField
            label="Confirm New Password"
            type="password"
            value={confirmNewPassword}
                onChange={(e) => handlePasswordInputChange(e.target.value, 'confirm')}
                fullWidth
                margin="normal"
          />
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="contained"
                onClick={handlePasswordChange}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : "Change Password"}
          </Button>
            </Grid>
          </Grid>
      )}

      {/* Manage Listings Tab */}
      {activeTab === 2 && (
          <>
            <Typography variant="h6" gutterBottom>
              Add New Listing
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
          <TextField
            label="Title"
            value={listingDetails.title}
                  onChange={(e) => {
                    setError("");
                    setListingDetails({
                      ...listingDetails,
                      title: e.target.value
                    });
                  }}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Brand"
                  value={listingDetails.brand}
                  onChange={(e) => {
                    setError("");
                    setListingDetails({
                      ...listingDetails,
                      brand: e.target.value
                    });
                  }}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
          <TextField
            label="Price"
            type="number"
            value={listingDetails.price}
                  onChange={(e) => {
                    setError("");
                    setListingDetails({
                      ...listingDetails,
                      price: e.target.value
                    });
                  }}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Stock"
                  type="number"
                  value={listingDetails.stock}
                  onChange={(e) => {
                    setError("");
                    setListingDetails({
                      ...listingDetails,
                      stock: e.target.value
                    });
                  }}
                  fullWidth
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12}>
                <Box
                  sx={{ display: "flex", alignItems: "center", minHeight: 40 }}
                >
                  <Button variant="contained" component="label" sx={{ mr: 2 }}>
                    Upload Image
                    <input
                      key={fileInputKey}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        setError("");
                        if (e.target.files && e.target.files[0]) {
                          setImageFile(e.target.files[0]);
                        }
                      }}
          />
                  </Button>
                  <Box sx={{ minWidth: 120 }}>
                    {imageFile ? (
                      <span>{imageFile.name}</span>
                    ) : (
                      <span style={{ visibility: "hidden" }}>placeholder</span>
                    )}
                  </Box>
                  <Box sx={{ minWidth: 110 }}>
                    {imageFile ? (
                      <Button
                        variant="outlined"
                        color="error"
                        sx={{ ml: 2 }}
                        onClick={() => {
                          setImageFile(null);
                          setFileInputKey((prev) => prev + 1);
                        }}
                      >
                        Clear Image
                      </Button>
                    ) : (
                      <span style={{ visibility: "hidden" }}>Clear Image</span>
                    )}
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} style={{ textAlign: "left" }}>
                <Button
                  variant="contained"
                  onClick={handleAddListing}
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : "Add Listing"}
          </Button>
              </Grid>
            </Grid>

            <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
              Your Listings
            </Typography>
            <Grid container spacing={2}>
              {listings.map((listing) => (
                <Grid item xs={12} sm={6} md={4} key={listing._id}>
                  <Card>
                    <CardMedia
                      component="img"
                      height="140"
                      image={`${
                        process.env.REACT_APP_BACKEND_API ||
                        "http://localhost:3002"
                      }/${listing.image}`}
                      alt={listing.title}
                      style={{ objectFit: "contain" }}
                    />
                    <CardContent>
                      <Typography variant="h6">{listing.title}</Typography>
                      <Typography color="textSecondary">
                        Brand: {listing.brand}
                      </Typography>
                      <Typography>Price: ${listing.price}</Typography>
                      <Typography>Stock: {listing.stock}</Typography>
                      <Typography color="textSecondary">
                        Status: {listing.disabled ? "Disabled" : "Active"}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        onClick={() =>
                          handleToggleListing(listing._id, listing.disabled)
                        }
                      >
                        {listing.disabled ? "Enable" : "Disable"}
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        onClick={() => handleOpenDialog("delete", listing._id)}
                      >
                        Delete
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </>
      )}

      {/* View Comments Tab */}
      {activeTab === 3 && (
          <Grid container spacing={2}>
            {listings.map((listing) => (
              <Grid item xs={12} key={listing._id}>
                <Card sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Comments for: {listing.title}
                    </Typography>
                    <Divider sx={{ my: 2 }} />
                    {comments
                      .filter(
                        (comment) =>
                          String(comment.phone?._id || comment.phone) ===
                          String(listing._id)
                      )
                      .map((comment) => (
                        <Box key={comment._id} sx={{ mb: 2 }}>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center"
                            }}
                          >
                            <Typography variant="body1">
                              Rating: {comment.rating}/5
                            </Typography>
                            <IconButton
                              onClick={() =>
                                handleToggleComment(comment._id, comment.hidden)
                              }
                              color={comment.hidden ? "error" : "primary"}
                            >
                              {comment.hidden ? (
                                <VisibilityOffIcon />
                              ) : (
                                <VisibilityIcon />
                              )}
                            </IconButton>
                          </Box>
                          <Typography
                            variant="body2"
                            color={
                              comment.hidden ? "text.secondary" : "text.primary"
                            }
                          >
                            {comment.comment}
                          </Typography>
                          <Divider sx={{ my: 1 }} />
                        </Box>
                      ))}
                    {comments.filter(
                      (comment) =>
                        String(comment.phone?._id || comment.phone) ===
                        String(listing._id)
                    ).length === 0 && (
                      <Typography color="text.secondary">
                        No comments yet for this listing
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Confirmation Dialog */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
          <DialogTitle>
            {dialogAction.type === "delete"
              ? "Delete Listing?"
              : "Confirm Action"}
          </DialogTitle>
          <DialogContent>
            <Typography>
              {dialogAction.type === "delete"
                ? "Are you sure you want to delete this listing? This action cannot be undone."
                : "Are you sure you want to proceed?"}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button onClick={handleConfirmDialog} color="error">
              Confirm
      </Button>
          </DialogActions>
        </Dialog>

        {/* Success Message Snackbar */}
        <Snackbar
          open={showSnackbar}
          autoHideDuration={6000}
          onClose={() => setShowSnackbar(false)}
        >
          <Alert
            onClose={() => setShowSnackbar(false)}
            severity={error ? "error" : "success"}
            sx={{ width: "100%" }}
          >
            {error || message}
          </Alert>
        </Snackbar>
      </Paper>
    </Box>
  );
};

export default ProfilePage;

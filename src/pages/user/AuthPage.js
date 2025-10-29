// src/pages/user/AuthPage.js
import React, { useState } from "react";
import {
  TextField,
  Button,
  Snackbar,
  CircularProgress,
  Box,
  Typography,
  Link,
  Paper
} from "@mui/material";
import { Link as RouterLink, useNavigate, useLocation } from "react-router-dom";
import axios from "../../utils/axios";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

  const validateInputs = () => {
    const { firstName, lastName, email, password, confirmPassword } = formData;

    if (!email || !password) {
      return "Email and password are required";
    }

    if (!isLogin) {
      if (!firstName || !lastName) {
        return "First name and last name are required";
    }
    if (password !== confirmPassword) {
      return "Passwords don't match";
    }
      // Password strength validation
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!passwordRegex.test(password)) {
        return "Password must be at least 8 characters long and include a capital letter, a lower-case letter, a number and a symbol";
    }
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateInputs();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setLoading(true);
    try {
      console.log("Attempting login/signup...");
      const url = isLogin ? "/api/auth/login" : "/api/auth/signup";
      const response = await axios.post(url, {
        firstname: formData.firstName,
        lastname: formData.lastName,
        email: formData.email,
        password: formData.password
      });

      if (isLogin) {
        // Store token and user data
        console.log("Login successful - Response:", response.data);
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        console.log("Stored token:", localStorage.getItem("token"));
        console.log("Stored user:", localStorage.getItem("user"));

        // Dispatch auth change event
        window.dispatchEvent(new Event('authChange'));

        // Redirect to previous page or home
        const from = location.state?.from?.pathname || "/";
        console.log("Redirecting to:", from);
        navigate(from);
      } else {
        setErrorMessage("Check your email to verify your account");
        setIsLogin(true); // Switch to login form
      }
    } catch (error) {
      console.error("Login/Signup error:", error.response?.data || error);
      setErrorMessage(
        error.response?.data?.error ||
          error.response?.data?.message ||
          "An error occurred"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "80vh"
      }}
    >
      <Paper elevation={3} sx={{ p: 4, maxWidth: 400, width: "100%" }}>
        <Typography variant="h4" gutterBottom align="center">
          {isLogin ? "Sign In" : "Sign Up"}
        </Typography>

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <>
            <TextField
              label="First Name"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
                fullWidth
                margin="normal"
                required
            />
            <TextField
              label="Last Name"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
                fullWidth
                margin="normal"
                required
            />
          </>
        )}

        <TextField
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleInputChange}
            fullWidth
            margin="normal"
            required
        />

        <TextField
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleInputChange}
            fullWidth
            margin="normal"
            required
            helperText={
              !isLogin
                ? "Password must be at least 8 characters long and include a capital letter, a lower-case letter, a number and a symbol"
                : ""
            }
        />

        {!isLogin && (
          <TextField
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleInputChange}
              fullWidth
              margin="normal"
              required
          />
        )}

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            disabled={loading}
            sx={{ mt: 2 }}
          >
            {loading ? (
              <CircularProgress size={24} />
            ) : isLogin ? (
              "Sign In"
            ) : (
              "Sign Up"
            )}
        </Button>
      </form>

        <Box sx={{ mt: 2, textAlign: "center" }}>
          <Button onClick={() => setIsLogin(!isLogin)} color="primary">
            {isLogin
              ? "Don't have an account? Sign Up"
              : "Already have an account? Sign In"}
      </Button>

          {isLogin && (
            <Typography sx={{ mt: 2 }}>
              <Link component={RouterLink} to="/reset-password">
                Forgot Password?
              </Link>
            </Typography>
          )}
        </Box>
      </Paper>

      <Snackbar
        open={!!errorMessage}
        autoHideDuration={6000}
        onClose={() => setErrorMessage("")}
        message={errorMessage}
      />
    </Box>
  );
};

export default AuthPage;

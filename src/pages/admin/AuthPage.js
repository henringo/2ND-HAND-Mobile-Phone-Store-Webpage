import React, {useState} from 'react';
import {
    TextField,
    Button,
    Snackbar,
    CircularProgress,
    Box,
    Typography,
    Paper
} from '@mui/material';
import {useNavigate} from 'react-router-dom';
import axios from '../../utils/axios'; // Same axios

const AdminAuthPage = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const {name, value} = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.email || !formData.password) {
            setErrorMessage('Email and password are required');
            return;
        }

        setLoading(true);
        try {
            console.log('Attempting admin login...');
            const response = await axios.post('/api/admin/login', {
                email: formData.email,
                password: formData.password,
            });


            // Save token in localStorage
            localStorage.setItem('authToken', response.data.token);
            // Save user info in localStorage (as only isAdmin and email are sent)
            localStorage.setItem('user', JSON.stringify({
                email: response.data.user.email,
                isAdmin: response.data.user.isAdmin,
            }));

            // Redirect to admin dashboard
            navigate('/admin/dashboard');

        } catch (error) {
            console.error('Admin login error:', error.response?.data || error);
            setErrorMessage(error.response?.data?.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '80vh'
        }}>
            <Paper elevation={3} sx={{p: 4, maxWidth: 400, width: '100%'}}>
                <Typography variant="h4" gutterBottom align="center">
                    Admin Login
                </Typography>

                <form onSubmit={handleSubmit}>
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
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        fullWidth
                        disabled={loading}
                        sx={{mt: 2}}
                    >
                        {loading ? <CircularProgress size={24}/> : 'Sign In'}
                    </Button>
                </form>
            </Paper>

            <Snackbar
                open={!!errorMessage}
                autoHideDuration={6000}
                onClose={() => setErrorMessage('')}
                message={errorMessage}
            />
        </Box>
    );
};

export default AdminAuthPage;

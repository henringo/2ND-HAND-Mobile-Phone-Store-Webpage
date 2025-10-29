// src/utils/adminActions.js
import axios from './axios';

// Helper function to get the token from localStorage
const getToken = () => localStorage.getItem('authToken');

export const handleToggleUser = async (userId) => {
    const token = getToken();  // Fetch the token here
    console.log("INSIDE toggle, token:", token);

    try {
        const response = await axios.put(`/api/user/toggle/${userId}`, {}, {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        });
        return response.data.message;
    } catch (err) {
        console.error('Error toggling user:', err);
        throw err;
    }
};

export const handleDeleteUser = async (userId) => {
    const token = getToken();  // Fetch the token here
    try {
        if (window.confirm('Are you sure you want to delete this user?')) {
            const response = await axios.delete(`/api/user/delete/${userId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            return response.data.message;
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        throw error;
    }
};

export const handleToggleListing = async (listingId) => {
    const token = getToken();  // Fetch the token here
    try {
        const response = await axios.put(`/api/phone/toggle/${listingId}`, {}, {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        });
        return response.data.message;
    } catch (err) {
        console.error('Error toggling listing:', err);
        throw err;
    }
};

export const handleToggleReview = async (id) => {
    const token = getToken();  // Fetch the token here
    try {
        const response = await axios.put(`/api/review/admin/${id}/toggle`, {}, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (response.status === 200 && response.data.review) {
            return response.data.message;
        } else {
            throw new Error('Failed to toggle review visibility');
        }
    } catch (err) {
        console.error('Error toggling review visibility:', err);
        throw err;
    }
};

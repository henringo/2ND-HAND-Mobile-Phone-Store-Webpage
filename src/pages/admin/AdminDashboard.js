// components/admin/AdminDashboard.js

import React, {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import axios from '../../utils/axios';
import UserTable from './UserTable';
import PhoneTable from './PhoneTable';
import ReviewTable from './ReviewTable';
import SalesTable from "./SalesTable";
import EditUserModal from './../../components/admin/EditUserModal';
import {
    handleToggleUser,
    handleDeleteUser,
    handleToggleListing,
    handleToggleReview
} from '../../utils/adminActions';

import {
    Card,
    CardContent,
    Typography,
    Box,
    Tabs,
    Tab,
} from '@mui/material';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [phones, setPhones] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(0);
    const [selectedUser, setSelectedUser] = useState(null);
    const [userListings, setUserListings] = useState([]);
    const [userReviews, setUserReviews] = useState([]);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editForm, setEditForm] = useState({firstname: '', lastname: '', email: ''});
    const [transactions, setTransactions] = useState([]);

    // ➡️ Interceptor to catch 401 errors and handle session expiration

    // let isAlertShown = false;
    // axios.interceptors.response.use(
    //     response => response,
    //     error => {
    //         if (error.response && error.response.status === 401 && !isAlertShown) {
    //             isAlertShown = true;  // Set the flag
    //             console.log(error.response);
    //             alert('Session expired due to inactivity. Please log in again.');
    //             localStorage.removeItem('authToken');
    //             window.location.href = '/admin'; // Redirect to login page
    //         }
    //         return Promise.reject(error);
    //     }
    // );
    // ➡️ Fetch data on component mount
    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('authToken');
            if (!token) return;

            try {
                const config = {headers: {'Authorization': `Bearer ${token}`}};
                const [userRes, phoneRes, reviewRes, transactionRes] = await Promise.all([
                    axios.get('/api/user', config),
                    axios.get('/api/phone/get/all/', config),
                    axios.get('/api/review', config),
                    axios.get('/api/transaction', config),
                ]);

                setUsers(userRes.data);
                setPhones(phoneRes.data);
                setReviews(reviewRes.data);
                setTransactions(transactionRes.data);

                setLoading(false);
            } catch (err) {
                console.error('Error fetching admin data:', err);
            }
        };

        fetchData();
    }, [navigate]);

    // ➡️ Edit modal logic
    const openEditModal = (user) => {
        setSelectedUser(user);
        setEditForm({firstname: user.firstname, lastname: user.lastname, email: user.email});
        setUserListings(phones.filter(phone => phone.seller?._id === user._id));
        setUserReviews(reviews.filter(review => review.user?._id === user._id));
        setEditModalOpen(true);
    };

    const handleEditChange = (e) => {
        const {name, value} = e.target;
        setEditForm((prevForm) => ({
            ...prevForm,
            [name]: value,
        }));
    };

    const handleSaveEdit = async () => {
        try {
            const token = localStorage.getItem('authToken');
            const response = await axios.put(`/api/user/admin/${selectedUser._id}`, editForm, {
                headers: {Authorization: `Bearer ${token}`}
            });

            const updatedUser = response.data;
            setUsers(prevUsers =>
                prevUsers.map(u => u._id === updatedUser._id ? updatedUser : u)
            );
            setEditModalOpen(false);
        } catch (err) {
            console.error('Error updating user:', err);
        }
    };

    // ➡️ Toggle user status
    const toggleUserActiveStatus = async (userId) => {
        try {
            await handleToggleUser(userId);
            setUsers(prev =>
                prev.map(user =>
                    user._id === userId ? {...user, active: !user.active} : user
                )
            );
        } catch (err) {
            alert('Failed to toggle user status.');
        }
    };

    // ➡️ Toggle phone status
    const togglePhoneDisabledStatus = async (phoneId) => {
        if (window.confirm('Are you sure you want to change the status of this listing?')) {
            try {
                const message = await handleToggleListing(phoneId);
                alert(message);
                setPhones(prevPhones =>
                    prevPhones.map(phone =>
                        phone._id === phoneId ? {...phone, disabled: !phone.disabled} : phone
                    )
                );
            } catch (err) {
                alert('Failed to toggle listing status.');
            }
        }
    };

    // ➡️ Toggle review visibility
    const toggleReviewVisibility = async (reviewId) => {
        try {
            const message = await handleToggleReview(reviewId);
            alert(message);
            setReviews(prev =>
                prev.map(review =>
                    review._id === reviewId ? {...review, hidden: !review.hidden} : review
                )
            );
        } catch (err) {
            alert('Failed to toggle review visibility.');
        }
    };

    // ➡️ Delete user
    const deleteUser = async (userId) => {
        try {
            const message = await handleDeleteUser(userId);
            alert(message);
            setUsers(users.filter(user => user._id !== userId));
        } catch (err) {
            console.error('Error deleting user:', err);
            alert('Failed to delete user');
        }
    };


    if (loading) return <div className="p-8 text-center">Loading dashboard...</div>;

    return (
        <Box className="min-h-screen p-8">
            <Typography variant="h3" align="center" gutterBottom>
                Admin Dashboard
            </Typography>

            <Card sx={{marginBottom: 4, height: 80}}>
                <CardContent>
                    <Tabs
                        value={activeTab}
                        onChange={(e, newValue) => setActiveTab(newValue)}
                        variant="fullWidth"
                        textColor="primary"
                        indicatorColor="primary"
                    >
                        <Tab label="Users"/>
                        <Tab label="Phones"/>
                        <Tab label="Reviews"/>
                        <Tab label="Sales"/>
                    </Tabs>
                </CardContent>
            </Card>

            <Box sx={{display: 'flex', justifyContent: 'center'}}>
                <Box sx={{width: 1000, margin: 'auto'}}>
                    {activeTab === 0 &&
                        <UserTable users={users} openEditModal={openEditModal} handleToggleUser={toggleUserActiveStatus}
                                   handleDeleteUser={deleteUser}/>}
                    {activeTab === 1 && <PhoneTable phones={phones} handleDisableListing={togglePhoneDisabledStatus}/>}
                    {activeTab === 2 && <ReviewTable reviews={reviews} handleToggleReview={toggleReviewVisibility}/>}
                    {activeTab === 3 && <SalesTable transactions={transactions}/>}

                </Box>
            </Box>

            {editModalOpen && selectedUser && (
                <EditUserModal
                    user={selectedUser}
                    formData={editForm}
                    onChange={handleEditChange}
                    onClose={() => setEditModalOpen(false)}
                    onSave={handleSaveEdit}
                    listings={userListings}
                    reviews={userReviews}
                />
            )}
        </Box>
    );
};

export default AdminDashboard;

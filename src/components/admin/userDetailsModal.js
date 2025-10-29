import React, {useEffect, useState} from 'react';
import {Modal, Box, Typography, CircularProgress, Button, Alert, Divider, Rating} from '@mui/material';
import axios from '../../utils/axios';

const UserDetailsModal = ({user, onClose}) => {
    const [phones, setPhones] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (user) {
            const fetchUserDetails = async () => {
                setLoading(true);
                setError("");
                try {
                    const authToken = localStorage.getItem("authToken");
                    if (!authToken) {
                        setError("User not authenticated");
                        setLoading(false);
                        return;
                    }

                    const config = {
                        headers: {
                            Authorization: `Bearer ${authToken}`,
                        },
                    };

                    const phoneResponse = await axios.get(`/api/phone/users/${user._id}`, config);
                    if (phoneResponse.data.success) {
                        setPhones(phoneResponse.data.phones);
                    } else {
                        setError("Failed to fetch phones");
                    }

                    const reviewResponse = await axios.get(`/api/review/users/${user._id}`, config);
                    if (reviewResponse.data.success) {
                        setReviews(reviewResponse.data.reviews);
                    } else {
                        setError((prev) => prev ? prev + " | Failed to fetch reviews" : "Failed to fetch reviews");
                    }
                } catch (err) {
                    console.error('Error fetching user data:', err.message);
                    setError("Error fetching user data");
                } finally {
                    setLoading(false);
                }
            };

            fetchUserDetails();
        } else {
            setPhones([]);
            setReviews([]);
            setError("");
            setLoading(false);
        }
    }, [user]);

    return (
        <Modal open={Boolean(user)} onClose={onClose}>
            <Box sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                bgcolor: 'background.paper',
                borderRadius: 2,
                boxShadow: 24,
                p: 4,
                width: 600,
                maxHeight: '80vh',
                overflowY: 'auto',
            }}>
                <Typography variant="h6" gutterBottom>
                    User Details - {user?.firstname} {user?.lastname}
                </Typography>

                {loading ? (
                    <Box sx={{display: 'flex', justifyContent: 'center', my: 4}}>
                        <CircularProgress/>
                    </Box>
                ) : error ? (
                    <Alert severity="error" sx={{mb: 2}}>{error}</Alert>
                ) : (
                    <>
                        {/* Phones Listed */}
                        <Typography variant="subtitle1" gutterBottom sx={{fontWeight: 'bold', mt: 1}}>
                            Phones Listed:
                        </Typography>
                        {phones.length > 0 ? (
                            phones.map((phone, idx) => (
                                <Box key={phone._id} sx={{mb: idx !== phones.length - 1 ? 1.5 : 0}}>
                                    <Typography variant="body1" sx={{ml: 1}}>
                                        • <strong>{phone.title}</strong> ({phone.brand})
                                    </Typography>
                                    <Typography variant="body2" sx={{ml: 3, color: 'text.secondary'}}>
                                        Price: ${phone.price} | Stock: {phone.stock}
                                    </Typography>
                                    <Divider sx={{mt: 1}}/>
                                </Box>
                            ))
                        ) : (
                            <Typography variant="body2" sx={{fontStyle: 'italic', color: 'text.secondary'}}>
                                No listings found.
                            </Typography>
                        )}

                        {/* Reviews Written */}
                        <Typography variant="subtitle1" gutterBottom sx={{fontWeight: 'bold', mt: 3}}>
                            Reviews Written:
                        </Typography>
                        {reviews.length > 0 ? (
                            reviews.map((review, idx) => (
                                <Box key={review._id} sx={{mb: idx !== reviews.length - 1 ? 1.5 : 0}}>
                                    <Typography variant="body1" sx={{ml: 1}}>
                                        • {review.comment}
                                    </Typography>

                                    <Box sx={{
                                        ml: 3,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        color: 'text.secondary'
                                    }}>
                                        <Typography variant="body2" sx={{fontStyle: 'italic'}}>
                                            (For: <strong>{review.phone?.title || 'Unknown'}</strong> - {review.phone?.brand || 'Unknown Brand'})
                                        </Typography>

                                        {/* Displaying the rating */}
                                        <Rating value={review.rating} readOnly size="small"/>
                                    </Box>

                                    <Divider sx={{mt: 1}}/>
                                </Box>
                            ))
                        ) : (
                            <Typography variant="body2" sx={{fontStyle: 'italic', color: 'text.secondary'}}>
                                No reviews found.
                            </Typography>
                        )}
                    </>
                )}

                <Box sx={{display: 'flex', justifyContent: 'flex-end', mt: 3}}>
                    <Button variant="contained" onClick={onClose}>Close</Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default UserDetailsModal;

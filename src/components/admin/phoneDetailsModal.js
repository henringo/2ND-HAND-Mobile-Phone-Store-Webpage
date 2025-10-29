import React, {useEffect, useState} from 'react';
import {Modal, Box, Typography, CircularProgress, List, ListItem, Divider, Alert, Button, Rating} from '@mui/material';
import axios from '../../utils/axios';

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 600,
    bgcolor: 'background.paper',
    borderRadius: 2,
    boxShadow: 24,
    p: 4,
    maxHeight: '80vh',
    overflowY: 'auto',
};

const PhoneDetailsModal = ({phone, onClose}) => {
    const [loading, setLoading] = useState(true);
    const [reviews, setReviews] = useState([]);
    const [seller, setSeller] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!phone) return;

        const fetchDetails = async () => {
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

                // Fetch reviews for the phone
                const reviewsRes = await axios.get(`/api/phone/review/${phone._id}`, config);
                setReviews(reviewsRes.data.reviews);
                // Fetch seller info
                const sellerRes = await axios.get(`/api/phone/seller/${phone.seller}`, config);
                setSeller(sellerRes.data.seller);

                console.log("REVIEWS", reviewsRes.data)

                console.log("SELLERS", sellerRes.data)

            } catch (err) {
                console.error('Failed to fetch phone details', err.message);
                setError("Failed to fetch phone details");
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [phone]);

    return (
        <Modal open={!!phone} onClose={onClose}>
            <Box sx={style}>
                <Typography variant="h6" mb={2}>Phone Details: {phone?.title}</Typography>
                {loading ? (
                    <CircularProgress/>
                ) : error ? (
                    <Alert severity="error" sx={{mb: 2}}>{error}</Alert>
                ) : (
                    <>
                        <Typography variant="subtitle1" gutterBottom>Seller Info:</Typography>
                        {seller ? (
                            <Box mb={3}>
                                <Typography>Name: {seller.firstname} {seller.lastname}</Typography>
                                <Typography>Email: {seller.email}</Typography>
                            </Box>
                        ) : (
                            <Typography>No seller info available</Typography>
                        )}

                        <Typography variant="subtitle1" gutterBottom>Reviews:</Typography>
                        {reviews.length ? (
                            <List>
                                {reviews.map((review) => (
                                    <React.Fragment key={review._id}>
                                        <ListItem>
                                            <Box>
                                                <Typography><strong>{review.reviewerName}</strong> </Typography>
                                                                                        <Rating value={review.rating} readOnly size="small"/>

                                                <Typography>{review.comment}</Typography>
                                            </Box>
                                        </ListItem>
                                        <Divider/>
                                    </React.Fragment>
                                ))}
                            </List>
                        ) : (
                            <Typography>No reviews found</Typography>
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

export default PhoneDetailsModal;
import React, {useState} from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    TextField,
    Box,
    Pagination,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
} from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';

const ReviewTable = ({reviews, handleToggleReview}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('all'); // all / hidden / visible
    const [sortConfig, setSortConfig] = useState({key: '', direction: ''});
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    const handleFilterChange = (e) => {
        setFilterStatus(e.target.value);
        setCurrentPage(1);
    };

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        } else if (sortConfig.key === key && sortConfig.direction === 'desc') {
            direction = '';
            key = '';
        }
        setSortConfig({key, direction});
    };

    const getSortIcon = (key) => {
        if (sortConfig.key === key) {
            if (sortConfig.direction === 'asc') return <ArrowUpwardIcon fontSize="small"/>;
            if (sortConfig.direction === 'desc') return <ArrowDownwardIcon fontSize="small"/>;
        }
        return <UnfoldMoreIcon fontSize="small"/>;
    };

    // Filtering by search and status
    const filteredReviews = reviews
        .filter((review) => {
            const matchesSearch =
                `${review.reviewer?.firstname ?? ''} ${review.reviewer?.lastname ?? ''}`
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                (review.phone?.title ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (review.comment ?? '').toLowerCase().includes(searchQuery.toLowerCase());

            const matchesStatus =
                filterStatus === 'all' ||
                (filterStatus === 'hidden' && review.hidden) ||
                (filterStatus === 'visible' && !review.hidden);

            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            if (!sortConfig.key) return 0;

            let valueA = '';
            let valueB = '';

            if (sortConfig.key === 'user') {
                valueA = `${a.reviewer?.firstname ?? ''} ${a.reviewer?.lastname ?? ''}`.toLowerCase();
                valueB = `${b.reviewer?.firstname ?? ''} ${b.reviewer?.lastname ?? ''}`.toLowerCase();
            } else if (sortConfig.key === 'listing') {
                valueA = (a.phone?.title ?? '').toLowerCase();
                valueB = (b.phone?.title ?? '').toLowerCase();
            }

            if (valueA < valueB) return sortConfig.direction === 'asc' ? -1 : 1;
            if (valueA > valueB) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

    const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);
    const paginatedReviews = filteredReviews.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handlePageChange = (event, value) => {
        setCurrentPage(value);
    };

    return (
        <Box sx={{display: 'flex', justifyContent: 'center', marginTop: 2, flexDirection: 'column'}}>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, marginBottom: 2 }}>
                <TextField
                    label="Search by User, Comment, or Listing"
                    variant="outlined"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    sx={{marginBottom: 2, width: '400px', alignSelf: 'center'}}
                />

                <FormControl sx={{marginBottom: 2, width: '200px', alignSelf: 'center'}}>
                    <InputLabel>Status</InputLabel>
                    <Select value={filterStatus} label="Status" onChange={handleFilterChange}>
                        <MenuItem value="all">All</MenuItem>
                        <MenuItem value="visible">Visible</MenuItem>
                        <MenuItem value="hidden">Hidden</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            <TableContainer component={Paper} sx={{marginTop: 2, maxHeight: '600px', overflow: 'auto'}}>
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell onClick={() => handleSort('user')} sx={{cursor: 'pointer'}}>
                                <strong>User</strong> {getSortIcon('user')}
                            </TableCell>
                            <TableCell onClick={() => handleSort('listing')} sx={{cursor: 'pointer'}}>
                                <strong>Listing</strong> {getSortIcon('listing')}
                            </TableCell>
                            <TableCell><strong>Comment</strong></TableCell>
                            <TableCell><strong>Actions</strong></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {paginatedReviews.map((review) => (
                            <TableRow key={review._id}>
                                <TableCell>
                                    {review.reviewer?.firstname} {review.reviewer?.lastname}
                                </TableCell>
                                <TableCell>{review.phone?.title}</TableCell>
                                <TableCell>{review.comment}</TableCell>
                                <TableCell>
                                    <Button
                                        variant={review.hidden ? "contained" : "outlined"}
                                        color={review.hidden ? "error" : "primary"}
                                        size="small"
                                        onClick={() => handleToggleReview(review._id)}
                                        sx={{marginRight: 1}}
                                    >
                                        {review.hidden ? 'Unhide' : 'Hide'} Review
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box sx={{display: 'flex', justifyContent: 'center', marginTop: 2}}>
                <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={handlePageChange}
                    variant="outlined"
                    color="primary"
                />
            </Box>
        </Box>
    );
};

export default ReviewTable;

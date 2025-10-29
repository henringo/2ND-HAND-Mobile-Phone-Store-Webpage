import React, { useState } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    Box,
    TextField,
    Pagination,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
} from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import EditPhoneModal from './../../components/admin/EditPhoneModal';
import PhoneDetailsModal from './../../components/admin/phoneDetailsModal';  // New import
import axios from '../../utils/axios';

const PhoneTable = ({ phones, setPhones, handleDisableListing }) => {
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [selectedPhone, setSelectedPhone] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        brand: '',
        price: '',
        stock: '',
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const [sortConfig, setSortConfig] = useState({ key: '', direction: '' });

    // New state for PhoneDetailsModal
    const [detailsModalOpen, setDetailsModalOpen] = useState(false);
    const [selectedDetailsPhone, setSelectedDetailsPhone] = useState(null);

    const openEditModal = (phone) => {
        setSelectedPhone(phone);
        setFormData({
            title: phone.title,
            brand: phone.brand,
            price: phone.price,
            stock: phone.stock,
        });
        setEditModalOpen(true);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSave = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('authToken');
            const response = await axios.put(`/api/phone/update/${selectedPhone._id}`, formData, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const updatedPhone = response.data;

            setPhones((prev) =>
                prev.map((phone) =>
                    phone._id === updatedPhone._id ? updatedPhone : phone
                )
            );

            setEditModalOpen(false);
        } catch (err) {
            alert('Failed to update the listing');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (event, value) => {
        setCurrentPage(value);
    };

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        } else if (sortConfig.key === key && sortConfig.direction === 'desc') {
            direction = '';
            key = '';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key) => {
        if (sortConfig.key === key) {
            if (sortConfig.direction === 'asc') return <ArrowUpwardIcon fontSize="small" />;
            if (sortConfig.direction === 'desc') return <ArrowDownwardIcon fontSize="small" />;
        }
        return <UnfoldMoreIcon fontSize="small" />;
    };

    // Filter by search term
    const filteredBySearch = phones.filter((phone) =>
        phone.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        phone.brand.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Filter by status
    const filteredPhones = filteredBySearch.filter((phone) => {
        if (statusFilter === 'All') return true;
        if (statusFilter === 'Active') return !phone.disabled;
        if (statusFilter === 'Disabled') return phone.disabled;
        return true;
    });

    // Sort filtered phones if sorting enabled
    const sortedPhones = sortConfig.key
        ? [...filteredPhones].sort((a, b) => {
            let valA = a[sortConfig.key];
            let valB = b[sortConfig.key];

            if (sortConfig.key === 'price' || sortConfig.key === 'stock') {
                valA = Number(valA);
                valB = Number(valB);
            } else {
                valA = valA.toString().toLowerCase();
                valB = valB.toString().toLowerCase();
            }

            if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
            if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        })
        : filteredPhones;

    const totalPages = Math.ceil(sortedPhones.length / itemsPerPage);

    const paginatedPhones = sortedPhones.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Open phone details modal
    const openDetailsModal = (phone) => {
        setSelectedDetailsPhone(phone);
        setDetailsModalOpen(true);
    };

    const closeDetailsModal = () => {
        setDetailsModalOpen(false);
        setSelectedDetailsPhone(null);
    };

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: 2, flexDirection: 'column' }}>
            {/* Search and Status Filter Row */}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, marginBottom: 2 }}>
                <TextField
                    label="Search by Title or Brand"
                    variant="outlined"
                    sx={{ width: '400px' }}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                    value={searchTerm}
                />

                <FormControl sx={{ minWidth: 150 }}>
                    <InputLabel id="status-filter-label">Filter by Status</InputLabel>
                    <Select
                        labelId="status-filter-label"
                        value={statusFilter}
                        label="Filter by Status"
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                    >
                        <MenuItem value="All">All</MenuItem>
                        <MenuItem value="Active">Active</MenuItem>
                        <MenuItem value="Disabled">Disabled</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            {/* Phone Table */}
            <TableContainer component={Paper} sx={{ maxHeight: '500px', overflow: 'auto' }}>
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell onClick={() => handleSort('title')} sx={{ cursor: 'pointer' }}>
                                <strong>Title</strong> {getSortIcon('title')}
                            </TableCell>
                            <TableCell onClick={() => handleSort('brand')} sx={{ cursor: 'pointer' }}>
                                <strong>Brand</strong> {getSortIcon('brand')}
                            </TableCell>
                            <TableCell onClick={() => handleSort('price')} sx={{ cursor: 'pointer' }}>
                                <strong>Price</strong> {getSortIcon('price')}
                            </TableCell>
                            <TableCell onClick={() => handleSort('stock')} sx={{ cursor: 'pointer' }}>
                                <strong>Stock</strong> {getSortIcon('stock')}
                            </TableCell>
                            <TableCell><strong>Status</strong></TableCell>
                            <TableCell><strong>Actions</strong></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {paginatedPhones.map((phone) => (
                            <TableRow key={phone._id}>
                                <TableCell>{phone.title}</TableCell>
                                <TableCell>{phone.brand}</TableCell>
                                <TableCell>${phone.price}</TableCell>
                                <TableCell>{phone.stock}</TableCell>
                                <TableCell>{phone.disabled ? "Disabled" : "Active"}</TableCell>
                                <TableCell>
                                    <Button
                                        variant="outlined"
                                        color={!phone.disabled ? "warning" : "success"}
                                        sx={{ marginRight: 1 }}
                                        size="small"
                                        onClick={() => handleDisableListing(phone._id)}
                                    >
                                        {!phone.disabled ? 'Disable' : 'Enable'}
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="info"
                                        size="small"

                                        sx={{ marginRight: 1 }}
                                        onClick={() => openEditModal(phone)}
                                        disabled={loading}
                                    >
                                        {loading ? "Saving..." : "Edit"}
                                    </Button>

                                    {/* button to open details modal */}
                                    <Button
                                        variant="outlined"
                                        color="primary"
                                        size="small"
                                        onClick={() => openDetailsModal(phone)}
                                    >
                                        Reviews & Seller
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Pagination */}
            <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: 2 }}>
                <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={handlePageChange}
                    variant="outlined"
                    color="primary"
                />
            </Box>

            {/* Edit Modal */}
            {editModalOpen && (
                <EditPhoneModal
                    phone={selectedPhone}
                    formData={formData}
                    onChange={handleChange}
                    onSave={handleSave}
                    onClose={() => setEditModalOpen(false)}
                />
            )}

            {/* Details Modal */}
            {detailsModalOpen && (
                <PhoneDetailsModal
                    phone={selectedDetailsPhone}
                    onClose={closeDetailsModal}
                />
            )}
        </Box>
    );
};

export default PhoneTable;

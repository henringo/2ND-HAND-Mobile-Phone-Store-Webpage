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
import UserDetailsModal from '../../components/admin/userDetailsModal';

const UserTable = ({users, openEditModal, handleToggleUser, handleDeleteUser}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedUser, setSelectedUser] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [sortConfig, setSortConfig] = useState({key: '', direction: ''});
    const [filterStatus, setFilterStatus] = useState('all');

    const itemsPerPage = 5;

    // Handle Search Change
    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    // Handle Filter Change
    const handleFilterChange = (e) => {
        setFilterStatus(e.target.value);
        setCurrentPage(1);
    };

    // Sort Logic
    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        } else if (sortConfig.key === key && sortConfig.direction === 'desc') {
            direction = '';
            key = ''; // Reset sorting if clicked again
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

    // Filter and Sort the users
    const filteredUsers = users
        .filter((user) => {
            // Apply search filter
            const matchesSearch = `${user.firstname} ${user.lastname}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.email.toLowerCase().includes(searchQuery.toLowerCase());

            // Apply status filter
            const matchesStatus =
                filterStatus === 'all' ||
                (filterStatus === 'active' && user.active) ||
                (filterStatus === 'disabled' && !user.active);

            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            if (sortConfig.key) {
                let valueA, valueB;

                if (sortConfig.key === 'firstname') {
                    // Sort by full name
                    valueA = `${a.firstname} ${a.lastname}`.toLowerCase();
                    valueB = `${b.firstname} ${b.lastname}`.toLowerCase();
                } else if (sortConfig.key === 'lastLogin') {
                    valueA = new Date(a.lastLogin);
                    valueB = new Date(b.lastLogin);
                } else {
                    // For email or any other string field
                    valueA = a[sortConfig.key]?.toString().toLowerCase() || '';
                    valueB = b[sortConfig.key]?.toString().toLowerCase() || '';
                }

                if (valueA < valueB) return sortConfig.direction === 'asc' ? -1 : 1;
                if (valueA > valueB) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            }
            return 0;
        });

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handlePageChange = (event, value) => {
        setCurrentPage(value);
    };

    const handleOpenModal = (user) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
    };

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: 2, flexDirection: 'column' }}>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, marginBottom: 2 }}>
                <TextField
                    label="Search by Name or Email"
                    variant="outlined"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    sx={{marginBottom: 2, width: '400px', alignSelf: 'center'}}
                />

                <FormControl sx={{minWidth: 150}}>
                    <InputLabel>Filter Based On Status</InputLabel>
                    <Select value={filterStatus} label="Filter Based On Status" onChange={handleFilterChange}>
                        <MenuItem value="all">All</MenuItem>
                        <MenuItem value="active">Active</MenuItem>
                        <MenuItem value="disabled">Disabled</MenuItem>
                    </Select>
                </FormControl>
                </Box>

                <TableContainer component={Paper} sx={{marginTop: 2, maxHeight: '600px', overflow: 'auto'}}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell
                                    onClick={() => handleSort('firstname')}
                                    sx={{cursor: 'pointer', userSelect: 'none'}}
                                >
                                    <strong>Name</strong> {getSortIcon('firstname')}
                                </TableCell>
                                <TableCell
                                    onClick={() => handleSort('email')}
                                    sx={{cursor: 'pointer', userSelect: 'none'}}
                                >
                                    <strong>Email</strong> {getSortIcon('email')}
                                </TableCell>
                                <TableCell
                                    onClick={() => handleSort('lastLogin')}
                                    sx={{cursor: 'pointer', userSelect: 'none'}}
                                >
                                    <strong>Last Login</strong> {getSortIcon('lastLogin')}
                                </TableCell>
                                <TableCell>
                                    <strong>Actions</strong>
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedUsers.map((user) => (
                                <TableRow key={user._id}>
                                    <TableCell>
                                        {user.firstname} {user.lastname}
                                    </TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}
                                    </TableCell>
                                    {!user.isAdmin && (
                                    <TableCell>
                                        <Button
                                            variant="outlined"
                                            color={user.active ? "warning" : "success"}
                                            sx={{marginRight: 1}}
                                            size="small"
                                            onClick={() => !user.isAdmin && handleToggleUser(user._id)}
                                        >
                                            {user.active ? 'Disable' : 'Enable'}
                                        </Button>

                                        <Button
                                            variant="outlined"
                                            color="info"
                                            sx={{marginRight: 1}}
                                            size="small"
                                            onClick={() => !user.isAdmin &&  openEditModal(user)}
                                        >
                                            Edit
                                        </Button>

                                        <Button
                                            variant="outlined"
                                            color="primary"
                                            size="small"
                                            sx={{marginRight: 1}}
                                            onClick={() => !user.isAdmin && handleOpenModal(user)}
                                        >
                                            View Listings & Reviews
                                        </Button>

                                        <Button
                                            variant="outlined"
                                            color="error"
                                            size="small"
                                            onClick={() => !user.isAdmin && handleDeleteUser(user._id)}
                                        >
                                            Delete
                                        </Button>
                                    </TableCell>
                                        )}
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

                {isModalOpen && (
                    <UserDetailsModal user={selectedUser} onClose={handleCloseModal}/>
                )}

        </Box>
    );
};

export default UserTable;

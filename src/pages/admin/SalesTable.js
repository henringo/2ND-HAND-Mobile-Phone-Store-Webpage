import React, { useState } from 'react';
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Button, Stack,
  Typography, TextField, Box
} from '@mui/material';
import { saveAs } from 'file-saver';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';

const SalesTable = ({ transactions }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: '', direction: '' });

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    } else if (sortConfig.key === key && sortConfig.direction === 'desc') {
      key = '';
      direction = '';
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

  // Filter transactions by search query
  const filteredTransactions = transactions.filter(transaction => {
    const buyerName = `${transaction.buyer?.firstname ?? ''} ${transaction.buyer?.lastname ?? ''}`.toLowerCase();
    const buyerEmail = transaction.buyer?.email?.toLowerCase() ?? '';
    const itemsTitles = transaction.items
      .map(i => i.phone?.title?.toLowerCase() ?? 'Phone does not exist')
      .join(' ');
    const query = searchQuery.toLowerCase();

    return (
      buyerName.includes(query) ||
      buyerEmail.includes(query) ||
      itemsTitles.includes(query)
    );
  });

  // Sort filtered transactions
  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    if (!sortConfig.key) return 0;

    let valA, valB;

    switch (sortConfig.key) {
      case 'timestamp':
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
        break;
      case 'buyer':
        valA = `${a.buyer?.firstname ?? ''} ${a.buyer?.lastname ?? ''}`.toLowerCase();
        valB = `${b.buyer?.firstname ?? ''} ${b.buyer?.lastname ?? ''}`.toLowerCase();
        break;
      case 'email':
        valA = a.buyer?.email?.toLowerCase() ?? '';
        valB = b.buyer?.email?.toLowerCase() ?? '';
        break;
      case 'total':
        valA = a.total;
        valB = b.total;
        break;
      default:
        return 0;
    }

    if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
    if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  // CSV export with filtered + sorted data
  const exportToCSV = () => {
    const csvData = sortedTransactions.map(transaction => ({
      Buyer: `${transaction.buyer?.firstname ?? 'N/A'} ${transaction.buyer?.lastname ?? ''}`,
      Email: transaction.buyer?.email ?? 'N/A',
      Timestamp: new Date(transaction.createdAt).toLocaleString(),
      Items: transaction.items
        .map(item => `${item.phone?.title ?? 'Phone does not exist'} (x${item.quantity})`)
        .join('; '),
      Total: `$${transaction.total.toFixed(2)}`
    }));

    const headers = ["Buyer", "Email", "Timestamp", "Items", "Total"];
    const csvContent = [
      headers.join(","),
      ...csvData.map(row => Object.values(row).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "sales_logs.csv");
  };

  // JSON export with filtered + sorted data
  const exportToJSON = () => {
    const blob = new Blob([JSON.stringify(sortedTransactions, null, 2)], { type: "application/json" });
    saveAs(blob, "sales_logs.json");
  };

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <TextField
          label="Search by Buyer, Email or Item"
          variant="outlined"
          value={searchQuery}
          onChange={handleSearchChange}
          sx={{ width: '400px' }}
        />
        <Box>
          <Button onClick={exportToCSV} variant="outlined" color="primary" sx={{ mr: 2 }}>
            Export as CSV
          </Button>
          <Button onClick={exportToJSON} variant="outlined" color="secondary">
            Export as JSON
          </Button>
        </Box>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell onClick={() => handleSort('timestamp')} sx={{ cursor: 'pointer' }}>
                Timestamp {getSortIcon('timestamp')}
              </TableCell>
              <TableCell onClick={() => handleSort('buyer')} sx={{ cursor: 'pointer' }}>
                Buyer {getSortIcon('buyer')}
              </TableCell>
              <TableCell onClick={() => handleSort('email')} sx={{ cursor: 'pointer' }}>
                Email {getSortIcon('email')}
              </TableCell>
              <TableCell>Items</TableCell>
              <TableCell onClick={() => handleSort('total')} sx={{ cursor: 'pointer' }}>
                Total ($) {getSortIcon('total')}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedTransactions.map((transaction, index) => (
              <TableRow key={index}>
                <TableCell>{new Date(transaction.createdAt).toLocaleString()}</TableCell>
                <TableCell>
                  {transaction.buyer
                    ? `${transaction.buyer.firstname} ${transaction.buyer.lastname}`
                    : 'N/A'}
                </TableCell>
                <TableCell>{transaction.buyer?.email ?? 'N/A'}</TableCell>
               <TableCell>
  <Stack spacing={0.5}>
    {transaction.items
  .filter(item => item.phone !== null)
  .map((item, index) => (
    <Typography key={index} variant="body2" component="div">
      • {item.phone?.title ?? 'Phone has been deleted by user'}
      <Typography component="span" sx={{ color: 'text.secondary' }}>
        (x{item.quantity})
      </Typography>
    </Typography>
))}

  </Stack>
</TableCell>

                <TableCell>${transaction.total.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
};

export default SalesTable;

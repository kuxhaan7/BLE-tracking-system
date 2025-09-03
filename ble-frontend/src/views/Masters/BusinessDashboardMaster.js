import React, { useState, useEffect } from 'react';
import MainCard from 'ui-component/cards/MainCard';
import { TableContainer, Table, TableHead, TextField, TablePagination, TableBody, TableRow, Grid, Button, TableCell } from '@mui/material';
import axios from 'utils/axios';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import * as XLSX from 'xlsx';

const BusinessDashboard = () => {
    // const { user } = useAuth();
    const currentDate = new Date();

    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(500);
    const [rows, setRows] = useState([]);

    const [selectedDate, setSelectedDate] = useState(currentDate.toISOString().split('T')[0]);
    const today = new Date();
    today.setDate(today.getDate() - 6);
    const [selectedToDate, setSelectedToDate] = useState(today.toISOString().split('T')[0]);

    function descendingComparator(a, b, orderBy) {
        if (b[orderBy] < a[orderBy]) {
            return -1;
        }
        if (b[orderBy] > a[orderBy]) {
            return 1;
        }
        return 0;
    }

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event?.target.value, 10));
        setPage(0);
    };

    const isSelected = (name) => selected.indexOf(name) !== -1;

    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

    function getComparator(order, orderBy) {
        return order === 'desc' ? (a, b) => descendingComparator(a, b, orderBy) : (a, b) => -descendingComparator(a, b, orderBy);
    }
    function stableSort(array, comparator) {
        const stabilizedThis = array.map((el, index) => [el, index]);
        stabilizedThis.sort((a, b) => {
            const order = comparator(a[0], b[0]);
            if (order !== 0) return order;
            return a[1] - b[1];
        });
        return stabilizedThis.map((el) => el[0]);
    }

    const removePresentLunchHours = (present, hours) => (hours ? hours - present * 60 : 0);

    const fetchPast7DaysData = async () => {
        try {
            const url = `/dashboard/getPast7DaysData?date=${selectedDate}&toDate=${selectedToDate}`;
            const past7DaysResponse = await axios.get(url);

            const dashUserData = past7DaysResponse.data?.data.map((item) => ({
                ...item,
                wastedHours: removePresentLunchHours(item.presentCount, item.wastedHours),
                productiveHours: removePresentLunchHours(item.presentCount, item.productiveHours),
                workingHours: removePresentLunchHours(item.presentCount, item.workingHours),
                overtimeHours: removePresentLunchHours(item.presentCount, item.overtimeHours)
            }));
            setRows(dashUserData);
            // if (past7DaysResponse.data && past7DaysResponse.data.data) {
            //     setPast7DaysData(past7DaysResponse.data.count);
            // // } else {
            //     console.error('Invalid API response for Past 7 Days Data:', past7DaysResponse);
            // }
        } catch (error) {
            console.error('Error fetching past 7 days data:', error);
        }
    };
    function minutesToHoursMinutes(minutes) {
        // Handle invalid input
        if (minutes < 0 || !Number.isInteger(minutes)) {
            return 0;
        }

        const originalHours = Math.floor(minutes / 60);
        let roundedHours = originalHours;
        const remainingMinutes = minutes % 60;

        // Format hours with leading zero if needed
        const formattedHours = originalHours.toString().padStart(2, '0');

        // Format minutes with leading zero if needed
        const formattedMinutes = remainingMinutes.toString().padStart(2, '0');

        // Round up hours if remaining minutes are 30 or more
        if (remainingMinutes >= 30) {
            roundedHours = originalHours + 1; // Explicit calculation for rounding up
        }

        return `${formattedHours}`;
    }

    const handleDownload = async () => {
        try {
            if (rows.length === 0) return;

            const headers = [
                'Date',
                'Total Users',
                'Present Users',
                'Absent Users',
                'Half Day Users',
                'Productive Hours',
                // 'Wasted Hours',
                'Total Hours Spent',
                'Overtime Hours'
            ];

            const data = rows.map((item) => [
                item.date,
                item.totalUser,
                item.presentCount,
                item.absentCount,
                item.halfDayCount,
                minutesToHoursMinutes(item.productiveHours),
                // minutesToHoursMinutes(item.wastedHours),
                minutesToHoursMinutes(item.workingHours),
                minutesToHoursMinutes(item.overtimeHours)
            ]);

            const worksheet = XLSX.utils.aoa_to_sheet([headers, ...data]);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
            const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
            const blob = new Blob([buffer], { type: 'application/octet-stream' });

            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'report_business_dashbaord.xlsx');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    useEffect(() => {
        fetchPast7DaysData();
    }, [selectedDate, selectedToDate]);

    return (
        <MainCard
            title="Business Dashboard"
            content={false}
            secondary={
                <Grid container spacing={2} justify="space-between">
                    <Grid item sm={12} md={4}>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                            <DatePicker
                                label="Select From Date"
                                renderInput={(props) => <TextField size="small" {...props} helperText="" fullWidth />}
                                value={selectedDate}
                                onChange={(newValue) => {
                                    const dateOnly = newValue?.toISOString().split('T')[0];
                                    setSelectedDate(dateOnly);
                                }}
                            />
                        </LocalizationProvider>
                    </Grid>
                    <Grid item sm={12} md={4}>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                            <DatePicker
                                label="Select to Date"
                                renderInput={(props) => <TextField size="small" {...props} helperText="" fullWidth />}
                                value={selectedToDate}
                                onChange={(newValue) => {
                                    const dateOnly = newValue?.toISOString().split('T')[0];
                                    setSelectedToDate(dateOnly);
                                }}
                            />
                        </LocalizationProvider>
                    </Grid>
                    <Grid item sm={12} md={4}>
                        <Button
                            variant="contained"
                            style={{ backgroundColor: '#4caf50', color: '#ffffff', whiteSpace: 'nowrap' }}
                            onClick={handleDownload}
                        >
                            Excel Download
                        </Button>
                    </Grid>
                </Grid>
            }
        >
            <TableContainer sx={{ maxHeight: 650 }}>
                <Table sx={{ minWidth: 750 }} stickyHeader aria-labelledby="tableTitle">
                    <TableHead>
                        <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Total Users</TableCell>
                            <TableCell>Present Users</TableCell>
                            <TableCell>Absent Users</TableCell>
                            <TableCell>Half Day Users</TableCell>
                            <TableCell>Average Hours Spent</TableCell>
                            <TableCell>Productive Hours</TableCell>
                            {/* <TableCell>Wasted Hours</TableCell> */}
                            <TableCell>Total Hours Spent</TableCell>
                            <TableCell>Overtime Hours</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {stableSort(rows, getComparator(order, orderBy)).map((row, index) => {
                            /** Make sure no display bugs if row isn't an OrderData object */
                            if (typeof row === 'number') return null;
                            const isItemSelected = isSelected(row.from);
                            const labelId = `enhanced-table-checkbox-${index}`;

                            return (
                                <TableRow
                                    hover
                                    role="checkbox"
                                    aria-checked={isItemSelected}
                                    tabIndex={-1}
                                    key={index}
                                    selected={isItemSelected}
                                >
                                    <TableCell>{row.date}</TableCell>
                                    {/* Add more TableCell components with other data properties */}
                                    <TableCell>{row.totalUser}</TableCell>
                                    <TableCell>{row.presentCount}</TableCell>
                                    <TableCell>{row.absentCount}</TableCell>
                                    <TableCell>{row.halfDayCount}</TableCell>
                                    <TableCell>
                                        {row.productiveHours === 0
                                            ? '0 hrs' // Display '0:00 hrs' if productiveHours is '0.00'
                                            : `${Math.round(
                                                  parseFloat(minutesToHoursMinutes(row.workingHours)) /
                                                      (parseFloat(row.presentCount) + parseFloat(row.halfDayCount))
                                              )} hrs`}
                                    </TableCell>
                                    <TableCell>{minutesToHoursMinutes(row.productiveHours)} hrs</TableCell>
                                    {/* <TableCell>{minutesToHoursMinutes(row.wastedHours)} hrs</TableCell> */}
                                    <TableCell>{minutesToHoursMinutes(row.workingHours)} hrs</TableCell>
                                    <TableCell>{minutesToHoursMinutes(row.overtimeHours)} hrs</TableCell>
                                </TableRow>
                            );
                        })}
                        {emptyRows > 0 && (
                            <TableRow
                                style={{
                                    height: 70 * emptyRows
                                }}
                            >
                                <TableCell colSpan={6} />
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25, 50, 100]}
                    component="div"
                    count={rows.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </TableContainer>
        </MainCard>
    );
};

export default BusinessDashboard;

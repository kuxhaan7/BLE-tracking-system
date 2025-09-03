import PropTypes from 'prop-types';

import { useState, useEffect, lazy } from 'react';
import useAuth from 'hooks/useAuth';

import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import {
    Box,
    CardContent,
    Grid,
    IconButton,
    InputAdornment,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TableSortLabel,
    TextField,
    Toolbar,
    Tooltip,
    Typography,
    Button,
    MenuItem,
    Chip,
    Stack,
    Autocomplete
} from '@mui/material';

import { visuallyHidden } from '@mui/utils';
import { styled } from '@mui/system';

// project imports
import MainCard from 'ui-component/cards/MainCard';
import { useDispatch, useSelector } from 'store';
import { getZones } from 'store/slices/zone';

import { getLocations } from 'store/slices/location';
import { getMonthlyAttendances } from 'store/slices/attendance';
import { getUsers } from 'store/slices/user';

import axios from 'utils/axios';
// const { location } = useSelector((state) => state.location);

// assets
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';

// table sort
function descendingComparator(a, b, orderBy) {
    if (b[orderBy] < a[orderBy]) {
        return -1;
    }
    if (b[orderBy] > a[orderBy]) {
        return 1;
    }
    return 0;
}

const getComparator = (order, orderBy) =>
    order === 'desc' ? (a, b) => descendingComparator(a, b, orderBy) : (a, b) => -descendingComparator(a, b, orderBy);

function stableSort(array, comparator) {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
        const order = comparator(a[0], b[0]);
        if (order !== 0) return order;
        return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
}

const headCells = [];

// ==============================|| TABLE HEADER ||============================== //
function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(month, year) {
    switch (month) {
        case 'Feb':
            return isLeapYear(year) ? 29 : 28;
        case 'Apr':
        case 'Jun':
        case 'Sep':
        case 'Nov':
            return 30;
        default:
            return 31;
    }
}

function EnhancedTableHead({ onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort, selected }) {
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };

    return (
        <TableHead>
            <TableRow>
                {/* <TableCell padding="checkbox" sx={{ pl: 3 }}>
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{
                            'aria-label': 'select all desserts'
                        }}
                    />
                </TableCell> */}
                {numSelected > 0 && (
                    <TableCell padding="none" colSpan={6}>
                        <EnhancedTableToolbar numSelected={selected.length} />
                    </TableCell>
                )}
                {numSelected <= 0 &&
                    headCells.map((headCell) => (
                        <TableCell
                            key={headCell.id}
                            align={headCell.align}
                            padding={headCell.disablePadding ? 'none' : 'normal'}
                            sortDirection={orderBy === headCell.id ? order : false}
                        >
                            <TableSortLabel
                                active={orderBy === headCell.id}
                                direction={orderBy === headCell.id ? order : 'asc'}
                                onClick={createSortHandler(headCell.id)}
                            >
                                {headCell.label}
                                {orderBy === headCell.id ? (
                                    <Box component="span" sx={visuallyHidden}>
                                        {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                                    </Box>
                                ) : null}
                            </TableSortLabel>
                        </TableCell>
                    ))}
            </TableRow>
        </TableHead>
    );
}

EnhancedTableHead.propTypes = {
    selected: PropTypes.array,
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired
};

// ==============================|| TABLE HEADER TOOLBAR ||============================== //

const EnhancedTableToolbar = ({ numSelected }) => (
    <Toolbar
        sx={{
            p: 0,
            pl: 1,
            pr: 1,
            ...(numSelected > 0 && {
                color: (theme) => theme.palette.secondary.main
            })
        }}
    >
        {numSelected > 0 ? (
            <Typography color="inherit" variant="h4">
                {numSelected} Selected
            </Typography>
        ) : (
            <Typography variant="h6" id="tableTitle">
                Nutrition
            </Typography>
        )}
        <Box sx={{ flexGrow: 1 }} />
        {numSelected > 0 && (
            <Tooltip title="Delete">
                <IconButton size="large">
                    <DeleteIcon fontSize="small" />
                </IconButton>
            </Tooltip>
        )}
    </Toolbar>
);

EnhancedTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired
};

const StickyTableCell = styled(TableCell)(({ theme }) => ({
    position: 'sticky',
    left: 0,
    backgroundColor: theme.palette.background.paper,
    zIndex: 99,
    borderRight: `1px solid ${theme.palette.divider}`
}));

const StickyTableCellHead = styled(TableCell)(({ theme }) => ({
    position: 'sticky',
    left: 0,
    backgroundColor: theme.palette.background.paper,
    zIndex: 100,
    borderRight: `1px solid ${theme.palette.divider}`
}));

// ==============================|| State LIST ||============================== //

const MonthlyAttendance = () => {
    const dispatch = useDispatch();
    const auth = useAuth();
    const currentDate = new Date();

    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('');

    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(500);
    const [search, setSearch] = useState('');
    const [rows, setRows] = useState([]);
    const { monthlyAttendances, count } = useSelector((state) => state.attendance);

    const { zones } = useSelector((state) => state.zone);
    const { locations } = useSelector((state) => state.location);

    const { users } = useSelector((state) => state.user);
    const [filteredData, setFilteredData] = useState([]);

    const [selectedZone, setSelectedZone] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState([]);
    const [selectedClient, setSelectedClient] = useState([]);
    const [selectedBrand, setSelectedBrand] = useState([]);
    const [selectedDate, setSelectedDate] = useState(currentDate.toISOString().split('T')[0]);
    const [selectedBusinessType, setSelectedBusinessType] = useState([]);
    const [selectedUser, setSelectedUser] = useState([]);
    const [month, setMonth] = useState('');
    const [year, setYear] = useState('');

    const [value, setValue] = useState(new Date());
    const [get, setGet] = useState('all');
    const [key, setKey] = useState(0);
    const [customHeader, setCustomHeader] = useState([]);

    const makeUserQuery = () => {
        let userZones = '';
        let userLocations = '';
        let users = '';
        if (auth.user.role.role !== 'ADMIN') {
            userZones = auth.user.zone.map((item) => item) || '';
            userLocations = auth.user.locations.map((item) => item) || '';
        }
        // combine userLocations and selectedLocation
        if (selectedLocation.length > 0) {
            userLocations = selectedLocation;
        }
        if (selectedZone.length > 0) {
            userZones = selectedZone;
        }
        let str = '?';
        if (get) str += `get=${get}&`;
        if (orderBy) str += `order_by=${orderBy}&`;
        if (order) str += `sort=${order}&`;
        if (rowsPerPage) str += `offset=${rowsPerPage}&`;
        if (page) str += `page=${page}&`;
        if (selectedUser.length) users = selectedUser.map((user) => user.id).join(',');
        str += `zone=${userZones}&location=${userLocations}&user_id=${users}&brand=${selectedBrand}&client=${selectedClient}&businessType=${selectedBusinessType}&date=${selectedDate}`;
        return str;
    };

    useEffect(() => {
        let userZones = '';
        if (auth.user.role.role !== 'ADMIN') {
            userZones = auth.user.zone.map((item) => item) || '';
        }
        dispatch(getZones(`?id=${userZones}`));
    }, []);

    const handleSearch = (event) => {
        const newString = event?.target.value;
        setSearch(newString || '');

        if (newString) {
            const newRows = rows.filter((row) => {
                let matches = true;

                const properties = ['name', 'location.name', 'user.name'];
                let containsQuery = false;
                properties.forEach((property) => {
                    if (property.includes('.')) {
                        const [first, second] = property.split('.');
                        console.log('first second ', row[first][second]);
                        if (
                            row[first][second] &&
                            row[first][second].toString().toLowerCase().includes(newString.toString().toLowerCase())
                        ) {
                            containsQuery = true;
                            return;
                        }
                    }
                    if (row[property] && row[property].toString().toLowerCase().includes(newString.toString().toLowerCase())) {
                        console.log('row[property] ', row[property]);
                        containsQuery = true;
                    }
                });

                if (!containsQuery) {
                    matches = false;
                }
                return matches;
            });
            setRows(newRows);
        } else {
            setRows(monthlyAttendances);
        }
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event?.target.value, 10));
        setPage(0);
    };

    const isSelected = (name) => selected.indexOf(name) !== -1;

    const handleDownload = async () => {
        try {
            const response = await axios.get(`/attendance/monthlyExcel${makeUserQuery()}`, {
                responseType: 'blob'
            });

            const url = URL.createObjectURL(response.data);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `m_attendance_${new Date().toISOString().split('T')[0]}.xlsx`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleZoneChange = (event) => {
        setSelectedLocation([]);
        console.log('setSelectedZone ', event.target.value);
        setSelectedZone(event.target.value);
        // formik.setFieldValue('locations', '');
        const stringData = event.target.value.map((value) => `${value}`).join(',');
        // for admin get all locations
        let userLocations = '';
        if (auth.user.role.role !== 'ADMIN') {
            userLocations = auth.user.locations.map((item) => item) || '';
        }
        dispatch(getLocations(`?zone=${stringData}&id=${userLocations}`));
    };
    useEffect(() => {
        dispatch(getMonthlyAttendances(makeUserQuery()));
    }, [selectedDate, selectedUser]);

    const handleMonthChange = (month) => {
        console.log('month', month);

        // based on month change create head cells for each day of month
        const dateObject = new Date(month);

        const monthInString = dateObject.getMonth(); // Returns a number from 0 to 11
        const year = dateObject.getFullYear();
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        const monthName = monthNames[monthInString];
        const daysInCurrentMonth = daysInMonth(monthName, year);
        console.log('days ', daysInCurrentMonth);
        const customHeadCells = [
            {
                id: 'user_id',
                numeric: true,
                label: 'Employee name',
                align: 'left'
            }
        ];
        /* eslint-disable-next-line no-plusplus */
        for (let i = 1; i <= daysInCurrentMonth; i++) {
            customHeadCells.push({
                id: `day${i}`,
                numeric: true,
                label: `${monthName} ${i}`,
                align: 'left'
            });
        }
        setCustomHeader(customHeadCells);

        // dispatch(getMonthlyAttendances(makeUserQuery()));
    };

    useEffect(() => {
        setRows(monthlyAttendances);
        setMonth(currentDate.getMonth() + 1);
        setYear(currentDate.getFullYear());
        // setSelectedDate(currentDate.toISOString().split('T')[0]);
        handleMonthChange(value);
    }, [monthlyAttendances, value]);

    const handleLocationChange = (event) => {
        setSelectedUser([]);

        setSelectedLocation(event.target.value);
        const stringData = event.target.value.map((value) => `${value}`).join(',');

        dispatch(getUsers(`?locations=${stringData}`));
    };

    return (
        <MainCard
            title="Attendance Reports"
            content={false}
            secondary={
                <Grid container spacing={2} justify="space-between">
                    {/* <Grid item sm={4}>
                        <Box display="flex" justifyContent="center">
                            <Button
                                variant="contained"
                                component="label"
                                style={{ backgroundColor: '#4caf50', color: '#ffffff', whiteSpace: 'nowrap' }}
                            >
                                Excel Upload
                                <input
                                    type="file"
                                    name="file"
                                    accept=".xls,.xlsx"
                                    style={{ display: 'none' }}
                                    onChange={handleFileSelect}
                                    key={key}
                                />
                            </Button>
                        </Box>
                    </Grid> */}
                    <Grid item sm={12} md={6}>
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
            <CardContent>
                <Grid container spacing={2} justifyContent="space-between" sx={{ marginBottom: '20px' }}>
                    <Grid item xs={12} sm={6} md={2}>
                        <Stack>
                            <TextField
                                // size="small"
                                select
                                label="Select Zones"
                                fullWidth
                                value={selectedZone}
                                name="zones"
                                onChange={(event) => handleZoneChange(event)}
                                SelectProps={{
                                    multiple: true,
                                    renderValue: (selected) =>
                                        selected
                                            .map((id) => {
                                                const zone = zones.find((option) => option.id === id);
                                                return zone ? zone.name : '';
                                            })
                                            .join(', ')
                                }}
                            >
                                {zones.map((option) => (
                                    <MenuItem key={option.id} value={option.id}>
                                        {option.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Stack>
                    </Grid>

                    <Grid item xs={12} sm={6} md={2}>
                        <Stack>
                            <TextField
                                // size="small"
                                select
                                label="Select Location"
                                fullWidth
                                value={selectedLocation}
                                name={locations}
                                onChange={(event) => handleLocationChange(event)}
                                SelectProps={{
                                    multiple: true,
                                    renderValue: (selected) =>
                                        selected
                                            .map((id) => {
                                                const location = locations.find((option) => option.id === id);
                                                return location ? location.name : '';
                                            })
                                            .join(', ')
                                }}
                            >
                                {locations.map((option) => (
                                    <MenuItem key={option.id} value={option.id}>
                                        {option.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Stack>
                    </Grid>
                    <Grid item xs={12} sm={3} md={6}>
                        <Autocomplete
                            disablePortal
                            options={users}
                            multiple
                            getOptionLabel={(option) => option.name || ''}
                            name="select_user"
                            // onBlur={formik.handleBlur}
                            // onInput={(event) => citiesOnInputOrigin(event.target.value)}
                            onChange={(event, newValue) => setSelectedUser(newValue || null)}
                            renderInput={(params) => <TextField {...params} label="Select Users" />}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            renderOption={(props, option) => (
                                <Box component="li" key={option.id} {...props}>
                                    {option.name}
                                </Box>
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={2}>
                        <Stack>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DatePicker
                                    views={['year', 'month']}
                                    label="Select Month"
                                    value={value}
                                    onChange={(newValue) => {
                                        console.log(newValue);
                                        setValue(newValue);
                                        const newYear = newValue.getFullYear();
                                        const month = newValue.getMonth() + 1; // Corrected line
                                        const monthString = month < 10 ? `0${month}` : `${month}`;
                                        const newDate = `${newYear}-${monthString}-01`; // Set day to 01
                                        console.log('inchange', month, newYear);
                                        setMonth(month);
                                        setYear(newYear);
                                        setSelectedDate(newDate);
                                        handleMonthChange(newValue);
                                    }}
                                    renderInput={(params) => <TextField {...params} />}
                                />
                            </LocalizationProvider>
                        </Stack>
                    </Grid>
                </Grid>
                <Grid container justifyContent="space-between" alignItems="center" spacing={2}>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon fontSize="small" />
                                    </InputAdornment>
                                )
                            }}
                            onChange={handleSearch}
                            placeholder="Search Attendances"
                            value={search}
                            size="small"
                        />
                    </Grid>
                    {/* <Grid item xs={12} sm={6} sx={{ textAlign: 'right' }}>
                            <Tooltip title="Copy">
                                <IconButton size="large">
                                    <FileCopyIcon />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Print">
                                <IconButton size="large">
                                    <PrintIcon />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Filter">
                                <IconButton size="large">
                                    <FilterListIcon />
                                </IconButton>
                            </Tooltip>
                        </Grid> */}
                </Grid>
            </CardContent>

            {/* table */}

            <TableContainer sx={{ maxHeight: 440 }}>
                <Table sx={{ minWidth: 750 }} stickyHeader aria-labelledby="tableTitle">
                    <TableHead>
                        <TableRow>
                            {customHeader.map((header, index) => {
                                if (index === 0) return <StickyTableCellHead key={index}>{`${header.label}`}</StickyTableCellHead>;
                                return <TableCell key={index}>{`${header.label}`}</TableCell>;
                            })}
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
                                    <StickyTableCell align="left">{row.user.name}</StickyTableCell>
                                    {row.attendance.map((item) => (
                                        <TableCell align="left">
                                            {item === 'PRESENT' && <Chip label="Present" color="success" />}
                                            {item === 'ABSENT' && <Chip label="Absent" color="error" />}
                                            {item === 'HALF_DAY' && <Chip label="Half-Day" color="warning" />}
                                        </TableCell>
                                    ))}
                                    {/* <TableCell padding="checkbox" sx={{ pl: 3 }} onClick={(event) => handleClick(event, row.from)}>
                                                <Checkbox
                                                    color="primary"
                                                    checked={isItemSelected}
                                                    inputProps={{
                                                        'aria-labelledby': labelId
                                                    }}
                                                />
                                            </TableCell> */}
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25, 50, 100]}
                    component="div"
                    count={count}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </TableContainer>
        </MainCard>
    );
};
export default MonthlyAttendance;

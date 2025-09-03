import PropTypes from 'prop-types';

import { useState, useEffect, lazy } from 'react';
import useAuth from 'hooks/useAuth';

import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useNavigate } from 'react-router-dom';
import { useTheme, styled } from '@mui/material/styles';
import {
    Box,
    CardContent,
    Switch,
    Select,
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
    InputLabel,
    Autocomplete
} from '@mui/material';

import { visuallyHidden } from '@mui/utils';

// project imports
import Loadable from 'ui-component/Loadable';
import MainCard from 'ui-component/cards/MainCard';
import { useDispatch, useSelector } from 'store';
import { getZones } from 'store/slices/zone';

import { getLocations } from 'store/slices/location';
import { getUsers } from 'store/slices/user';
import { getBrands } from 'store/slices/brands';
import { getBletags } from 'store/slices/bletag';
import { getUserlogs } from 'store/slices/userlog';

import { useFormik } from 'formik';
import axios from 'utils/axios';
// const { location } = useSelector((state) => state.location);

// assets
import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterListTwoTone';
import SearchIcon from '@mui/icons-material/Search';
import EditTwoToneIcon from '@mui/icons-material/EditTwoTone';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { openSnackbar } from 'store/slices/snackbar';
import { sassTrue } from 'sass';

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

// table header options
const headCells = [
    {
        id: 'serial_number',
        numeric: true,
        label: 'Serial No.',
        align: 'left'
    },
    {
        id: 'user_id',
        numeric: true,
        label: 'Employee name',
        align: 'left'
    },
    {
        id: 'location_id',
        numeric: true,
        label: 'Location',
        align: 'left'
    },
    {
        id: 'tag_id',
        numeric: true,
        label: 'Tag ID',
        align: 'left'
    },
    {
        id: 'reader',
        numeric: true,
        label: ' Reader',
        align: 'left'
    },
    {
        id: 'alertcategory',
        numeric: true,
        label: ' Alert Category',
        align: 'left'
    },

    {
        id: 'time',
        numeric: true,
        label: 'Time',
        align: 'left'
    },
    {
        id: 'date',
        numeric: true,
        label: 'Date',
        align: 'left'
    },

    {
        id: 'duration',
        numeric: true,
        label: 'Duration',
        align: 'left'
    },
    {
        id: 'is_restricted',
        numeric: true,
        label: 'Access Restricted',
        align: 'left'
    },
    {
        id: 'notified',
        numeric: true,
        label: 'Notified',
        align: 'left'
    }
];

// ==============================|| TABLE HEADER ||============================== //

function EnhancedTableHead({ onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort, selected }) {
    const createSortHandler = (property) => (event) => {
        onRequestSort(event, property);
    };

    return (
        <TableHead>
            <TableRow>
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

// ==============================|| State LIST ||============================== //

const UserlogReport = () => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const auth = useAuth();
    // const { user } = useAuth();
    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('');
    const [getAll, setGetAll] = useState(true);
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(100);
    const [search, setSearch] = useState('');
    const [rows, setRows] = useState([]);
    const { userlogs, count } = useSelector((state) => state.userlog);

    const { zones } = useSelector((state) => state.zone);
    const { locations } = useSelector((state) => state.location);
    const { users } = useSelector((state) => state.user);
    const [selectedZone, setSelectedZone] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState([]);
    const [selectedUser, setSelectedUser] = useState([]);

    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedToDate, setSelectedToDate] = useState(new Date().toISOString().split('T')[0]);

    const [get, setGet] = useState('all');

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
        if (selectedUser.length) {
            users = selectedUser.map((user) => user.id).join(',');
        }

        console.log('selectedUser ', selectedUser);
        console.log('users ', users);

        let str = '?';
        if (get) str += `get=${get}&`;
        if (orderBy) str += `order_by=${orderBy}&`;
        if (order) str += `sort=${order}&`;
        if (rowsPerPage) str += `offset=${rowsPerPage}&`;
        if (page) str += `page=${page}&`;

        str += `zone=${userZones}&location=${userLocations}&users=${users}&date=${selectedDate}&toDate=${selectedToDate}`;
        return str;
    };

    const makeQuery = () => {
        let str = '';
        if (getAll) str += `?all=${getAll}`;
        return str;
    };

    useEffect(() => {
        dispatch(getBletags(makeQuery()));
    }, [dispatch, getAll]);

    useEffect(() => {
        let userZones = '';
        if (auth.user.role.role !== 'ADMIN') {
            userZones = auth.user.zone.map((item) => item) || '';
        }
        dispatch(getZones(`?id=${userZones}`));
    }, []);

    useEffect(() => {
        dispatch(getUserlogs(makeUserQuery()));
    }, [dispatch, page, rowsPerPage, order, orderBy, get]);

    const handleSearch = (event) => {
        const newString = event?.target.value;
        setSearch(newString || '');

        if (newString) {
            const newRows = rows.filter((row) => {
                let matches = true;

                const properties = ['name', 'location', 'user_name', 'bleTag'];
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
            setRows(userlogs);
        }
    };

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };
    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            const newSelected = rows.map((n) => n.Vehicle_type);
            setSelected(newSelected);
        } else {
            setSelected([]);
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
            const response = await axios.get(`/userlog/excel${makeUserQuery()}`, {
                responseType: 'blob'
            });

            const url = URL.createObjectURL(response.data);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `userlog_${new Date().toISOString().split('T')[0]}.xlsx`);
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
        const stringData = event.target.value.map((value) => `${value}`).join(',');
        // for admin get all locations
        let userLocations = '';
        if (auth.user.role.role !== 'ADMIN') {
            userLocations = auth.user.locations.map((item) => item) || '';
        }
        dispatch(getLocations(`?zone=${stringData}&id=${userLocations}`));
    };
    const handleLocationChange = (event) => {
        setSelectedUser([]);

        setSelectedLocation(event.target.value);
        const stringData = event.target.value.map((value) => `${value}`).join(',');

        dispatch(getUsers(`?locations=${stringData}`));
    };

    useEffect(() => {
        dispatch(getUserlogs(makeUserQuery()));
    }, [selectedZone, selectedLocation, selectedUser, selectedDate, selectedToDate, page, rowsPerPage, order, orderBy, get]);

    useEffect(() => {
        setRows(userlogs);
    }, [userlogs]);

    return (
        <MainCard
            title="Userlog Reports"
            content={false}
            secondary={
                <Grid container spacing={2} justify="space-between">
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
                <Grid container spacing={1} sx={{ marginBottom: '20px' }}>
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
                    <Grid item xs={12} sm={3} md={4}>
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
                                    name="date"
                                    renderInput={(props) => (
                                        <TextField
                                            sx={{
                                                width: { xs: 100, sm: 170, md: 170 },

                                                '& .MuiInputBase-root': {
                                                    height: 50
                                                }
                                            }}
                                            {...props}
                                            helperText=""
                                        />
                                    )}
                                    label="Choose From Date"
                                    slotProps={{
                                        textField: {
                                            helperText: 'MM/DD/YYYY'
                                        }
                                    }}
                                    value={selectedDate}
                                    onChange={(newValue) => {
                                        console.log();
                                        // get date only
                                        const dateOnly = newValue?.toISOString().split('T')[0];
                                        console.log(dateOnly);
                                        setSelectedDate(dateOnly);
                                    }}
                                />
                            </LocalizationProvider>
                        </Stack>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <Stack>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DatePicker
                                    name="date"
                                    renderInput={(props) => (
                                        <TextField
                                            sx={{
                                                width: { xs: 100, sm: 170, md: 170 },

                                                '& .MuiInputBase-root': {
                                                    height: 50
                                                }
                                            }}
                                            {...props}
                                            helperText=""
                                        />
                                    )}
                                    label="Choose To Date"
                                    slotProps={{
                                        textField: {
                                            helperText: 'MM/DD/YYYY'
                                        }
                                    }}
                                    value={selectedToDate}
                                    onChange={(newValue) => {
                                        console.log();
                                        // get date only
                                        const dateOnly = newValue?.toISOString().split('T')[0];
                                        console.log(dateOnly);
                                        setSelectedToDate(dateOnly);
                                    }}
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
                            placeholder="Search Userlogs"
                            value={search}
                            size="small"
                        />
                    </Grid>
                </Grid>
            </CardContent>

            {/* table */}

            <TableContainer sx={{ maxHeight: 440 }}>
                <Table sx={{ minWidth: 750 }} stickyHeader aria-labelledby="tableTitle">
                    <EnhancedTableHead
                        theme={theme}
                        numSelected={selected.length}
                        order={order}
                        orderBy={orderBy}
                        onSelectAllClick={handleSelectAllClick}
                        onRequestSort={handleRequestSort}
                        rowCount={rows.length}
                        selected={selected}
                    />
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
                                    style={{
                                        transition: theme.transitions.create(['opacity']),
                                        opacity: 1
                                    }}
                                >
                                    <TableCell align="left">{(page > 0 ? page * rowsPerPage : page) + (index + 1)}</TableCell>

                                    <TableCell align="left">{row?.user_name ?? '-'}</TableCell>

                                    <TableCell align="left">{row?.location ?? '-'}</TableCell>
                                    <TableCell align="left">
                                        {row.bleTag ?? '-'} <br />
                                    </TableCell>

                                    <TableCell align="left">{row?.reader ?? '-'}</TableCell>
                                    <TableCell align="left">{row.alertcategory ?? '-'}</TableCell>
                                    <TableCell align="left">{row?.time ?? '-'}</TableCell>
                                    <TableCell align="left">{row?.date ?? '-'}</TableCell>

                                    <TableCell align="left">{row.duration ?? '-'}</TableCell>
                                    <TableCell align="left">
                                        <Chip label={row.is_restricted === true ? 'Restricted' : 'Not Restricted'} color="primary" />
                                    </TableCell>
                                    <TableCell align="left">
                                        <Chip label={row.notified === true ? 'Notified' : 'Not Notified'} color="primary" />
                                    </TableCell>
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
export default UserlogReport;

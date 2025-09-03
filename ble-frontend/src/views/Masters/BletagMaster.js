import PropTypes from 'prop-types';
import { useState, useEffect, lazy } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import {
    Box,
    CardContent,
    Switch,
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
    FormControl,
    FormControlLabel,
    FormGroup,
    Chip
} from '@mui/material';

import { visuallyHidden } from '@mui/utils';

// project imports
import Loadable from 'ui-component/Loadable';
import MainCard from 'ui-component/cards/MainCard';
import { useDispatch, useSelector } from 'store';
import { getBletags } from 'store/slices/bletag';
import axios from 'utils/axios';

// assets
import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterListTwoTone';
import SearchIcon from '@mui/icons-material/Search';
import EditTwoToneIcon from '@mui/icons-material/EditTwoTone';
import { IconTarget } from '@tabler/icons';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { openSnackbar } from 'store/slices/snackbar';
import DateTime from 'views/forms/components/DateTime';
import { positions } from '@mui/system';

const CreateBletag = Loadable(lazy(() => import('views/forms/bletags/CreateBletag')));
const LocateBletag = Loadable(lazy(() => import('views/forms/bletags/LocateBletag')));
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
        id: 'current',
        numeric: true,
        label: 'Bletag',
        align: 'left'
    },
    {
        id: 'user',
        numeric: false,
        label: 'Assigned To',
        align: 'left'
    },
    {
        id: 'mac',
        numeric: true,
        label: 'MAc Address',
        align: 'left'
    },
    {
        id: 'location',
        numeric: true,
        label: 'Location',
        align: 'left'
    },
    {
        id: 'status',
        numeric: true,
        label: 'Status',
        align: 'left'
    },
    {
        id: 'last_seen_time',
        numeric: true,
        label: 'Last Seen',
        align: 'left'
    },
    {
        id: 'reader1',
        numeric: true,
        label: 'Reader 1 Data',
        align: 'left'
    },
    {
        id: 'reader2',
        numeric: true,
        label: 'Reader 2 Data',
        align: 'left'
    },
    {
        id: 'reader3',
        numeric: true,
        label: 'Reader 3 Data',
        align: 'left'
    },
    {
        id: 'reader4',
        numeric: true,
        label: 'Reader 4 Data',
        align: 'left'
    },
    {
        id: 'position',
        numeric: true,
        label: 'Position',
        align: 'left'
    }

    // {
    //     id: 'latto',
    //     numeric: true,
    //     label: 'toCoordinates',
    //     align: 'left'
    // }
];

// ==============================|| TABLE HEADER ||============================== //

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
                {numSelected <= 0 && (
                    <TableCell sortDirection={false} align="left" sx={{ pr: 3 }}>
                        Action
                    </TableCell>
                )}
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

const BletagMaster = () => {
    const theme = useTheme();
    const dispatch = useDispatch();
    // const { user } = useAuth();
    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('');
    const [getAll, setGetAll] = useState(false);
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(100);
    const [search, setSearch] = useState('');
    const [rows, setRows] = useState([]);
    const [showDisabled, setShowDisabled] = useState(false);

    const { bletags } = useSelector((state) => state.bletag);
    const [loadCreateBletag, setLoadCreateBletag] = useState(false);
    const [loadLocateBletag, setLoadLocateBletag] = useState(false);
    const [actionData, setActionData] = useState({});
    const [key, setKey] = useState(0);
    const makeQuery = () => {
        let str = '';
        if (getAll) str += `?all=${getAll}`;
        return str;
    };

    useEffect(() => {
        dispatch(getBletags(makeQuery()));
    }, [dispatch, getAll]);
    useEffect(() => {
        setRows(bletags);
    }, [bletags]);
    const handleSearch = (event) => {
        const newString = event?.target.value;
        setSearch(newString || '');

        if (newString) {
            const newRows = rows.filter((row) => {
                let matches = true;

                const properties = ['name', 'location.name'];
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
            setRows(bletags);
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

    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

    const handleLoad = () => {
        setLoadCreateBletag(true);
        setLoadLocateBletag(false);
        dispatch(getBletags(makeQuery()));
    };

    const handleFileSelect = async (event) => {
        try {
            const file = event.target.files[0];
            console.log('file', file);
            const formData = new FormData();
            formData.append('file', file);
            // formData.append('id', userid); // no need for user id as auth id is already present in backend inside req.auth object
            await axios.post('/routes/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
        } catch (error) {
            console.error('Error uploading Excel file:', error);
        }
        setKey((prevKey) => prevKey + 1);
    };
    const handleDownload = async () => {
        try {
            const response = await axios.get('/routes/excel', {
                responseType: 'blob'
            });

            const url = URL.createObjectURL(response.data);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'lanefile.xlsx');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleCreate = () => {
        setLoadCreateBletag(!loadCreateBletag);
        dispatch(getBletags(makeQuery()));
    };

    const handleEdit = () => {
        setLoadLocateBletag(!loadLocateBletag);
        dispatch(getBletags(makeQuery()));
    };

    const handleAction = (action, data) => {
        switch (action) {
            case 'edit':
                setLoadLocateBletag(true);
                setLoadCreateBletag(false);
                setActionData(data);
                break;
            default:
                setLoadLocateBletag(false);
                setLoadCreateBletag(false);
                break;
        }
    };

    const handleActive = async (id, isActive) => {
        await axios.put(`/bletag/deactive/${id}`, { isActive: !isActive });
        dispatch(
            openSnackbar({
                open: true,
                message: `Bletag ${isActive ? 'disabled' : 'enabled'} successfully !`,
                variant: 'alert',
                alert: {
                    color: 'success'
                },
                transition: 'SlideLeft',
                close: true
            })
        );
        dispatch(getBletags(makeQuery()));
    };
    const handleBack = () => {
        setLoadCreateBletag(false);
        setLoadLocateBletag(false);
    };

    const handleShowAll = () => {
        setGetAll(!getAll);
    };
    return (
        <MainCard
            title="Bletags"
            content={false}
            secondary={
                <Grid container spacing={2} justify="space-between">
                    <Grid item>
                        {!loadCreateBletag && !loadLocateBletag ? (
                            // <Box display="flex" justifyContent="center">
                            <Button variant="contained" onClick={handleLoad} style={{ whiteSpace: 'nowrap' }}>
                                ADD Bletag
                            </Button>
                        ) : (
                            // </Box>
                            <Button sm={3} variant="contained" onClick={handleBack}>
                                <ChevronLeftIcon />
                                Back
                            </Button>
                        )}
                    </Grid>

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
                    </Grid>
                    <Grid item sm={4}>
                        <Box display="flex" justifyContent="center">
                            <Button
                                variant="contained"
                                style={{ backgroundColor: '#4caf50', color: '#ffffff', whiteSpace: 'nowrap' }}
                                onClick={handleDownload}
                            >
                                Excel Download
                            </Button>
                        </Box>
                    </Grid> */}
                </Grid>
            }
        >
            {!loadCreateBletag && !loadLocateBletag ? (
                <CardContent>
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
                                placeholder="Search Bletag"
                                value={search}
                                size="small"
                            />
                        </Grid>
                        <Grid item>
                            <FormControl>
                                <FormGroup row>
                                    <FormControlLabel
                                        control={
                                            <Tooltip title={getAll ? 'Hide Disabled Entries' : 'Show Disabled Entries'} arrow>
                                                <Switch
                                                    checked={getAll}
                                                    value="0"
                                                    sx={{
                                                        color: theme.palette.error.main,
                                                        '& .Mui-checked': {
                                                            color: theme.palette.success.dark // Change color when checked
                                                        },
                                                        '& .Mui-checked + .MuiSwitch-track': {
                                                            bgcolor: theme.palette.success.main // Change track color when checked
                                                        }
                                                    }}
                                                    onClick={handleShowAll}
                                                    inputProps={{ 'aria-label': 'controlled' }}
                                                />
                                            </Tooltip>
                                        }
                                        label={showDisabled ? 'Hide Disabled Tags' : 'Show Disabled Tags'} // Updated label text
                                    />
                                </FormGroup>
                            </FormControl>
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
            ) : null}
            {/* table */}
            {loadCreateBletag && !loadLocateBletag ? <CreateBletag create={handleCreate} /> : null}
            {loadLocateBletag && !loadCreateBletag ? <LocateBletag edit={handleEdit} data={actionData} /> : null}
            {!loadCreateBletag && !loadLocateBletag ? (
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
                            {stableSort(rows, getComparator(order, orderBy))
                                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                .map((row, index) => {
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
                                                opacity: row.isActive ? 1 : theme.palette.action.disabledOpacity
                                            }}
                                        >
                                            {/* <TableCell padding="checkbox" sx={{ pl: 3 }} onClick={(event) => handleClick(event, row.from)}>
                                                <Checkbox
                                                    color="primary"
                                                    checked={isItemSelected}
                                                    inputProps={{
                                                        'aria-labelledby': labelId
                                                    }}
                                                />
                                            </TableCell> */}
                                            <TableCell align="left">{(page > 0 ? page * rowsPerPage : page) + (index + 1)}</TableCell>
                                            <TableCell align="left">{row.name}</TableCell>
                                            <TableCell align="left">{row?.user_id?.name || ''}</TableCell>
                                            <TableCell align="left">{row.mac}</TableCell>
                                            <TableCell align="left">{row.location.name}</TableCell>
                                            <TableCell align="left">
                                                <Chip
                                                    label={row.status}
                                                    size="small"
                                                    variant="outlined"
                                                    color={row.status === 'AVAILABLE' ? 'secondary' : 'error'}
                                                />
                                            </TableCell>
                                            <TableCell align="left">
                                                {row.last_seen_reader}
                                                <br />
                                                {row.last_seen_reader_number}
                                                <br />
                                                {row.last_seen_time}
                                            </TableCell>

                                            <TableCell align="left">
                                                {row.reader_one_name}
                                                <br />
                                                {row.reader_one_number}
                                                <br />
                                                RSSI: {row.reader_one_rssi}
                                                <br />
                                                TIME: {row.reader_one_time}
                                            </TableCell>
                                            <TableCell align="left">
                                                {row.reader_two_name}
                                                <br />
                                                {row.reader_two_number}
                                                <br />
                                                RSSI: {row.reader_two_rssi}
                                                <br />
                                                TIME: {row.reader_two_time}
                                            </TableCell>
                                            <TableCell align="left">
                                                {row.reader_three_name}
                                                <br />
                                                {row.reader_three_number}
                                                <br />
                                                RSSI: {row.reader_three_rssi}
                                                <br />
                                                TIME:
                                                {row.reader_three_time}
                                            </TableCell>

                                            <TableCell align="left">
                                                {row.reader_four_name}
                                                <br />
                                                {row.reader_four_number}
                                                <br />
                                                RSSI: {row.reader_four_rssi}
                                                <br />
                                                TIME:
                                                {row.reader_four_time}
                                            </TableCell>

                                            <TableCell align="left">
                                                X: {row.position?.x} <br /> Y: {row.position?.y}
                                            </TableCell>

                                            <TableCell align="left" sx={{ pr: 3 }}>
                                                <Switch
                                                    checked={row.isActive}
                                                    sx={{
                                                        color: theme.palette.error.main,
                                                        '& .Mui-checked': { color: `${theme.palette.success.dark} !important` },
                                                        '& .Mui-checked+.MuiSwitch-track': {
                                                            bgcolor: `${theme.palette.success.main} !important`
                                                        }
                                                    }}
                                                    title={!row.isActive ? 'disabled' : 'enabled'}
                                                    onClick={() => handleActive(row.id, row.isActive)}
                                                    inputProps={{ 'aria-label': 'controlled' }}
                                                />
                                                <IconButton
                                                    color="secondary"
                                                    size="large"
                                                    aria-label="edit"
                                                    onClick={() => handleAction('edit', row)}
                                                >
                                                    <IconTarget sx={{ fontSize: '1.3rem' }} />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            {emptyRows > 0 && (
                                <TableRow
                                    style={{
                                        height: 53 * emptyRows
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
            ) : null}
        </MainCard>
    );
};
export default BletagMaster;

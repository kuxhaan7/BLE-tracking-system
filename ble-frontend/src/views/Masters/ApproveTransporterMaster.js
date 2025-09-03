import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

import { useDispatch, useSelector } from 'store';
import { getVendors } from 'store/slices/vendor';

// material-ui
import { useTheme } from '@mui/material/styles';
import {
    Box,
    CardContent,
    Collapse,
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
    Select,
    FormControl,
    InputLabel,
    MenuItem
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';

// project imports
import MainCard from 'ui-component/cards/MainCard';
import SubCard from 'ui-component/cards/SubCard';
import Chip from 'ui-component/extended/Chip';

// assets
import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterListTwoTone';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityTwoToneIcon from '@mui/icons-material/VisibilityTwoTone';

import { useState, useEffect } from 'react';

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
        id: 'vendor_name',
        numeric: true,
        label: 'Vendor Name',
        align: 'left'
    },
    {
        id: 'primary_contact_name',
        numeric: true,
        label: 'Primary Contact Name',
        align: 'left'
    },
    {
        id: 'primary_contact_email',
        numeric: true,
        label: 'Primary Contact Email',
        align: 'left'
    },
    {
        id: 'primary_contact_phone',
        numeric: true,
        label: 'Primary Contact Phone no.',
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
                <TableCell padding="checkbox" sx={{ pl: 3 }} />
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
                <TableCell sortDirection={false} align="center" sx={{ pr: 3 }}>
                    Status
                </TableCell>
                {numSelected <= 0 && (
                    <TableCell sortDirection={false} align="center" sx={{ pr: 3 }}>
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
function decideStatus(rejected, financeValidation) {
    if (rejected) return 'Rejected';
    if (financeValidation) return 'Approved';
    return 'Pending';
}

function decideClass(rejected, financeValidation) {
    if (rejected) return 'error';
    if (financeValidation) return 'secondary';
    return 'warning';
}

function Row({ row }) {
    const theme = useTheme();
    const [openCollapse, setOpenCollapse] = useState(false);
    const navigate = useNavigate();

    return (
        <>
            <TableRow hover role="checkbox" tabIndex={-1} key={`${row.id}-${row.account_number}`}>
                <TableCell sx={{ pl: 3 }}>
                    <IconButton aria-label="expand row" size="small" onClick={() => setOpenCollapse(!openCollapse)}>
                        {openCollapse ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                </TableCell>
                <TableCell align="left" id={row.id}>
                    {row.entity_name}
                </TableCell>
                <TableCell align="left" id={row.id}>
                    {row.primary_contact_name}
                </TableCell>
                <TableCell align="left">{row.primary_email}</TableCell>
                <TableCell align="left">{row.primary_phone}</TableCell>
                <TableCell align="center" sx={{ pr: 3 }}>
                    <Grid item>
                        <Chip
                            label={decideStatus(row?.rejected, row.finance_validation)}
                            chipcolor={decideClass(row?.rejected, row.finance_validation)}
                        />
                    </Grid>
                </TableCell>
                <TableCell align="center" sx={{ pr: 3 }}>
                    <IconButton
                        color="primary"
                        size="large"
                        aria-label="view"
                        onClick={() => navigate(`/approve/transporter/${row.id}`)}
                        sx={{ marginRight: '4px' }}
                    >
                        <VisibilityTwoToneIcon sx={{ fontSize: '1.3rem' }} />
                    </IconButton>
                </TableCell>
                {/* {!row.finance_validation ? (
                    
                ) : (
                    
                )} */}
            </TableRow>
            <TableRow key={row.id}>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
                    <Collapse in={openCollapse} timeout="auto" unmountOnExit>
                        {openCollapse && (
                            <Box sx={{ margin: 1 }}>
                                <TableContainer>
                                    <SubCard
                                        sx={{
                                            bgcolor: theme.palette.mode === 'dark' ? 'dark.800' : 'grey.50',
                                            mb: 2
                                        }}
                                        title="Vendor Deatils"
                                        content={false}
                                    >
                                        <Table size="small" aria-label="vendor-details">
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell>Vendor ID</TableCell>
                                                    <TableCell>Bank Name</TableCell>
                                                    <TableCell>Account Holder</TableCell>
                                                    <TableCell>{row.country === 101 ? 'IFSC' : 'Swift Code'}</TableCell>
                                                    <TableCell>Account Number</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                <TableRow hover key={row.account_number}>
                                                    <TableCell>{row.id}</TableCell>
                                                    <TableCell component="th" scope="row">
                                                        {row.bank_name}
                                                    </TableCell>
                                                    <TableCell>{row.account_holder}</TableCell>
                                                    <TableCell>{row.country === 101 ? row.ifsc_code : row.swift_code}</TableCell>
                                                    <TableCell>{row.account_number}</TableCell>
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </SubCard>
                                </TableContainer>
                            </Box>
                        )}
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    );
}
// ==============================|| State LIST ||============================== //

const ApproveTransporterMaster = () => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('id');
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [search, setSearch] = useState('');
    const [rows, setRows] = useState([]);
    const [key, setKey] = useState(0);
    const [get, setGet] = useState('all');
    const [filter, setFilter] = useState(false);
    const { vendors, count } = useSelector((state) => state.vendor);

    function getQueryString() {
        let str = '?';
        if (get) str += `get=${get}&`;
        if (orderBy) str += `order_by=${orderBy}&`;
        if (order) str += `sort=${order}&`;
        if (rowsPerPage) str += `offset=${rowsPerPage}&`;
        if (page) str += `page=${page}`;
        return str;
    }

    useEffect(() => {
        dispatch(getVendors(getQueryString()));
    }, [page, rowsPerPage, order, orderBy, get]);
    useEffect(() => {
        setRows(vendors);
    }, [vendors]);

    const handleSearch = (event) => {
        const newString = event?.target.value;
        setSearch(newString || '');

        if (newString) {
            const newRows = rows.filter((row) => {
                let matches = true;
                const properties = [
                    'entity_name',
                    'primary_contact_name',
                    'primary_email',
                    'id',
                    'account_number',
                    'ifsc_code',
                    'bank_name',
                    'account_holder'
                ];
                let containsQuery = false;

                properties.forEach((property) => {
                    if (row[property].toString().toLowerCase().includes(newString.toString().toLowerCase())) {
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
            setRows(vendors);
        }
    };

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };
    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            const newSelected = rows.map((n) => n.id);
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

    return (
        <MainCard title="Approve Vendors" content={false}>
            <CardContent>
                <Grid container justifyContent="space-between" alignItems="center" spacing={2}>
                    <Grid item xs={12} sm={4}>
                        <TextField
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon fontSize="small" />
                                    </InputAdornment>
                                )
                            }}
                            onChange={handleSearch}
                            placeholder="Search Vendor"
                            value={search}
                            size="small"
                        />
                    </Grid>
                    <Grid item xs={12} sm={4} sx={{ textAlign: 'right' }}>
                        <Tooltip title="Filter">
                            <IconButton
                                size="large"
                                onClick={() => {
                                    setFilter(!filter);
                                    setGet('all');
                                }}
                            >
                                <FilterListIcon />
                            </IconButton>
                        </Tooltip>
                    </Grid>
                    {filter ? (
                        <Grid item xs={12} sm={4}>
                            <FormControl variant="outlined" size="small" fullWidth>
                                <InputLabel>Vendors</InputLabel>
                                <Select label="Vendor Filter" value={get}>
                                    <MenuItem value="all" key="1" onClick={() => setGet('all')}>
                                        All
                                    </MenuItem>
                                    <MenuItem value="approved" key="2" onClick={() => setGet('approved')}>
                                        Approved Vendors
                                    </MenuItem>
                                    <MenuItem value="non-approved" key="3" onClick={() => setGet('non-approved')}>
                                        Pending Approvals
                                    </MenuItem>
                                    <MenuItem value="rejected" key="4" onClick={() => setGet('rejected')}>
                                        Rejected Vendors
                                    </MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    ) : null}
                </Grid>
            </CardContent>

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
                        {stableSort(rows, getComparator(order, orderBy)).map((row, index) => (
                            <Row row={row} key={index} />
                        ))}
                    </TableBody>
                </Table>
                <TablePagination
                    rowsPerPageOptions={[10, 20, 40, 80, 100]}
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

export default ApproveTransporterMaster;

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
    InputLabel
} from '@mui/material';

import { visuallyHidden } from '@mui/utils';

// project imports
import Loadable from 'ui-component/Loadable';
import MainCard from 'ui-component/cards/MainCard';
import { useDispatch, useSelector } from 'store';
import { getZones } from 'store/slices/zone';

import { getCostcenters } from 'store/slices/costcenter';
import { getClients } from 'store/slices/clients';
import { getBrands } from 'store/slices/brands';
import { getProcesses } from 'store/slices/process';

import { useFormik } from 'formik';
import axios from 'utils/axios';
// const { costcenter } = useSelector((state) => state.costcenter);

// assets
import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterListTwoTone';
import SearchIcon from '@mui/icons-material/Search';
import EditTwoToneIcon from '@mui/icons-material/EditTwoTone';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { openSnackbar } from 'store/slices/snackbar';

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
        id: 'name',
        numeric: true,
        label: 'Name',
        align: 'left'
    },
    {
        id: 'zone',
        numeric: true,
        label: 'Region',
        align: 'left'
    },
    {
        id: 'costcenter',
        numeric: true,
        label: 'Costcenter',
        align: 'left'
    },

    {
        id: 'businessType',
        numeric: true,
        label: 'Business Type',
        align: 'left'
    },
    {
        id: 'client',
        numeric: true,
        label: 'Client Name',
        align: 'left'
    },
    {
        id: 'brand',
        numeric: true,
        label: 'Brand Name',
        align: 'left'
    },
    {
        id: 'date',
        numeric: true,
        label: 'Date',
        align: 'left'
    },
    {
        id: 'projectedInward',
        numeric: true,
        label: 'Projected Inward',
        align: 'left'
    },
    {
        id: 'projectedOutward',
        numeric: true,
        label: 'Projected Outward',
        align: 'left'
    },
    {
        id: 'projectedReturn',
        numeric: true,
        label: 'Projected Return',
        align: 'left'
    },
    {
        id: 'projectedVas',
        numeric: true,
        label: 'Projected VAS',
        align: 'left'
    },
    {
        id: 'projectedMpInward',
        numeric: true,
        label: 'Projected MP Inward',
        align: 'left'
    },
    {
        id: 'projectedMpOutward',
        numeric: true,
        label: 'Projected MP Outward',
        align: 'left'
    },
    {
        id: 'projectedMpReturn',
        numeric: true,
        label: 'Projected MP Return',
        align: 'left'
    },
    {
        id: 'projectedMpVas',
        numeric: true,
        label: 'Projected MP VAS',
        align: 'left'
    },
    {
        id: 'projectedMpTotal',
        numeric: true,
        label: 'Projected MP Total',
        align: 'left'
    },
    {
        id: 'receivedInward',
        numeric: true,
        label: 'Received Inward',
        align: 'left'
    },
    {
        id: 'receivedOutward',
        numeric: true,
        label: 'Received Outward',
        align: 'left'
    },
    {
        id: 'receivedReturn',
        numeric: true,
        label: 'Received Return',
        align: 'left'
    },
    {
        id: 'receivedVas',
        numeric: true,
        label: 'Received VAS',
        align: 'left'
    },
    {
        id: 'processedInward',
        numeric: true,
        label: 'Processed Inward',
        align: 'left'
    },
    {
        id: 'processedOutward',
        numeric: true,
        label: 'Processed Outward',
        align: 'left'
    },
    {
        id: 'processedReturn',
        numeric: true,
        label: 'Processed Return',
        align: 'left'
    },
    {
        id: 'processedVas',
        numeric: true,
        label: 'Processed VAS',
        align: 'left'
    },
    {
        id: 'actualMpInward',
        numeric: true,
        label: 'Actual MP Inward',
        align: 'left'
    },
    {
        id: 'actualMpOutward',
        numeric: true,
        label: 'Actual MP Outward',
        align: 'left'
    },
    {
        id: 'actualMpReturn',
        numeric: true,
        label: 'Actual MP Return',
        align: 'left'
    },
    {
        id: 'actualMpVas',
        numeric: true,
        label: 'Actual MP VAS',
        align: 'left'
    },
    {
        id: 'actualMpTotal',
        numeric: true,
        label: 'Actual MP Total',
        align: 'left'
    },
    {
        id: 'summaryInwardReceivedProjection',
        numeric: true,
        label: 'Summary Inward Received Projection',
        align: 'left'
    },
    {
        id: 'summaryInwardProcessedReceived',
        numeric: true,
        label: 'Summary Inward Processed Received',
        align: 'left'
    },
    {
        id: 'summaryOutwardReceivedProjection',
        numeric: true,
        label: 'Summary Outward Received Projection',
        align: 'left'
    },
    {
        id: 'summaryOutwardProcessedReceived',
        numeric: true,
        label: 'Summary Outward Processed Received',
        align: 'left'
    },
    {
        id: 'summaryReturnReceivedProjection',
        numeric: true,
        label: 'Summary Return Received Projection',
        align: 'left'
    },
    {
        id: 'summaryReturnProcessedReceived',
        numeric: true,
        label: 'Summary Return Processed Received',
        align: 'left'
    },
    {
        id: 'summaryVasReceivedProjection',
        numeric: true,
        label: 'Summary VAS Received Projection',
        align: 'left'
    },
    {
        id: 'summaryVasProcessedReceived',
        numeric: true,
        label: 'Summary VAS Processed Received',
        align: 'left'
    },
    {
        id: 'summaryMpActualProjected',
        numeric: true,
        label: 'Summary MP Actual Projected',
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

const ReportMaster = () => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const auth = useAuth();
    const navigate = useNavigate();
    // const { user } = useAuth();
    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('');
    const [getAll, setGetAll] = useState(true);
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [search, setSearch] = useState('');
    const [rows, setRows] = useState([]);
    const { processes, count } = useSelector((state) => state.process);
    const [actionData, setActionData] = useState({});

    const { zones } = useSelector((state) => state.zone);
    const { costcenters } = useSelector((state) => state.costcenter);
    const { brands } = useSelector((state) => state.brand);
    const { clients } = useSelector((state) => state.client);

    const [selectedZone, setSelectedZone] = useState([]);
    const [selectedCostcenter, setSelectedCostcenter] = useState([]);
    const [selectedClient, setSelectedClient] = useState([]);
    const [selectedBrand, setSelectedBrand] = useState([]);
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedBusinessType, setSelectedBusinessType] = useState([]);

    const [value, setValue] = useState([null, null]);
    const [get, setGet] = useState('all');
    const [key, setKey] = useState(0);

    const makeUserQuery = () => {
        let userZones = '';
        let userCostcenters = '';
        if (auth.user.role.role !== 'ADMIN') {
            userZones = auth.user.zone.map((item) => item) || '';
            userCostcenters = auth.user.costcenters.map((item) => item) || '';
        }
        // combine userCostcenters and selectedCostcenter
        if (selectedCostcenter.length > 0) {
            userCostcenters = selectedCostcenter;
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

        str += `zone=${userZones}&costcenter=${userCostcenters}&brand=${selectedBrand}&client=${selectedClient}&businessType=${selectedBusinessType}&date=${selectedDate}`;
        return str;
    };

    const makeQuery = () => {
        let str = '';
        if (getAll) str += `?all=${getAll}`;
        return str;
    };

    useEffect(() => {
        let userZones = '';
        if (auth.user.role.role !== 'ADMIN') {
            userZones = auth.user.zone.map((item) => item) || '';
        }
        dispatch(getZones(`?id=${userZones}`));
    }, []);

    useEffect(() => {
        dispatch(getProcesses(makeUserQuery()));
    }, [dispatch, page, rowsPerPage, order, orderBy, get]);
    useEffect(() => {
        setRows(processes);
    }, [processes]);
    const handleSearch = (event) => {
        const newString = event?.target.value;
        setSearch(newString || '');

        if (newString) {
            const newRows = rows.filter((row) => {
                let matches = true;

                const properties = ['name', 'costcenter.name', 'zone.name', 'brand.name', 'client.name', 'businessType'];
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
            setRows(processes);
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
        dispatch(getProcesses(makeUserQuery()));
    };

    const handleFileSelect = async (event) => {
        try {
            const file = event.target.files[0];
            console.log('file', file);
            const formData = new FormData();
            formData.append('file', file);
            // formData.append('id', userid); // no need for user id as auth id is already present in backend inside req.auth object
            await axios.post('/process/', formData, {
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
            const response = await axios.get(`/process/excel${makeUserQuery()}`, {
                responseType: 'blob'
            });

            const url = URL.createObjectURL(response.data);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'report.xlsx');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleBack = () => {};

    const handleZoneChange = (event) => {
        setSelectedCostcenter([]);
        console.log('setSelectedZone ', event.target.value);
        setSelectedZone(event.target.value);
        // formik.setFieldValue('costcenters', '');
        const stringData = event.target.value.map((value) => `${value}`).join(',');
        // for admin get all costcenters
        let userCostcenters = '';
        if (auth.user.role.role !== 'ADMIN') {
            userCostcenters = auth.user.costcenters.map((item) => item) || '';
        }
        dispatch(getCostcenters(`?zone=${stringData}&id=${userCostcenters}`));
    };
    useEffect(() => {
        dispatch(getProcesses(makeUserQuery()));
    }, [
        selectedZone,
        selectedCostcenter,
        selectedClient,
        selectedBrand,
        selectedBusinessType,
        selectedDate,
        page,
        rowsPerPage,
        order,
        orderBy,
        get
    ]);

    const handleCostcenterChange = (event) => {
        setSelectedClient([]);
        setSelectedCostcenter(event.target.value);

        const stringData = event.target.value.map((value) => `${value}`).join(',');

        dispatch(getClients(`?costcenters=${stringData}`));
    };

    const handleClientChange = (event) => {
        setSelectedBrand([]);
        setSelectedClient(event.target.value);
        const stringData = event.target.value.map((value) => `${value}`).join(',');

        dispatch(getBrands(`?client=${stringData}`));
    };

    const handleBtChange = (event) => {
        setSelectedBusinessType(event.target.value);
    };

    const handleBrandChange = (event) => {
        setSelectedBrand(event.target.value);
    };

    return (
        <MainCard
            title="Reports"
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
                                label="Select Cost Center"
                                fullWidth
                                value={selectedCostcenter}
                                name={costcenters}
                                onChange={(event) => handleCostcenterChange(event)}
                                SelectProps={{
                                    multiple: true,
                                    renderValue: (selected) =>
                                        selected
                                            .map((id) => {
                                                const costcenter = costcenters.find((option) => option.id === id);
                                                return costcenter ? costcenter.name : '';
                                            })
                                            .join(', ')
                                }}
                            >
                                {costcenters.map((option) => (
                                    <MenuItem key={option.id} value={option.id}>
                                        {option.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Stack>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <Stack>
                            <Select
                                id="businessType"
                                name="businessType"
                                multiple
                                label="Select Business Type"
                                value={selectedBusinessType}
                                onChange={(event) => handleBtChange(event)}
                                defaultValue="Select Business type"
                            >
                                <MenuItem value="Select Business type" selected disabled>
                                    Select Business Type
                                </MenuItem>

                                <MenuItem key="B2B" value="B2B">
                                    B2B
                                </MenuItem>
                                <MenuItem key="B2C" value="B2C">
                                    B2C
                                </MenuItem>
                            </Select>
                        </Stack>
                    </Grid>

                    <Grid item xs={12} sm={6} md={2}>
                        <Stack>
                            <TextField
                                // size="small"
                                select
                                label="Select Client"
                                fullWidth
                                value={selectedClient}
                                name={clients}
                                onChange={(event) => handleClientChange(event)}
                                SelectProps={{
                                    multiple: true,
                                    renderValue: (selected) =>
                                        selected
                                            .map((id) => {
                                                const client = clients.find((option) => option.id === id);
                                                return client ? client.name : '';
                                            })
                                            .join(', ')
                                }}
                            >
                                {clients.map((option) => (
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
                                label="Select Brands"
                                fullWidth
                                value={selectedBrand}
                                name={brands}
                                onChange={(event) => handleBrandChange(event)}
                                SelectProps={{
                                    multiple: true,
                                    renderValue: (selected) =>
                                        selected
                                            .map((id) => {
                                                const brand = brands.find((option) => option.id === id);
                                                return brand ? brand.name : '';
                                            })
                                            .join(', ')
                                }}
                            >
                                {brands.map((option) => (
                                    <MenuItem key={option.id} value={option.id}>
                                        {option.name}
                                    </MenuItem>
                                ))}
                            </TextField>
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
                                    label="Choose Date"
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
                            placeholder="Search Projections"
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
                                        opacity: row.isActive ? 1 : theme.palette.action.disabledOpacity
                                    }}
                                >
                                    <TableCell align="left">{row.name}</TableCell>
                                    <TableCell align="left">{row.zone.name}</TableCell>
                                    <TableCell align="left">{row.costcenter.name}</TableCell>
                                    <TableCell align="left">{row.businessType}</TableCell>
                                    <TableCell align="left">{row.client.name}</TableCell>
                                    <TableCell align="left">{row.brand.name}</TableCell>
                                    <TableCell align="left">{new Date(row.date).toLocaleDateString()}</TableCell>

                                    <TableCell align="left">{row.projectedInward}</TableCell>
                                    <TableCell align="left">{row.projectedOutward}</TableCell>
                                    <TableCell align="left">{row.projectedReturn}</TableCell>
                                    <TableCell align="left">{row.projectedVas}</TableCell>
                                    <TableCell align="left">{row.projectedMpInward}</TableCell>
                                    <TableCell align="left">{row.projectedMpOutward}</TableCell>
                                    <TableCell align="left">{row.projectedMpReturn}</TableCell>
                                    <TableCell align="left">{row.projectedMpVas}</TableCell>
                                    <TableCell align="left">{row.projectedMpTotal}</TableCell>
                                    <TableCell align="left">{row.receivedInward}</TableCell>
                                    <TableCell align="left">{row.receivedOutward}</TableCell>
                                    <TableCell align="left">{row.receivedReturn}</TableCell>
                                    <TableCell align="left">{row.receivedVas}</TableCell>
                                    <TableCell align="left">{row.processedInward}</TableCell>
                                    <TableCell align="left">{row.processedOutward}</TableCell>
                                    <TableCell align="left">{row.processedReturn}</TableCell>
                                    <TableCell align="left">{row.processedVas}</TableCell>
                                    <TableCell align="left">{row.actualMpInward}</TableCell>
                                    <TableCell align="left">{row.actualMpOutward}</TableCell>
                                    <TableCell align="left">{row.actualMpReturn}</TableCell>
                                    <TableCell align="left">{row.actualMpVas}</TableCell>
                                    <TableCell align="left">{row.actualMpTotal}</TableCell>
                                    <TableCell align="left">
                                        {row.summaryInwardReceivedProjection ? `${row.summaryInwardReceivedProjection}%` : ''}
                                    </TableCell>
                                    <TableCell align="left">
                                        {row.summaryInwardProcessedReceived ? `${row.summaryInwardProcessedReceived}%` : ''}
                                    </TableCell>
                                    <TableCell align="left">
                                        {row.summaryOutwardReceivedProjection ? `${row.summaryOutwardReceivedProjection}%` : ''}
                                    </TableCell>
                                    <TableCell align="left">
                                        {row.summaryOutwardProcessedReceived ? `${row.summaryOutwardProcessedReceived}%` : ''}
                                    </TableCell>
                                    <TableCell align="left">
                                        {row.summaryReturnReceivedProjection ? `${row.summaryReturnReceivedProjection}%` : ''}
                                    </TableCell>
                                    <TableCell align="left">
                                        {row.summaryReturnProcessedReceived ? `${row.summaryReturnProcessedReceived}%` : ''}
                                    </TableCell>
                                    <TableCell align="left">
                                        {row.summaryVasReceivedProjection ? `${row.summaryVasReceivedProjection}%` : ''}
                                    </TableCell>
                                    <TableCell align="left">
                                        {row.summaryVasProcessedReceived ? `${row.summaryVasProcessedReceived}%` : ''}
                                    </TableCell>
                                    <TableCell align="left">
                                        {row.summaryMpActualProjected ? `${row.summaryMpActualProjected}%` : ''}
                                    </TableCell>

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
export default ReportMaster;

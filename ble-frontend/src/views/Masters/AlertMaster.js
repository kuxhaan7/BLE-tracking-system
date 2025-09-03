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
    Tab,
    Tabs
} from '@mui/material';

import { visuallyHidden } from '@mui/utils';

// project imports
import Loadable from 'ui-component/Loadable';
import MainCard from 'ui-component/cards/MainCard';
import { useDispatch, useSelector } from 'store';
import { getAlerts, getAlertCategory, getAlertRecepients } from 'store/slices/alerts';

import axios from 'utils/axios';
// const { costcenter } = useSelector((state) => state.costcenter);

// assets
import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterListTwoTone';
import SearchIcon from '@mui/icons-material/Search';
import EditTwoToneIcon from '@mui/icons-material/EditTwoTone';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { openSnackbar } from 'store/slices/snackbar';

const CreateAlert = Loadable(lazy(() => import('views/forms/alert/CreateAlert')));
const EditAlert = Loadable(lazy(() => import('views/forms/alert/EditAlert')));
const CreateAlertCategory = Loadable(lazy(() => import('views/forms/alert/CreateAlertCategory')));
const EditAlertCategory = Loadable(lazy(() => import('views/forms/alert/EditAlertCategory')));
const CreateAlertRecepient = Loadable(lazy(() => import('views/forms/alert/CreateAlertRecepient')));
const EditAlertRecepient = Loadable(lazy(() => import('views/forms/alert/EditAlertRecepient')));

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
        id: 'alert',
        numeric: true,
        label: 'Alert Name',
        align: 'left'
    },
    {
        id: 'alertcategory',
        numeric: true,
        label: 'Alert Category',
        align: 'left'
    },
    {
        id: 'push_notification',
        numeric: true,
        label: 'Notification Threshold',
        align: 'left'
    },
    {
        id: 'email_notification',
        numeric: true,
        label: 'Email Threshold',
        align: 'left'
    },
    {
        id: 'sms_notification',
        numeric: true,
        label: 'SMS Threshold',
        align: 'left'
    }
    // {
    //     id: 'latto',
    //     numeric: true,
    //     label: 'toCoordinates',
    //     align: 'left'
    // }
];

// table header options
const headCellsCategory = [
    {
        id: 'alert',
        numeric: true,
        label: 'Alert Category Name',
        align: 'left'
    }

    // {
    //     id: 'latto',
    //     numeric: true,
    //     label: 'toCoordinates',
    //     align: 'left'
    // }
];
// table header options
const headCellsRecepient = [
    {
        id: 'name',
        numeric: true,
        label: 'Name',
        align: 'left'
    },
    {
        id: 'email',
        numeric: true,
        label: 'Email',
        align: 'left'
    },
    {
        id: 'phone',
        numeric: true,
        label: 'Phone',
        align: 'left'
    },

    {
        id: 'email_notification',
        numeric: true,
        label: 'Email Notification',
        align: 'left'
    },
    {
        id: 'sms_notification',
        numeric: true,
        label: 'Sms Notification',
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
function EnhancedTableHeadCategory({ onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort, selected }) {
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
                    headCellsCategory.map((headCell) => (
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
function EnhancedTableHeadRecepient({ onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort, selected }) {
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
                    headCellsRecepient.map((headCell) => (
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
EnhancedTableHeadCategory.propTypes = {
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

const AlertMaster = () => {
    const theme = useTheme();
    const dispatch = useDispatch();
    // const { user } = useAuth();
    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('');
    const [getAll, setGetAll] = useState(false);
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [showDisabled, setShowDisabled] = useState(false);

    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [search, setSearch] = useState('');
    const [rows, setRows] = useState([]);
    const [categoryrows, setCategoryRows] = useState([]);

    const [recepientrows, setRecepientRows] = useState([]);

    const { alerts } = useSelector((state) => state.alert);
    const { alertcategory } = useSelector((state) => state.alert);
    const { alertrecepient } = useSelector((state) => state.alert);

    const [loadCreateAlert, setLoadCreateAlert] = useState(false);
    const [loadCreateAlertCategory, setLoadCreateAlertCategory] = useState(false);
    const [loadCreateAlertRecepient, setLoadCreateAlertRecepient] = useState(false);

    const [loadEditAlert, setLoadEditAlert] = useState(false);
    const [loadEditAlertCategory, setLoadEditAlertCategory] = useState(false);
    const [loadEditAlertRecepient, setLoadEditAlertRecepient] = useState(false);
    const [actionData, setActionData] = useState({});
    const [actionCategoryData, setActionCategoryData] = useState({});
    const [actionRecepientData, setActionRecepientData] = useState({});

    const [key, setKey] = useState(0);
    const [value, setValue] = useState(0);
    console.log(alerts);
    const makeQuery = () => {
        let str = '';
        if (getAll) str += `?all=${getAll}`;
        return str;
    };

    useEffect(() => {
        dispatch(getAlerts(makeQuery()));
        dispatch(getAlertCategory(makeQuery()));
        dispatch(getAlertRecepients(makeQuery()));
    }, [dispatch, getAll]);

    useEffect(() => {
        setRows(alerts);
        setCategoryRows(alertcategory);

        setRecepientRows(alertrecepient);
    }, [alerts, alertcategory, alertrecepient]);
    const handleSearch = (event) => {
        const newString = event?.target.value;
        setSearch(newString || '');

        if (newString) {
            const newRows = rows.filter((row) => {
                console.log('searchrow', row);
                let matches = true;

                const properties = ['name', 'client.name'];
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
            setRows(alerts);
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
    const emptyCategoryRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - categoryrows.length) : 0;
    const emptyRecepientRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - recepientrows.length) : 0;

    const handleLoad = () => {
        setLoadCreateAlert(true);
        setLoadEditAlert(false);
        dispatch(getAlerts(makeQuery()));
    };

    const handleLoadCategory = () => {
        setLoadCreateAlertCategory(true);
        setLoadEditAlertCategory(false);
        dispatch(getAlertCategory(makeQuery()));
    };
    const handleLoadRecepient = () => {
        setLoadCreateAlertRecepient(true);
        setLoadEditAlertRecepient(false);
        dispatch(getAlertRecepients(makeQuery()));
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
        setLoadCreateAlert(!loadCreateAlert);
        dispatch(getAlerts(makeQuery()));
    };
    const handleCreateCategory = () => {
        setLoadCreateAlertCategory(!loadCreateAlertCategory);
        dispatch(getAlertCategory(makeQuery()));
    };
    const handleCreateRecepient = () => {
        setLoadCreateAlertRecepient(!loadCreateAlertRecepient);
        dispatch(getAlertRecepients(makeQuery()));
    };

    const handleEdit = () => {
        setLoadEditAlert(!loadEditAlert);
        dispatch(getAlerts(makeQuery()));
    };
    const handleEditCategory = () => {
        setLoadEditAlertCategory(!loadEditAlertCategory);
        dispatch(getAlertCategory(makeQuery()));
    };

    const handleEditRecepient = () => {
        setLoadEditAlertRecepient(!loadEditAlertRecepient);
        dispatch(getAlertRecepients(makeQuery()));
    };

    const handleAction = (action, data) => {
        switch (action) {
            case 'edit':
                setLoadEditAlert(true);
                setLoadCreateAlert(false);
                setActionData(data);
                break;
            default:
                setLoadEditAlert(false);
                setLoadCreateAlert(false);
                break;
        }
    };
    const handleActionCategory = (action, data) => {
        switch (action) {
            case 'editCategory':
                setLoadEditAlertCategory(true);
                setLoadCreateAlertCategory(false);
                setActionCategoryData(data);
                break;
            default:
                setLoadEditAlertCategory(false);
                setLoadCreateAlertCategory(false);
                break;
        }
    };
    const handleActionRecepient = (action, data) => {
        switch (action) {
            case 'editRecepient':
                setLoadEditAlertRecepient(true);
                setLoadCreateAlertRecepient(false);
                setActionRecepientData(data);
                break;
            default:
                setLoadEditAlertRecepient(false);
                setLoadCreateAlertRecepient(false);
                break;
        }
    };

    const handleActive = async (id, isActive) => {
        await axios.put(`/alerts/deactive/${id}`, { isActive: !isActive });
        dispatch(
            openSnackbar({
                open: true,
                message: `Alert ${isActive ? 'disabled' : 'enabled'} successfully !`,
                variant: 'alert',
                alert: {
                    color: 'success'
                },
                transition: 'SlideLeft',
                close: true
            })
        );
        dispatch(getAlerts(makeQuery()));
    };
    const handleActiveCategory = async (id, isActive) => {
        await axios.put(`/alerts/alertcategory/deactive/${id}`, { isActive: !isActive });
        dispatch(
            openSnackbar({
                open: true,
                message: `Alert ${isActive ? 'disabled' : 'enabled'} successfully !`,
                variant: 'alert',
                alert: {
                    color: 'success'
                },
                transition: 'SlideLeft',
                close: true
            })
        );
        dispatch(getAlertCategory(makeQuery()));
    };

    const handleActiveRecepient = async (id, isActive) => {
        await axios.put(`/alerts/alertrecepient/deactive/${id}`, { isActive: !isActive });
        dispatch(
            openSnackbar({
                open: true,
                message: `Alert ${isActive ? 'disabled' : 'enabled'} successfully !`,
                variant: 'alert',
                alert: {
                    color: 'success'
                },
                transition: 'SlideLeft',
                close: true
            })
        );
        dispatch(getAlertRecepients(makeQuery()));
    };
    const handleBack = () => {
        setLoadCreateAlert(false);
        setLoadEditAlert(false);
    };

    const handleBackCategory = () => {
        setLoadCreateAlertCategory(false);
        setLoadEditAlertCategory(false);
        dispatch(getAlertCategory(makeQuery()));
    };

    const handleBackRecepient = () => {
        setLoadCreateAlertRecepient(false);
        setLoadEditAlertRecepient(false);
        dispatch(getAlertRecepients(makeQuery()));
    };

    const handleShowAll = () => {
        setGetAll(!getAll);
    };

    function CustomTabPanel(props) {
        const { children, value, index, ...other } = props;

        return (
            <div
                role="tabpanel"
                hidden={value !== index}
                id={`simple-tabpanel-${index}`}
                aria-labelledby={`simple-tab-${index}`}
                {...other}
            >
                {value === index && (
                    <Box sx={{ p: 3 }}>
                        <Typography>{children}</Typography>
                    </Box>
                )}
            </div>
        );
    }

    CustomTabPanel.propTypes = {
        children: PropTypes.node,
        index: PropTypes.number.isRequired,
        value: PropTypes.number.isRequired
    };

    function a11yProps(index) {
        return {
            id: `simple-tab-${index}`,
            'aria-controls': `simple-tabpanel-${index}`
        };
    }

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={value} onChange={handleChange} aria-label="basic tabs example">
                    <Tab label="Alerts Threshold" {...a11yProps(0)} />
                    <Tab label="Alert Categories" {...a11yProps(1)} />
                    <Tab label="Alert Recepients" {...a11yProps(2)} />
                </Tabs>
            </Box>
            <CustomTabPanel value={value} index={0}>
                <MainCard
                    title="Alerts"
                    content={false}
                    secondary={
                        <Grid container spacing={2} justify="space-between">
                            <Grid item>
                                {!loadCreateAlert && !loadEditAlert ? (
                                    // <Box display="flex" justifyContent="center">
                                    <Button variant="contained" onClick={handleLoad} style={{ whiteSpace: 'nowrap' }}>
                                        ADD Alert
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
                    {!loadCreateAlert && !loadEditAlert ? (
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
                                        placeholder="Search Alert"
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
                                                label={showDisabled ? 'Hide Disabled Zones' : 'Show Disabled Zones'} // Updated label text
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
                    {loadCreateAlert && !loadEditAlert ? <CreateAlert create={handleCreate} /> : null}
                    {loadEditAlert && !loadCreateAlert ? <EditAlert edit={handleEdit} data={actionData} /> : null}
                    {!loadCreateAlert && !loadEditAlert ? (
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
                                                    <TableCell align="left">{row.name}</TableCell>
                                                    <TableCell align="left">{row?.alertcategory?.name}</TableCell>

                                                    <TableCell align="left">{row.push_notification}</TableCell>
                                                    <TableCell align="left">{row.email_notification}</TableCell>
                                                    <TableCell align="left">{row.sms_notification}</TableCell>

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
                                                            <EditTwoToneIcon sx={{ fontSize: '1.3rem' }} />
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
            </CustomTabPanel>
            <CustomTabPanel value={value} index={1}>
                <MainCard
                    title="Alert Categories"
                    content={false}
                    secondary={
                        <Grid container spacing={2} justify="space-between">
                            <Grid item>
                                {!loadCreateAlertCategory && !loadEditAlertCategory ? (
                                    // <Box display="flex" justifyContent="center">
                                    <Button variant="contained" onClick={handleLoadCategory} style={{ whiteSpace: 'nowrap' }}>
                                        ADD Alert Category
                                    </Button>
                                ) : (
                                    // </Box>
                                    <Button sm={3} variant="contained" onClick={handleBackCategory}>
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
                    {!loadCreateAlertCategory && !loadEditAlertCategory ? (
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
                                        placeholder="Search Alert"
                                        value={search}
                                        size="small"
                                    />
                                </Grid>
                                <Grid item>
                                    <FormControl>
                                        <FormGroup row>
                                            <FormControlLabel
                                                control={
                                                    <Switch
                                                        checked={getAll}
                                                        value="0"
                                                        sx={{
                                                            color: theme.palette.error.main,
                                                            '& .Mui-checked': { color: `${theme.palette.warning.dark} !important` },
                                                            '& .Mui-checked+.MuiSwitch-track': {
                                                                bgcolor: `${theme.palette.warning.main} !important`
                                                            }
                                                        }}
                                                        title={false ? 'Show Disabled Entries' : 'Hide Disabled Entries'}
                                                        onClick={() => handleShowAll()}
                                                        inputProps={{ 'aria-label': 'controlled' }}
                                                    />
                                                }
                                                label="Show Disabled Entries"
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
                    {loadCreateAlertCategory && !loadEditAlertCategory ? <CreateAlertCategory create={handleCreateCategory} /> : null}
                    {loadEditAlertCategory && !loadCreateAlertCategory ? (
                        <EditAlertCategory editCategory={handleEditCategory} data={actionCategoryData} />
                    ) : null}
                    {!loadCreateAlertCategory && !loadEditAlertCategory ? (
                        <TableContainer sx={{ maxHeight: 440 }}>
                            <Table sx={{ minWidth: 750 }} stickyHeader aria-labelledby="tableTitle">
                                <EnhancedTableHeadCategory
                                    theme={theme}
                                    numSelected={selected.length}
                                    order={order}
                                    orderBy={orderBy}
                                    onSelectAllClick={handleSelectAllClick}
                                    onRequestSort={handleRequestSort}
                                    rowCount={categoryrows.length}
                                    selected={selected}
                                />
                                <TableBody>
                                    {stableSort(categoryrows, getComparator(order, orderBy))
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
                                                    <TableCell align="left">{row.name}</TableCell>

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
                                                            onClick={() => handleActiveCategory(row.id, row.isActive)}
                                                            inputProps={{ 'aria-label': 'controlled' }}
                                                        />
                                                        <IconButton
                                                            color="secondary"
                                                            size="large"
                                                            aria-label="editCategory"
                                                            onClick={() => handleActionCategory('editCategory', row)}
                                                        >
                                                            <EditTwoToneIcon sx={{ fontSize: '1.3rem' }} />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    {emptyCategoryRows > 0 && (
                                        <TableRow
                                            style={{
                                                height: 53 * emptyCategoryRows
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
                                count={categoryrows.length}
                                rowsPerPage={rowsPerPage}
                                page={page}
                                onPageChange={handleChangePage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                            />
                        </TableContainer>
                    ) : null}
                </MainCard>
            </CustomTabPanel>
            <CustomTabPanel value={value} index={2}>
                <MainCard
                    title="Alert Recepients"
                    content={false}
                    secondary={
                        <Grid container spacing={2} justify="space-between">
                            <Grid item>
                                {!loadCreateAlertRecepient && !loadEditAlertRecepient ? (
                                    // <Box display="flex" justifyContent="center">
                                    <Button variant="contained" onClick={handleLoadRecepient} style={{ whiteSpace: 'nowrap' }}>
                                        ADD Alert Recepient
                                    </Button>
                                ) : (
                                    // </Box>
                                    <Button sm={3} variant="contained" onClick={handleBackRecepient}>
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
                    {!loadCreateAlertRecepient && !loadEditAlertRecepient ? (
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
                                        placeholder="Search Alert"
                                        value={search}
                                        size="small"
                                    />
                                </Grid>
                                <Grid item>
                                    <FormControl>
                                        <FormGroup row>
                                            <FormControlLabel
                                                control={
                                                    <Switch
                                                        checked={getAll}
                                                        value="0"
                                                        sx={{
                                                            color: theme.palette.error.main,
                                                            '& .Mui-checked': { color: `${theme.palette.warning.dark} !important` },
                                                            '& .Mui-checked+.MuiSwitch-track': {
                                                                bgcolor: `${theme.palette.warning.main} !important`
                                                            }
                                                        }}
                                                        title={false ? 'Show Disabled Entries' : 'Hide Disabled Entries'}
                                                        onClick={() => handleShowAll()}
                                                        inputProps={{ 'aria-label': 'controlled' }}
                                                    />
                                                }
                                                label="Show Disabled Entries"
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
                    {loadCreateAlertRecepient && !loadEditAlertRecepient ? <CreateAlertRecepient create={handleCreateRecepient} /> : null}
                    {loadEditAlertRecepient && !loadCreateAlertRecepient ? (
                        <EditAlertRecepient editRecepient={handleEditRecepient} data={actionRecepientData} />
                    ) : null}
                    {!loadCreateAlertRecepient && !loadEditAlertRecepient ? (
                        <TableContainer sx={{ maxHeight: 440 }}>
                            <Table sx={{ minWidth: 750 }} stickyHeader aria-labelledby="tableTitle">
                                <EnhancedTableHeadRecepient
                                    theme={theme}
                                    numSelected={selected.length}
                                    order={order}
                                    orderBy={orderBy}
                                    onSelectAllClick={handleSelectAllClick}
                                    onRequestSort={handleRequestSort}
                                    rowCount={recepientrows.length}
                                    selected={selected}
                                />
                                <TableBody>
                                    {stableSort(recepientrows, getComparator(order, orderBy))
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
                                                    <TableCell align="left">{row.name}</TableCell>
                                                    <TableCell align="left">{row.email}</TableCell>
                                                    <TableCell align="left">{row.phone}</TableCell>
                                                    <TableCell align="left">{row.email_notification}</TableCell>
                                                    <TableCell align="left">{row.sms_notification}</TableCell>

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
                                                            onClick={() => handleActiveRecepient(row.id, row.isActive)}
                                                            inputProps={{ 'aria-label': 'controlled' }}
                                                        />
                                                        <IconButton
                                                            color="secondary"
                                                            size="large"
                                                            aria-label="editRecepient"
                                                            onClick={() => handleActionRecepient('editRecepient', row)}
                                                        >
                                                            <EditTwoToneIcon sx={{ fontSize: '1.3rem' }} />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    {emptyRecepientRows > 0 && (
                                        <TableRow
                                            style={{
                                                height: 53 * emptyRecepientRows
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
                                count={recepientrows.length}
                                rowsPerPage={rowsPerPage}
                                page={page}
                                onPageChange={handleChangePage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                            />
                        </TableContainer>
                    ) : null}
                </MainCard>
            </CustomTabPanel>
        </Box>
    );
};
export default AlertMaster;

import PropTypes from 'prop-types';
import { useState, useEffect, lazy } from 'react';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import useAuth from 'hooks/useAuth';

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
    Select,
    Typography,
    FormHelperText,
    MenuItem,
    Stack,
    Button,
    FormControl
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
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
// // third-party
import * as yup from 'yup';
import { useFormik } from 'formik';

import axios from '../../utils/axios';
// const { costcenter } = useSelector((state) => state.costcenter);

// assets
import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterListTwoTone';
import SearchIcon from '@mui/icons-material/Search';
import EditTwoToneIcon from '@mui/icons-material/EditTwoTone';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { openSnackbar } from 'store/slices/snackbar';
import user from 'store/slices/user';
import { sum } from 'lodash';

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
        id: 'createdBy',
        numeric: true,
        label: 'createdBy',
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
                {numSelected <= 0 && (
                    <TableCell sortDirection={false} align="left" sx={{ pr: 3 }}>
                        Action
                    </TableCell>
                )}
                <TableCell sortDirection={false} align="left" sx={{ pr: 3 }}>
                    Remove
                </TableCell>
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

const Row = ({ row }) => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const auth = useAuth();

    const makeUserQuery = () => {
        let str = '';
        let userZones = '';
        let userCostcenters = '';
        if (auth.user.role.role !== 'ADMIN') {
            userZones = auth.user.zone.map((item) => item) || '';
            userCostcenters = auth.user.costcenters.map((item) => item) || '';
        }
        str += `?zone=${userZones}&costcenter=${userCostcenters}&type=process`;
        return str;
    };

    const updateData = async (name, id, value) => {
        console.log(name, id, value);

        try {
            //  values.client = selectedClient;
            await axios.put(`/process/${id}`, {
                [name]: value
            });

            dispatch(
                openSnackbar({
                    open: true,
                    message: 'Done !',
                    variant: 'alert',
                    alert: {
                        color: 'success'
                    },
                    transition: 'SlideLeft',
                    close: true
                })
            );
        } catch (error) {
            dispatch(
                openSnackbar({
                    open: true,
                    message: error?.message || 'unable to update Brand, please try again !',
                    variant: 'alert',
                    transition: 'SlideLeft',
                    close: true
                })
            );
        }
    };

    const handleActive = async (id, isActive) => {
        await axios.put(`/process/deactive/${id}`, { isActive: !isActive });
        dispatch(
            openSnackbar({
                open: true,
                message: `Entry ${isActive ? 'disabled' : 'enabled'} successfully !`,
                variant: 'alert',
                alert: {
                    color: 'success'
                },
                transition: 'SlideLeft',
                close: true
            })
        );
        dispatch(getProcesses(makeUserQuery()));
    };
    const [projectedInward, setProjectedInward] = useState(row.projectedInward);
    const [projectedOutward, setProjectedOutward] = useState(row.projectedOutward);
    const [projectedReturn, setProjectedReturn] = useState(row.projectedReturn);
    const [projectedVas, setProjectedVas] = useState(row.projectedVas);
    const [projectedMpInward, setProjectedMpInward] = useState(row.projectedMpInward);
    const [projectedMpOutward, setProjectedMpOutward] = useState(row.projectedMpOutward);
    const [projectedMpReturn, setProjectedMpReturn] = useState(row.projectedMpReturn);
    const [projectedMpVas, setProjectedMpVas] = useState(row.projectedMpVas);
    const [projectedMpTotal, setProjectedMpTotal] = useState(row.projectedMpTotal);
    const [receivedInward, setReceivedInward] = useState(row.receivedInward);
    const [receivedOutward, setReceivedOutward] = useState(row.receivedOutward);
    const [receivedReturn, setReceivedReturn] = useState(row.receivedReturn);
    const [receivedVas, setReceivedVas] = useState(row.receivedVas);
    const [processedInward, setProcessedInward] = useState(row.processedInward);
    const [processedOutward, setProcessedOutward] = useState(row.processedOutward);
    const [processedReturn, setProcessedReturn] = useState(row.processedReturn);
    const [processedVas, setProcessedVas] = useState(row.processedVas);
    const [actualMpInward, setActualMpInward] = useState(row.actualMpInward);
    const [actualMpOutward, setActualMpOutward] = useState(row.actualMpOutward);
    const [actualMpReturn, setActualMpReturn] = useState(row.actualMpReturn);
    const [actualMpVas, setActualMpVas] = useState(row.actualMpVas);
    const [actualMpTotal, setActualMpTotal] = useState(row.actualMpTotal);
    const [summaryInwardReceivedProjection, setSummaryInwardReceivedProjection] = useState(row.summaryInwardReceivedProjection);
    const [summaryInwardProcessedReceived, setSummaryInwardProcessedReceived] = useState(row.summaryInwardProcessedReceived);
    const [summaryOutwardReceivedProjection, setSummaryOutwardReceivedProjection] = useState(row.summaryOutwardReceivedProjection);
    const [summaryOutwardProcessedReceived, setSummaryOutwardProcessedReceived] = useState(row.summaryOutwardProcessedReceived);
    const [summaryReturnReceivedProjection, setSummaryReturnReceivedProjection] = useState(row.summaryReturnReceivedProjection);
    const [summaryReturnProcessedReceived, setSummaryReturnProcessedReceived] = useState(row.summaryReturnProcessedReceived);
    const [summaryVasReceivedProjection, setSummaryVasReceivedProjection] = useState(row.summaryVasReceivedProjection);
    const [summaryVasProcessedReceived, setSummaryVasProcessedReceived] = useState(row.summaryVasProcessedReceived);
    const [summaryMpActualProjected, setSummaryMpActualProjected] = useState(row.summaryMpActualProjected);

    const saveSummary = async (id) => {
        try {
            //  values.client = selectedClient;
            // actualMpTotal summaryInwardReceivedProjection summaryInwardProcessedReceived summaryOutwardReceivedProjection summaryOutwardProcessedReceived summaryReturnReceivedProjection summaryReturnProcessedReceived summaryVasReceivedProjection summaryVasProcessedReceived summaryMpActualProjected should be greater than 0
            // save summary only if actualMpTotal is filled and greater than 0
            if (
                actualMpTotal <= 0 ||
                summaryInwardReceivedProjection <= 0 ||
                summaryInwardProcessedReceived <= 0 ||
                summaryOutwardReceivedProjection <= 0 ||
                summaryOutwardProcessedReceived <= 0 ||
                summaryReturnReceivedProjection <= 0 ||
                summaryReturnProcessedReceived <= 0 ||
                summaryVasReceivedProjection <= 0 ||
                summaryVasProcessedReceived <= 0 ||
                summaryMpActualProjected <= 0
            ) {
                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'All Values Must be filled',
                        variant: 'alert',
                        alert: {
                            color: 'error'
                        },
                        transition: 'SlideLeft',
                        close: true
                    })
                );
                return;
            }

            await axios.put(`/process/${id}`, {
                actualMpTotal,
                summaryInwardReceivedProjection,
                summaryInwardProcessedReceived,
                summaryOutwardReceivedProjection,
                summaryOutwardProcessedReceived,
                summaryReturnReceivedProjection,
                summaryReturnProcessedReceived,
                summaryVasReceivedProjection,
                summaryVasProcessedReceived,
                summaryMpActualProjected,
                completed: true
            });

            dispatch(
                openSnackbar({
                    open: true,
                    message: 'Done !',
                    variant: 'alert',
                    alert: {
                        color: 'success'
                    },
                    transition: 'SlideLeft',
                    close: true
                })
            );
        } catch (error) {
            dispatch(
                openSnackbar({
                    open: true,
                    message: error?.message || 'unable to update Brand, please try again !',
                    variant: 'alert',
                    transition: 'SlideLeft',
                    close: true
                })
            );
        }
        // clear filled text field receivedInward receivedOutward receivedReturn receivedVas processedInward processedOutward processedReturn processedVas actualMpInward actualMpOutward actualMpReturn actualMpVas actualMpTotal summaryInwardReceivedProjection summaryInwardProcessedReceived summaryOutwardReceivedProjection summaryOutwardProcessedReceived summaryReturnReceivedProjection summaryReturnProcessedReceived summaryVasReceivedProjection summaryVasProcessedReceived summaryMpActualProjected
        setReceivedInward('');
        setReceivedOutward('');
        setReceivedReturn('');
        setReceivedVas('');
        setProcessedInward('');
        setProcessedOutward('');
        setProcessedReturn('');
        setProcessedVas('');
        setActualMpInward('');
        setActualMpOutward('');
        setActualMpReturn('');
        setActualMpVas('');
        setActualMpTotal('');
        setSummaryInwardReceivedProjection('');
        setSummaryInwardProcessedReceived('');
        setSummaryOutwardReceivedProjection('');
        setSummaryOutwardProcessedReceived('');
        setSummaryReturnReceivedProjection('');
        setSummaryReturnProcessedReceived('');
        setSummaryVasReceivedProjection('');
        setSummaryVasProcessedReceived('');
        setSummaryMpActualProjected('');

        dispatch(getProcesses(makeUserQuery()));
    };

    useEffect(() => {
        setActualMpTotal(
            parseFloat(actualMpInward || 0, 10) +
                parseFloat(actualMpOutward || 0, 10) +
                parseFloat(actualMpReturn || 0, 10) +
                parseFloat(actualMpVas || 0, 10)
        );
        console.log('actualMpTotalUseE', actualMpTotal);
        //  updateData('actualMpTotal', row.id, actualMpTotal);
    }, [actualMpInward, actualMpOutward, actualMpReturn, actualMpVas, actualMpTotal]);

    // get summary inward received projection row wise
    useEffect(() => {
        setSummaryInwardReceivedProjection(Math.ceil((parseFloat(receivedInward || 0, 10) / parseFloat(projectedInward || 0, 10)) * 100));
        //   updateData('summaryInwardReceivedProjection', row.id, summaryInwardReceivedProjection);
    }, [projectedInward, receivedInward, summaryInwardReceivedProjection]);
    // get summary inward processed received row wise
    useEffect(() => {
        setSummaryInwardProcessedReceived(Math.ceil((parseFloat(processedInward || 0, 10) / parseFloat(receivedInward || 0, 10)) * 100));
        //  updateData('summaryInwardProcessedReceived', row.id, summaryInwardProcessedReceived);
    }, [processedInward, receivedInward, summaryInwardProcessedReceived]);
    // get summary outward received projection row wise
    useEffect(() => {
        setSummaryOutwardReceivedProjection(
            Math.ceil((parseFloat(receivedOutward || 0, 10) / parseFloat(projectedOutward || 0, 10)) * 100)
        );
        //   updateData('summaryOutwardReceivedProjection', row.id, summaryOutwardReceivedProjection);
    }, [projectedOutward, receivedOutward, summaryOutwardReceivedProjection]);
    // get summary outward processed received row wise
    useEffect(() => {
        setSummaryOutwardProcessedReceived(Math.ceil((parseFloat(processedOutward || 0, 10) / parseFloat(receivedOutward || 0, 10)) * 100));
        //  updateData('summaryOutwardProcessedReceived', row.id, summaryOutwardProcessedReceived);
    }, [processedOutward, receivedOutward, summaryOutwardProcessedReceived]);
    // get summary return received projection row wise
    useEffect(() => {
        setSummaryReturnReceivedProjection(Math.ceil((parseFloat(receivedReturn || 0, 10) / parseFloat(projectedReturn || 0, 10)) * 100));
        //   updateData('summaryReturnReceivedProjection', row.id, summaryReturnReceivedProjection);
    }, [projectedReturn, receivedReturn, summaryReturnReceivedProjection]);
    // get summary return processed received row wise
    useEffect(() => {
        setSummaryReturnProcessedReceived(Math.ceil((parseFloat(processedReturn || 0, 10) / parseFloat(receivedReturn || 0, 10)) * 100));
        // updateData('summaryReturnProcessedReceived', row.id, summaryReturnProcessedReceived);
    }, [processedReturn, receivedReturn, summaryReturnProcessedReceived]);
    // get summary vas received projection row wise
    useEffect(() => {
        setSummaryVasReceivedProjection(Math.ceil((parseFloat(receivedVas || 0, 10) / parseFloat(projectedVas || 0, 10)) * 100));
        //  updateData('summaryVasReceivedProjection', row.id, summaryVasReceivedProjection);
    }, [projectedVas, receivedVas, summaryVasReceivedProjection]);
    // get summary vas processed received row wise
    useEffect(() => {
        setSummaryVasProcessedReceived(Math.ceil((parseFloat(processedVas || 0, 10) / parseFloat(receivedVas || 0, 10)) * 100));
        //  updateData('summaryVasProcessedReceived', row.id, summaryVasProcessedReceived);
    }, [processedVas, receivedVas, summaryVasProcessedReceived]);
    // get summary mp actual projected row wise rounded to decimal 2

    useEffect(() => {
        setSummaryMpActualProjected(Math.ceil((parseFloat(actualMpTotal || 0, 10) / parseFloat(projectedMpTotal || 0, 10)) * 100));
        //  updateData('summaryMpActualProjected', row.id, summaryMpActualProjected);
    }, [projectedMpTotal, actualMpTotal, summaryMpActualProjected]);

    return (
        <TableRow
            hover
            role="checkbox"
            tabIndex={-1}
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

            <TableCell align="left">{row.createdBy?.name}</TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="projectedInward"
                    name="projectedInward"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={projectedInward}
                    onChange={(event) => {
                        setProjectedInward(event.target.value);
                        updateData('projectedInward', row.id, event.target.value);
                    }}
                    placeholder="Enter Projected projectedInward"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="projectedOutward"
                    name="projectedOutward"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={projectedOutward}
                    onChange={(event) => {
                        setProjectedOutward(event.target.value);
                        updateData('projectedOutward', row.id, event.target.value);
                    }}
                    placeholder="Enter Projected Outward"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="projectedReturn"
                    name="projectedReturn"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={projectedReturn}
                    onChange={(event) => {
                        setProjectedReturn(event.target.value);
                        updateData('projectedReturn', row.id, event.target.value);
                    }}
                    placeholder="Enter Projected Return"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="projectedVas"
                    name="projectedVas"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={projectedVas}
                    onChange={(event) => {
                        setProjectedVas(event.target.value);
                        updateData('projectedVas', row.id, event.target.value);
                    }}
                    placeholder="Enter Projected VAS"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="projectedMpInward"
                    name="projectedMpInward"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={projectedMpInward}
                    onChange={(event) => {
                        setProjectedMpInward(event.target.value);
                        updateData('projectedMpInward', row.id, event.target.value);
                    }}
                    placeholder="Enter Projected MP Inward"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="projectedMpOutward"
                    name="projectedMpOutward"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={projectedMpOutward}
                    onChange={(event) => {
                        setProjectedMpOutward(event.target.value);
                        updateData('projectedMpOutward', row.id, event.target.value);
                    }}
                    placeholder="Enter Projected MP Outward"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="projectedMpReturn"
                    name="projectedMpReturn"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={projectedMpReturn}
                    onChange={(event) => {
                        setProjectedMpReturn(event.target.value);
                        updateData('projectedMpReturn', row.id, event.target.value);
                    }}
                    placeholder="Enter Projected MP Return"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="projectedMpVas"
                    name="projectedMpVas"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={projectedMpVas}
                    onChange={(event) => {
                        setProjectedMpVas(event.target.value);
                        updateData('projectedMpVas', row.id, event.target.value);
                    }}
                    placeholder="Enter Projected MP VAS"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="projectedMpTotal"
                    name="projectedMpTotal"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={projectedMpTotal}
                    onChange={(event) => {
                        setProjectedMpTotal(event.target.value);
                        updateData('projectedMpTotal', row.id, event.target.value);
                    }}
                    placeholder="Enter Projected MP Total"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    id="receivedInward"
                    name="receivedInward"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={receivedInward}
                    onChange={(event) => {
                        setReceivedInward(event.target.value);
                        updateData('receivedInward', row.id, event.target.value);
                    }}
                    placeholder="Enter Received Inward"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    id="receivedOutward"
                    name="receivedOutward"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={receivedOutward}
                    onChange={(event) => {
                        setReceivedOutward(event.target.value);
                        updateData('receivedOutward', row.id, event.target.value);
                    }}
                    placeholder="Enter Received Outward"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    id="receivedReturn"
                    name="receivedReturn"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={receivedReturn}
                    onChange={(event) => {
                        setReceivedReturn(event.target.value);
                        updateData('receivedReturn', row.id, event.target.value);
                    }}
                    placeholder="Enter Received Return"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    id="receivedVas"
                    name="receivedVas"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={receivedVas}
                    onChange={(event) => {
                        setReceivedVas(event.target.value);
                        updateData('receivedVas', row.id, event.target.value);
                    }}
                    placeholder="Enter Received VAS"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    id="processedInward"
                    name="processedInward"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={processedInward}
                    onChange={(event) => {
                        setProcessedInward(event.target.value);
                        updateData('processedInward', row.id, event.target.value);
                    }}
                    placeholder="Enter Processed Inward"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    id="processedOutward"
                    name="processedOutward"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={processedOutward}
                    onChange={(event) => {
                        setProcessedOutward(event.target.value);
                        updateData('processedOutward', row.id, event.target.value);
                    }}
                    placeholder="Enter Processed Outward"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    id="processedReturn"
                    name="processedReturn"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={processedReturn}
                    onChange={(event) => {
                        setProcessedReturn(event.target.value);
                        updateData('processedReturn', row.id, event.target.value);
                    }}
                    placeholder="Enter Processed Return"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    id="processedVas"
                    name="processedVas"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={processedVas}
                    onChange={(event) => {
                        setProcessedVas(event.target.value);
                        updateData('processedVas', row.id, event.target.value);
                    }}
                    placeholder="Enter Processed VAS"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    id="actualMpInward"
                    name="actualMpInward"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={actualMpInward}
                    onChange={(event) => {
                        setActualMpInward(event.target.value);
                        updateData('actualMpInward', row.id, event.target.value);
                    }}
                    placeholder="Enter Actual MP Inward"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    id="actualMpOutward"
                    name="actualMpOutward"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={actualMpOutward}
                    onChange={(event) => {
                        setActualMpOutward(event.target.value);
                        updateData('actualMpOutward', row.id, event.target.value);
                    }}
                    placeholder="Enter Actual MP Outward"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    id="actualMpReturn"
                    name="actualMpReturn"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={actualMpReturn}
                    onChange={(event) => {
                        setActualMpReturn(event.target.value);
                        updateData('actualMpReturn', row.id, event.target.value);
                    }}
                    placeholder="Enter Actual MP Return"
                />
            </TableCell>
            <TableCell align="left">
                <TextField
                    fullWidth
                    id="actualMpVas"
                    name="actualMpVas"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={actualMpVas}
                    onChange={(event) => {
                        setActualMpVas(event.target.value);
                        updateData('actualMpVas', row.id, event.target.value);
                    }}
                    placeholder="Enter Actual MP VAS"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="actualMpTotal"
                    name="actualMpTotal"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={actualMpTotal}
                    onChange={(event) => {
                        setActualMpTotal(event.target.value);
                        // updateData('actualMpTotal', row.id, event.target.value);
                    }}
                    placeholder="Enter Actual MP Total"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="summaryInwardReceivedProjection"
                    name="summaryInwardReceivedProjection"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={summaryInwardReceivedProjection}
                    onChange={(event) => {
                        setSummaryInwardReceivedProjection(event.target.value);
                        // updateData('summaryInwardReceivedProjection', row.id, event.target.value);
                    }}
                    placeholder="%"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="summaryInwardProcessedReceived"
                    name="summaryInwardProcessedReceived"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={summaryInwardProcessedReceived}
                    onChange={(event) => {
                        setSummaryInwardProcessedReceived(event.target.value);
                        // updateData('summaryInwardProcessedReceived', row.id, event.target.value);
                    }}
                    placeholder="%"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="summaryOutwardReceivedProjection"
                    name="summaryOutwardReceivedProjection"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={summaryOutwardReceivedProjection}
                    onChange={(event) => {
                        setSummaryOutwardReceivedProjection(event.target.value);
                        // updateData('summaryOutwardReceivedProjection', row.id, event.target.value);
                    }}
                    placeholder="%"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="summaryOutwardProcessedReceived"
                    name="summaryOutwardProcessedReceived"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={summaryOutwardProcessedReceived}
                    onChange={(event) => {
                        setSummaryOutwardProcessedReceived(event.target.value);
                        // updateData('summaryOutwardProcessedReceived', row.id, event.target.value);
                    }}
                    placeholder="%"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="summaryReturnReceivedProjection"
                    name="summaryReturnReceivedProjection"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={summaryReturnReceivedProjection}
                    onChange={(event) => {
                        setSummaryReturnReceivedProjection(event.target.value);
                        //  updateData('summaryReturnReceivedProjection', row.id, event.target.value);
                    }}
                    placeholder="%"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="summaryReturnProcessedReceived"
                    name="summaryReturnProcessedReceived"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={summaryReturnProcessedReceived}
                    onChange={(event) => {
                        setSummaryReturnProcessedReceived(event.target.value);
                        // updateData('summaryReturnProcessedReceived', row.id, event.target.value);
                    }}
                    placeholder="%"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="summaryVasReceivedProjection"
                    name="summaryVasReceivedProjection"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={summaryVasReceivedProjection}
                    onChange={(event) => {
                        setSummaryVasReceivedProjection(event.target.value);
                        // updateData('summaryVasReceivedProjection', row.id, event.target.value);
                    }}
                    placeholder="%"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="summaryVasProcessedReceived"
                    name="summaryVasProcessedReceived"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={summaryVasProcessedReceived}
                    onChange={(event) => {
                        setSummaryVasProcessedReceived(event.target.value);
                        //  updateData('summaryVasProcessedReceived', row.id, event.target.value);
                    }}
                    placeholder="%"
                />
            </TableCell>

            <TableCell align="left">
                <TextField
                    fullWidth
                    disabled
                    id="summaryMpActualProjected"
                    name="summaryMpActualProjected"
                    type="number"
                    onWheel={(e) => e.target.blur()}
                    InputProps={{ inputProps: { min: 0 } }}
                    sx={{
                        width: { xs: 100, sm: 150, md: 150 },
                        '& .MuiInputBase-root': {
                            height: 35
                        }
                    }}
                    value={summaryMpActualProjected}
                    onChange={(event) => {
                        setSummaryMpActualProjected(event.target.value);
                    }}
                    placeholder="%"
                />
            </TableCell>

            <TableCell align="left" sx={{ pr: 3 }}>
                <Button
                    variant="contained"
                    type="submit"
                    onClick={(event) => {
                        saveSummary(row.id);
                    }}
                >
                    Submit
                </Button>
            </TableCell>
            <TableCell align="left" sx={{ pr: 3 }}>
                <Switch
                    checked={row.isActive}
                    sx={{
                        color: theme.palette.error.main,
                        '& .Mui-checked': { color: `${theme.palette.error.dark} !important` },
                        '& .Mui-checked+.MuiSwitch-track': {
                            bgcolor: `${theme.palette.error.main} !important`
                        }
                    }}
                    title={!row.isActive ? 'un delete it' : 'delete it'}
                    onClick={() => handleActive(row.id, row.isActive)}
                    inputProps={{ 'aria-label': 'controlled' }}
                />
            </TableCell>
        </TableRow>
    );
};

// ==============================|| State LIST ||============================== //

const ProcessMaster = () => {
    const theme = useTheme();
    const dispatch = useDispatch();
    const auth = useAuth();
    console.log(auth.user);

    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('');
    const [getAll, setGetAll] = useState(true);
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [search, setSearch] = useState('');
    const [rows, setRows] = useState([]);
    const [selectedName, setSelectedName] = useState('');
    const [selectedZone, setSelectedZone] = useState('');
    const [selectedCostcenter, setSelectedCostcenter] = useState('');
    const [selectedClient, setSelectedClient] = useState('');
    const [selectedBrand, setSelectedBrand] = useState('');
    const { zones } = useSelector((state) => state.zone);
    const { costcenters } = useSelector((state) => state.costcenter);
    const { brands } = useSelector((state) => state.brand);
    const { clients } = useSelector((state) => state.client);
    const { processes } = useSelector((state) => state.process);
    const makeUserQuery = () => {
        let str = '';
        let userZones = '';
        let userCostcenters = '';
        if (auth.user.role.role !== 'ADMIN') {
            userZones = auth.user.zone.map((item) => item) || '';
            userCostcenters = auth.user.costcenters.map((item) => item) || '';
        }
        str += `?zone=${userZones}&costcenter=${userCostcenters}&type=process`;
        return str;
    };

    const validationSchema = yup.object({
        costcenter: yup.string().required('Costcenter is Required'),
        brand: yup.string().required('Brand Name is Required'),
        zone: yup.string().required('Zone is Required'),
        client: yup.string().required('Client is Required'),
        businessType: yup.string().required('Business Type is Required'),
        projectedInward: yup.number().required('Projected Inward is Required'),
        projectedOutward: yup.number().required('Projected Outward is Required'),
        projectedReturn: yup.number().required('Projected Return is Required'),
        projectedVas: yup.number().required('Projected VAS is Required'),
        projectedMpInward: yup.number().required('Projected MP Inward is Required'),
        projectedMpOutward: yup.number().required('Projected MP Outward is Required'),
        projectedMpReturn: yup.number().required('Projected MP Return is Required'),
        projectedMpVas: yup.number().required('Projected MP VAS is Required')
    });

    const formik = useFormik({
        initialValues: {
            costcenter: '',
            brand: '',
            zone: '',
            client: '',
            businessType: 'B2B',
            date: new Date().toISOString().split('T')[0],
            projectedInward: '',
            projectedOutward: '',
            projectedReturn: '',
            projectedVas: '',
            projectedMpInward: '',
            projectedMpOutward: '',
            projectedMpReturn: '',
            projectedMpVas: '',
            projectedMpTotal: '',
            createdBy: auth.user.id
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            // if (values) {
            //     setOpen(true);
            // }
            try {
                console.log(values);

                await axios.post('/process/process', {
                    ...values,
                    costcenter: selectedCostcenter,
                    zone: selectedZone,
                    client: selectedClient,
                    brand: selectedBrand
                });
                console.log(values);

                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'Projection Created successfully !',
                        variant: 'alert',
                        alert: {
                            color: 'success'
                        },
                        transition: 'SlideLeft',
                        close: true
                    })
                );
            } catch (error) {
                console.log('err', error);
                dispatch(
                    openSnackbar({
                        open: true,
                        message: error.response.data.message,
                        variant: 'alert',
                        alert: {
                            color: 'error'
                        },
                        transition: 'SlideLeft',
                        close: true
                    })
                );
            }
            dispatch(getProcesses(makeUserQuery()));
            resetForm();
        }
    });

    const [key, setKey] = useState(0);
    console.log(brands);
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
    }, [dispatch]);
    useEffect(() => {
        setRows(processes);
    }, [processes]);
    const handleSearch = (event) => {
        const newString = event?.target.value;
        setSearch(newString || '');

        if (newString) {
            const newRows = rows.filter((row) => {
                console.log('searchrow', row);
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

    const handleZoneChange = (event) => {
        setSelectedCostcenter([]);
        console.log('setSelectedZone ', event.target.value);
        setSelectedZone(event.target.value);
        // formik.setFieldValue('costcenters', '');

        const stringData = event.target.value;
        // for admin get all costcenters
        let userCostcenters = '';
        if (auth.user.role.role !== 'ADMIN') {
            userCostcenters = auth.user.costcenters.map((item) => item) || '';
        }
        dispatch(getCostcenters(`?zone=${stringData}&id=${userCostcenters}`));
    };

    const handleCostcenterChange = (event) => {
        setSelectedClient([]);
        setSelectedCostcenter(event.target.value);

        const stringData = event.target.value;

        dispatch(getClients(`?costcenter=${stringData}`));
    };

    const handleClientChange = (event) => {
        setSelectedBrand([]);
        setSelectedClient(event.target.value);

        const stringData = event.target.value;

        dispatch(getBrands(`?client=${stringData}`));
    };

    const handleBrandChange = (event) => {
        setSelectedBrand(event.target.value);
    };
    // calculate projectedMpTotal from projectedMpInward, projectedMpOutward, projectedMpReturn, projectedMpVas
    const handleProjectedMpTotal = () => {
        const projectedMpTotal =
            parseFloat(formik.values.projectedMpInward || 0, 10) +
            parseFloat(formik.values.projectedMpOutward || 0, 10) +
            parseFloat(formik.values.projectedMpReturn || 0, 10) +
            parseFloat(formik.values.projectedMpVas || 0, 10);
        formik.setFieldValue('projectedMpTotal', projectedMpTotal);
    };
    // add to formik.handleblur to calculate projectedMpTotal

    formik.handleBlur = () => {
        handleProjectedMpTotal();
    };

    return (
        <MainCard title="Process" content={false}>
            <CardContent>
                <Grid item xs={12} sx={{ marginBottom: '10px' }}>
                    <form onSubmit={formik.handleSubmit}>
                        <TableContainer>
                            <Table
                                style={{
                                    border: '2px solid #795eaf',
                                    borderRadius: '8px',
                                    borderCollapse: 'inherit',
                                    background: '#f8fafd'
                                }}
                            >
                                <TableHead>
                                    <TableRow>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Region</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Costcenter</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Business type</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Client</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Brand</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Date</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Projected Inward</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Projected Outward</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Projected Return</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Projected VAS</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Manpower Inward</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Manpower Outward</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Manpower Return</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Manpower VAS</TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>Manpower Total</TableCell>

                                        <TableCell style={{ borderBottom: '1px solid black' }}>Action</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <Stack>
                                                <Select
                                                    id="zone"
                                                    name="zone"
                                                    label="Select Zone"
                                                    // defaultValue="Select Zone"
                                                    sx={{
                                                        width: { xs: 100, sm: 150, md: 150 },
                                                        '& .MuiInputBase-root': {
                                                            height: 35
                                                        }
                                                    }}
                                                    value={selectedZone}
                                                    onChange={(event) => {
                                                        handleZoneChange(event);
                                                        formik.setFieldValue('zone', event.target.value);
                                                    }}
                                                >
                                                    <MenuItem value="Select Zone" selected disabled>
                                                        Select Zone
                                                    </MenuItem>
                                                    {zones.map((item) => (
                                                        <MenuItem
                                                            key={item.id}
                                                            value={item.id}
                                                            // onClick={(event) => handleZoneChange(event)}
                                                        >
                                                            {item.name}
                                                        </MenuItem>
                                                    ))}
                                                </Select>

                                                {formik.errors.zone && <FormHelperText error>{formik.errors.zone}</FormHelperText>}
                                            </Stack>
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <Stack>
                                                <Select
                                                    id="costcenter"
                                                    name="costcenter"
                                                    label="Select Cost Center"
                                                    sx={{
                                                        width: { xs: 100, sm: 150, md: 150 },
                                                        '& .MuiInputBase-root': {
                                                            height: 30
                                                        }
                                                    }}
                                                    value={selectedCostcenter}
                                                    onChange={(event) => {
                                                        handleCostcenterChange(event);
                                                        formik.setFieldValue('costcenter', event.target.value);
                                                    }}
                                                    defaultValue="Select Cost Center"
                                                >
                                                    <MenuItem value="Select Cost Center" selected disabled>
                                                        Select Cost Center
                                                    </MenuItem>
                                                    {costcenters.map((item) => (
                                                        <MenuItem key={item.id} value={item.id}>
                                                            {item.name}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                                {formik.errors.costcenter && (
                                                    <FormHelperText error>{formik.errors.costcenter}</FormHelperText>
                                                )}
                                            </Stack>
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <Stack>
                                                <Select
                                                    id="businessType"
                                                    name="businessType"
                                                    label="Select Business Type"
                                                    sx={{
                                                        width: { xs: 100, sm: 150, md: 150 },
                                                        '& .MuiInputBase-root': {
                                                            height: 30
                                                        }
                                                    }}
                                                    value={formik.values.businessType}
                                                    onChange={formik.handleChange}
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
                                                {formik.errors.businessType && (
                                                    <FormHelperText error>{formik.errors.businessType}</FormHelperText>
                                                )}
                                            </Stack>
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <Stack>
                                                <Select
                                                    id="client"
                                                    name="client"
                                                    label="Select Client"
                                                    sx={{
                                                        width: { xs: 100, sm: 150, md: 150 },
                                                        '& .MuiInputBase-root': {
                                                            height: 35
                                                        }
                                                    }}
                                                    value={selectedClient}
                                                    onChange={(event) => {
                                                        handleClientChange(event);
                                                        formik.setFieldValue('client', event.target.value);
                                                    }}
                                                    defaultValue="Select Client"
                                                >
                                                    <MenuItem value="Select Client" selected disabled>
                                                        Select Client
                                                    </MenuItem>
                                                    {clients.map((item) => (
                                                        <MenuItem key={item.id} value={item.id}>
                                                            {item.name}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                                {formik.errors.client && <FormHelperText error>{formik.errors.client}</FormHelperText>}
                                            </Stack>
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <Stack>
                                                <Select
                                                    id="brand"
                                                    name="brand"
                                                    label="Select Brand"
                                                    value={selectedBrand}
                                                    sx={{
                                                        width: { xs: 100, sm: 150, md: 150 },
                                                        '& .MuiInputBase-root': {
                                                            height: 35
                                                        }
                                                    }}
                                                    onChange={(event) => {
                                                        handleBrandChange(event);
                                                        formik.setFieldValue('brand', event.target.value);
                                                    }}
                                                    defaultValue="Select Brand"
                                                    error={formik.touched.brand && Boolean(formik.errors.brand)}
                                                    helperText={formik.touched.brand && formik.errors.brand}
                                                >
                                                    <MenuItem value="Select Brand" selected disabled>
                                                        Select Brand
                                                    </MenuItem>
                                                    {brands.map((item) => (
                                                        <MenuItem key={item.id} value={item.id}>
                                                            {item.name}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                                {formik.errors.brand && <FormHelperText error>{formik.errors.brand}</FormHelperText>}
                                            </Stack>
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                                <DatePicker
                                                    name="date"
                                                    renderInput={(props) => (
                                                        <TextField
                                                            sx={{
                                                                width: { xs: 100, sm: 170, md: 170 },

                                                                '& .MuiInputBase-root': {
                                                                    height: 35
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
                                                    value={formik.values.date}
                                                    onChange={(newValue) => {
                                                        console.log();
                                                        // get date only
                                                        const dateOnly = newValue?.toISOString().split('T')[0];
                                                        console.log(dateOnly);
                                                        formik.setFieldValue('date', dateOnly);
                                                    }}
                                                />
                                            </LocalizationProvider>
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <TextField
                                                fullWidth
                                                id="projectedInward"
                                                name="projectedInward"
                                                type="number"
                                                onWheel={(e) => e.target.blur()}
                                                InputProps={{ inputProps: { min: 0 } }}
                                                sx={{
                                                    width: { xs: 100, sm: 150, md: 150 },
                                                    '& .MuiInputBase-root': {
                                                        height: 35
                                                    }
                                                }}
                                                value={formik.values.projectedInward}
                                                onBlur={formik.handleBlur}
                                                error={formik.touched.projectedInward && Boolean(formik.errors.projectedInward)}
                                                helperText={formik.touched.projectedInward && formik.errors.projectedInward}
                                                onChange={formik.handleChange}
                                                placeholder="Enter Projected Inward"
                                            />
                                        </TableCell>

                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <TextField
                                                fullWidth
                                                id="projectedOutward"
                                                name="projectedOutward"
                                                type="number"
                                                onWheel={(e) => e.target.blur()}
                                                InputProps={{ inputProps: { min: 0 } }}
                                                sx={{
                                                    width: { xs: 100, sm: 150, md: 150 },
                                                    '& .MuiInputBase-root': {
                                                        height: 35
                                                    }
                                                }}
                                                value={formik.values.projectedOutward}
                                                onBlur={formik.handleBlur}
                                                error={formik.touched.projectedOutward && Boolean(formik.errors.projectedOutward)}
                                                helperText={formik.touched.projectedOutward && formik.errors.projectedOutward}
                                                onChange={formik.handleChange}
                                                placeholder="Enter Projected Outward"
                                            />
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <TextField
                                                fullWidth
                                                id="projectedReturn"
                                                name="projectedReturn"
                                                type="number"
                                                onWheel={(e) => e.target.blur()}
                                                InputProps={{ inputProps: { min: 0 } }}
                                                sx={{
                                                    width: { xs: 100, sm: 150, md: 150 },
                                                    '& .MuiInputBase-root': {
                                                        height: 35
                                                    }
                                                }}
                                                value={formik.values.projectedReturn}
                                                onBlur={formik.handleBlur}
                                                error={formik.touched.projectedReturn && Boolean(formik.errors.projectedReturn)}
                                                helperText={formik.touched.projectedReturn && formik.errors.projectedReturn}
                                                onChange={formik.handleChange}
                                                placeholder="Enter Projected Return"
                                            />
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <TextField
                                                fullWidth
                                                id="projectedVas"
                                                name="projectedVas"
                                                type="number"
                                                onWheel={(e) => e.target.blur()}
                                                InputProps={{ inputProps: { min: 0 } }}
                                                sx={{
                                                    width: { xs: 100, sm: 150, md: 150 },
                                                    '& .MuiInputBase-root': {
                                                        height: 35
                                                    }
                                                }}
                                                value={formik.values.projectedVas}
                                                onBlur={formik.handleBlur}
                                                error={formik.touched.projectedVas && Boolean(formik.errors.projectedVas)}
                                                helperText={formik.touched.projectedVas && formik.errors.projectedVas}
                                                onChange={formik.handleChange}
                                                placeholder="Enter Projected VAS"
                                            />
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <TextField
                                                fullWidth
                                                id="projectedMpInward"
                                                name="projectedMpInward"
                                                type="number"
                                                onWheel={(e) => e.target.blur()}
                                                InputProps={{ inputProps: { min: 0 } }}
                                                sx={{
                                                    width: { xs: 100, sm: 150, md: 150 },
                                                    '& .MuiInputBase-root': {
                                                        height: 35
                                                    }
                                                }}
                                                value={formik.values.projectedMpInward}
                                                onBlur={formik.handleBlur}
                                                error={formik.touched.projectedMpInward && Boolean(formik.errors.projectedMpInward)}
                                                helperText={formik.touched.projectedMpInward && formik.errors.projectedMpInward}
                                                onChange={formik.handleChange}
                                                placeholder="Enter Projected Manpower Inward"
                                            />
                                        </TableCell>

                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <TextField
                                                fullWidth
                                                id="projectedMpOutward"
                                                name="projectedMpOutward"
                                                type="number"
                                                onWheel={(e) => e.target.blur()}
                                                InputProps={{ inputProps: { min: 0, step: 'any' } }}
                                                sx={{
                                                    width: { xs: 100, sm: 150, md: 150 },
                                                    '& .MuiInputBase-root': {
                                                        height: 35
                                                    }
                                                }}
                                                value={formik.values.projectedMpOutward}
                                                onBlur={formik.handleBlur}
                                                error={formik.touched.projectedMpOutward && Boolean(formik.errors.projectedMpOutward)}
                                                helperText={formik.touched.projectedMpOutward && formik.errors.projectedMpOutward}
                                                onChange={formik.handleChange}
                                                placeholder="Enter Projected Manpower Outward"
                                            />
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <TextField
                                                fullWidth
                                                id="projectedMpReturn"
                                                name="projectedMpReturn"
                                                type="number"
                                                onWheel={(e) => e.target.blur()}
                                                InputProps={{ inputProps: { min: 0, step: 'any' } }}
                                                sx={{
                                                    width: { xs: 100, sm: 150, md: 150 },
                                                    '& .MuiInputBase-root': {
                                                        height: 35
                                                    }
                                                }}
                                                value={formik.values.projectedMpReturn}
                                                onBlur={formik.handleBlur}
                                                error={formik.touched.projectedMpReturn && Boolean(formik.errors.projectedMpReturn)}
                                                helperText={formik.touched.projectedMpReturn && formik.errors.projectedMpReturn}
                                                onChange={formik.handleChange}
                                                placeholder="Enter Projected Manpower Return"
                                            />
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <TextField
                                                fullWidth
                                                id="projectedMpVas"
                                                name="projectedMpVas"
                                                type="number"
                                                onWheel={(e) => e.target.blur()}
                                                InputProps={{ inputProps: { min: 0, step: 'any' } }}
                                                sx={{
                                                    width: { xs: 100, sm: 150, md: 150 },
                                                    '& .MuiInputBase-root': {
                                                        height: 35
                                                    }
                                                }}
                                                value={formik.values.projectedMpVas}
                                                onBlur={formik.handleBlur}
                                                error={formik.touched.projectedMpVas && Boolean(formik.errors.projectedMpVas)}
                                                helperText={formik.touched.projectedMpVas && formik.errors.projectedMpVas}
                                                onChange={formik.handleChange}
                                                placeholder="Enter Projected Manpower VAS"
                                            />
                                        </TableCell>
                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <TextField
                                                fullWidth
                                                id="projectedMpTotal"
                                                name="projectedMpTotal"
                                                type="number"
                                                onWheel={(e) => e.target.blur()}
                                                InputProps={{ inputProps: { min: 0, step: 'any' } }}
                                                disabled
                                                sx={{
                                                    width: { xs: 100, sm: 150, md: 150 },
                                                    '& .MuiInputBase-root': {
                                                        height: 35
                                                    }
                                                }}
                                                value={formik.values.projectedMpTotal}
                                                onBlur={formik.handleBlur}
                                                error={formik.touched.projectedMpTotal && Boolean(formik.errors.projectedMpTotal)}
                                                helperText={formik.touched.projectedMpTotal && formik.errors.projectedMpTotal}
                                                onChange={formik.handleChange}
                                                placeholder="Enter Projected Manpower Total"
                                            />
                                        </TableCell>

                                        <TableCell style={{ borderBottom: '1px solid black' }}>
                                            <Button variant="contained" type="submit">
                                                Add Projection
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </form>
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
                                return <Row row={row} key={index} />;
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
        </MainCard>
    );
};
export default ProcessMaster;

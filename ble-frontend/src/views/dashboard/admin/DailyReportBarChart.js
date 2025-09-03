import { useEffect, useState } from 'react';
// material-ui
import { useTheme } from '@mui/material/styles';

// third-party
import ReactApexChart from 'react-apexcharts';

// project imports
import useConfig from 'hooks/useConfig';
import value from 'assets/scss/_themes-vars.module.scss';
import axios from 'utils/axios';
import MainCard from 'ui-component/cards/MainCard';
import { Grid, TextField, MenuItem, Stack, Autocomplete, Box } from '@mui/material';

import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import { useDispatch, useSelector } from 'store';
import { getZones } from 'store/slices/zone';

import { getLocations } from 'store/slices/location';
import { getUsers } from 'store/slices/user';

import useAuth from 'hooks/useAuth';
import { openSnackbar } from 'store/slices/snackbar';

// ==============================|| AREA CHART ||============================== //

const ApexAreaChart = () => {
    const theme = useTheme();
    const { navType } = useConfig();
    const auth = useAuth();
    const dispatch = useDispatch();

    const { primary } = theme.palette.text;
    const darkLight = theme.palette.dark.light;
    const grey200 = theme.palette.grey[200];

    const { zones } = useSelector((state) => state.zone);
    const { locations } = useSelector((state) => state.location);
    const { users } = useSelector((state) => state.user);

    const [userLocation, setUserLocation] = useState('');
    const [selectedLocation, setSelectedLocation] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [selectedStartDate, setSelectedStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedEndDate, setSelectedEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedZone, setSelectedZone] = useState('');
    const [logs, setLogs] = useState(['MUN001', 'MUN002', 'MUN003', 'MUN004']);

    const [series, setSeries] = useState([
        {
            name: 'Time Spent',
            data: [10, 40, 28, 51]
        }
    ]);

    const makeUserQuery = () => {
        let str = '?get=all&';
        if (userLocation) str += `location=${userLocation}&`;
        if (selectedUsers.length) str += `users=${selectedUsers.map((user) => user.id).join(',')}&`;
        if (selectedStartDate) str += `startDate=${selectedStartDate}&`;
        if (selectedEndDate) str += `endDate=${selectedEndDate}&`;
        return str;
    };

    const handleZoneChange = (event) => {
        setSelectedLocation([]);
        console.log('setSelectedZone ', event.target.value);
        setSelectedZone(event.target.value);

        // for admin get all locations
        let userLocations = '';
        if (auth.user.role.role !== 'ADMIN') {
            userLocations = auth.user.locations.map((item) => item) || '';
        }
        dispatch(getLocations(`?zone=${event.target.value}&id=${userLocations}`));
    };
    const handleLocationChange = (event) => {
        setSelectedUsers([]);

        setSelectedLocation(event.target.value);
        // const stringData = event.target.value.map((value) => `${value}`).join(',');

        dispatch(getUsers(`?locations=${event.target.value}`));
    };
    const handleUserChange = (event) => {
        setSelectedUsers(event.target.value);
    };

    const fetchUserLogsDashboard = async (query) => {
        try {
            const logs = await axios.get(`/dashboard/userDailyLogs${makeUserQuery()}`);
            const values = [];
            const labelsX = [];

            logs.data.data.map((log) => {
                values.push(log.total_duration);
                labelsX.push(log.reader_number);
                return true;
            });
            // [0, 0, 0, 0].map((empty) => {
            //     values.push(0);
            //     labelsX.push(0);
            //     return true;
            // });

            // areaChartOptions.xaxis.categories = [...labelsX];
            // console.log('areaChartOptions.xaxis.categories ', areaChartOptions.xaxis.categories);

            setSeries([
                {
                    name: 'Time Spent',
                    data: values
                }
            ]);
            setLogs(labelsX);
        } catch (error) {
            console.log('error ', error); //! remove
            throw new Error('unable to fetchUserLogs!');
        }
    };

    useEffect(() => {
        if (selectedStartDate && selectedEndDate && new Date(selectedEndDate) < new Date(selectedStartDate)) {
            dispatch(
                openSnackbar({
                    open: true,
                    message: 'please select correct dates !',
                    variant: 'alert',
                    alert: {
                        color: 'error'
                    },
                    close: true
                })
            );
            return;
        }
        fetchUserLogsDashboard();
    }, [selectedLocation, selectedUsers, selectedStartDate, selectedEndDate]);

    useEffect(() => {
        let userZones = '';
        if (auth.user.role.role !== 'ADMIN') {
            userZones = auth.user.zone.map((item) => item) || '';
        }
        dispatch(getZones(`?id=${userZones}`));
    }, []);

    const [options, setOptions] = useState({});

    useEffect(() => {
        if (logs.length) {
            const areaChartOptions = {
                chart: {
                    height: 350,
                    type: 'column'
                },
                colors: ['#46B653', '#46B653'],
                dataLabels: {
                    enabled: true,
                    style: {
                        colors: ['#000'] // Set data label color to black
                    }
                },
                xaxis: {
                    type: 'category',
                    categories: logs
                },
                tooltip: {
                    x: {
                        format: 'dd/MM/yy HH:mm'
                    }
                },
                plotOptions: {
                    bar: {
                        borderRadius: 4,
                        vertical: true,
                        barWidth: '40px',
                        columnWidth: '50%'
                    }
                }
            };
            setOptions(areaChartOptions);
        }
    }, [logs]);

    return (
        <MainCard title="Daily Indoor Report">
            <Grid container spacing={2}>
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
                        onChange={(event, newValue) => setSelectedUsers(newValue || null)}
                        renderInput={(params) => <TextField {...params} label="Select Users" />}
                        isOptionEqualToValue={(option, value) => option.id === value.id}
                        renderOption={(props, option) => (
                            <Box component="li" key={option.id} {...props}>
                                {option.name}
                            </Box>
                        )}
                    />
                </Grid>

                {/* <Grid item xs={12} sm={6} md={2}>
                    <Stack>
                        <TextField
                            // size="small"
                            select
                            label="Select Users"
                            fullWidth
                            value={selectedUsers}
                            name={users}
                            onChange={(event) => handleUserChange(event)}
                        >
                            {users.map((option) => (
                                <MenuItem key={option.id} value={option.id}>
                                    {option.name}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Stack>
                </Grid> */}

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
                                label="Choose Start Date"
                                slotProps={{
                                    textField: {
                                        helperText: 'MM/DD/YYYY'
                                    }
                                }}
                                value={selectedStartDate}
                                onChange={(newValue) => {
                                    // get date only
                                    const dateOnly = newValue?.toISOString().split('T')[0];
                                    setSelectedStartDate(dateOnly);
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
                                label="Choose End Date"
                                slotProps={{
                                    textField: {
                                        helperText: 'MM/DD/YYYY'
                                    }
                                }}
                                value={selectedEndDate}
                                onChange={(newValue) => {
                                    console.log();
                                    // get date only
                                    const dateOnly = newValue?.toISOString().split('T')[0];
                                    setSelectedEndDate(dateOnly);
                                }}
                            />
                        </LocalizationProvider>
                    </Stack>
                </Grid>
                <Grid item xs={12}>
                    <ReactApexChart options={options} series={series} type="bar" height={350} />
                </Grid>
            </Grid>
        </MainCard>
    );
};

export default ApexAreaChart;

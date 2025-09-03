import { useEffect, useState } from 'react';
import { useTheme } from '@mui/material/styles';

// material-ui
import { Card, CardContent, Grid, Typography, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import axios from 'utils/axios';
import TextField from '@mui/material/TextField';
import SubCard from 'ui-component/cards/SubCard';

// project imports
// import EarningCard from './EarningCard';
// import PopularCard from './PopularCard';
// import TotalOrderLineChartCard from './TotalOrderLineChartCard';
// import TotalIncomeDarkCard from './TotalIncomeDarkCard';
// import TotalIncomeLightCard from './TotalIncomeLightCard';
// import TotalGrowthBarChart from './TotalGrowthBarChart';

import MainCard from 'ui-component/cards/MainCard';

import { gridSpacing } from 'store/constant';
import SiteInfoChart from 'views/forms/chart/DashboardCharts/SiteInfoChart';
import MonthlyUsersVsAttendance from 'views/forms/chart/DashboardCharts/MonthlyUsersVsAttendance';

import StickyHeadTable from 'views/forms/tables/TableStickyHead';
import UserDailyReport from 'views/dashboard/admin/DailyReportBarChart';
import WastageChart from 'views/dashboard/admin/WastageBarChart';

// ==============================|| DEFAULT DASHBOARD ||============================== //

const Dashboard = () => {
    const [isLoading, setLoading] = useState(true);
    const theme = useTheme();
    const [locations, setLocations] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState('');
    const [selectedBlereader, setSelectedBlereader] = useState('');
    const [selectedBletag, setSelectedBletag] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [attendanceCount, setAttendanceCount] = useState(0);
    const [totalUsers, setTotalUsers] = useState(0);
    const [totalLocations, setTotalLocations] = useState(0);

    const fetchTotalLocations = async () => {
        try {
            const response = await axios.get('/dashboard/Location', {
                params: {
                    get: 'all'
                }
            });
            setTotalLocations(response.data.data.data.length);
        } catch (error) {
            console.error('Error fetching total locations:', error);
        }
    };

    useEffect(() => {
        fetchTotalLocations();
    }, []);

    const handleble = async (id) => {
        const response = await axios.get(`/dashboard/blereader?location=${id}`);
        setSelectedBlereader(response.data.count);
    };

    const handletags = async (locationId) => {
        try {
            const response = await axios.get(`/dashboard/Bletag?location=${locationId}`);
            setSelectedBletag(response.data.data.data.length);
        } catch (error) {
            console.error('Error fetching Bletags:', error);
        }
    };

    useEffect(() => {
        // Call the functions when the location changes
        if (selectedLocation) {
            handleble(selectedLocation.id);
            handletags(selectedLocation.id);
        }
    }, [selectedLocation]);

    const fetchTotalUsers = async (locationId) => {
        try {
            const response = await axios.get(`/users`, {
                params: {
                    get: 'all',
                    location: locationId
                }
            });
            setTotalUsers(response.data.count);
        } catch (error) {
            console.error('Error fetching total users:', error);
        }
    };

    useEffect(() => {
        // Only fetch total users if a location is selected
        if (selectedLocation) {
            fetchTotalUsers(selectedLocation.id);
        }
    }, [selectedLocation]);

    const fetchAttendanceCount = async () => {
        try {
            // Fetch attendance count based on your API endpoint
            const response = await axios.get('/dashboard/Attendance', {
                params: {
                    locationId: selectedLocation.id,
                    date: selectedDate.toISOString().split('T')[0]
                }
            });
            setAttendanceCount(response.data.count);
        } catch (error) {
            console.error('Error fetching attendance count:', error);
        }
    };

    useEffect(() => {
        // Fetch attendance count whenever selectedLocation or selectedDate changes
        if (selectedLocation && selectedDate) {
            fetchAttendanceCount();
        }
    }, [selectedLocation, selectedDate]);

    const handleDateChange = (newDate) => {
        setSelectedDate(newDate);
        // You can perform additional actions based on the selected date if needed
    };

    useEffect(() => {
        const fetchLocations = async () => {
            try {
                const response = await axios.get('/dashboard/Location');
                setLocations(response.data.data.data);

                // Fetch the tag information
                const tagResponse = await axios.get('/dashboard/Bletag');
                const tagLocationId = tagResponse.data.data.data[0]?.locationId; // Assuming the first tag has a locationId property

                // Retrieve the last selected location ID from local storage
                const lastSelectedLocationId = localStorage.getItem('lastSelectedLocationId');

                // Set the default selected location
                const defaultLocation =
                    response.data.data.data.find((loc) => loc.id === lastSelectedLocationId) ||
                    response.data.data.data.find((loc) => loc.id === tagLocationId) ||
                    response.data.data.data[0];

                if (defaultLocation) {
                    setSelectedLocation(defaultLocation);
                    handleble(defaultLocation.id);
                }
            } catch (error) {
                console.error('Error fetching locations:', error);
            }
        };

        fetchLocations();
    }, []);

    const handleLocationChange = (event) => {
        const newLocation = event.target.value;
        setSelectedLocation(newLocation);

        // Call the functions when the location changes
        if (newLocation) {
            handleble(newLocation.id);
            handletags(newLocation.id);

            // Save the selected location ID to local storage
            localStorage.setItem('lastSelectedLocationId', newLocation.id);
        }
    };

    return (
        <>
            <Grid container spacing={gridSpacing} sx={{ mb: 2 }}>
                <Grid item xs={12} md={12} lg={12}>
                    <UserDailyReport />
                </Grid>
                <Grid item xs={12} md={12} lg={12}>
                    <WastageChart />
                </Grid>
            </Grid>
            <Grid container spacing={gridSpacing}>
                <Grid item xs={12} md={6} lg={8} style={{ height: '100%', marginBottom: '10px', transition: 'box-shadow 0.3s' }}>
                    <MainCard
                        title="Monthly Users Vs Attendance"
                        style={{
                            height: '100%',
                            '&:hover': {
                                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)'
                            }
                        }}
                    >
                        <MonthlyUsersVsAttendance />
                    </MainCard>
                </Grid>

                <Grid item xs={12} md={6} lg={4} style={{ height: '100%' }}>
                    <MainCard title="Site Info Chart" style={{ height: '100%' }}>
                        <SiteInfoChart />
                    </MainCard>
                </Grid>
            </Grid>
            {/* Location and Date Cards */}

            <Grid
                container
                spacing={2}
                justifyContent="center"
                sx={{ marginBottom: '20px' }} // Add space below the Grid container
            >
                <Grid item xs={12} md={6}>
                    <Card sx={{ background: '#ffffff', color: '#333', borderRadius: '8px' }}>
                        <CardContent>
                            <Typography variant="h6" color="primary" gutterBottom>
                                Location
                            </Typography>
                            <SubCard title="Select a Location">
                                <FormControl fullWidth>
                                    <Select
                                        labelId="location-label"
                                        id="location-select"
                                        value={selectedLocation}
                                        onChange={handleLocationChange}
                                        variant="outlined"
                                    >
                                        {locations.map((loc) => (
                                            <MenuItem key={loc.id} value={loc} onClick={() => handleble(loc.id)}>
                                                {loc.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </SubCard>
                            <Typography variant="subtitle1" color="textSecondary" mt={2}>
                                {selectedLocation.name || 'Select a location'}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Card sx={{ background: '#ffffff', color: '#333', borderRadius: '8px' }}>
                        <CardContent>
                            <Typography variant="h6" color="primary" gutterBottom>
                                Date
                            </Typography>
                            <SubCard title="Select a Date">
                                <TextField
                                    fullWidth
                                    id="date-picker"
                                    type="date"
                                    value={selectedDate.toISOString().split('T')[0]}
                                    onChange={(e) => handleDateChange(new Date(e.target.value))}
                                    variant="outlined"
                                />
                            </SubCard>
                            <Typography variant="subtitle1" color="textSecondary" mt={2}>
                                {selectedDate.toISOString().split('T')[0] || 'Select a Date'}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Grid container spacing={2}>
                {/* <Grid item xs={12} lg={4} style={{ marginBottom: '10px' }}>
                    <SubCard title="Ble Readers in Use">
                        <Card
                            sx={{
                                background: '#1565C0',
                                position: 'relative',
                                color: '#fff',
                                marginBottom: '10px',
                                '&:hover': {
                                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)' // Shadow on hover
                                }
                            }}
                        >
                            <CardContent>
                                <Typography variant="h6" color="inherit" gutterBottom>
                                    Ble Count
                                </Typography>
                                <Typography variant="h3" color="inherit" sx={{ fontSize: 54 }}>
                                    {selectedBlereader}
                                </Typography>
                            </CardContent>
                        </Card>
                    </SubCard>
                </Grid> */}

                <Grid item xs={12} lg={4}>
                    <SubCard title="Attendance Marked">
                        <Card
                            sx={{
                                background: '#1565C0',
                                position: 'relative',
                                color: '#fff',
                                marginBottom: '10px',
                                '&:hover': {
                                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)' // Shadow on hover
                                }
                            }}
                        >
                            <CardContent>
                                <Typography variant="h6" color="inherit" gutterBottom>
                                    User Attendance
                                </Typography>
                                <Typography variant="h3" color="inherit" sx={{ fontSize: 54 }}>
                                    {attendanceCount}
                                </Typography>
                            </CardContent>
                        </Card>
                    </SubCard>
                </Grid>

                {/* <Grid item xs={12} lg={4}>
                    <SubCard title="Ble Tags in Use">
                        <Card
                            sx={{
                                background: '#1565C0',
                                position: 'relative',
                                color: '#fff',
                                marginBottom: '10px',
                                '&:hover': {
                                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)' // Shadow on hover
                                }
                            }}
                        >
                            <CardContent>
                                <Typography variant="h6" color="inherit" gutterBottom>
                                    Tags Assigned
                                </Typography>
                                <Typography variant="h3" color="inherit" sx={{ fontSize: 54 }}>
                                    {selectedBletag}
                                </Typography>
                            </CardContent>
                        </Card>
                    </SubCard>
                </Grid> */}
                {/* </Grid>

            <Grid container spacing={2} justifyContent="center"> */}
                <Grid item xs={12} lg={4} style={{ marginBottom: '20px' }}>
                    <SubCard title="Ble Tag Users">
                        <Card
                            sx={{
                                background: '#1565C0',
                                position: 'relative',
                                color: '#fff',
                                marginBottom: '10px',
                                '&:hover': {
                                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)' // Shadow on hover
                                }
                            }}
                        >
                            <CardContent>
                                <Typography variant="h6" color="inherit" gutterBottom>
                                    Total Users
                                </Typography>
                                <Typography variant="h3" color="inherit" sx={{ fontSize: 54 }}>
                                    {totalUsers}
                                </Typography>
                            </CardContent>
                        </Card>
                    </SubCard>
                </Grid>
                <Grid item xs={12} lg={4}>
                    <SubCard title="Active Ble Tag Locations">
                        <Card
                            sx={{
                                background: '#1565C0',
                                position: 'relative',
                                color: '#fff',
                                marginBottom: '10px',
                                '&:hover': {
                                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)' // Shadow on hover
                                }
                            }}
                        >
                            <CardContent>
                                <Typography variant="h6" color="inherit" gutterBottom>
                                    Total Locations
                                </Typography>
                                <Typography variant="h3" color="inherit" sx={{ fontSize: 54 }}>
                                    {totalLocations}
                                </Typography>
                            </CardContent>
                        </Card>
                    </SubCard>
                </Grid>
            </Grid>

            <Grid item xs={12} lg={12}>
                <MainCard>
                    <StickyHeadTable />
                </MainCard>
            </Grid>
        </>
    );
};

export default Dashboard;

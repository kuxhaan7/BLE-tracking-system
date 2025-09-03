import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Card, CardContent, Grid, Typography, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import axios from 'utils/axios';
import TextField from '@mui/material/TextField';
import SubCard from 'ui-component/cards/SubCard';

const RevenueCard = ({ primary, secondary, content, iconPrimary, color }) => {
    const [locations, setLocations] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState('');
    const [selectedBlereader, setSelectedBlereader] = useState('');
    const [selectedBletag, setSelectedBletag] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [attendanceCount, setAttendanceCount] = useState('');
    const [totalUsers, setTotalUsers] = useState(0);
    const [totalLocations, setTotalLocations] = useState(0);
    const departmentsData = ['Department 1', 'Department 2', 'Department 3'];
    const locationsData = ['Location 1', 'Location 2', 'Location 3'];
    const vendorsData = ['Vendor 1', 'Vendor 2', 'Vendor 3'];

    const fetchTotalLocations = async () => {
        try {
            const response = await axios.get('/location', {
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

    const fetchTotalUsers = async () => {
        try {
            const response = await axios.get('/users', {
                params: {
                    get: 'all'
                }
            });
            setTotalUsers(response.data.count);
        } catch (error) {
            console.error('Error fetching total users:', error);
        }
    };

    useEffect(() => {
        fetchTotalUsers();
    }, []);

    const fetchAttendanceCount = async () => {
        try {
            // Fetch attendance count based on your API endpoint
            const response = await axios.get('/attendance', {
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

    const handleble = async (id) => {
        const response = await axios.get(`/blereader?location=${id}`);
        setSelectedBlereader(response.data.count);
    };

    const handletags = async (event) => {
        const response = await axios.get('/bletag');
        setSelectedBletag(response.data.data.data.length);
    };

    useEffect(() => {
        const fetchLocations = async () => {
            try {
                const response = await axios.get('/location');
                setLocations(response.data.data.data);
                // Set the default selected location to the first one
                if (response.data.length > 0) {
                    setSelectedLocation(response.data[0]);
                }
            } catch (error) {
                console.error('Error fetching locations:', error);
            }
        };

        fetchLocations();
        // handleble();
        handletags();
    }, []);

    const handleLocationChange = (event) => {
        const newLocation = event.target.value;
        setSelectedLocation(newLocation);
    };

    return (
        <Grid container spacing={1} style={{ padding: '40px 0', background: '#fff', justifyContent: 'center' }}>
            {/* Location and Date Cards */}
            <Grid container item xs={12} sm={8} flexDirection="row" justifyContent="space-between">
                {/* Location and Date Card */}
                <Card
                    sx={{
                        background: '#1565C0',
                        position: 'relative',
                        color: '#000',
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        marginBottom: '10px',
                        padding: '5px', // Adjusted padding for better spacing
                        width: '100%' // Adjusted width to fill the container
                    }}
                >
                    {/* Location Card */}
                    <Card
                        sx={{
                            background: '#1565C0',
                            position: 'relative',
                            color: '#fff',
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            width: '48%' // Adjusted width to fit both cards side by side with a small gap
                        }}
                    >
                        <CardContent>
                            <Typography variant="h6" color="inherit" gutterBottom>
                                Location
                            </Typography>
                            <Grid item xs={12} sm={12}>
                                <SubCard title="Select a Location">
                                    <FormControl fullWidth>
                                        <Select
                                            labelId="location-label"
                                            id="location-select"
                                            value={selectedLocation}
                                            onChange={handleLocationChange}
                                        >
                                            {locations.map((loc) => (
                                                <MenuItem key={loc.id} value={loc} onClick={() => handleble(loc.id)}>
                                                    {loc.name}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </SubCard>
                            </Grid>
                            <Typography variant="h5" color="inherit" mt={2}>
                                {selectedLocation.name || 'Select a location'}
                            </Typography>
                        </CardContent>
                    </Card>

                    {/* Date Card */}
                    <Card
                        sx={{
                            background: '#1565C0',
                            position: 'relative',
                            color: '#fff',
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            width: '48%' // Adjusted width to fit both cards side by side with a small gap
                        }}
                    >
                        <CardContent>
                            <Typography variant="h6" color="inherit" gutterBottom>
                                Date
                            </Typography>
                            <SubCard title="Select a Date">
                                <TextField
                                    fullWidth
                                    id="date-picker"
                                    type="date"
                                    value={selectedDate.toISOString().split('T')[0]}
                                    onChange={(e) => handleDateChange(new Date(e.target.value))}
                                />
                            </SubCard>
                            <Typography variant="h5" color="inherit" mt={2}>
                                {selectedDate.toISOString().split('T')[0] || 'Select a Date'}
                            </Typography>
                        </CardContent>
                    </Card>
                </Card>
            </Grid>

            {/* Grid for BLE Readers, Attendance, BLE Tags */}
            <Grid container spacing={2} style={{ padding: '20px 0' }}>
                <Grid item xs={12} sm={4}>
                    <Card
                        sx={{
                            background: '#1565C0',
                            position: 'relative',
                            color: '#fff',
                            marginBottom: '10px'
                        }}
                    >
                        <CardContent>
                            <Typography variant="h6" color="inherit" gutterBottom>
                                BLE Readers
                            </Typography>
                            <Typography variant="h3" color="inherit">
                                {selectedBlereader}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={4}>
                    <Card
                        sx={{
                            background: '#1565C0',
                            position: 'relative',
                            color: '#fff',
                            marginBottom: '10px'
                        }}
                    >
                        <CardContent>
                            <Typography variant="h6" color="inherit" gutterBottom>
                                Attendance
                            </Typography>
                            <Typography variant="h3" color="inherit">
                                {attendanceCount}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={4}>
                    <Card
                        sx={{
                            background: '#1565C0',
                            position: 'relative',
                            color: '#fff',
                            marginBottom: '10px'
                        }}
                    >
                        <CardContent>
                            <Typography variant="h6" color="inherit" gutterBottom>
                                BLE Tags
                            </Typography>
                            <Typography variant="h3" color="inherit">
                                {selectedBletag}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Grid for Total Users and Total Locations */}
            <Grid container spacing={2} justifyContent="center">
                <Grid item xs={12} sm={4}>
                    <Card
                        sx={{
                            background: '#1565C0',
                            position: 'relative',
                            color: '#fff',
                            marginBottom: '0px',
                            marginTop: '0px' // Adjust as needed
                        }}
                    >
                        <CardContent>
                            <Typography variant="h6" color="inherit" gutterBottom>
                                Total Users
                            </Typography>
                            <Typography variant="h3" color="inherit">
                                {totalUsers}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card
                        sx={{
                            background: '#1565C0',
                            position: 'relative',
                            color: '#fff',
                            marginBottom: '0px',
                            marginTop: '0px' // Adjust as needed
                        }}
                    >
                        <CardContent>
                            <Typography variant="h6" color="inherit" gutterBottom>
                                Total Locations
                            </Typography>
                            <Typography variant="h3" color="inherit">
                                {totalLocations}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Grid>
    );
};

RevenueCard.propTypes = {
    primary: PropTypes.string,
    secondary: PropTypes.string,
    content: PropTypes.string,
    iconPrimary: PropTypes.object,
    color: PropTypes.string
};

export default RevenueCard;

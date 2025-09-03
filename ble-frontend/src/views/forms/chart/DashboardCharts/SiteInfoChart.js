import React, { useState, useEffect } from 'react';
import axios from 'utils/axios';

// material-ui
import { useTheme } from '@mui/material/styles';

import { Card, CardContent, Grid, Typography } from '@mui/material';

// third-party
import ReactApexChart from 'react-apexcharts';

// project import
import useConfig from 'hooks/useConfig';
import { sassTrue } from 'sass';

// chart options
const redialBarChartOptions = {
    chart: {
        type: 'radialBar',
        width: 500,
        height: 500
    },
    plotOptions: {
        radialBar: {
            offsetY: 0,
            startAngle: 0,
            endAngle: 270,
            hollow: {
                margin: 5,
                size: '30%',
                background: 'transparent',
                image: undefined
            },
            dataLabels: {
                name: {
                    show: false
                },
                value: {
                    show: false
                }
            }
        }
    },
    labels: ['Departments', 'Locations', 'Vendors', 'Users'],
    legend: {
        show: true,
        floating: true,
        fontSize: '16px',
        position: 'left',
        offsetX: 20,
        offsetY: 10,
        labels: {
            useSeriesColors: true
        },
        markers: {
            size: 0
        },
        formatter(seriesName, opts) {
            return `${seriesName}`;
        },
        itemMargin: {
            vertical: 3
        }
    },
    responsive: [
        {
            breakpoint: 450,
            chart: {
                width: 280,
                height: 280
            },
            options: {
                legend: {
                    show: false,
                    position: 'bottom'
                }
            }
        }
    ]
};

// ==============================|| RADIAL BAR CHART ||============================== //

const ApexRedialBarChart = () => {
    const theme = useTheme();
    const { navType } = useConfig();

    const { primary } = theme.palette.text;
    const darkLight = theme.palette.dark.light;
    const grey200 = theme.palette.grey[200];

    const [series, setSeries] = useState([]);
    const [options, setOptions] = useState(redialBarChartOptions);
    // const [selectedLocation, setSelectedLocation] = useState('');

    const secondary = theme.palette.secondary.main;
    const primaryMain = theme.palette.primary.main;
    const successDark = theme.palette.success.dark;
    const error = theme.palette.error.main;

    // const handleLocationChange = (location) => {
    // setSelectedLocation(location);
    // };

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Example API calls, replace with actual endpoints
                const departmentsResponse = await axios.get('/department', {});
                const locationsResponse = await axios.get('/location', {});
                const vendorsResponse = await axios.get('/clients', {});
                const usersResponse = await axios.get('/users', {});

                // Extracting counts or relevant data from the responses
                const departmentsCount = departmentsResponse.data.data.data.length;
                const locationsCount = locationsResponse.data.data.data.length;
                const vendorsCount = vendorsResponse.data.data.data.length;
                const usersCount = usersResponse.data.data.data.length;

                // Update the series data for the chart
                setSeries([departmentsCount, locationsCount, vendorsCount, usersCount]);

                // Update options if needed
                setOptions((prevState) => ({
                    ...prevState
                    // Add any additional options here
                }));
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData(); // Call the fetch function
    }, []); // Update when selected location changes

    useEffect(() => {
        // Update chart options based on theme or any other dynamic changes
        setOptions((prevState) => ({
            ...prevState,
            colors: [secondary, primaryMain, successDark, error],
            xaxis: {
                labels: {
                    style: {
                        colors: [primary, primary, primary, primary, primary, primary, primary]
                    }
                }
            },
            yaxis: {
                labels: {
                    style: {
                        colors: [primary]
                    }
                }
            },
            grid: {
                borderColor: navType === 'dark' ? darkLight + 20 : grey200
            },
            plotOptions: {
                radialBar: {
                    track: {
                        background: navType === 'dark' ? darkLight + 20 : grey200
                    }
                }
            }
        }));
    }, [navType, primary, darkLight, grey200, secondary, primaryMain, successDark, error]);

    return (
        <>
            <div id="chart">
                <ReactApexChart options={options} series={series} type="radialBar" />
            </div>
            <Grid container spacing={3} alignItems="center">
                <Grid>
                    <Card>
                        <CardContent>
                            <Grid item xs={6}>
                                <Typography variant="h4">Information</Typography>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid container spacing={2} style={{ padding: '40px 0', background: '#fff', justifyContent: 'center' }}>
                    {/* Cards */}
                    <Grid container item xs={12} sm={10} justifyContent="space-between">
                        {/* Departments Card */}
                        <Card
                            sx={{
                                background: '#1565C0',
                                position: 'relative',
                                color: '#fff',
                                display: 'flex',
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                padding: '10px', // Adjusted padding for better spacing
                                width: '27%' // Adjusted width to fill the container with a small gap
                            }}
                        >
                            <Grid item xs={4}>
                                <Typography variant="h6" style={{ color: '#fff' }}>
                                    Departments
                                </Typography>
                                <p style={{ color: '#fff' }}>{series[0]}</p>
                            </Grid>
                        </Card>

                        {/* Locations Card */}
                        <Card
                            sx={{
                                background: '#1565C0',
                                position: 'relative',
                                color: '#fff',
                                display: 'flex',
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                padding: '10px', // Adjusted padding for better spacing
                                width: '23%' // Adjusted width to fill the container with a small gap
                            }}
                        >
                            <Grid item xs={4}>
                                <Typography variant="h6" style={{ color: '#fff' }}>
                                    Locations
                                </Typography>
                                <p style={{ color: '#fff' }}>{series[1]}</p>
                            </Grid>
                        </Card>

                        {/* Vendors Card */}
                        <Card
                            sx={{
                                background: '#1565C0',
                                position: 'relative',
                                color: '#fff',
                                display: 'flex',
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                padding: '10px', // Adjusted padding for better spacing
                                width: '23%' // Adjusted width to fill the container with a small gap
                            }}
                        >
                            <Grid item xs={4}>
                                <Typography variant="h6" style={{ color: '#fff' }}>
                                    Vendors
                                </Typography>
                                <p style={{ color: '#fff' }}>{series[2]}</p>
                            </Grid>
                        </Card>

                        {/* Users Card */}
                        <Card
                            sx={{
                                background: '#1565C0',
                                position: 'relative',
                                color: '#fff',
                                display: 'flex',
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                padding: '10px', // Adjusted padding for better spacing
                                width: '23%' // Adjusted width to fill the container with a small gap
                            }}
                        >
                            <Grid item xs={4}>
                                <Typography variant="h6" style={{ color: '#fff' }}>
                                    Users
                                </Typography>
                                <p style={{ color: '#fff' }}>{series[3]}</p>
                            </Grid>
                        </Card>
                    </Grid>
                </Grid>
            </Grid>
        </>
    );
};

export default ApexRedialBarChart;

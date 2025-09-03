import React, { useState, useEffect } from 'react';

// material-ui

import { Grid, Card, CardContent, Typography, FormControl, Select, MenuItem, Slider, useTheme, TextField } from '@mui/material';

// third-party
import ReactApexChart from 'react-apexcharts';

// project import
import useConfig from 'hooks/useConfig';
import axios from 'utils/axios';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// chart options
const columnChartOptions = {
    chart: {
        type: 'bar',
        height: 350
    },
    plotOptions: {
        bar: {
            horizontal: false,
            columnWidth: '55%',
            endingShape: 'rounded'
        }
    },
    dataLabels: {
        enabled: false
    },
    stroke: {
        show: true,
        width: 25,
        colors: ['transparent']
    },
    xaxis: {
        categories: months // Updated to static months array
    },
    yaxis: {
        title: {
            text: ''
        }
    },
    fill: {
        opacity: 1
    },
    tooltip: {
        y: {
            formatter(val) {
                return `${val}`;
            }
        }
    },
    legend: {
        background: '#fff',
        show: true,
        fontFamily: `'Roboto', sans-serif`,
        position: 'bottom',
        offsetX: 10,
        offsetY: 10,
        labels: {
            useSeriesColors: false
        },
        markers: {
            width: 20,
            height: 16,
            radius: 5
        },
        itemMargin: {
            horizontal: 15,
            vertical: 8
        }
    },
    responsive: [
        {
            breakpoint: 600,
            options: {
                yaxis: {
                    show: false
                }
            }
        }
    ]
};

const ApexColumnChart = () => {
    const theme = useTheme();
    const { navType } = useConfig();

    const { primary } = theme.palette.text;
    const darkLight = theme.palette.dark.light;
    const grey200 = theme.palette.grey[200];

    const secondary = theme.palette.secondary.main;
    const primaryMain = theme.palette.primary.main;
    const successDark = theme.palette.success.dark;

    const [series, setSeries] = useState([
        {
            name: 'Total Users',
            data: []
        },
        {
            name: 'Total Attendance',
            data: []
        }
    ]);

    const fetchData = async (selectedMonth) => {
        try {
            // Fetch data for the selected month
            console.log('in', selectedMonth);
            const [totalUsers, totalAttendance] = await Promise.all([
                axios.get(`/users?month=${selectedMonth}`),
                axios.get(`/dashboard/Attendance?month=${selectedMonth}`)
            ]);
            console.log(totalUsers);
            console.log(totalAttendance);
            setSeries([
                { name: 'Total Users', data: [totalUsers.data.count] },
                { name: 'Total Attendance', data: [totalAttendance.data.count] }
            ]);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const [options, setOptions] = useState(columnChartOptions);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

    const handleChange = (event, newValue) => {
        setSelectedMonth(newValue);
        fetchData(newValue);
    };

    useEffect(() => {
        fetchData(selectedMonth); // Fetch data for the initial selected month
    }, []);

    useEffect(() => {
        setOptions((prevState) => ({
            ...prevState,
            colors: [secondary, primaryMain, successDark],
            xaxis: {
                labels: {
                    style: {
                        colors: [primary, primary, primary]
                    }
                },
                categories: months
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
            tooltip: {
                theme: navType === 'dark' ? 'dark' : 'light'
            },
            legend: {
                labels: {
                    colors: 'grey.500'
                }
            }
        }));
    }, [navType, primary, darkLight, grey200, secondary, primaryMain, successDark]);

    // Filter your data based on the selected month
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();

    const filteredData = series.map((item) => ({
        name: item?.name || '',
        data: months.map((_, index) => (index <= currentMonth ? item?.data[0] || null : null))
    }));
    console.log(filteredData);

    return (
        <Grid container spacing={2} style={{ padding: '20px 0', background: '#fff', justifyContent: 'center' }}>
            {/* ... (your existing JSX) */}
            {/* Chart with X-Axis Slider */}
            <Grid item xs={10} sm={12}>
                <Card>
                    <CardContent>
                        <Typography variant="h6" color="inherit" gutterBottom>
                            Monthly Data
                        </Typography>
                        {/* X-Axis Slider */}
                        <Slider
                            value={selectedMonth}
                            onChange={() => handleChange}
                            step={1}
                            marks
                            min={0}
                            max={months.length - 1}
                            valueLabelDisplay="auto"
                            valueLabelFormat={(value) => months[value]}
                        />
                        {/* Your corrected chart component */}
                        <ReactApexChart options={options} series={filteredData} type="bar" height={350} />
                    </CardContent>
                </Card>
            </Grid>
        </Grid>
    );
};

export default ApexColumnChart;

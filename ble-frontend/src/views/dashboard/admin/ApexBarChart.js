import React, { useEffect, useState } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';

// third-party
import ReactApexChart from 'react-apexcharts';

// project import
import useConfig from 'hooks/useConfig';

import axios from '../../../utils/axios';

// chart options
const barChartOptions = {
    chart: {
        type: 'bar',
        height: 550
    },
    plotOptions: {
        bar: {
            borderRadius: 4,
            vertical: true,
            barWidth: '2%'
        }
    },
    dataLabels: {
        enabled: false
    },
    xaxis: {
        categories: ['Attendance', 'Ble readers', 'Bletag']
    }
};

// ==============================|| BAR CHART ||============================== //

const ApexBarChart = () => {
    const theme = useTheme();
    const { navType } = useConfig();
    const [graphdata, setGraphdata] = useState([]);
    const [series, setSeries] = useState([
        {
            data: []
        }
    ]);
    const { primary } = theme.palette.text;
    const darkLight = theme.palette.dark.light;
    const grey200 = theme.palette.grey[200];

    const successDark = theme.palette.success.dark;

    const BlereaderData = async () => {
        try {
            const data = ['blereader', 'approved', 'non-approved'];
            const requests = data.map((item) => axios.get(`/blereader?get=${item}`));
            const responses = await Promise.all(requests);

            const arr = responses.map((response) => response.data.count);
            setGraphdata(arr);
        } catch (error) {
            console.error('Error occurred:', error);
        }
    };
    useEffect(() => {
        BlereaderData();
    }, []);
    useEffect(() => {
        const seriesData = [
            {
                data: graphdata
            }
        ];
        setSeries(seriesData);
    }, [graphdata]);
    const BletagData = async () => {
        try {
            const data = ['bletag', 'approved', 'non-approved'];
            const requests = data.map((item) => axios.get(`/blereader?get=${item}`));
            const responses = await Promise.all(requests);

            const arr = responses.map((response) => response.data.count);
            setGraphdata(arr);
        } catch (error) {
            console.error('Error occurred:', error);
        }
    };

    useEffect(() => {
        BletagData();
    }, []);
    useEffect(() => {
        const seriesData = [
            {
                data: graphdata
            }
        ];
        setSeries(seriesData);
    }, [graphdata]);

    const [options, setOptions] = useState(barChartOptions);

    React.useEffect(() => {
        setOptions((prevState) => ({
            ...prevState,
            colors: [successDark],
            xaxis: {
                labels: {
                    style: {
                        colors: [primary, primary, primary, primary, primary, primary]
                    }
                }
            },
            yaxis: {
                labels: {
                    style: {
                        colors: [primary, primary, primary, primary, primary, primary, primary, primary, primary, primary]
                    }
                }
            },
            grid: {
                borderColor: navType === 'dark' ? darkLight + 20 : grey200
            },
            tooltip: {
                theme: navType === 'dark' ? 'dark' : 'light'
            }
        }));
    }, [navType, primary, darkLight, grey200, successDark]);

    return (
        <div id="chart">
            <ReactApexChart options={options} series={series} type="bar" height={350} />
        </div>
    );
};

export default ApexBarChart;

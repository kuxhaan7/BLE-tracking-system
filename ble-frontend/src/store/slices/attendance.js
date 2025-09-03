// third-party
import { createSlice } from '@reduxjs/toolkit';

// project imports
import axios from 'utils/axios';
import { dispatch } from '../index';

// ----------------------------------------------------------------------

const initialState = {
    error: null,
    attendances: [],
    monthlyAttendances: []
};

const slice = createSlice({
    name: 'attedance',
    initialState,
    reducers: {
        // HAS ERROR
        hasError(state, action) {
            state.error = action.payload;
        },

        // GET CUSTOMERS
        getAttendance(state, action) {
            state.attendances = action.payload;
        }, // GET CUSTOMERS
        getMonthlyAttendance(state, action) {
            state.monthlyAttendances = action.payload;
        },
        // SET VENDOR COUNT
        setAttendanceCount(state, action) {
            state.count = action.payload;
        }
    }
});

// Reducer
export default slice.reducer;

// ----------------------------------------------------------------------

export function getAttendances(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/attendance${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getAttendance(response.data.data.data));
            dispatch(slice.actions.setAttendanceCount(response.data.count));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}
export function getMonthlyAttendances(queryString = '') {
    return async () => {
        try {
            console.log('here', queryString);
            const response = await axios.get(`/attendance/monthly${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getMonthlyAttendance(response.data.data.data));
            dispatch(slice.actions.setAttendanceCount(response.data.count));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

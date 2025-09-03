// third-party
import { createSlice } from '@reduxjs/toolkit';

// project imports
import axios from 'utils/axios';
import { dispatch } from '../index';

// ----------------------------------------------------------------------

const initialState = {
    error: null,
    alerts: [],
    alertcategory: [],
    alertrecepient: []
};

const slice = createSlice({
    name: 'alert',
    initialState,
    reducers: {
        // HAS ERROR
        hasError(state, action) {
            state.error = action.payload;
        },

        // GET CUSTOMERS
        getAlert(state, action) {
            state.alerts = action.payload;
        },

        getAlertCategory(state, action) {
            state.alertcategory = action.payload;
        },
        getAlertRecepient(state, action) {
            state.alertrecepient = action.payload;
        }
    }
});

// Reducer
export default slice.reducer;

// ----------------------------------------------------------------------

export function getAlerts(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/alerts${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getAlert(response.data.data.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

export function getAlertCategory(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/alerts/alertcategory${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getAlertCategory(response.data.data.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

export function getAlertRecepients(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/alerts/alertrecepient${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getAlertRecepient(response.data.data.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

// third-party
import { createSlice } from '@reduxjs/toolkit';

// project imports
import axios from 'utils/axios';
import { dispatch } from '../index';

// ----------------------------------------------------------------------

const initialState = {
    error: null,
    locations: [],
    locationmap: []
};

const slice = createSlice({
    name: 'location',
    initialState,
    reducers: {
        // HAS ERROR
        hasError(state, action) {
            state.error = action.payload;
        },

        // GET CUSTOMERS
        getLocation(state, action) {
            state.locations = action.payload;
        },
        getLocationMap(state, action) {
            state.locationmap = action.payload;
        }
    }
});

// Reducer
export default slice.reducer;

// ----------------------------------------------------------------------

export function getLocations(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/location${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getLocation(response.data.data.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

export function getLocationMaps(queryString = '') {
    return async () => {
        try {
            console.log('reducer location:-------> ', queryString);
            const response = await axios.get(`/location/getlocationMap?id=${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getLocationMap(response.data.data.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

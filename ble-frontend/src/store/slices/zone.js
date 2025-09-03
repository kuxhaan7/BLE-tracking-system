// third-party
import { createSlice } from '@reduxjs/toolkit';

// project imports
import axios from 'utils/axios';
import { dispatch } from '../index';

// ----------------------------------------------------------------------

const initialState = {
    error: null,
    zones: []
};

const slice = createSlice({
    name: 'zone',
    initialState,
    reducers: {
        // HAS ERROR
        hasError(state, action) {
            state.error = action.payload;
        },

        // GET CUSTOMERS
        getZone(state, action) {
            state.zones = action.payload;
        }
    }
});

// Reducer
export default slice.reducer;

// ----------------------------------------------------------------------

export function getZones(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/zone${queryString}`);
            dispatch(slice.actions.getZone(response.data.data.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}
export function searchZones(query) {
    return async (dispatch) => {
        try {
            // Assuming there is an API endpoint for searching zones
            const response = await axios.get(`/zone/search?query=${query}`);
            dispatch(slice.actions.getZone(response.data.data.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

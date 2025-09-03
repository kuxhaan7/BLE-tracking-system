// third-party
import { createSlice } from '@reduxjs/toolkit';

// project imports
import axios from 'utils/axios';
import { dispatch } from '../index';

// ----------------------------------------------------------------------

const initialState = {
    error: null,
    bletags: []
};

const slice = createSlice({
    name: 'bletag',
    initialState,
    reducers: {
        // HAS ERROR
        hasError(state, action) {
            state.error = action.payload;
        },

        // GET CUSTOMERS
        getBletag(state, action) {
            state.bletags = action.payload;
        }
    }
});

// Reducer
export default slice.reducer;

// ----------------------------------------------------------------------

export function getBletags(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/bletag${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getBletag(response.data.data.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

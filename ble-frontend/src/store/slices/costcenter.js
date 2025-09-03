// third-party
import { createSlice } from '@reduxjs/toolkit';

// project imports
import axios from 'utils/axios';
import { dispatch } from '../index';

// ----------------------------------------------------------------------

const initialState = {
    error: null,
    costcenters: []
};

const slice = createSlice({
    name: 'costcenter',
    initialState,
    reducers: {
        // HAS ERROR
        hasError(state, action) {
            state.error = action.payload;
        },

        // GET CUSTOMERS
        getCostcenter(state, action) {
            state.costcenters = action.payload;
        }
    }
});

// Reducer
export default slice.reducer;

// ----------------------------------------------------------------------

export function getCostcenters(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/costcenter${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getCostcenter(response.data.data.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

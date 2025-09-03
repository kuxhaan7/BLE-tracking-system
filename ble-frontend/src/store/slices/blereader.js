// third-party
import { createSlice } from '@reduxjs/toolkit';

// project imports
import axios from 'utils/axios';
import { dispatch } from '../index';

// ----------------------------------------------------------------------

const initialState = {
    error: null,
    blereaders: []
};

const slice = createSlice({
    name: 'blereader',
    initialState,
    reducers: {
        // HAS ERROR
        hasError(state, action) {
            state.error = action.payload;
        },

        // GET CUSTOMERS
        getBlereader(state, action) {
            state.blereaders = action.payload;
        }
    }
});

// Reducer
export default slice.reducer;

// ----------------------------------------------------------------------

export function getBlereaders(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/blereader${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getBlereader(response.data.data.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

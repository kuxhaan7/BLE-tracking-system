// third-party
import { createSlice } from '@reduxjs/toolkit';

// project imports
import axios from 'utils/axios';
import { dispatch } from '../index';

// ----------------------------------------------------------------------

const initialState = {
    error: null,
    breachs: []
};

const slice = createSlice({
    name: 'breach',
    initialState,
    reducers: {
        // HAS ERROR
        hasError(state, action) {
            state.error = action.payload;
        },

        // GET CUSTOMERS
        getBreach(state, action) {
            state.breachs = action.payload;
        },
        // SET VENDOR COUNT
        setBreachCount(state, action) {
            state.count = action.payload;
        }
    }
});

// Reducer
export default slice.reducer;

// ----------------------------------------------------------------------

export function getBreachs(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/breach${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getBreach(response.data.data.data));
            dispatch(slice.actions.setBreachCount(response.data.count));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

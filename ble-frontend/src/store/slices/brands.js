// third-party
import { createSlice } from '@reduxjs/toolkit';

// project imports
import axios from 'utils/axios';
import { dispatch } from '../index';

// ----------------------------------------------------------------------

const initialState = {
    error: null,
    brands: []
};

const slice = createSlice({
    name: 'brand',
    initialState,
    reducers: {
        // HAS ERROR
        hasError(state, action) {
            state.error = action.payload;
        },

        // GET CUSTOMERS
        getBrand(state, action) {
            state.brands = action.payload;
        }
    }
});

// Reducer
export default slice.reducer;

// ----------------------------------------------------------------------

export function getBrands(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/brands${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getBrand(response.data.data.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

// third-party
import { createSlice } from '@reduxjs/toolkit';

// project imports
import axios from 'utils/axios';
import { dispatch } from '../index';

// ----------------------------------------------------------------------

const initialState = {
    error: null,
    userlogs: []
};

const slice = createSlice({
    name: 'userlog',
    initialState,
    reducers: {
        // HAS ERROR
        hasError(state, action) {
            state.error = action.payload;
        },

        // GET CUSTOMERS
        getUserlog(state, action) {
            state.userlogs = action.payload;
        },
        // SET VENDOR COUNT
        setUserlogCount(state, action) {
            state.count = action.payload;
        }
    }
});

// Reducer
export default slice.reducer;

// ----------------------------------------------------------------------

export function getUserlogs(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/userlog${queryString}`);
            console.log('////////', response.data.data.data);
            dispatch(slice.actions.getUserlog(response.data.data.data));
            dispatch(slice.actions.setUserlogCount(response.data.count));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

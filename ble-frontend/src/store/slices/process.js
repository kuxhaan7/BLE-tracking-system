// third-party
import { createSlice } from '@reduxjs/toolkit';

// project imports
import axios from 'utils/axios';
import { dispatch } from '../index';

// ----------------------------------------------------------------------

const initialState = {
    error: null,
    processes: []
};

const slice = createSlice({
    name: 'process',
    initialState,
    reducers: {
        // HAS ERROR
        hasError(state, action) {
            state.error = action.payload;
        },

        // GET CUSTOMERS
        getProcess(state, action) {
            state.processes = action.payload;
        },
        // SET VENDOR COUNT
        setProcessCount(state, action) {
            state.count = action.payload;
        }
    }
});

// Reducer
export default slice.reducer;

// ----------------------------------------------------------------------

export function getProcesses(queryString = '') {
    return async () => {
        try {
            const response = await axios.get(`/process${queryString}`);
            console.log(response.data);
            dispatch(slice.actions.getProcess(response.data.data.data));
            dispatch(slice.actions.setProcessCount(response.data.count));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

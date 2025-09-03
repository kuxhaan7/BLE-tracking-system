import React, { useEffect, useState, useReducer } from 'react';
import useAuth from 'hooks/useAuth';
import { useNavigate } from 'react-router-dom';
// material-ui
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    Divider,
    FormHelperText,
    Grid,
    MenuItem,
    Select,
    Stack,
    TextField
} from '@mui/material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import '@mui/lab';

// project imports
import { gridSpacing } from 'store/constant';
import InputLabel from 'ui-component/extended/Form/InputLabel';
import MainCard from 'ui-component/cards/MainCard';
import { useDispatch } from 'store';
import { openSnackbar } from 'store/slices/snackbar';

// // third-party
import * as yup from 'yup';
import { useFormik } from 'formik';

import axios from '../../../utils/axios';

yup.addMethod(yup.string, 'notWhitespace', function (message) {
    return this.test('notWhitespace', message, function (value) {
        return !value || value.trim() !== '' || this.createError({ message });
    });
});

// Create the validation schema
const validationSchema = yup.object({
    name: yup.string().required('Zone name is required')
});

// ==============================|| CREATE LANE ||============================== //

function CreateZone({ create }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [isZoneDisabled, setIsZoneDisabled] = useState(false);

    // const history = useHistory(); // Import useHistory

    const formik = useFormik({
        initialValues: {
            name: ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            const trimmedName = values.name.trim();

            try {
                // Zone name is unique, proceed with the creation

                const createResponse = await axios.post('/zone', {
                    name: trimmedName,
                    isDisabled: isZoneDisabled // Include the disabled status of the zone
                });
                if (isZoneDisabled) {
                    const disableLocationsResponse = await axios.put(`/deactive/:id/${createResponse.data.zoneId}`);
                    console.log('Disable Locations Response:', disableLocationsResponse);
                }

                console.log('Create Response:', createResponse);

                resetForm();
                create();

                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'Zone created successfully!',
                        variant: 'alert',
                        alert: {
                            color: 'success'
                        },
                        transition: 'SlideLeft',
                        close: true
                    })
                );
                navigate('/zone');
            } catch (error) {
                console.error('Error creating zone:', error); // Log the error for debugging
                dispatch(
                    openSnackbar({
                        open: true,
                        message: error.response?.data?.message || 'Error creating zone. Please try again.',
                        variant: 'alert',
                        alert: {
                            color: 'error'
                        },
                        transition: 'SlideLeft',
                        close: true
                    })
                );
            }
        }
    });

    useEffect(() => {
        // getCountry();
        // getStates();
    }, []);

    return (
        <>
            <MainCard title="Create Zone">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Zone Name</InputLabel>
                            <TextField
                                fullWidth
                                id="name"
                                name="name"
                                value={formik.values.name}
                                onBlur={formik.handleBlur}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                                onChange={formik.handleChange}
                                placeholder="Enter Hub Name"
                            />
                        </Grid>

                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Add Zone
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default CreateZone;

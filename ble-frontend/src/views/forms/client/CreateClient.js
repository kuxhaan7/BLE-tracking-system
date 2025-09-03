import { useEffect, useState } from 'react';
import useAuth from 'hooks/useAuth';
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
    TextField,
    Typography
} from '@mui/material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import '@mui/lab';

// project imports
import { gridSpacing } from 'store/constant';
import InputLabel from 'ui-component/extended/Form/InputLabel';
import MainCard from 'ui-component/cards/MainCard';

import { openSnackbar } from 'store/slices/snackbar';
import { useDispatch, useSelector } from 'store';
import { getLocations } from 'store/slices/location';
// // third-party
import * as yup from 'yup';
import { useFormik } from 'formik';

import axios from '../../../utils/axios';

yup.addMethod(yup.string, 'notWhitespace', function (message) {
    return this.test('notWhitespace', message, function (value) {
        return !value || value.trim() !== '' || this.createError({ message });
    });
});
// yup validation-schema
// const isUniqueValidation = async (value) => {
//     try {
//         const response = await axios.get(`/clients?name=${encodeURIComponent(value)}`);
//         return !response.data.exists;
//     } catch (error) {
//         console.error('Error checking vendor uniqueness:', error);
//         return false;
//     }
// };

const validationSchema = yup.object({
    name: yup.string().required('Vendor name is required'),
    locations: yup.array().required('Location is required').min(1, 'Select at least one location')
});

const CreateClient = ({ create }) => {
    const dispatch = useDispatch();
    const { locations } = useSelector((state) => state.location);
    const [loading, setLoading] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState([]);

    const formik = useFormik({
        initialValues: {
            name: '',
            locations: []
        },
        validationSchema,
        onSubmit: async (values) => {
            const trimmedName = values.name.trim();

            setLoading(true);
            try {
                // Check if the client with this name already exists
                const response = await axios.get(`/clients?name=${encodeURIComponent(trimmedName)}`);

                if (response.data.exists) {
                    // Vendor name already exists, show an error
                    dispatch(
                        openSnackbar({
                            open: true,
                            message: 'Vendor name already exists. Please choose a different name.',
                            variant: 'alert',
                            alert: {
                                color: 'error'
                            },
                            transition: 'SlideLeft',
                            close: true
                        })
                    );
                    return; // Return here to prevent further execution
                }

                values.locations = selectedLocation;
                await axios.post('/clients/clients', values);

                window.location.reload();
                create();

                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'Client created successfully!',
                        variant: 'alert',
                        alert: { color: 'success' },
                        transition: 'SlideLeft',
                        close: true
                    })
                );
            } catch (error) {
                dispatch(
                    openSnackbar({
                        open: true,
                        message: error.response?.data?.message || 'Error creating client.',
                        variant: 'alert',
                        alert: { color: 'error' },
                        transition: 'SlideLeft',
                        close: true
                    })
                );
            } finally {
                setLoading(false);
            }
        }
    });

    const handleLocationChange = (event) => {
        formik.setFieldValue('locations', event.target.value);
        setSelectedLocation(event.target.value);
    };

    useEffect(() => {
        dispatch(getLocations());
    }, [dispatch]);

    return (
        <MainCard title="Create Vendor">
            <form onSubmit={formik.handleSubmit}>
                <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                        <InputLabel required>Vendor Name</InputLabel>
                        <TextField
                            fullWidth
                            id="name"
                            name="name"
                            value={formik.values.name}
                            onBlur={formik.handleBlur}
                            error={formik.touched.name && Boolean(formik.errors.name)}
                            helperText={formik.touched.name && formik.errors.name}
                            onChange={formik.handleChange}
                            placeholder="Enter Vendor Name"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                        <Stack>
                            <InputLabel required>Select Location</InputLabel>
                            <TextField
                                select
                                label="Select Location"
                                fullWidth
                                value={formik.values.locations}
                                name="locations"
                                onChange={handleLocationChange}
                                SelectProps={{
                                    multiple: true,
                                    renderValue: (selected) =>
                                        selected
                                            .map((id) => {
                                                const location = locations.find((option) => option.id === id);
                                                return location ? location.name : '';
                                            })
                                            .join(', ')
                                }}
                            >
                                {locations.map((option) => (
                                    <MenuItem key={option.id} value={option.id}>
                                        {option.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Stack>
                    </Grid>
                    <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button variant="contained" type="submit" disabled={loading}>
                            {loading ? 'Adding Vendor...' : 'Add Vendor'}
                        </Button>
                    </Grid>
                </Grid>
            </form>
        </MainCard>
    );
};

export default CreateClient;

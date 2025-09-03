import React, { useEffect, useState } from 'react';
import useAuth from 'hooks/useAuth';
// material-ui
import { Button, FormHelperText, Grid, MenuItem, Select, Stack, TextField } from '@mui/material';
import '@mui/lab';

// project imports
// import AddItemPage from './AddItemPage';
import { gridSpacing } from 'store/constant';
import InputLabel from 'ui-component/extended/Form/InputLabel';
import MainCard from 'ui-component/cards/MainCard';
import { useDispatch, useSelector } from 'store';
import { openSnackbar } from 'store/slices/snackbar';
import { getZones } from 'store/slices/zone';
// // third-party
import * as yup from 'yup';
import { useFormik } from 'formik';
import axios from '../../../utils/axios';
import { values } from 'lodash';
import { getLocations } from 'store/slices/location';

yup.addMethod(yup.string, 'notWhitespace', function (message) {
    return this.test('notWhitespace', message, function (value) {
        return !value || value.trim() !== '' || this.createError({ message });
    });
});
yup.addMethod(yup.string, 'uniqueVendorName', function (message) {
    return this.test('uniqueVendorName', message, async (value) => {
        try {
            const response = await axios.get(`/clients?name=${value}`);
            return !response.data.exists;
        } catch (error) {
            console.error('Error checking vendor uniqueness:', error);
            return false;
        }
    });
});
// yup validation-schema
const validationSchema = yup.object({
    name: yup
        .string()
        .required('Vendor name is required')
        .notWhitespace('Vendor name should not consist only of spaces')
        // .matches(/^[A-Z][a-z]*$/, 'Vendor name should start with an uppercase letter and followed by lowercase letters')
        .test({
            name: 'is-unique',
            test: async (value) => {
                try {
                    const response = await axios.get(`/clients?name=${encodeURIComponent(value)}`);
                    return !response.data.exists;
                } catch (error) {
                    console.error('Error checking vendor uniqueness:', error);
                    // Handle the error gracefully, you might want to return false or throw an error depending on your use case.
                    return false;
                }
            },
            message: 'Vendor with this name already exists',
            promise: true
        })
    // locations: yup.array().required('Location is required').min(1, 'Select at least one location')
});

// ==============================|| CREATE INVOICE ||============================== //

function EditClient({ edit, data }) {
    console.log('data=>', data);
    const [open, setOpen] = useState(false);
    const { locations } = useSelector((state) => state.location);
    const [selectedLocation, setSelectedLocation] = useState([]);
    console.log(data);

    const dispatch = useDispatch();

    const formik = useFormik({
        initialValues: {
            name: data?.name || '',
            locations: data?.locations || ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            try {
                values.locations = selectedLocation;
                await axios.put(`/clients/${data?.id}`, {
                    name: values.name,
                    locations: values.locations
                });
                resetForm();
                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'Client updated successfully !',
                        variant: 'alert',
                        alert: {
                            color: 'success'
                        },
                        transition: 'SlideLeft',
                        close: true
                    })
                );
                edit();
                if (values) {
                    setOpen(true);
                }
            } catch (error) {
                dispatch(
                    openSnackbar({
                        open: true,
                        message: error?.message || 'unable to update Client, please try again !',
                        variant: 'alert',
                        transition: 'SlideLeft',
                        close: true
                    })
                );
            }
        }
    });
    const handleLocationChange = (event) => {
        setSelectedLocation(event.target.value);
    };
    const fillLocationData = () => {
        // loop thorugh the zones and get the zone id array and set it to selected zone

        const ccData = data?.locations.map((item) => item.id);
        console.log(ccData);

        setSelectedLocation(ccData);
    };

    useEffect(() => {
        //  getRoles();
        dispatch(getLocations());
        fillLocationData();
    }, []);

    return (
        <>
            <MainCard title="Update Vendor">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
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
                                    // size="small"
                                    select
                                    label="Select Location"
                                    fullWidth
                                    value={selectedLocation}
                                    name="locations"
                                    onChange={(event) => handleLocationChange(event)}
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
                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Update Vendor
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default EditClient;

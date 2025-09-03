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
import { useDispatch } from 'store';
import { openSnackbar } from 'store/slices/snackbar';

// // third-party
import * as yup from 'yup';
import { useFormik } from 'formik';
import axios from '../../../utils/axios';
import { values } from 'lodash';

yup.addMethod(yup.string, 'notWhitespace', function (message) {
    return this.test('notWhitespace', message, function (value) {
        return !value || value.trim() !== '' || this.createError({ message });
    });
});
// Create the validation schema
const validationSchema = yup.object({
    name: yup.string().required('Zone name is required').notWhitespace('Zone name should not consist only of spaces'),
    // .test({
    //     name: 'unique-zone-name',
    //     test: async (value) => {
    //         try {
    //             const response = await axios.get(`/zone?name=${encodeURIComponent(value)}`);
    //             return !response.data.exists;
    //         } catch (error) {
    //             console.error('Error checking zone uniqueness:', error);
    //             return false;
    //         }
    //     },
    //     message: 'Zone with this name already exists',
    //     promise: true
    // }),
    zone: yup.string().required('Zone is required'),
    address: yup.string().required('Location Address is required').notWhitespace('Location address should not consist only of spaces'),
    location_map: yup
        .mixed()
        .test('file-type', 'Unsupported file type. Please upload JPEG, PNG, or JPG files.', (value, { parent }) => {
            if (!value) return true; // No file provided, validation passes

            const supportedFileTypes = ['image/jpeg', 'image/png', 'image/jpg'];
            const isUpdatingMap = !!parent.isUpdatingMap; // Check if the map is being updated
            return isUpdatingMap || supportedFileTypes.includes(value.type);
        })
        .test('file-size', 'File size exceeds the limit of 2MB.', (value) => {
            if (!value) return true; // No file provided, validation passes

            const MAX_FILE_SIZE_REGISTER = 2048; // 2MB
            return value.size <= MAX_FILE_SIZE_REGISTER * 1024;
        })
});

// ==============================|| CREATE INVOICE ||============================== //

function EditZone({ edit, data }) {
    console.log('data=>', data);
    const [open, setOpen] = useState(false);

    console.log(data);

    const dispatch = useDispatch();

    const formik = useFormik({
        initialValues: {
            name: data?.name || '',
            location_map: null,
            isUpdatingMap: false
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            try {
                // Check if the zone name already exists
                const response = await axios.get(`/zone/check/${values.name}`);

                if (response.data.exists) {
                    // Zone name already exists, show an error
                    dispatch(
                        openSnackbar({
                            open: true,
                            message: 'Zone name already exists. Please choose a different name.',
                            variant: 'alert',
                            alert: {
                                color: 'error'
                            },
                            transition: 'SlideLeft',
                            close: true
                        })
                    );
                } else {
                    // Zone name is unique, proceed with the update
                    await axios.put(`/zone/${data?.id}`, {
                        name: values.name
                    });

                    resetForm();

                    dispatch(
                        openSnackbar({
                            open: true,
                            message: 'Zone updated successfully!',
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
                }
            } catch (error) {
                // Handle other errors
                dispatch(
                    openSnackbar({
                        open: true,
                        message: error?.message || 'Unable to update zone. Please try again!',
                        variant: 'alert',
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
            <MainCard title="Update Zone">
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
                                placeholder="Enter Zone Name"
                            />
                        </Grid>
                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Update Zone
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default EditZone;

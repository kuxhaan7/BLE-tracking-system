import React, { useEffect, useState, useReducer } from 'react';
import useAuth from 'hooks/useAuth';
// material-ui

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
    IconButton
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

// yup validation-schema
const validationSchema = yup.object({
    name: yup.string().required('Name is Required'),
    bletag: yup.string().required('Mac Address is Required'),
    location: yup.string().required('Location is Required')
});
// ==============================|| CREATE LANE ||============================== //

function CreateProduct({ create }) {
    const dispatch = useDispatch();
    // const [open, setOpen] = useState(false);
    const { locations } = useSelector((state) => state.location);

    const formik = useFormik({
        initialValues: {
            name: '',
            sku: '',
            location: '',
            bletag: ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            // if (values) {
            //     setOpen(true);
            // }
            try {
                await axios.post('/product/product', {
                    name: values.name,
                    sku: values.sku,
                    location: values.location,
                    bletag: values.bletag
                });
                console.log('sending');
                create();
                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'Product Created successfully !',
                        variant: 'alert',
                        alert: {
                            color: 'success'
                        },
                        transition: 'SlideLeft',
                        close: true
                    })
                );
            } catch (error) {
                dispatch(
                    openSnackbar({
                        open: true,
                        message: error.response.data.message,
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
        //  getRoles();
        dispatch(getLocations());
    }, []);

    return (
        <>
            <MainCard title="Create Product">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Product Name</InputLabel>
                            <TextField
                                fullWidth
                                id="name"
                                name="name"
                                value={formik.values.name}
                                onBlur={formik.handleBlur}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                                onChange={formik.handleChange}
                                placeholder="Enter Product Name"
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Stack>
                                <InputLabel required>Select Location</InputLabel>
                                <Select
                                    id="location"
                                    name="location"
                                    label="Select Location"
                                    defaultValue="Select Location"
                                    value={formik.values.location || 'Select Location'}
                                    onChange={formik.handleChange}
                                >
                                    <MenuItem value="Select Location" selected disabled>
                                        Select Location
                                    </MenuItem>
                                    {locations.map((item) => (
                                        <MenuItem key={item.id} value={item.id}>
                                            {item.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                                {formik.errors.location && <FormHelperText error>{formik.errors.location}</FormHelperText>}
                            </Stack>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>SKU </InputLabel>
                            <TextField
                                fullWidth
                                id="sku"
                                name="sku"
                                value={formik.values.sku}
                                onBlur={formik.handleBlur}
                                error={formik.touched.sku && Boolean(formik.errors.sku)}
                                helperText={formik.touched.address && formik.errors.sku}
                                onChange={formik.handleChange}
                                placeholder="Enter SKU"
                            />
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Tag Number </InputLabel>
                            <TextField
                                fullWidth
                                id="bletag"
                                name="bletag"
                                value={formik.values.bletag}
                                onBlur={formik.handleBlur}
                                error={formik.touched.bletag && Boolean(formik.errors.bletag)}
                                helperText={formik.touched.address && formik.errors.bletag}
                                onChange={formik.handleChange}
                                placeholder="Enter Tag Number"
                            />
                        </Grid>

                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Add Product
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default CreateProduct;

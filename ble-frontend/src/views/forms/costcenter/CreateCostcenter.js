import React, { useEffect, useState, useReducer } from 'react';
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
    TextField
} from '@mui/material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import '@mui/lab';

// project imports
import { gridSpacing } from 'store/constant';
import InputLabel from 'ui-component/extended/Form/InputLabel';
import MainCard from 'ui-component/cards/MainCard';

import { openSnackbar } from 'store/slices/snackbar';
import { useDispatch, useSelector } from 'store';
import { getZones } from 'store/slices/zone';
// // third-party
import * as yup from 'yup';
import { useFormik } from 'formik';

import axios from '../../../utils/axios';

// yup validation-schema
const validationSchema = yup.object({
    name: yup.string().required('Name is Required')
});
// ==============================|| CREATE LANE ||============================== //

function CreateCostcenter({ create }) {
    const dispatch = useDispatch();
    // const [open, setOpen] = useState(false);
    const { zones } = useSelector((state) => state.zone);
    const formik = useFormik({
        initialValues: {
            name: '',
            zone: ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            // if (values) {
            //     setOpen(true);
            // }
            try {
                await axios.post('/costcenter/costcenter', {
                    name: values.name,
                    zone: values.zone
                });
                console.log('sending');
                create();
                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'Cost center Created successfully !',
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
        dispatch(getZones());
    }, []);

    return (
        <>
            <MainCard title="Create Cost Center">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Cost Center Name</InputLabel>
                            <TextField
                                fullWidth
                                id="name"
                                name="name"
                                value={formik.values.name}
                                onBlur={formik.handleBlur}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                                onChange={formik.handleChange}
                                placeholder="Enter Costcenter Name"
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Select Zone</InputLabel>
                                <Select
                                    id="zone"
                                    name="zone"
                                    label="Select Zone"
                                    defaultValue="Select Zone"
                                    value={formik.values.zone || 'Select Zone'}
                                    onChange={formik.handleChange}
                                >
                                    <MenuItem value="Select Zone" selected disabled>
                                        Select Zone
                                    </MenuItem>
                                    {zones.map((item) => (
                                        <MenuItem key={item.id} value={item.id}>
                                            {item.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                                {formik.errors.zones && <FormHelperText error>{formik.errors.zones}</FormHelperText>}
                            </Stack>
                        </Grid>
                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Add Cost Center
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default CreateCostcenter;

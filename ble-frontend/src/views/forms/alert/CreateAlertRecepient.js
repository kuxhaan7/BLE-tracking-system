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
import { getAlertCategory } from 'store/slices/alerts';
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
const validationSchema = yup.object({
    name: yup
        .string()
        .min(3)
        .max(30)
        .matches(/^[A-Za-z\s]+$/, 'User Name can only contain letters')
        .required('User Name is Required')
        .notWhitespace('User Name should not consist of only spaces'),
    email: yup.string().required('Email is required').email('Enter a valid email')
});
// ==============================|| CREATE LANE ||============================== //

function CreateAlertRecepient({ create }) {
    const dispatch = useDispatch();
    // const [open, setOpen] = useState(false);
    const { clients } = useSelector((state) => state.client);
    const formik = useFormik({
        initialValues: {
            name: '',
            email: '',
            phone: '',
            email_notification: 'YES',
            sms_notification: 'YES'
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            // if (values) {
            //     setOpen(true);
            // }
            try {
                await axios.post('/alerts/alertrecepient', {
                    name: values.name,
                    email: values.email,
                    phone: values.phone,
                    email_notification: values.email_notification,
                    sms_notification: values.sms_notification
                });
                console.log('sending');
                create();
                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'Alert Created successfully !',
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
        //  dispatch(getAlertCategory());
    }, []);

    return (
        <>
            <MainCard title="Create Alert Recepient">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Recepient Name</InputLabel>
                            <TextField
                                fullWidth
                                id="name"
                                name="name"
                                value={formik.values.name}
                                onBlur={formik.handleBlur}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                                onChange={formik.handleChange}
                                placeholder="Enter Alert Category Name"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Recepient Email</InputLabel>
                            <TextField
                                fullWidth
                                id="email"
                                name="email"
                                type="email"
                                value={formik.values.email}
                                onBlur={formik.handleBlur}
                                error={formik.touched.email && Boolean(formik.errors.email)}
                                helperText={formik.touched.email && formik.errors.email}
                                onChange={formik.handleChange}
                                placeholder="Enter  Email"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Recepient Phone</InputLabel>
                            <TextField
                                fullWidth
                                id="phone"
                                name="phone"
                                type="number"
                                pattern="[0-9]{3}-[0-9]{2}-[0-9]{3}"
                                value={formik.values.phone}
                                onBlur={formik.handleBlur}
                                error={formik.touched.phone && Boolean(formik.errors.phone)}
                                helperText={formik.touched.phone && formik.errors.phone}
                                onChange={formik.handleChange}
                                placeholder="Enter  Phone"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <InputLabel>Email Notification </InputLabel>
                            <Select
                                fullWidth
                                id="email_notification"
                                name="email_notification"
                                value={formik.values.email_notification}
                                onBlur={formik.handleBlur}
                                error={formik.touched.email_notification && Boolean(formik.errors.email_notification)}
                                helperText={formik.touched.email_notification && formik.errors.email_notification}
                                onChange={formik.handleChange}
                                placeholder="Select Email Notification"
                            >
                                <MenuItem value="YES">Yes</MenuItem>
                                <MenuItem value="NO">No</MenuItem>
                            </Select>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <InputLabel>SMS Notification </InputLabel>
                            <Select
                                fullWidth
                                id="sms_notification"
                                name="sms_notification"
                                value={formik.values.sms_notification}
                                onBlur={formik.handleBlur}
                                error={formik.touched.sms_notification && Boolean(formik.errors.sms_notification)}
                                helperText={formik.touched.sms_notification && formik.errors.sms_notification}
                                onChange={formik.handleChange}
                                placeholder="Select SMS Notification"
                            >
                                <MenuItem value="YES">Yes</MenuItem>
                                <MenuItem value="NO">No</MenuItem>
                            </Select>
                        </Grid>

                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Add Recepient
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default CreateAlertRecepient;

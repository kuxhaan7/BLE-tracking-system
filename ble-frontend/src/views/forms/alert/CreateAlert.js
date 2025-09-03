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
import { getClients } from 'store/slices/clients';
import { getAlertCategory } from 'store/slices/alerts';
// // third-party
import * as yup from 'yup';
import { useFormik } from 'formik';

import axios from '../../../utils/axios';

// yup validation-schema
const validationSchema = yup.object({
    name: yup.string().required('Name is Required')
});
// ==============================|| CREATE LANE ||============================== //

function CreateAlert({ create }) {
    const dispatch = useDispatch();
    // const [open, setOpen] = useState(false);
    const { alertcategory } = useSelector((state) => state.alert);
    const formik = useFormik({
        initialValues: {
            name: '',
            push_notification: '',
            email_notification: '',
            sms_notification: '',
            alertcategory: ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            // if (values) {
            //     setOpen(true);
            // }
            try {
                await axios.post('/alerts/alerts', {
                    name: values.name,
                    push_notification: values.push_notification,
                    email_notification: values.email_notification,
                    sms_notification: values.sms_notification,
                    alertcategory: values.alertcategory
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
        dispatch(getClients());
        // dispatch(getAlertCategory());
    }, []);

    return (
        <>
            <MainCard title="Create Alert">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Alert Name</InputLabel>
                            <TextField
                                fullWidth
                                id="name"
                                name="name"
                                value={formik.values.name}
                                onBlur={formik.handleBlur}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                                onChange={formik.handleChange}
                                placeholder="Enter Alert Name"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Stack>
                                <InputLabel required>ALERT CATEGORY</InputLabel>
                                <Select
                                    id="alertcategory"
                                    name="alertcategory"
                                    label="Select ALERT CATEGORY"
                                    defaultValue="Select ALERT CATEGORY"
                                    value={formik.values.alertcategory}
                                    onChange={(event) => {
                                        formik.setFieldValue('alertcategory', event.target.value);
                                    }}
                                >
                                    <MenuItem value="" selected disabled>
                                        Select ALERT CATEGORY
                                    </MenuItem>
                                    {alertcategory.map((item) => (
                                        <MenuItem key={item.id} value={item.id}>
                                            {item.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                                {formik.errors.alertcategory && <FormHelperText error>{formik.errors.alertcategory}</FormHelperText>}
                            </Stack>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <InputLabel required>Push Notification</InputLabel>
                            <TextField
                                fullWidth
                                id="push_notification"
                                name="push_notification"
                                value={formik.values.push_notification}
                                onBlur={formik.handleBlur}
                                error={formik.touched.push_notification && Boolean(formik.errors.push_notification)}
                                helperText={formik.touched.push_notification && formik.errors.push_notification}
                                onChange={formik.handleChange}
                                placeholder="Enter Push Notification"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <InputLabel required>Email Notification</InputLabel>
                            <TextField
                                fullWidth
                                id="email_notification"
                                name="email_notification"
                                value={formik.values.email_notification}
                                onBlur={formik.handleBlur}
                                error={formik.touched.email_notification && Boolean(formik.errors.email_notification)}
                                helperText={formik.touched.email_notification && formik.errors.email_notification}
                                onChange={formik.handleChange}
                                placeholder="Enter Email Notification"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <InputLabel required>SMS Notification</InputLabel>
                            <TextField
                                fullWidth
                                id="sms_notification"
                                name="sms_notification"
                                value={formik.values.sms_notification}
                                onBlur={formik.handleBlur}
                                error={formik.touched.sms_notification && Boolean(formik.errors.sms_notification)}
                                helperText={formik.touched.sms_notification && formik.errors.sms_notification}
                                onChange={formik.handleChange}
                                placeholder="Enter SMS Notification"
                            />
                        </Grid>

                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Add Alert
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default CreateAlert;

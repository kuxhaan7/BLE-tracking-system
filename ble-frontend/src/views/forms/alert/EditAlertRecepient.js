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
import { getAlertCategory } from 'store/slices/alerts';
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
// yup validation-schema
const validationSchema = yup.object({
    name: yup
        .string()
        .min(3)
        .max(30)
        .matches(/^[A-Za-z\s]+$/, 'User Name can only contain letters')
        .required('User Name is Required')
        .notWhitespace('User name can not consist of only spaces'),
    email: yup.string().required('Recipient Email is required'),
    phone: yup
        .string()
        .required('Phone number is required')
        .test('positiveIntegerTest', 'Phone number should be a valid positive integer alphabets are not allowed !', (value) => {
            if (!value) return true;
            let parsedValue;
            try {
                parsedValue = parseInt(value, 10);
            } catch (error) {
                return true;
            }
            return !Number.isNaN(parsedValue) && parsedValue > 0;
        })
        .test('integerTest', 'Phone number should start with 6,7,8,9 and must have a length of 10 digits !', (value) => {
            if (!value) return true;
            return /^[6-9][0-9]{9}$/.test(value);
        })
});
// ==============================|| CREATE INVOICE ||============================== //

function EditAlertRecepient({ editRecepient, data }) {
    console.log('data=>', data);
    const [open, setOpen] = useState(false);
    const { clients } = useSelector((state) => state.client);
    console.log(data);

    const dispatch = useDispatch();

    const formik = useFormik({
        initialValues: {
            name: data?.name || '',
            email: data?.email || '',
            phone: data?.phone || '',
            email_notification: data?.email_notification || '',
            sms_notification: data?.sms_notification || ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            try {
                //  values.client = selectedClient;
                await axios.put(`/alerts/alertrecepient/${data?.id}`, {
                    name: values.name,
                    email: values.email,
                    phone: values.phone,
                    email_notification: values.email_notification,
                    sms_notification: values.sms_notification
                });
                resetForm();
                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'Alert Category updated successfully !',
                        variant: 'alert',
                        alert: {
                            color: 'success'
                        },
                        transition: 'SlideLeft',
                        close: true
                    })
                );
                editRecepient();
                if (values) {
                    setOpen(true);
                }
            } catch (error) {
                dispatch(
                    openSnackbar({
                        open: true,
                        message: error?.message || 'unable to update Alert, please try again !',
                        variant: 'alert',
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
            <MainCard title="Update Recepient">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Client name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>recepient Name</InputLabel>
                            <TextField
                                fullWidth
                                id="name"
                                name="name"
                                value={formik.values.name}
                                onBlur={formik.handleBlur}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                                onChange={formik.handleChange}
                                placeholder="Enter Recepient Name"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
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
                                placeholder="Enter Email"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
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
                                placeholder="Enter Phone"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <InputLabel required>Email Notification</InputLabel>
                            <Select
                                fullWidth
                                id="email_notification"
                                name="email_notification"
                                value={formik.values.email_notification}
                                onBlur={formik.handleBlur}
                                error={formik.touched.email_notification && Boolean(formik.errors.email_notification)}
                                helperText={formik.touched.email_notification && formik.errors.email_notification}
                                onChange={formik.handleChange}
                                placeholder="Enter Email Notification"
                            >
                                <MenuItem value="YES">Yes</MenuItem>
                                <MenuItem value="NO">No</MenuItem>
                            </Select>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <InputLabel required>SMS Notification</InputLabel>
                            <Select
                                fullWidth
                                id="sms_notification"
                                name="sms_notification"
                                value={formik.values.sms_notification}
                                onBlur={formik.handleBlur}
                                error={formik.touched.sms_notification && Boolean(formik.errors.sms_notification)}
                                helperText={formik.touched.sms_notification && formik.errors.sms_notification}
                                onChange={formik.handleChange}
                                placeholder="Enter SMS Notification"
                            >
                                <MenuItem value="YES">Yes</MenuItem>
                                <MenuItem value="NO">No</MenuItem>
                            </Select>
                        </Grid>

                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Update Alert Category
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default EditAlertRecepient;

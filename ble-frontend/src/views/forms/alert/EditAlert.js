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
import { getClients } from 'store/slices/clients';
// // third-party
import * as yup from 'yup';
import { useFormik } from 'formik';
import axios from '../../../utils/axios';
import { values } from 'lodash';

// yup validation-schema
const validationSchema = yup.object({
    name: yup.string().required('name is required')
});
// ==============================|| CREATE INVOICE ||============================== //

function EditAlert({ edit, data }) {
    console.log('data=>', data);
    const [open, setOpen] = useState(false);
    const { clients } = useSelector((state) => state.client);
    const { alertcategory } = useSelector((state) => state.alert);
    console.log(data);

    const dispatch = useDispatch();

    const formik = useFormik({
        initialValues: {
            name: data?.name || '',
            push_notification: data?.push_notification || '',
            email_notification: data?.email_notification || '',
            sms_notification: data?.sms_notification || '',
            alertcategory: data?.alertcategory?.id || ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            try {
                //  values.client = selectedClient;
                await axios.put(`/alerts/${data?.id}`, {
                    name: values.name,
                    push_notification: values.push_notification,
                    email_notification: values.email_notification,
                    sms_notification: values.sms_notification,
                    alertcategory: values.alertcategory
                });
                resetForm();
                dispatch(
                    openSnackbar({
                        open: true,
                        message: ' Updated successfully !',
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
        dispatch(getClients());
    }, []);

    return (
        <>
            <MainCard title="Update Alert">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Client name" value="" fullWidth autoComplete="given-name" /> */}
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
                                Update Alert
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default EditAlert;

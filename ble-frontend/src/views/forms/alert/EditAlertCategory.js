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

const validationSchema = yup.object({
    name: yup
        .string()
        .min(3, 'Name must be at least 3 characters long')
        .max(30, 'Name must be a maximum of 30 characters')
        .matches(/^[A-Za-z\s]+$/, 'Name can only contain letters and spaces')
        .required('Name is required')
        .notWhitespace('User name should not consist of only spaces') // Apply the custom 'notWhitespace' method
});

// ==============================|| CREATE INVOICE ||============================== //

function EditAlertCategory({ editCategory, data }) {
    console.log('data=>', data);
    const [open, setOpen] = useState(false);
    const { clients } = useSelector((state) => state.client);
    console.log(data);

    const dispatch = useDispatch();

    const formik = useFormik({
        initialValues: {
            name: data?.name || ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            try {
                //  values.client = selectedClient;
                await axios.put(`/alerts/alertcategory/${data?.id}`, {
                    name: values.name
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
                editCategory();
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
            <MainCard title="Update Alert">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Client name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Alert Category Name</InputLabel>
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

export default EditAlertCategory;

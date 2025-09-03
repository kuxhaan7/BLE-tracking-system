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
// yup validation-schema
const validationSchema = yup.object({
    name: yup
        .string()
        .required('Department name is required')
        .notWhitespace('Department name should not consist only of spaces')
        // .matches(/^[a-zA-Z]+$/, 'Department name should only contain alphabets')
        // .matches(/^[A-Z][a-z]*$/, 'Department name should start with an uppercase letter and followed by lowercase letters')

        .test({
            name: 'unique-username',
            test: async (value) => {
                try {
                    const response = await axios.get(`/department?username=${encodeURIComponent(value)}`);
                    return !response.data.exists;
                } catch (error) {
                    console.error('Error checking username uniqueness:', error);
                    // Handle the error gracefully, you might want to return false or throw an error depending on your use case.
                    return false;
                }
            },
            message: 'User with this username already exists',
            promise: true
        })
});
// ==============================|| CREATE INVOICE ||============================== //

function EditDepartment({ edit, data }) {
    console.log('data=>', data);
    const [open, setOpen] = useState(false);

    console.log(data);

    const dispatch = useDispatch();

    const formik = useFormik({
        initialValues: {
            name: data?.name || ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            try {
                await axios.put(`/department/${data?.id}`, {
                    name: values.name
                });
                resetForm();
                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'department updated successfully !',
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
                        message: error?.message || 'unable to update department, please try again !',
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
            <MainCard title="Update Department">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Department name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Department Name</InputLabel>
                            <TextField
                                fullWidth
                                id="name"
                                name="name"
                                value={formik.values.name}
                                onBlur={formik.handleBlur}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                                onChange={formik.handleChange}
                                placeholder="Enter Department Name"
                            />
                        </Grid>
                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Update Department
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default EditDepartment;

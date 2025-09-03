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

function EditBrand({ edit, data }) {
    console.log('data=>', data);
    const [open, setOpen] = useState(false);
    const { clients } = useSelector((state) => state.client);
    console.log(data);

    const dispatch = useDispatch();

    const formik = useFormik({
        initialValues: {
            name: data?.name || '',
            client: data?.client.id || ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            try {
                //  values.client = selectedClient;
                await axios.put(`/brands/${data?.id}`, {
                    name: values.name,
                    client: values.client
                });
                resetForm();
                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'Costcenter updated successfully !',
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
                        message: error?.message || 'unable to update Brand, please try again !',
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
            <MainCard title="Update Brand">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Client name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Brand Name</InputLabel>
                            <TextField
                                fullWidth
                                id="name"
                                name="name"
                                value={formik.values.name}
                                onBlur={formik.handleBlur}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                                onChange={formik.handleChange}
                                placeholder="Enter Brand Name"
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Select Client</InputLabel>
                                <Select
                                    id="client"
                                    name="client"
                                    label="Select Client"
                                    defaultValue="Select Client"
                                    value={formik.values.client || 'Select Client'}
                                    onChange={formik.handleChange}
                                >
                                    <MenuItem value="Select Client" selected disabled>
                                        Select Client
                                    </MenuItem>
                                    {clients.map((item) => (
                                        <MenuItem key={item.id} value={item.id}>
                                            {item.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                                {formik.errors.client && <FormHelperText error>{formik.errors.client}</FormHelperText>}
                            </Stack>
                        </Grid>
                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Update Brand
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default EditBrand;

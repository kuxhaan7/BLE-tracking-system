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
import { getZones } from 'store/slices/zone';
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

function EditCostcenter({ edit, data }) {
    console.log('data=>', data);
    const [open, setOpen] = useState(false);
    const { zones } = useSelector((state) => state.zone);
    console.log(data);

    const dispatch = useDispatch();

    const formik = useFormik({
        initialValues: {
            name: data?.name || '',
            zone: data?.zone.id || ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            try {
                await axios.put(`/costcenter/${data?.id}`, {
                    name: values.name,
                    zone: values.zone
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
                        message: error?.message || 'unable to update Cost Center, please try again !',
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
        dispatch(getZones());
    }, []);

    return (
        <>
            <MainCard title="Update Cost Center">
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
                                placeholder="Enter Cost Center Name"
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
                                {formik.errors.zone && <FormHelperText error>{formik.errors.zone}</FormHelperText>}
                            </Stack>
                        </Grid>
                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Update Cost Center
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default EditCostcenter;

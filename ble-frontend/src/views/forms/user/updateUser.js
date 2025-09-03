import { useEffect, useState } from 'react';
// material-ui
import { Button, FormHelperText, Grid, MenuItem, Select, Typography, Stack, TextField } from '@mui/material';
import '@mui/lab';

// project imports
import { gridSpacing } from 'store/constant';
import InputLabel from 'ui-component/extended/Form/InputLabel';
import MainCard from 'ui-component/cards/MainCard';
import { openSnackbar } from 'store/slices/snackbar';

// // third-party
import * as yup from 'yup';

import { useFormik } from 'formik';

import axios from 'utils/axios';
import { useDispatch, useSelector } from 'store';

import { getZones } from 'store/slices/zone';
import { getLocations } from 'store/slices/location';
import { getClients } from 'store/slices/clients';

import { getBlereaders } from 'store/slices/blereader';

// Custom method to check for whitespace only strings
yup.addMethod(yup.string, 'notWhitespace', function (message) {
    return this.test('not-whitespace', message, function (value) {
        const { path, createError } = this;
        return (value && value.trim().length > 0) || createError({ path, message });
    });
});
// yup validation-schema
const validationSchema = yup.object({
    name: yup
        .string()
        .min(3, 'Name must be at least 3 characters')
        .max(30, 'Name must be at most 30 characters')
        .matches(/^[A-Za-z\s]+$/, 'Name can only contain letters')
        .notWhitespace('Name should not consist only of spaces')
        .required('Name is required')
        .test({
            name: 'unique-user-name',
            test: async (value) => {
                try {
                    const response = await axios.get(`/users/?name=${encodeURIComponent(value)}`);
                    return !response.data.exists;
                } catch (error) {
                    console.error('Error checking user uniqueness:', error);
                    return false;
                }
            },
            message: 'User with this name already exists'
        }),

    email: yup.string().email('Enter a valid email').required('Email is required'),

    password: yup.string().min(6, 'Password must be at least 6 characters').max(20, 'Password must be at most 20 characters'),

    confirm_password: yup
        .string()
        .oneOf([yup.ref('password')], 'Passwords do not match')
        .when('password', {
            is: (password) => password && password.length > 0,
            then: yup.string().required('Confirm Password is required')
        }),

    role: yup.string().required('Role is required'),

    zone: yup.array().required('Zone is required').min(1, 'At least one zone must be selected'),

    employee_code: yup
        .string()
        .transform((value) => value.trim())
        .min(3, 'Employee Code must be at least 3 characters')
        .max(10, 'Employee Code must be at most 10 characters')
        .notWhitespace('Employee Code should not consist only of spaces')
        .required('Employee Code is required'),

    phone: yup
        .string()
        .required('Phone Number is required')
        .test('positiveIntegerTest', 'Phone number should be a valid positive integer. Alphabets are not allowed!', (value) => {
            if (!value) return true;
            let parsedValue;
            try {
                parsedValue = parseInt(value, 10);
            } catch (error) {
                return false;
            }
            return !Number.isNaN(parsedValue) && parsedValue > 0;
        })
        .test('integerTest', 'Phone number should start with 6, 7, 8, or 9 and must have a length of 10 digits', (value) => {
            if (!value) return true;
            return /^[6-9][0-9]{9}$/.test(value);
        }),

    locations: yup.array().required('Locations are required').min(1, 'At least one location must be selected'),

    clients: yup.array().required('Clients are required').min(1, 'At least one client must be selected'),

    department: yup.string().required('Department is required'),

    restricted_access: yup.array()
});
// ==============================|| CREATE INVOICE ||============================== //

function UpdateUser({ edit, data }) {
    console.log('data received ', data);
    const dispatch = useDispatch();
    const [roles, setRoles] = useState([]);
    const { zones } = useSelector((state) => state.zone);
    const [departments, setDepartments] = useState([]);
    const { locations } = useSelector((state) => state.location);
    const { clients } = useSelector((state) => state.client);
    const { blereaders } = useSelector((state) => state.blereader);

    const formik = useFormik({
        initialValues: {
            name: data?.name || '',
            email: data?.email || '',
            password: '',
            confirm_password: '',
            role: '',
            phone: data?.phone || '',
            zone: data?.zone && data.zone.length ? data.zone.map((z) => z.id) : [],
            locations: data?.locations && data.locations.length ? data?.locations.map((loc) => loc.id) : [],
            clients: data?.clients && data.clients.length ? data?.clients.map((client) => client.id) : [],
            department: (data?.department && data?.department?.id) || '',
            restricted_access: (data?.restricted_access && data?.restricted_access.map((item) => item.id)) || 'Select Restricted Access',
            employee_code: data?.employee_code || ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            if (values) {
                try {
                    await axios.put(`/users/${data?.id}`, formik.values);
                    resetForm();
                    edit();
                    dispatch(
                        openSnackbar({
                            open: true,
                            message: 'user updated successfully !',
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
                            message: 'unable to update user, please try again !',
                            variant: 'alert',
                            transition: 'SlideLeft',
                            close: true
                        })
                    );
                }
            }
        }
    });

    const getRoles = async () => {
        const res = await axios.get('/roles');
        setRoles(res.data.data.roles);
        const role = res.data.data.roles.filter((item) => item.id === data?.role?.id);
        formik.setValues({ ...formik.values, role: role[0].id });
    };
    const getDepartments = async () => {
        const res = await axios.get('/department');
        setDepartments(res.data.data.data);
    };

    useEffect(() => {
        dispatch(getZones());
        dispatch(getBlereaders());
    }, []);

    useEffect(() => {
        getRoles();
        getDepartments();
    }, []);

    useEffect(() => {
        console.log('zone change ', formik.values.zone);
        if (formik.values.zone.length) {
            const stringData = formik.values.zone.join(',');
            dispatch(getLocations(`?zone=${stringData}`));
            formik.setFieldValue('locations', []);
        }
    }, [formik.values.zone]);

    useEffect(() => {
        console.log('locations change ', formik.values.locations);
        if (formik.values.locations.length) {
            const stringData = formik.values.locations.join(',');
            dispatch(getClients(`?locations=${stringData}`));
        }
    }, [formik.values.locations]);

    useEffect(() => {
        console.log('locations change ', formik.values.clients);
    }, [formik.values.clients]);

    return (
        <>
            <MainCard title="Update User">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Name</InputLabel>
                                <TextField
                                    fullWidth
                                    id="name"
                                    name="name"
                                    value={formik.values.name}
                                    onBlur={formik.handleBlur}
                                    error={formik.touched.setName && Boolean(formik.errors.name)}
                                    // helperText={formik.touched.name && formik.errors.name}
                                    onChange={formik.handleChange}
                                    placeholder="Enter User Name..."
                                />
                            </Stack>
                            {formik.errors.name && <FormHelperText error>{formik.errors.name}</FormHelperText>}
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Employee Code</InputLabel>
                                <TextField
                                    fullWidth
                                    id="employee_code"
                                    name="employee_code"
                                    value={formik.values.employee_code}
                                    onBlur={formik.handleBlur}
                                    onChange={formik.handleChange}
                                    placeholder="Enter Employee Code..."
                                />
                            </Stack>
                            {formik.errors.employee_code && <FormHelperText error>{formik.errors.employee_code}</FormHelperText>}
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Email</InputLabel>
                                <TextField
                                    fullWidth
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formik.values.email}
                                    onBlur={formik.handleBlur}
                                    error={formik.touched.setEmail && Boolean(formik.errors.email)}
                                    autoComplete="new-email"
                                    helperText={formik.touched.email && formik.errors.email}
                                    onChange={formik.handleChange}
                                    placeholder="Enter Your Email..."
                                />
                            </Stack>
                            {formik.errors.email && <FormHelperText error>{formik.errors.email}</FormHelperText>}
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Phone</InputLabel>
                                <TextField
                                    fullWidth
                                    id="phone"
                                    name="phone"
                                    value={formik.values.phone}
                                    onBlur={formik.handleBlur}
                                    onChange={formik.handleChange}
                                    placeholder="User phone number"
                                />
                            </Stack>
                            {formik.errors.phone && <FormHelperText error>{formik.errors.phone}</FormHelperText>}
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Change Password</InputLabel>
                                <TextField
                                    fullWidth
                                    id="password"
                                    name="password"
                                    type="password"
                                    value={formik.values.password}
                                    onBlur={formik.handleBlur}
                                    autoComplete="new-password"
                                    onChange={formik.handleChange}
                                    placeholder="new password..."
                                />
                            </Stack>
                            {formik.errors.password && <FormHelperText error>{formik.errors.password}</FormHelperText>}
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Confirm Password</InputLabel>
                                <TextField
                                    fullWidth
                                    id="confirm_password"
                                    name="confirm_password"
                                    type="password"
                                    value={formik.values.confirm_password}
                                    onBlur={formik.handleBlur}
                                    error={formik.touched.setConfirm_password && Boolean(formik.errors.confirm_password)}
                                    // helperText={formik.touched.confirm_password && formik.errors.confirm_password}
                                    onChange={formik.handleChange}
                                    placeholder="confirm new password"
                                />
                            </Stack>
                            {formik.errors.confirm_password && <FormHelperText error>{formik.errors.confirm_password}</FormHelperText>}
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <Stack>
                                <InputLabel required>Select Zone</InputLabel>
                                <TextField
                                    select
                                    label="Select Zones"
                                    fullWidth
                                    value={formik.values.zone}
                                    name="zone"
                                    onChange={formik.handleChange}
                                    SelectProps={{
                                        multiple: true,
                                        renderValue: (selected) =>
                                            selected
                                                .map((id) => {
                                                    const zone = zones.find((option) => option.id === id);
                                                    return zone ? zone.name : '';
                                                })
                                                .join(', ')
                                    }}
                                    error={formik.touched.zone && Boolean(formik.errors.zone)}
                                >
                                    {zones.map((option) => (
                                        <MenuItem key={option.id} value={option.id}>
                                            {option.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Stack>
                            {formik.errors.zone && <FormHelperText error>{formik.errors.zone}</FormHelperText>}
                        </Grid>

                        <Grid item xs={12} sm={6} md={4}>
                            <Stack>
                                <InputLabel required>Select Location</InputLabel>
                                <TextField
                                    // size="small"
                                    select
                                    label="Select Location"
                                    fullWidth
                                    value={formik.values.locations}
                                    name="locations"
                                    onChange={formik.handleChange}
                                    SelectProps={{
                                        multiple: true,
                                        renderValue: (selected) =>
                                            selected
                                                .map((id) => {
                                                    const location = locations.find((option) => option.id === id);
                                                    return location ? location.name : '';
                                                })
                                                .join(', ')
                                    }}
                                >
                                    {locations.map((option) => (
                                        <MenuItem key={option.id} value={option.id}>
                                            {option.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Stack>
                            {formik.errors.locations && <FormHelperText error>{formik.errors.locations}</FormHelperText>}
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Select Department</InputLabel>
                                <Select
                                    id="department"
                                    name="department"
                                    label="Select Department"
                                    defaultValue="Select Department"
                                    value={formik.values.department}
                                    onChange={formik.handleChange}
                                >
                                    {/* <MenuItem value="Select Department" selected disabled>
                                        Select Department
                                    </MenuItem> */}
                                    {departments.map((item) => (
                                        <MenuItem key={item.id} value={item.id}>
                                            <Typography component="span" color="primary">
                                                {item.name}
                                            </Typography>
                                        </MenuItem>
                                    ))}
                                </Select>
                                {formik.errors.department && <FormHelperText error>{formik.errors.department}</FormHelperText>}
                            </Stack>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Select Role</InputLabel>
                                <Select id="user_role" name="role" value={formik.values.role} onChange={formik.handleChange}>
                                    <MenuItem value="Select role" disabled>
                                        Select role
                                    </MenuItem>
                                    {roles.map((item) => (
                                        <MenuItem key={item.id} value={item.id}>
                                            {item.role}
                                        </MenuItem>
                                    ))}
                                </Select>
                                {formik.errors.role && <FormHelperText error>{formik.errors.role}</FormHelperText>}
                            </Stack>
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <Stack>
                                <InputLabel required>Select Vendor </InputLabel>
                                <TextField
                                    // size="small"
                                    select
                                    label="Select Vendor"
                                    fullWidth
                                    value={formik.values.clients}
                                    name="clients"
                                    onChange={formik.handleChange}
                                    SelectProps={{
                                        multiple: true,
                                        renderValue: (selected) =>
                                            selected
                                                .map((id) => {
                                                    const client = clients.find((option) => option.id === id);
                                                    return client ? client.name : '';
                                                })
                                                .join(', ')
                                    }}
                                >
                                    {clients.map((option) => (
                                        <MenuItem key={option.id} value={option.id}>
                                            {option.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Stack>

                            {formik.errors.clients && <FormHelperText error>{formik.errors.clients}</FormHelperText>}
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <Stack>
                                <InputLabel required>Restricted Access</InputLabel>
                                <TextField
                                    // size="small"
                                    select
                                    label="Restricted Access"
                                    fullWidth
                                    value={formik.values.restricted_access}
                                    name="restricted_access"
                                    onChange={formik.handleChange}
                                    SelectProps={{
                                        multiple: true,
                                        renderValue: (selected) =>
                                            selected
                                                .map((id) => {
                                                    const blereader = blereaders.find((option) => option.id === id);
                                                    return blereader ? blereader.name : '';
                                                })
                                                .join(', ')
                                    }}
                                >
                                    {blereaders.map((option) => (
                                        <MenuItem key={option.id} value={option.id}>
                                            {option.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Stack>
                            {formik.errors.restricted_access && <FormHelperText error>{formik.errors.restricted_access}</FormHelperText>}
                        </Grid>
                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Update User
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default UpdateUser;

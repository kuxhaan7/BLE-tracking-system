import { useEffect, useState } from 'react';
// material-ui
import { Button, FormHelperText, Grid, MenuItem, Select, Typography, Stack, TextField } from '@mui/material';
import '@mui/lab';

// project imports
// import AddItemPage from './AddItemPage';
import { gridSpacing } from 'store/constant';
import InputLabel from 'ui-component/extended/Form/InputLabel';
import MainCard from 'ui-component/cards/MainCard';
import { openSnackbar } from 'store/slices/snackbar';

// // third-party
import * as yup from 'yup';
// import ProductsPage from './ProductsPage';
// import TotalCard from './TotalCard';
import { useFormik } from 'formik';

import axios from 'utils/axios';
import { useDispatch, useSelector } from 'store';
import zone, { getZones } from 'store/slices/zone';
import { getLocations } from 'store/slices/location';
import { getClients } from 'store/slices/clients';
import { getBlereaders } from 'store/slices/blereader';

yup.addMethod(yup.string, 'notWhitespace', function (message) {
    return this.test('notWhitespace', message, function (value) {
        return !value || value.trim() !== '' || this.createError({ message });
    });
});
// yup validation-schema
const validationSchema = yup.object({
    name: yup
        .string()
        .min(3, 'User Name must be at least 3 characters')
        .max(30, 'User Name must be at most 30 characters')
        .matches(/^[A-Za-z\s]+$/, 'User Name can only contain letters')
        .notWhitespace('User Name name should not consist only of spaces')
        .required('User Name is Required'),
    email: yup.string().required().email('Enter a valid email').max(64),
    password: yup.string().min(6).max(20).required(),
    // eslint-disable-next-line no-undef
    confirm_password: yup.string().oneOf([yup.ref('password')], 'Passwords does not match'),
    role: yup.string().required('User Role is Required'),
    employee_code: yup
        .string()
        .min(3, 'Employee Code must be at least 3 characters')
        .max(10, 'Employee Code must be at most 10 characters')
        .notWhitespace('Employee Name name should not consist only of spaces'),
    // locations: yup.string().required('Location is Required'),
    phone: yup
        .string()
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
    // zone: yup.string().required('Hub is required')
});
// ==============================|| CREATE INVOICE ||============================== //

function CreateUser({ create }) {
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);
    const [roles, setRoles] = useState([]);
    const [departments, setDepartments] = useState([]);
    const { zones } = useSelector((state) => state.zone);
    const [selectedZone, setSelectedZone] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState([]);
    const [selectedClient, setSelectedClient] = useState([]);
    const [selectedRestrictedAccess, setSelectedRestrictedAccess] = useState([]);

    const { locations } = useSelector((state) => state.location);
    const { clients } = useSelector((state) => state.client);
    const { blereaders } = useSelector((state) => state.blereader);
    const formik = useFormik({
        initialValues: {
            name: '',
            email: '',
            password: '',
            confirm_password: '',
            role: '',
            phone: '',
            zone: '',
            locations: '',
            department: '',
            clients: '',
            employee_code: '',
            restricted_access: ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            if (values) {
                console.log(values);
                try {
                    values.zone = selectedZone;
                    values.locations = selectedLocation;
                    values.clients = selectedClient;
                    values.restricted_access = selectedRestrictedAccess;
                    setOpen(true);
                    await axios.post('/auth/register', formik.values);
                    resetForm();
                    create();
                    dispatch(
                        openSnackbar({
                            open: true,
                            message: 'User Created successfully !',
                            variant: 'alert',
                            alert: {
                                color: 'success'
                            },
                            transition: 'SlideLeft',
                            close: true
                        })
                    );
                } catch (error) {
                    console.log('error', error);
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
        }
    });

    const getRoles = async () => {
        const res = await axios.get('/roles');
        setRoles(res.data.data.roles);
    };
    const getDepartments = async () => {
        const res = await axios.get('/department');
        setDepartments(res.data.data.data);
    };
    const handleZoneChange = (event) => {
        setSelectedLocation([]);
        setSelectedZone(event.target.value);
        // formik.setFieldValue('locations', '');

        const stringData = event.target.value.map((value) => `${value}`).join(',');

        dispatch(getLocations(`?zone=${stringData}`));
    };

    const handleLocationChange = (event) => {
        setSelectedClient([]);
        setSelectedLocation(event.target.value);
        const stringData = event.target.value.map((value) => `${value}`).join(',');

        dispatch(getClients(`?locations=${stringData}`));
        dispatch(getBlereaders(`?locations=${stringData}`));
    };

    const handleClientChange = (event) => {
        setSelectedClient(event.target.value);
    };

    const handleRestrictedAccessChange = (event) => {
        setSelectedRestrictedAccess(event.target.value);
    };

    useEffect(() => {
        getRoles();
        getDepartments();
        dispatch(getZones());
        // dispatch(getBlereaders());
        // dispatch(getCostcenters());
    }, []);

    return (
        <>
            <MainCard title="Create User">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Name</InputLabel>
                                <TextField
                                    fullWidth
                                    id="name"
                                    name="name"
                                    autoComplete="new-password"
                                    value={formik.values.name}
                                    onBlur={formik.handleBlur}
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
                                    onChange={formik.handleChange}
                                    placeholder="Enter Your Email..."
                                    autoComplete="new-email"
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
                                <InputLabel required>Password</InputLabel>
                                <TextField
                                    fullWidth
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    value={formik.values.password}
                                    onBlur={formik.handleBlur}
                                    onChange={formik.handleChange}
                                    placeholder="Password..."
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
                                    onChange={formik.handleChange}
                                    placeholder="Confirm password"
                                />
                            </Stack>
                            {formik.errors.confirm_password && <FormHelperText error>{formik.errors.confirm_password}</FormHelperText>}
                        </Grid>
                        {/* <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Select Zone</InputLabel>
                                <Select
                                    id="zone"
                                    name="zone"
                                    label="Select zone"
                                    defaultValue="Select zone"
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
                        </Grid> */}
                        <Grid item xs={12} sm={6} md={4}>
                            <Stack>
                                <InputLabel required>Select Zone</InputLabel>
                                <TextField
                                    // size="small"
                                    select
                                    label="Select Zones"
                                    fullWidth
                                    value={selectedZone}
                                    name={zone}
                                    onChange={(event) => handleZoneChange(event)}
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
                                >
                                    {zones.map((option) => (
                                        <MenuItem key={option.id} value={option.id}>
                                            {option.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Stack>
                        </Grid>

                        <Grid item xs={12} sm={6} md={4}>
                            <Stack>
                                <InputLabel required>Select Location</InputLabel>
                                <TextField
                                    // size="small"
                                    select
                                    label="Select Location"
                                    fullWidth
                                    value={selectedLocation}
                                    name={locations}
                                    onChange={(event) => handleLocationChange(event)}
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
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <Stack>
                                <InputLabel required>Select Department</InputLabel>
                                <Select
                                    id="department"
                                    name="department"
                                    label="Select Department"
                                    defaultValue="Select Department"
                                    value={formik.values.department || 'Select Department'}
                                    onChange={formik.handleChange}
                                >
                                    <MenuItem value="Select Department" selected disabled>
                                        Select Department
                                    </MenuItem>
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
                                <Select
                                    id="user_role"
                                    name="role"
                                    label="Select role"
                                    defaultValue="Select role"
                                    value={formik.values.role || 'Select role'}
                                    onChange={formik.handleChange}
                                >
                                    <MenuItem value="Select role" selected disabled>
                                        Select Role
                                    </MenuItem>
                                    {roles
                                        .filter((item) => item.role !== 'VENDOR')
                                        .map((item) => (
                                            <MenuItem key={item.id} value={item.id}>
                                                <Typography component="span" color="primary">
                                                    {item.role}
                                                </Typography>
                                            </MenuItem>
                                        ))}
                                </Select>
                                {formik.errors.role && <FormHelperText error>{formik.errors.role}</FormHelperText>}
                            </Stack>
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <Stack>
                                <InputLabel required>Select Vendor</InputLabel>
                                <TextField
                                    // size="small"
                                    select
                                    label="Select Vendor"
                                    fullWidth
                                    value={selectedClient}
                                    name={clients}
                                    onChange={(event) => handleClientChange(event)}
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
                        </Grid>

                        <Grid item xs={12} sm={6} md={4}>
                            <Stack>
                                <InputLabel required>Restricted Access</InputLabel>
                                <TextField
                                    // size="small"
                                    select
                                    label="Restricted Access"
                                    fullWidth
                                    value={selectedRestrictedAccess}
                                    name={blereaders}
                                    onChange={(event) => handleRestrictedAccessChange(event)}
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
                        </Grid>
                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Add User
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default CreateUser;

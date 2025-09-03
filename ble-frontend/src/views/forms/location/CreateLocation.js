import React, { useEffect, useState, useReducer } from 'react';
import useAuth from 'hooks/useAuth';
// material-ui
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { MAX_FILE_SIZE_REGISTER } from '../../../utils/static-data';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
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
    TextField,
    IconButton
} from '@mui/material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import '@mui/lab';

// project imports
import { gridSpacing } from 'store/constant';
import InputLabel from 'ui-component/extended/Form/InputLabel';
import MainCard from 'ui-component/cards/MainCard';

import { openSnackbar } from 'store/slices/snackbar';
import { useDispatch, useSelector } from 'store';
import { getZones } from 'store/slices/zone';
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
        .required('Name is Required')
        .notWhitespace('Location name should not consist only of spaces')
        .test({
            name: 'unique-location-name',
            test: async (value) => {
                try {
                    const response = await axios.get(`/location?name=${encodeURIComponent(value)}`);
                    return !response.data.exists;
                } catch (error) {
                    console.error('Error checking location uniqueness:', error);
                    // Handle the error gracefully, you might want to return false or throw an error depending on your use case.
                    return false;
                }
            },
            message: 'Location with this name already exists',
            promise: true
        }),

    zone: yup.string().required('Zone is Required'),

    address: yup.string().required('Address is Required').notWhitespace('Location address should not consist only of spaces'),
    location_map: yup
        .mixed()
        .test('file-type', 'Unsupported file type. Please upload JPEG, PNG, or JPG files.', (value) => {
            if (!value) return true; // No file provided, validation passes

            const allowedFormats = ['image/jpeg', 'image/png', 'image/jpg'];

            // Check if the uploaded file format is allowed
            return allowedFormats.includes(value.type);
        })
        .test('file-size', 'File size exceeds the limit of 2MB.', (value) => {
            if (!value) return true; // No file provided, validation passes

            const MAX_FILE_SIZE_REGISTER = 2048; // 2MB
            return value.size <= MAX_FILE_SIZE_REGISTER * 1024;
        })
});

// ==============================|| CREATE LANE ||============================== //

function CreateLocation({ create }) {
    const dispatch = useDispatch();
    const { zones } = useSelector((state) => state.zone);
    const [mapPreview, setMapPreview] = useState(null);
    const [selectedZone, setSelectedZone] = useState('');

    const formik = useFormik({
        initialValues: {
            name: '',
            zone: '',
            address: '',
            location_map: null
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            // if (values) {
            //     setOpen(true);
            // }
            if (!values.location_map) {
                // Show error message if location_map is not selected
                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'Please select a location map.',
                        variant: 'alert',
                        alert: {
                            color: 'error'
                        },
                        transition: 'SlideLeft',
                        close: true
                    })
                );
                return;
            }

            try {
                const formData = new FormData();
                formData.append('name', values.name);
                formData.append('zone', values.zone);
                formData.append('address', values.address);
                formData.append('location_map', values.location_map);

                // const zoneResponse = await axios.get(`/zone${encodeURIComponent(values.zone)}`);
                // const isZoneDisabled = zoneResponse.data.isDisabled;

                // if (isZoneDisabled) {
                //     formData.append('isDisabled', true);
                // }

                await axios.post('/location/location', formData, { 'Content-Type': 'multipart/form-data' });
                console.log('sending');
                create();
                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'Location Created successfully !',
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
        dispatch(getZones());
    }, []);

    const handleFileRemove = () => {
        setMapPreview('');
    };

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };
    return (
        <>
            <MainCard title="Create Location">
                <form onSubmit={formik.handleSubmit}>
                    <Grid container spacing={gridSpacing}>
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Location Name</InputLabel>
                            <TextField
                                fullWidth
                                id="name"
                                name="name"
                                value={formik.values.name}
                                onBlur={formik.handleBlur}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                helperText={formik.touched.name && formik.errors.name}
                                onChange={formik.handleChange}
                                placeholder="Enter Loation Name"
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Stack>
                                <InputLabel required>Select Zone</InputLabel>
                                <Select
                                    id="zone"
                                    name="zone"
                                    label="Select Zone"
                                    defaultValue="Select Zone"
                                    value={formik.values.zone || 'Select Zone'}
                                    onChange={(event) => {
                                        const selectedZoneId = event.target.value;
                                        setSelectedZone(selectedZoneId);
                                        formik.handleChange(event);
                                    }}
                                >
                                    {' '}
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
                        <Grid item xs={12} sm={6}>
                            {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                            <InputLabel required>Location Address</InputLabel>
                            <TextField
                                fullWidth
                                id="address"
                                name="address"
                                value={formik.values.address}
                                onBlur={formik.handleBlur}
                                error={formik.touched.address && Boolean(formik.errors.address)}
                                helperText={formik.touched.address && formik.errors.address}
                                onChange={formik.handleChange}
                                placeholder="Enter Location Address"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <InputLabel required>Location Map</InputLabel>
                            <TextField
                                fullWidth
                                label="Upload Location Map"
                                name="location_map"
                                size="medium"
                                onBlur={formik.handleBlur}
                                type="file"
                                accept="image/jpeg, image/png , image/jpg"
                                // onChange={handleChange}
                                // value={values.aadhar}
                                InputLabelProps={{ shrink: true }}
                                variant="outlined"
                                error={formik.touched.location_map && Boolean(formik.errors.location_map)}
                                helperText={formik.touched.location_map && (formik.errors.location_map || '')}
                                style={{ marginBottom: '10px' }}
                                onChange={(event) => {
                                    const file = event.currentTarget.files[0];
                                    if (file && file.size < MAX_FILE_SIZE_REGISTER * 1024) {
                                        // Valid image file
                                        formik.setFieldValue('location_map', file);
                                        setMapPreview(URL.createObjectURL(file));
                                        // setGSTPreview(URL.createObjectURL(file));
                                    } else {
                                        // Invalid file type
                                        event.target.value = '';

                                        formik.setFieldValue('location_map', null);
                                        setMapPreview(null);
                                        let errorMsg = 'Please select a valid file type (JPEG, PNG, JPG)';
                                        if (file.size > MAX_FILE_SIZE_REGISTER * 1024) errorMsg = 'Please select a file below 2MB in size';
                                        // Show error message or perform any other action
                                        dispatch(
                                            openSnackbar({
                                                open: true,
                                                message: errorMsg,
                                                variant: 'alert',
                                                alert: {
                                                    color: 'error'
                                                },
                                                close: false
                                            })
                                        );
                                    }
                                }}
                            />
                            {mapPreview && (
                                <Grid item xs={12} sm={12} md={12} sx={{ height: '400px', overflowX: 'auto', position: 'relative' }}>
                                    <IconButton
                                        aria-label="toggle remove doc/image"
                                        onClick={() => {
                                            handleFileRemove();
                                            formik.setFieldValue('location_map', null);
                                        }}
                                        onMouseDown={handleMouseDownPassword}
                                        edge="end"
                                        sx={{
                                            position: 'absolute!important',
                                            top: '16px',
                                            right: '16px',
                                            zIndex: '999',
                                            backgroundColor: 'error.dark',
                                            padding: '4px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <HighlightOffIcon />
                                    </IconButton>
                                    <img
                                        src={mapPreview}
                                        alt="Map Preview"
                                        style={{
                                            width: '100%',
                                            marginTop: '10px',
                                            height: 'auto',
                                            // justifyContent: 'center',
                                            alignItems: 'center'
                                        }}
                                    />
                                </Grid>
                            )}
                        </Grid>
                        <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                            <Button variant="contained" type="submit">
                                Add Location
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MainCard>
        </>
    );
}

export default CreateLocation;

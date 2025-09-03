import React, { useEffect, useState, useReducer, useRef } from 'react';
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
import WareHouseMap from 'assets/images/warehousemap/TauruMapAllemp.png';

import WareHouseMap1 from 'assets/images/warehousemap/floorplan.webp';
import WareHouseMapMarker from 'assets/images/warehousemap/bluemarker.jpeg';
// project imports
import { gridSpacing } from 'store/constant';
import InputLabel from 'ui-component/extended/Form/InputLabel';
import MainCard from 'ui-component/cards/MainCard';

import { openSnackbar } from 'store/slices/snackbar';
import { useDispatch, useSelector } from 'store';
import { getLocations } from 'store/slices/location';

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
const Canvas = React.memo(({ mapImg, lastLocation, locationSetter, receiverData }) => {
    console.log('receiverData ---------------', receiverData);
    const canvasRef = useRef();

    function convertToCartesian(img, ctx) {
        const coords = [];

        for (let y = 0; y < img.height; y += 1) {
            for (let x = 0; x < img.width; x += 1) {
                const pixelData = ctx.getImageData(x, y, 1, 1).data;
                const cartesianX = x;
                const cartesianY = img.height - y - 1;

                // console.log(`Color at (${x}, ${y}): ${pixelData}`);
                coords.push({ x: cartesianX, y: cartesianY, color: pixelData });
            }
        }

        return coords;
    }

    useEffect(() => {
        console.log('useEffect re render');

        const canvas = canvasRef.current;
        const markerImg = new Image();
        markerImg.src = WareHouseMapMarker;
        // if (imgSet) changeImage();

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        console.log('canvas ', canvas);
        let coordinates = [];

        const drawImageAtCoordinate = (x, y) => {
            ctx.drawImage(markerImg, x - markerImg.width / 2, y - markerImg.height / 2);
        };
        console.log(mapImg);

        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = mapImg;
        img.onload = function () {
            canvas.height = img.height;
            canvas.width = img.width;
            console.log({ width: img.width, height: img.height });
            ctx.drawImage(img, 0, 0);

            coordinates = convertToCartesian(img, ctx);
            receiverData.map((item) => drawImageAtCoordinate(item.position?.x, item.position?.y));
            console.log('lastLocation re', lastLocation);
            // drawImageAtCoordinate(109, 184);
            // drawImageAtCoordinate(388, 54);
        };

        const handleCanvasClick = (event) => {
            const rect = canvas.getBoundingClientRect();
            const clickX = event.clientX - rect.left;
            const clickY = event.clientY - rect.top;

            const clickedCoordinate = coordinates.find((coord) => coord.x === Math.floor(clickX) && coord.y === Math.floor(clickY));
            console.log(clickedCoordinate);
            if (clickedCoordinate) {
                ctx.drawImage(markerImg, clickedCoordinate.x - markerImg.width / 2, clickedCoordinate.y - markerImg.height / 2);
                console.log(
                    `Clicked at (${clickedCoordinate.x}, ${clickedCoordinate.y}) - RGB(${clickedCoordinate.color[0]}, ${clickedCoordinate.color[1]}, ${clickedCoordinate.color[2]})`
                );
                const position = `${clickedCoordinate.x},${clickedCoordinate.y}`;
                locationSetter(position);
            }
        };

        canvas.addEventListener('dblclick', handleCanvasClick);

        console.log('img ', img);

        // handleImage();
    }, [mapImg, receiverData]);
    return <canvas key={Math.random() * 1000000} ref={canvasRef} style={{ border: '1px solid black' }} />;
});

function EditBlereader({ edit, data }) {
    console.log('data-------------------', data);
    // convert data.postion object to comma seperated string
    const dispatch = useDispatch();
    // const [open, setOpen] = useState(false);
    const { locations } = useSelector((state) => state.location);

    const { alertcategory } = useSelector((state) => state.alert);
    // const { locationmaps } = useSelector((state) => state.locationmap);
    const [selectedLocation, setSelectedLocation] = useState('');
    const [selectedPosition, setSelectedPosition] = useState('');
    const [restricted, setRestricted] = useState(false);

    const [receiverData, setReceiverData] = useState([]);
    const [tagsData, setTagsData] = useState([]);
    const [loc, setLoc] = useState('Tauru');
    const [mapImg, setMapImg] = useState('');

    const formik = useFormik({
        initialValues: {
            name: data?.name || '',
            location: data?.location.id || '',
            number: data?.number || '',
            position: '',
            accesslevel: data?.accesslevel || '',
            alertcategory: data?.alertcategory?.id || ''
        },
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            // if (values) {
            //     setOpen(true);
            // }
            try {
                values.location = selectedLocation;
                await axios.put(`/blereader/${data?.id}`, {
                    name: values.name,
                    location: values.location,
                    number: values.number,
                    position: selectedPosition,
                    accesslevel: values.accesslevel,
                    alertcategory: values.alertcategory
                });
                console.log('sending');
                edit();
                dispatch(
                    openSnackbar({
                        open: true,
                        message: 'BLE Reader Created successfully !',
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

    const handleAddReciever = (position) => {};
    async function getRouters(location) {
        const response = await axios.get(`/blereader/getRouters?location=${location}`);
        console.log(response.data.data);
        setReceiverData(response.data.data);
    }

    async function getBleTags(location) {
        const response = await axios.get(`/bletag/getTagPositions?location=${location}`);
        console.log('tagsssssss', response.data.data);
        setTagsData(response.data.data);
    }

    async function getLocationImage(queryString) {
        const response = await axios.get(`/location/getlocationMap?id=${queryString}`);
        console.log(response.data);

        console.log('imgurl --------', response.data.data);
        setMapImg(response.data.data);
    }
    const handleLocationChange = (event) => {
        console.log('handleLocationChange ', event.target.value);
        setSelectedLocation(event.target.value);
        getRouters(event.target.value);
        getBleTags(event.target.value);
        getLocationImage(event.target.value);

        // setImgSet(false);
    };

    useEffect(() => {
        //  getRoles();
        dispatch(getLocations());
        dispatch(getAlertCategory());
        if (data?.accesslevel === 'RESTRICTED') {
            setRestricted(true);
        }
        setSelectedLocation(data?.location.id);
        // trigger the location change event
        handleLocationChange({ target: { value: data?.location.id } });
        const pos = `${data?.position?.x},${data?.position?.y}`;
        setSelectedPosition(pos);
    }, []);

    const handleAccessLevelChange = (event) => {
        console.log('handleAccessLevelChange ', event.target.value);
        if (event.target.value === 'RESTRICTED') {
            console.log('RESTRICTED');
            setRestricted(true);
            // show alert category dropdown
        } else {
            setRestricted(false);
            console.log('GENERAL');
            // setRestricted(false);
        }
    };

    return (
        <>
            <MainCard title="Edit BLE Reader">
                <Grid container spacing={gridSpacing}>
                    <Grid item xs={12} sm={12} md={3}>
                        <form onSubmit={formik.handleSubmit}>
                            <Grid container spacing={gridSpacing}>
                                <Grid item xs={12} sm={12}>
                                    {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                                    <InputLabel required>BLE Reader Name</InputLabel>
                                    <TextField
                                        fullWidth
                                        id="name"
                                        name="name"
                                        value={formik.values.name}
                                        onBlur={formik.handleBlur}
                                        error={formik.touched.name && Boolean(formik.errors.name)}
                                        helperText={formik.touched.name && formik.errors.name}
                                        onChange={formik.handleChange}
                                        placeholder="Enter BLE Reader Name"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12}>
                                    {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                                    <InputLabel required>BLE Reader Number</InputLabel>
                                    <TextField
                                        fullWidth
                                        id="number"
                                        name="number"
                                        value={formik.values.number}
                                        onBlur={formik.handleBlur}
                                        error={formik.touched.number && Boolean(formik.errors.number)}
                                        helperText={formik.touched.number && formik.errors.number}
                                        onChange={formik.handleChange}
                                        placeholder="Enter BLE Reader number"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12}>
                                    <Stack>
                                        <InputLabel required>Select Location</InputLabel>
                                        <Select
                                            id="location"
                                            name="location"
                                            label="Select Location"
                                            defaultValue="Select Location"
                                            value={selectedLocation}
                                            onChange={(event) => {
                                                handleLocationChange(event);
                                                formik.setFieldValue('location', event.target.value);
                                            }}
                                        >
                                            <MenuItem value="Select Location" selected disabled>
                                                Select Location
                                            </MenuItem>
                                            {locations.map((item) => (
                                                <MenuItem key={item.id} value={item.id}>
                                                    {item.name}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                        {formik.errors.location && <FormHelperText error>{formik.errors.location}</FormHelperText>}
                                    </Stack>
                                </Grid>
                                <Grid item xs={12} sm={12}>
                                    {/* <TextField required id="name" name="name" label="Zone name" value="" fullWidth autoComplete="given-name" /> */}
                                    <InputLabel required>BLE Reader Position</InputLabel>
                                    <TextField
                                        fullWidth
                                        id="position"
                                        name="position"
                                        value={selectedPosition}
                                        onBlur={formik.handleBlur}
                                        error={formik.touched.position && Boolean(formik.errors.position)}
                                        helperText={formik.touched.position && formik.errors.position}
                                        onChange={(event) => {
                                            formik.setFieldValue('position', selectedPosition);
                                        }}
                                        placeholder="Enter BLE Reader position"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12}>
                                    <Stack>
                                        <InputLabel required>ACCESS LEVEL</InputLabel>
                                        <Select
                                            id="accesslevel"
                                            name="accesslevel"
                                            label="Select ACCESS LEVEL"
                                            defaultValue="Select ACCESS LEVEL"
                                            value={formik.values.accesslevel}
                                            onChange={(event) => {
                                                formik.setFieldValue('accesslevel', event.target.value);
                                                handleAccessLevelChange(event);
                                            }}
                                        >
                                            <MenuItem value="" selected disabled>
                                                Select ACCESS LEVEL
                                            </MenuItem>

                                            <MenuItem key="GENERAL" value="GENERAL">
                                                GENERAL
                                            </MenuItem>
                                            <MenuItem key="RESTRICTED" value="RESTRICTED">
                                                RESTRICTED
                                            </MenuItem>
                                        </Select>
                                        {formik.errors.accesslevel && <FormHelperText error>{formik.errors.accesslevel}</FormHelperText>}
                                    </Stack>
                                </Grid>
                                {restricted && (
                                    <Grid item xs={12} sm={12} md={12}>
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
                                            {formik.errors.alertcategory && (
                                                <FormHelperText error>{formik.errors.alertcategory}</FormHelperText>
                                            )}
                                        </Stack>
                                    </Grid>
                                )}
                                <Grid item sx={{ display: 'flex', justifyContent: 'flex-end' }} xs={12}>
                                    <Button variant="contained" type="submit">
                                        Edit BLE Reader
                                    </Button>
                                </Grid>
                            </Grid>
                        </form>
                    </Grid>
                    <Grid item xs={12} sm={9} sx={{ overflowX: 'scroll' }}>
                        {mapImg && <Canvas mapImg={mapImg} locationSetter={setSelectedPosition} receiverData={receiverData} />}
                    </Grid>
                </Grid>
            </MainCard>
        </>
    );
}

export default EditBlereader;

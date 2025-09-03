import React, { useEffect, useState, useReducer, useRef } from 'react';

import WareHouseMap from 'assets/images/warehousemap/TauruMapAllemp.png';
import WareHouseMap1 from 'assets/images/warehousemap/floorplan.webp';
import ReaderMarkerImage from 'assets/images/warehousemap/bluemarker.jpeg';
import TagMarkerImage from 'assets/images/warehousemap/greendot.png';
import { getLocations } from 'store/slices/location';
import { useFormik } from 'formik';
import axios from '../../../utils/axios';
import { FormHelperText, Grid, MenuItem, Select, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'store';
import { gridSpacing } from 'store/constant';
import InputLabel from 'ui-component/extended/Form/InputLabel';
import MainCard from 'ui-component/cards/MainCard';

import { openSnackbar } from 'store/slices/snackbar';
import { margin } from '@mui/system';

const Canvas = React.memo(({ mapImg }) => {
    const canvasRef = useRef();

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = mapImg;
        img.onload = function () {
            canvas.height = img.height;
            canvas.width = img.width;
            console.log({ width: img.width, height: img.height });
            ctx.drawImage(img, 0, 0);

            // coordinates = convertToCartesian(img, ctx);

            // drawImageAtCoordinate(388, 54);
        };

        // handleImage();
    }, [mapImg]);
    return (
        <canvas
            key={Math.random() * 1000000}
            ref={canvasRef}
            style={{ border: '1px solid black', position: 'absolute', top: 0, left: 0, zIndex: 0 }}
        />
    );
});

const Canvas2 = React.memo(({ tagMapIMG, receiverData }) => {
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
        const canvas = canvasRef.current;
        const readerMarker = new Image();
        readerMarker.src = ReaderMarkerImage;

        // if (imgSet) changeImage();

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        let coordinates = [];

        const drawImageAtCoordinate = (x, y, status) => {
            // Check if tooltip text is provided

            ctx.beginPath();
            if (status === 'ONLINE') {
                ctx.fillStyle = 'blue';
            } else {
                ctx.fillStyle = 'red';
            }
            ctx.arc(x, y, 8, 0, 2 * Math.PI);
            ctx.fill();
        };

        console.log(tagMapIMG);
        const readerMarkers = [];

        let selectedReaderMarker = null;

        const drawReader = () => {
            // ctx.clearRect(0, 0, canvas.width, canvas.height);

            readerMarkers.forEach((marker) => {
                drawImageAtCoordinate(marker.x, marker.y, marker.status);
            });
        };

        canvas.addEventListener('mousemove', (e) => {
            const mouseX = e.clientX - canvas.getBoundingClientRect().left;
            const mouseY = e.clientY - canvas.getBoundingClientRect().top;

            // Check if the mouse is over any of the markers
            selectedReaderMarker = readerMarkers.find((marker) => {
                const markerX = marker.x - readerMarker.width / 2;
                const markerY = marker.y - readerMarker.height / 2;

                return (
                    mouseX >= markerX &&
                    mouseX <= markerX + readerMarker.width &&
                    mouseY >= markerY &&
                    mouseY <= markerY + readerMarker.height
                );
            });

            drawReader();
        });

        canvas.addEventListener('click', () => {
            if (selectedReaderMarker) {
                // Handle click event for the selected marker

                console.log('selected Marker', selectedReaderMarker);
                ctx.font = '13px Arial';
                ctx.fillStyle = 'black';
                ctx.textAlign = 'center';

                // Draw the tooltip text above the marker
                const tooltipHeight = 10; // Adjust the height of the tooltip as needed
                ctx.fillText(
                    selectedReaderMarker.tooltip,
                    selectedReaderMarker.x,
                    selectedReaderMarker.y - readerMarker.height / 2 - tooltipHeight
                );
                // reset selected marker
                selectedReaderMarker = null;
            }
        });

        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = tagMapIMG;
        img.onload = function () {
            canvas.height = img.height;
            canvas.width = img.width;
            console.log({ width: img.width, height: img.height });
            // ctx.drawImage(img, 0, 0);

            coordinates = convertToCartesian(img, ctx);
            receiverData.map((item) =>
                // create array of coordinates x y and name
                readerMarkers.push({ x: item.position?.x, y: item.position?.y, tooltip: item.name, status: item.status })
            );
            drawReader();

            // drawImageAtCoordinate(109, 184);
            // drawImageAtCoordinate(388, 54);
        };

        // handleImage();
    }, [receiverData]);
    return <canvas key={Math.random() * 1000000} ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, zIndex: 1 }} />;
});

const Canvas3 = React.memo(({ tagMapIMG, tagsData }) => {
    console.log('tagsData ---------------', tagsData);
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

        const tagMarker = new Image();
        tagMarker.src = TagMarkerImage;
        // if (imgSet) changeImage();

        const ctx2 = canvas.getContext('2d', { willReadFrequently: true });
        console.log('canvas ', canvas);
        let coordinates = [];

        const drawTagImageAtCoordinate = (x, y, tooltiptext, tagcategory) => {
            // ctx2.drawImage(tagMarker, x - tagMarker.width / 2, y - tagMarker.height / 2);
            // Create a linear gradient
            // The start gradient point is at x=20, y=0
            // The end gradient point is at x=220, y=0
            console.log('tag_category--------------- ', tagcategory);
            console.log('x y ', x, y);
            const gradient = ctx2.createLinearGradient(20, 0, 220, 0);

            // Add three color stops
            if (tagcategory === 'attendance') {
                gradient.addColorStop(0, 'green');
                gradient.addColorStop(0.5, 'cyan');
                gradient.addColorStop(1, 'green');
            } else {
                gradient.addColorStop(0, 'pink');
                gradient.addColorStop(0.5, 'red');
                gradient.addColorStop(1, 'pink');
            }

            ctx2.beginPath();
            ctx2.arc(x, y, 5, 0, 2 * Math.PI);
            ctx2.fillStyle = gradient;
            ctx2.fill();
        };

        console.log(tagMapIMG);
        const tagMarkers = [];

        let selectedTagMarker = null;

        const drawTags = () => {
            // ctx.clearRect(0, 0, canvas.width, canvas.height);

            tagMarkers.forEach((marker) => {
                console.log('marker ', marker);
                drawTagImageAtCoordinate(marker.x, marker.y, selectedTagMarker === marker ? marker.tooltip : null, marker.tagCategory);
            });
        };
        canvas.addEventListener('mousemove', (e) => {
            const mouseX = e.clientX - canvas.getBoundingClientRect().left;
            const mouseY = e.clientY - canvas.getBoundingClientRect().top;

            // Check if the mouse is over any of the markers
            selectedTagMarker = tagMarkers.find((marker) => {
                const markerX = marker.x - tagMarker.width / 2;
                const markerY = marker.y - tagMarker.height / 2;

                return (
                    mouseX >= markerX && mouseX <= markerX + tagMarker.width && mouseY >= markerY && mouseY <= markerY + tagMarker.height
                );
            });

            drawTags();
        });

        canvas.addEventListener('click', () => {
            if (selectedTagMarker) {
                // Handle click event for the selected marker

                console.log('selected tag Marker', selectedTagMarker);
                ctx2.font = '12px Arial';
                ctx2.fillStyle = 'black';
                ctx2.textAlign = 'center';

                // Draw the tooltip text above the marker
                const tooltipHeight = 10; // Adjust the height of the tooltip as needed
                ctx2.fillText(selectedTagMarker.tooltip, selectedTagMarker.x, selectedTagMarker.y - tagMarker.height / 2 - tooltipHeight);
                // reset selected marker
                selectedTagMarker = null;
            }
        });

        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = tagMapIMG;
        img.onload = function () {
            canvas.height = img.height;
            canvas.width = img.width;
            coordinates = convertToCartesian(img, ctx2);
            // loop through the tagsData and create array of coordinates x y and name also check if the name is not empty
            tagsData.forEach((item) => {
                console.log('item ', item);
                let tagname = '';
                if (item?.user_id?.name && item.name) {
                    console.log('user_id ------', item?.user_id?.name);
                    tagname = `${item?.user_id?.name} (${item.name})`;
                } else {
                    console.log('product_id ------', item?.product_id?.name);
                    tagname = `${item?.product_id?.name} (${item.name})`;
                }
                tagMarkers.push({ x: item.position?.x, y: item.position?.y, tooltip: tagname, tag_category: item.tag_category });
            });

            // tagMarkers.push({ x: tagsData.position?.x, y: tagsData.position?.y, tooltip: `${tagsData?.user_id?.name} (${tagsData.name})` });
            drawTags();
        };

        console.log('img ', img);

        // handleImage();
    }, [tagsData]);
    return <canvas key={Math.random() * 1000000} ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, zIndex: 2 }} />;
});

const LocateBletag = ({ edit, data }) => {
    const canvasRef = useRef();
    const dispatch = useDispatch();
    const { locations } = useSelector((state) => state.location);
    const [receiverData, setReceiverData] = useState([]);
    const [location, setLocation] = useState('Tauru');
    const [selectedLocation, setSelectedLocation] = useState('');
    const [selectedPosition, setSelectedPosition] = useState('');
    const [map, setMap] = useState(WareHouseMap);
    const [imgSet, setImgSet] = useState(true);
    const [tagsData, setTagsData] = useState({});
    const [gridHeight, setGridHeight] = useState(0);
    const [gridWidth, setGridWidth] = useState(0);
    const [mapImg, setMapImg] = useState('');
    const [tagMapIMG, setTagMapIMG] = useState('');

    const formik = useFormik({
        initialValues: {
            location: ''
        },

        onSubmit: async (values, { resetForm }) => {
            // if (values) {
            //     setOpen(true);
            // }
            try {
                values.location = selectedLocation;
                await axios.post('/blereader/blereader', {
                    location: values.location
                });
                console.log('sending');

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

    async function getRouters(location) {
        const response = await axios.get(`/blereader/getRouters?location=${location}`);
        console.log(response.data.data);
        setReceiverData(response.data.data);
    }

    async function getBleTags(id) {
        const response = await axios.get(`/bletag/getSingleTag?id=${id}`);
        console.log('tagsssssss', response.data.data);
        setTagsData(response.data.data);
    }

    async function getLocationImage(queryString) {
        const response = await axios.get(`/location/getlocationMap?id=${queryString}`);
        console.log(response.data);

        console.log('imgurl --------', response.data.data);
        setMapImg(response.data.data);
        setTagMapIMG(response.data.data);
    }
    const handleLocationChange = (loc, id, interval) => {
        console.log('handleLocationChange ', loc);
        setSelectedLocation(loc);
        getRouters(loc);
        getBleTags(id);
        console.log('id', id);
        getLocationImage(loc);
        if (interval) {
            setInterval(() => {
                getBleTags(id);
            }, 15000);
        }
        // setImgSet(false);
    };

    useEffect(() => {
        //  getRoles();
        dispatch(getLocations());
        console.log('thi is data', data);
        console.log('thi is data loc', data.location);

        let tagid = data?.id;
        if (data.bletag) {
            tagid = data.bletag.id;
            handleLocationChange(data?.location?.id, tagid, false);
        } else {
            handleLocationChange(data?.location?.id, tagid, true);
        }
    }, []);

    // return <canvas key={Math.random() * 1000000} ref={canvasRef} style={{ border: '1px solid black' }} />;

    return (
        <>
            <MainCard>
                <Grid container spacing={gridSpacing}>
                    <Grid item xs={12} sm={12} md={12} sx={{ height: '500vh', position: 'relative' }}>
                        {mapImg && <Canvas mapImg={mapImg} label="loading" />}

                        {mapImg && <Canvas2 tagMapIMG={tagMapIMG} receiverData={receiverData} label="loading" />}
                        {mapImg && <Canvas3 tagMapIMG={tagMapIMG} tagsData={tagsData} label="loading" />}
                    </Grid>
                </Grid>
            </MainCard>
        </>
    );
};
export default LocateBletag;

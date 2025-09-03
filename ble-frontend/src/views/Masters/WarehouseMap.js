import React, { useEffect, useState, useReducer, useRef, memo } from 'react';
import WareHouseMap from 'assets/images/warehousemap/TauruMapAllemp.png';
import ReaderMarkerImage from 'assets/images/warehousemap/bluemarker.jpeg';
import TagMarkerImage from 'assets/images/warehousemap/greendot.png';
import clusterImage from 'assets/images/warehousemap/group.png';
import { getLocations } from 'store/slices/location';
import { useFormik } from 'formik';
import axios from '../../utils/axios';
import { FormHelperText, Grid, MenuItem, Select, Stack, TextField, Box, Tooltip, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'store';
import { gridSpacing } from 'store/constant';
import InputLabel from 'ui-component/extended/Form/InputLabel';
import MainCard from 'ui-component/cards/MainCard';

import { openSnackbar } from 'store/slices/snackbar';

const Canvas1 = memo(({ mapImg }) => {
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

// const CanvasX = React.memo(({ tagMapIMG, tagsData, receiverData }) => {
//     const canvasRef = useRef();
//     // let canvas;

//     useEffect(() => {
//         console.log('useEffect re render');

//         const canvas = canvasRef.current;
//         const readerMarker = new Image();
//         readerMarker.src = ReaderMarkerImage;

//         const tagMarker = new Image();
//         tagMarker.src = TagMarkerImage;

//         const ctx = canvas.getContext('2d', { willReadFrequently: true });
//         console.log('canvas ', canvas);
//         // let coordinates = [];

//         const drawImageAtCoordinate = (x, y, status) => {
//             // ctx.drawImage(readerMarker, x - readerMarker.width / 2, y - readerMarker.height / 2);
//             ctx.beginPath();
//             if (status === 'ONLINE') {
//                 ctx.fillStyle = 'blue';
//             } else {
//                 ctx.fillStyle = 'red';
//             }
//             ctx.arc(x, y, 8, 0, 2 * Math.PI);
//             ctx.fill();
//             // Check if tooltip text is provided
//         };

//         const drawTagImageAtCoordinate = (x, y, tooltiptext) => {
//             const gradient = ctx.createLinearGradient(20, 0, 220, 0);

//             // Add three color stops
//             gradient.addColorStop(0, 'green');
//             gradient.addColorStop(0.5, 'cyan');
//             gradient.addColorStop(1, 'green');
//             ctx.beginPath();
//             ctx.arc(x, y, 5, 0, 2 * Math.PI);
//             ctx.fillStyle = gradient;
//             ctx.fill();
//         };

//         console.log(tagMapIMG);
//         const readerMarkers = [];

//         let selectedReaderMarker = null;

//         const drawReader = () => {
//             // ctx.clearRect(0, 0, canvas.width, canvas.height);

//             readerMarkers.forEach((marker) => {
//                 drawImageAtCoordinate(marker.x, marker.y, marker.status);
//             });
//         };

//         canvas.addEventListener('mousemove', (e) => {
//             const mouseX = e.clientX - canvas.getBoundingClientRect().left;
//             const mouseY = e.clientY - canvas.getBoundingClientRect().top;

//             // Check if the mouse is over any of the markers
//             selectedReaderMarker = readerMarkers.find((marker) => {
//                 const markerX = marker.x - readerMarker.width / 2;
//                 const markerY = marker.y - readerMarker.height / 2;

//                 return (
//                     mouseX >= markerX &&
//                     mouseX <= markerX + readerMarker.width &&
//                     mouseY >= markerY &&
//                     mouseY <= markerY + readerMarker.height
//                 );
//             });

//             drawReader();
//         });

//         canvas.addEventListener('click', () => {
//             if (selectedReaderMarker) {
//                 // Handle click event for the selected marker

//                 console.log('selected Marker', selectedReaderMarker);
//                 ctx.font = '13px Arial';
//                 ctx.fillStyle = 'black';
//                 ctx.textAlign = 'center';

//                 // Draw the tooltip text above the marker
//                 const tooltipHeight = 10; // Adjust the height of the tooltip as needed
//                 ctx.fillText(
//                     selectedReaderMarker.tooltip,
//                     selectedReaderMarker.x,
//                     selectedReaderMarker.y - readerMarker.height / 2 - tooltipHeight
//                 );
//                 // reset selected marker
//                 selectedReaderMarker = null;
//             }
//         });

//         const img = new Image();
//         img.crossOrigin = 'Anonymous';
//         img.src = tagMapIMG;
//         img.onload = function () {
//             canvas.height = img.height;
//             canvas.width = img.width;
//             console.log({ width: img.width, height: img.height });
//             // ctx.drawImage(img, 0, 0);

//             // coordinates = convertToCartesian(img, ctx);
//             receiverData.map((item) =>
//                 // create array of coordinates x y and name
//                 readerMarkers.push({ x: item.position?.x, y: item.position?.y, tooltip: item.number, status: item.status })
//             );
//             drawReader();

//             // drawImageAtCoordinate(109, 184);
//             // drawImageAtCoordinate(388, 54);
//         };

//         const tagMarkers = [];

//         let selectedTagMarker = null;

//         const drawTags = () => {
//             // ctx.clearRect(0, 0, canvas.width, canvas.height);

//             tagMarkers.forEach((marker) => {
//                 drawTagImageAtCoordinate(marker.x, marker.y, selectedTagMarker === marker ? marker.tooltip : null);
//             });
//         };
//         canvas.addEventListener('mousemove', (e) => {
//             const mouseX = e.clientX - canvas.getBoundingClientRect().left;
//             const mouseY = e.clientY - canvas.getBoundingClientRect().top;

//             // Check if the mouse is over any of the markers
//             selectedTagMarker = tagMarkers.find((marker) => {
//                 const markerX = marker.x - tagMarker.width / 2;
//                 const markerY = marker.y - tagMarker.height / 2;

//                 return (
//                     mouseX >= markerX && mouseX <= markerX + tagMarker.width && mouseY >= markerY && mouseY <= markerY + tagMarker.height
//                 );
//             });

//             drawTags();
//         });

//         canvas.addEventListener('click', () => {
//             if (selectedTagMarker) {
//                 // Handle click event for the selected marker

//                 console.log('selected tag Marker', selectedTagMarker);
//                 ctx.font = '12px Arial';
//                 ctx.fillStyle = 'black';
//                 ctx.textAlign = 'center';

//                 // Draw the tooltip text above the marker
//                 const tooltipHeight = 10; // Adjust the height of the tooltip as needed
//                 ctx.fillText(selectedTagMarker.tooltip, selectedTagMarker.x, selectedTagMarker.y - tagMarker.height / 2 - tooltipHeight);
//                 // reset selected marker
//                 selectedTagMarker = null;
//             }
//         });

//         const tagMapIMGCan = new Image();
//         tagMapIMGCan.crossOrigin = 'Anonymous';
//         tagMapIMGCan.src = tagMapIMG;
//         tagMapIMGCan.onload = function () {
//             canvas.height = tagMapIMGCan.height;
//             canvas.width = tagMapIMGCan.width;
//             console.log({ width: tagMapIMGCan.width, height: tagMapIMGCan.height });
//             // ctx.drawImage(img, 0, 0);

//             // coordinates = convertToCartesian(img, ctx2);
//             tagsData.map((item) =>
//                 tagMarkers.push({ x: item.position?.x, y: item.position?.y, tooltip: `${item?.user_id?.name} (${item.name})` })
//             );

//             // tagMarkers.push({ x: tagsData.position?.x, y: tagsData.position?.y, tooltip: tagsData.name });
//             drawTags();
//         };

//         // handleImage();
//     }, [receiverData, tagsData]);

//     // useEffect(() => {
//     //     console.log('useEffect re render');
//     //     // const canvas = canvasRef.current;

//     //     const tagMarker = new Image();
//     //     tagMarker.src = TagMarkerImage;

//     //     // const ctx = canvas.getContext('2d', { willReadFrequently: true });
//     //     // console.log('canvas ', canvas);
//     //     // let coordinates = [];

//     //     const drawTagImageAtCoordinate = (x, y, tooltiptext) => {
//     //         const gradient = ctx.createLinearGradient(20, 0, 220, 0);

//     //         // Add three color stops
//     //         gradient.addColorStop(0, 'green');
//     //         gradient.addColorStop(0.5, 'cyan');
//     //         gradient.addColorStop(1, 'green');
//     //         ctx.beginPath();
//     //         ctx.arc(x, y, 5, 0, 2 * Math.PI);
//     //         ctx.fillStyle = gradient;
//     //         ctx.fill();
//     //     };

//     //     console.log(tagMapIMG);
//     //     const tagMarkers = [];

//     //     let selectedTagMarker = null;

//     //     const drawTags = () => {
//     //         // ctx.clearRect(0, 0, canvas.width, canvas.height);

//     //         tagMarkers.forEach((marker) => {
//     //             drawTagImageAtCoordinate(marker.x, marker.y, selectedTagMarker === marker ? marker.tooltip : null);
//     //         });
//     //     };
//     //     canvas.addEventListener('mousemove', (e) => {
//     //         const mouseX = e.clientX - canvas.getBoundingClientRect().left;
//     //         const mouseY = e.clientY - canvas.getBoundingClientRect().top;

//     //         // Check if the mouse is over any of the markers
//     //         selectedTagMarker = tagMarkers.find((marker) => {
//     //             const markerX = marker.x - tagMarker.width / 2;
//     //             const markerY = marker.y - tagMarker.height / 2;

//     //             return (
//     //                 mouseX >= markerX && mouseX <= markerX + tagMarker.width && mouseY >= markerY && mouseY <= markerY + tagMarker.height
//     //             );
//     //         });

//     //         drawTags();
//     //     });

//     //     canvas.addEventListener('click', () => {
//     //         if (selectedTagMarker) {
//     //             // Handle click event for the selected marker

//     //             console.log('selected tag Marker', selectedTagMarker);
//     //             ctx.font = '12px Arial';
//     //             ctx.fillStyle = 'black';
//     //             ctx.textAlign = 'center';

//     //             // Draw the tooltip text above the marker
//     //             const tooltipHeight = 10; // Adjust the height of the tooltip as needed
//     //             ctx.fillText(selectedTagMarker.tooltip, selectedTagMarker.x, selectedTagMarker.y - tagMarker.height / 2 - tooltipHeight);
//     //             // reset selected marker
//     //             selectedTagMarker = null;
//     //         }
//     //     });

//     //     const img = new Image();
//     //     img.crossOrigin = 'Anonymous';
//     //     img.src = tagMapIMG;
//     //     img.onload = function () {
//     //         canvas.height = img.height;
//     //         canvas.width = img.width;
//     //         console.log({ width: img.width, height: img.height });
//     //         // ctx.drawImage(img, 0, 0);

//     //         // coordinates = convertToCartesian(img, ctx2);
//     //         tagsData.map((item) =>
//     //             tagMarkers.push({ x: item.position?.x, y: item.position?.y, tooltip: `${item?.user_id?.name} (${item.name})` })
//     //         );

//     //         // tagMarkers.push({ x: tagsData.position?.x, y: tagsData.position?.y, tooltip: tagsData.name });
//     //         drawTags();
//     //     };

//     //     console.log('img ', img);

//     //     // handleImage();
//     // }, [tagsData]);

//     return <canvas key={Math.random() * 1000000} ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, zIndex: 1 }} />;
// });

const CanvasX = memo(({ tagMapIMG, tagsData, receiverData, clusterImage }) => {
    const canvasRef = useRef();
    const [tooltip, setTooltip] = useState(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        const readerMarker = new Image();
        readerMarker.src = ReaderMarkerImage;

        const tagMarker = new Image();
        tagMarker.src = TagMarkerImage;

        const readerMarkers = [];
        const tagMarkers = [];

        let selectedReaderMarker = null;
        let selectedTagMarker = null;

        const distance = (x1, y1, x2, y2) => Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);

        const clusterTags = (tags, threshold = 40) => {
            const clusters = [];
            tags.forEach((tag) => {
                let added = false;
                clusters.forEach((cluster) => {
                    if (distance(tag.x, tag.y, cluster.x, cluster.y) < threshold) {
                        cluster.tags.push(tag);
                        added = true;
                    }
                });
                if (!added) {
                    clusters.push({ x: tag.x, y: tag.y, tags: [tag] });
                }
            });
            return clusters;
        };

        // functions
        const drawImageAtCoordinate = (x, y, status) => {
            ctx.beginPath();
            ctx.fillStyle = status === 'ONLINE' ? 'blue' : 'red';
            ctx.arc(x, y, 8, 0, 2 * Math.PI);
            ctx.fill();
        };

        const drawTagImageAtCoordinate = (x, y) => {
            const gradient = ctx.createLinearGradient(20, 0, 220, 0);
            gradient.addColorStop(0, 'green');
            gradient.addColorStop(0.5, 'cyan');
            gradient.addColorStop(1, 'green');
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, 2 * Math.PI);
            ctx.fillStyle = gradient;
            ctx.fill();
        };

        // const drawClusteredTagImageAtCoordinate = (x, y, count) => {
        //     ctx.beginPath();
        //     ctx.arc(x, y, 8, 0, 2 * Math.PI);
        //     ctx.fillStyle = 'orange';
        //     ctx.fill();
        //     ctx.font = '10px Arial';
        //     ctx.fillStyle = 'black';
        //     ctx.textAlign = 'center';
        //     ctx.fillText(count, x, y + 3);
        // };
        const drawClusteredTagImageAtCoordinate = (x, y, count) => {
            const clusterImg = new Image();
            clusterImg.src = clusterImage;
            clusterImg.onload = () => {
                ctx.clearRect(x - 16, y - 16, 30, 30); // Clear the previous cluster image
                ctx.drawImage(clusterImg, x - 16, y - 16, 30, 30); // Adjust the size as needed
                ctx.font = '10px Arial';
                ctx.fillStyle = 'black';
                ctx.textAlign = 'center';
                ctx.fillText(count, x, y + 3);
            };
        };

        const drawReaderMarkers = () => {
            readerMarkers.forEach((marker) => {
                drawImageAtCoordinate(marker.x, marker.y, marker.status);
            });
        };

        const drawTagMarkers = () => {
            tagMarkers.forEach((cluster) => {
                if (cluster.tags.length === 1) {
                    drawTagImageAtCoordinate(cluster.x, cluster.y);
                } else {
                    ctx.save();
                    ctx.translate(cluster.x, cluster.y);
                    // ctx.scale(1.2, 1.2); // Apply zoom effect
                    ctx.translate(-cluster.x, -cluster.y);
                    drawClusteredTagImageAtCoordinate(cluster.x, cluster.y, cluster.tags.length);
                    ctx.restore();
                }
            });
        };

        const handleMouseMove = (e) => {
            const mouseX = e.clientX - canvas.getBoundingClientRect().left;
            const mouseY = e.clientY - canvas.getBoundingClientRect().top;

            selectedReaderMarker = readerMarkers.find(
                (marker) => mouseX >= marker.x - 8 && mouseX <= marker.x + 8 && mouseY >= marker.y - 8 && mouseY <= marker.y + 8
            );

            selectedTagMarker = tagMarkers.find(
                (cluster) => mouseX >= cluster.x - 8 && mouseX <= cluster.x + 8 && mouseY >= cluster.y - 8 && mouseY <= cluster.y + 8
            );

            drawReaderMarkers();
            drawTagMarkers();
        };

        const handleClick = (e) => {
            if (selectedReaderMarker) {
                setTooltip({ x: selectedReaderMarker.x, y: selectedReaderMarker.y, text: selectedReaderMarker.tooltip });
                selectedReaderMarker = null;
            } else if (selectedTagMarker) {
                const tagInfo = selectedTagMarker.tags.map((tag) => tag.tooltip).join('\n');
                setTooltip({ x: selectedTagMarker.x, y: selectedTagMarker.y, text: tagInfo });
                selectedTagMarker = null;
            } else {
                setTooltip(null);
            }
        };

        canvas.addEventListener('mousemove', handleMouseMove);
        canvas.addEventListener('click', handleClick);

        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = tagMapIMG;
        img.onload = function () {
            canvas.height = img.height;
            canvas.width = img.width;

            receiverData.forEach((item) => {
                readerMarkers.push({
                    x: item.position?.x,
                    y: item.position?.y,
                    tooltip: item.number,
                    status: item.status
                });
            });

            const clusteredTags = clusterTags(
                tagsData.map((item) => ({
                    x: item.position?.x,
                    y: item.position?.y,
                    tooltip: `${item?.user_id?.name} (${item.name})`
                }))
            );

            clusteredTags.forEach((cluster) => {
                tagMarkers.push(cluster);
            });

            drawReaderMarkers();
            drawTagMarkers();
        };

        return () => {
            canvas.removeEventListener('mousemove', handleMouseMove);
            canvas.removeEventListener('click', handleClick);
        };
    }, [receiverData, tagsData, tagMapIMG, clusterImage]);

    return (
        <>
            <canvas ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, zIndex: 1 }} />
            {tooltip && (
                <div
                    style={{
                        position: 'absolute',
                        left: tooltip.x,
                        top: tooltip.y,
                        backgroundColor: 'white',
                        border: '1px solid black',
                        padding: '5px',
                        zIndex: 2,
                        maxHeight: '150px', // Set max height for the tooltip
                        overflowY: 'auto', // Enable scrolling
                        whiteSpace: 'pre-wrap' // Preserve new lines
                    }}
                >
                    {tooltip.text}
                </div>
            )}
        </>
    );
});

const WarehouseMap = () => {
    const canvasRef = useRef();
    const dispatch = useDispatch();
    const { locations } = useSelector((state) => state.location);
    const [receiverData, setReceiverData] = useState([]);
    const [location, setLocation] = useState('Tauru');
    const [selectedLocation, setSelectedLocation] = useState('');
    const [selectedPosition, setSelectedPosition] = useState('');
    const [map, setMap] = useState(WareHouseMap);
    const [imgSet, setImgSet] = useState(true);
    const [tagsData, setTagsData] = useState([]);

    const [mapImg, setMapImg] = useState('');
    const [tagMapIMG, setTagMapIMG] = useState('');

    const formik = useFormik({
        initialValues: {
            location: ''
        },

        onSubmit: async (values, { resetForm }) => {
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

    async function getBleTags(location) {
        const response = await axios.get(`/bletag/getTagPositions?location=${location}`);
        console.log('tagsssssss', response.data.data);
        setTagsData(response.data.data);
    }

    async function getLocationImage(queryString) {
        const response = await axios.get(`/location/getlocationMap?id=${queryString}`);
        console.log(response.data);

        console.log('imgurlyyyyy --------', response.data.data);
        setMapImg(response.data.data);

        setTagMapIMG(response.data.data);
    }
    const handleLocationChange = (event) => {
        console.log('handleLocationChange ', event.target.value);
        setSelectedLocation(event.target.value);
        getRouters(event.target.value);
        getBleTags(event.target.value);
        getLocationImage(event.target.value);
        setInterval(() => {
            getBleTags(event.target.value);
        }, 30000);
    };

    useEffect(() => {
        //  getRoles();
        dispatch(getLocations());
    }, []);

    // return <canvas key={Math.random() * 1000000} ref={canvasRef} style={{ border: '1px solid black' }} />;

    return (
        <>
            <MainCard title="Warehouse Live Map">
                <Grid container spacing={gridSpacing}>
                    <Grid item xs={12} sm={12} md={12}>
                        <form onSubmit={formik.handleSubmit}>
                            <Grid container spacing={gridSpacing}>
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
                            </Grid>
                        </form>
                    </Grid>
                    <Grid item xs={12} sm={12} md={12} sx={{ height: '500vh', position: 'relative', overflow: 'scroll' }}>
                        {mapImg && <Canvas1 mapImg={mapImg} label="loading" />}
                        {/* {mapImg && <Canvas3 tagMapIMG={tagMapIMG} tagsData={tagsData} label="loading" />}
                        {mapImg && <Canvas2 tagMapIMG={tagMapIMG} receiverData={receiverData} label="loading" />} */}

                        {mapImg && (
                            <CanvasX
                                tagMapIMG={tagMapIMG}
                                tagsData={tagsData}
                                receiverData={receiverData}
                                clusterImage={clusterImage}
                                label="loading"
                            />
                        )}
                        {/* <ClusteredMarkers tagMapIMG={tagMapIMG} tagsData={tagsData} receiverData={receiverData} /> */}
                    </Grid>
                </Grid>
            </MainCard>
        </>
    );
};
export default WarehouseMap;

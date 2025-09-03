// third-party
import { combineReducers } from 'redux';
import { persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';

// project imports
import snackbarReducer from './slices/snackbar';
import customerReducer from './slices/customer';
import contactReducer from './slices/contact';
// import productReducer from './slices/productold';
import chatReducer from './slices/chat';
import calendarReducer from './slices/calendar';
import mailReducer from './slices/mail';
import userReducer from './slices/user';
import cartReducer from './slices/cart';
import kanbanReducer from './slices/kanban';
import menuReducer from './slices/menu';
import vehicleReducer from './slices/vehicle';
import laneReducer from './slices/lane';
import zoneReducer from './slices/zone';
import departmentReducer from './slices/department';
import hubReducer from './slices/hub';
import vendorReducer from './slices/vendor';
import costcenterReducer from './slices/costcenter';
import brandReducer from './slices/brands';
import clientReducer from './slices/clients';
import processReducer from './slices/process';
import locationReducer from './slices/location';
import blereaderReducer from './slices/blereader';
import bletagReducer from './slices/bletag';
import productReducer from './slices/product';
import attedanceReducer from './slices/attendance';
import userlogReducer from './slices/userlog';
import breachReducer from './slices/breach';
import alertReducer from './slices/alerts';

// ==============================|| COMBINE REDUCER ||============================== //

const reducer = combineReducers({
    snackbar: snackbarReducer,
    cart: persistReducer(
        {
            key: 'cart',
            storage,
            keyPrefix: 'fps-'
        },
        cartReducer
    ),
    kanban: kanbanReducer,
    customer: customerReducer,
    contact: contactReducer,
    // product: productReducer,
    chat: chatReducer,
    calendar: calendarReducer,
    mail: mailReducer,
    user: userReducer,
    menu: menuReducer,
    vehicle: vehicleReducer,
    lane: laneReducer,
    zone: zoneReducer,
    department: departmentReducer,
    hub: hubReducer,
    vendor: vendorReducer,
    costcenter: costcenterReducer,
    brand: brandReducer,
    client: clientReducer,
    process: processReducer,
    location: locationReducer,
    blereader: blereaderReducer,
    bletag: bletagReducer,
    product: productReducer,
    attendance: attedanceReducer,
    userlog: userlogReducer,
    breach: breachReducer,
    alert: alertReducer
});

export default reducer;

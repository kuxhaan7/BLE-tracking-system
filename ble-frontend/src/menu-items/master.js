// third-party
import { FormattedMessage } from 'react-intl';

// assets
import {
    IconDashboard,
    IconDeviceAnalytics,
    IconApps,
    IconUsers,
    IconBuildingWarehouse,
    IconLocation,
    IconBoxSeam,
    IconDeviceSpeaker,
    IconRadar2
} from '@tabler/icons';

const icons = {
    IconDashboard,
    IconDeviceAnalytics,
    IconApps,
    IconUsers,
    IconLocation,
    IconBuildingWarehouse,
    IconBoxSeam,
    IconDeviceSpeaker,
    IconRadar2
};

// ==============================|| MENU ITEMS - master ||============================== //

const master = {
    id: 'master',
    title: <FormattedMessage id="master" />,
    icon: icons.IconDashboard,
    type: 'group',
    children: [
        {
            id: 'Zone',
            title: <FormattedMessage id="Zones" />,
            type: 'item',
            url: '/zones',
            icon: icons.IconLocation,
            breadcrumbs: false,
            role: ['ADMIN', 'DEVELOPER']
        },
        {
            id: 'Department',
            title: <FormattedMessage id="Departments" />,
            type: 'item',
            url: '/departments',
            icon: icons.IconLocation,
            breadcrumbs: false,
            role: ['ADMIN', 'DEVELOPER']
        },
        {
            id: 'Locations',
            title: <FormattedMessage id="Locations" />,
            type: 'item',
            url: '/locations',
            icon: icons.IconBuildingWarehouse,
            breadcrumbs: false,
            role: ['ADMIN', 'DEVELOPER']
        },
        {
            id: 'vendors',
            title: <FormattedMessage id="Vendors" />,
            type: 'item',
            url: '/vendors',
            icon: icons.IconApps,
            breadcrumbs: false,
            role: ['ADMIN', 'MANAGER', 'DEVELOPER']
        },
        {
            id: 'user',
            title: <FormattedMessage id="User" />,
            type: 'item',
            url: '/users',
            icon: icons.IconUsers,
            breadcrumbs: false,
            role: ['ADMIN', 'MANAGER', 'DEVELOPER']
        },
        {
            id: 'Business Dashboard',
            title: <FormattedMessage id="Business Dashboard" />,
            type: 'item',
            url: '/BusinessDashboard',
            icon: icons.IconRadar2,
            breadcrumbs: false,
            role: ['ADMIN', 'MANAGER', 'DEVELOPER']
        },
        {
            id: 'alert',
            title: <FormattedMessage id="Alerts" />,
            type: 'item',
            url: '/alerts',
            icon: icons.IconDeviceSpeaker,
            breadcrumbs: false,
            role: ['ADMIN', 'DEVELOPER']
        }
    ],
    role: ['ADMIN', 'MANAGER', 'DEVELOPER']
};

export default master;

// third-party
import { FormattedMessage } from 'react-intl';

// assets
import { IconDashboard, IconAntenna, IconApps, IconBluetoothConnected, IconMap } from '@tabler/icons';

const icons = {
    IconDashboard,
    IconAntenna,
    IconApps,

    IconBluetoothConnected,
    IconMap
};

// ==============================|| MENU ITEMS - master ||============================== //

const bletag = {
    id: 'process',
    title: <FormattedMessage id="BLE Application" />,
    icon: icons.IconDashboard,
    type: 'group',
    children: [
        {
            id: 'blereaders',
            title: <FormattedMessage id="BLE Readers Master" />,
            type: 'item',
            url: '/blereaders',
            icon: icons.IconAntenna,
            breadcrumbs: false,
            role: ['DEVELOPER', 'MANAGER', 'ADMIN']
        },

        {
            id: 'ble tags',
            title: <FormattedMessage id="BLE Tags" />,
            type: 'item',
            url: '/bletags',
            icon: icons.IconBluetoothConnected,
            breadcrumbs: false,
            role: ['DEVELOPER', 'MANAGER', 'ADMIN']
        },
        {
            id: 'warehousemap',
            title: <FormattedMessage id="Warehouse Map" />,
            type: 'item',
            url: '/warehousemap',
            icon: icons.IconMap,
            breadcrumbs: false,
            role: ['DEVELOPER', 'MANAGER', 'ADMIN']
        }
    ],
    role: ['DEVELOPER', 'MANAGER', 'ADMIN']
};

export default bletag;

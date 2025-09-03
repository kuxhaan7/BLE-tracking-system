// third-party
import { FormattedMessage } from 'react-intl';

// assets
import { IconDashboard, IconAntenna, IconApps, IconBluetoothConnected, IconMap, IconPackages } from '@tabler/icons';

const icons = {
    IconDashboard,
    IconAntenna,
    IconApps,
    IconPackages,
    IconBluetoothConnected,
    IconMap
};

// ==============================|| MENU ITEMS - master ||============================== //

const product = {
    id: 'product',
    title: <FormattedMessage id="Product" />,
    icon: icons.IconDashboard,
    type: 'group',
    children: [
        {
            id: 'blereaders',
            title: <FormattedMessage id="List Product" />,
            type: 'item',
            url: '/product',
            icon: icons.IconPackages,
            breadcrumbs: false,
            role: ['DEVELOPER', 'MANAGER', 'ADMIN']
        }
    ],
    role: ['DEVELOPER', 'MANAGER', 'ADMIN']
};

export default product;

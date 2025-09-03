// third-party
import { FormattedMessage } from 'react-intl';

// assets
import { IconDashboard, IconDeviceAnalytics, IconApps, IconFileAnalytics } from '@tabler/icons';

const icons = {
    IconDashboard,
    IconDeviceAnalytics,
    IconApps,
    IconFileAnalytics
};

// ==============================|| MENU ITEMS - master ||============================== //

const process = {
    id: 'process',
    title: <FormattedMessage id="process" />,
    icon: icons.IconDashboard,
    type: 'group',
    children: [
        {
            id: 'process',
            title: <FormattedMessage id="process" />,
            type: 'item',
            url: '/process',
            icon: icons.IconDeviceAnalytics,
            breadcrumbs: false,
            role: ['ADMIN', 'DEVELOPER', 'LOB_HEAD', 'MANAGER']
        },
        {
            id: 'report',
            title: <FormattedMessage id="Report" />,
            type: 'item',
            url: '/report',
            icon: icons.IconFileAnalytics,
            breadcrumbs: false,
            role: ['ADMIN', 'DEVELOPER', 'LOB_HEAD', 'MANAGER']
        }
    ],
    role: ['ADMIN', 'MANAGER', 'DEVELOPER', 'LOB_HEAD']
};

export default process;

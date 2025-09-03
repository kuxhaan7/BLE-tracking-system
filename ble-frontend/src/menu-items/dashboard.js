// third-party
import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router-dom';

// assets
import { IconDashboard, IconDeviceAnalytics } from '@tabler/icons';

const icons = {
    IconDashboard,
    IconDeviceAnalytics
};

// ==============================|| MENU ITEMS - DASHBOARD ||============================== //

const dashboard = {
    id: 'dashboard',
    title: <FormattedMessage id="dashboard" />,
    icon: icons.IconDashboard,
    type: 'group',
    children: [
        {
            id: 'admin',
            title: <FormattedMessage id="dashboard" />,
            type: 'item',
            url: '/admin/home',
            icon: icons.IconDashboard,
            breadcrumbs: false,
            role: ['ADMIN', 'DEVELOPER', 'LOB_HEAD', 'MANAGER'],
            onClick: () => {
                // Handle any additional logic if needed
            },
            customComponent: (
                <Link to="/">
                    {/* Render your custom component here */}
                    <div>
                        <FormattedMessage id="dashboard" />
                    </div>
                </Link>
            )
        }
    ],
    role: ['ADMIN', 'LOB_HEAD', 'MANAGER', 'DEVELOPER']
};

export default dashboard;

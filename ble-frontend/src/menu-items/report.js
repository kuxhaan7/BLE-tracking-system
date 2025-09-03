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

const report = {
    id: 'report',
    title: <FormattedMessage id="Reports" />,
    icon: icons.IconDashboard,
    type: 'group',
    children: [
        // {
        //     id: 'report',
        //     title: <FormattedMessage id="Report" />,
        //     type: 'item',
        //     url: '/report',
        //     icon: icons.IconFileAnalytics,
        //     breadcrumbs: false,
        //     role: ['ADMIN', 'DEVELOPER', 'LOB_HEAD', 'MANAGER']
        // },
        {
            id: 'attendance_report',
            title: <FormattedMessage id="Attendance Report" />,
            type: 'item',
            url: '/attendance_report',
            icon: icons.IconFileAnalytics,
            breadcrumbs: false,
            role: ['ADMIN', 'DEVELOPER', 'EMPLOYEE', 'MANAGER']
        },
        {
            id: 'monthly_attendance',
            title: <FormattedMessage id="Monthly Attendance" />,
            type: 'item',
            url: '/monthly_attendance',
            icon: icons.IconFileAnalytics,
            breadcrumbs: false,
            role: ['ADMIN', 'DEVELOPER', 'EMPLOYEE', 'MANAGER']
        },
        {
            id: 'user_log_report',
            title: <FormattedMessage id="User Log Report" />,
            type: 'item',
            url: '/user_log_report',
            icon: icons.IconFileAnalytics,
            breadcrumbs: false,
            role: ['ADMIN', 'DEVELOPER', 'EMPLOYEE', 'MANAGER']
        },
        {
            id: 'breach_report',
            title: <FormattedMessage id="Breach Report" />,
            type: 'item',
            url: '/breach_report',
            icon: icons.IconFileAnalytics,
            breadcrumbs: false,
            role: ['ADMIN', 'DEVELOPER', 'EMPLOYEE', 'MANAGER']
        }
    ],
    role: ['ADMIN', 'MANAGER', 'DEVELOPER', 'LOB_HEAD']
};

export default report;

import { lazy } from 'react';
import { useRoutes } from 'react-router-dom';

// routes
import MainRoutes from './MainRoutes';
import LoginRoutes from './LoginRoutes';
import AuthenticationRoutes from './AuthenticationRoutes';
import Loadable from 'ui-component/Loadable';
import GuestGuard from 'utils/route-guard/GuestGuard';

const AuthLogin = Loadable(lazy(() => import('views/pages/authentication/components/Login')));
// const PagesLanding = Loadable(lazy(() => import('views/pages/landing')));
const MaintenanceError = Loadable(lazy(() => import('views/pages/maintenance/Error')));
// ==============================|| ROUTING RENDER ||============================== //

export default function ThemeRoutes() {
    return useRoutes([
        {
            path: '/',
            element: (
                <GuestGuard>
                    <AuthLogin />
                </GuestGuard>
            )
        },
        AuthenticationRoutes,
        LoginRoutes,
        MainRoutes,
        { path: '*', element: <MaintenanceError /> }
    ]);
}

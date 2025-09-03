import PropTypes from 'prop-types';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// project imports
import useAuth from 'hooks/useAuth';

// ==============================|| AUTH GUARD ||============================== //

/**
 * Role Authentication guard for routes
 * @param {PropTypes.node} children children element/node
 * @param {PropTypes.roles} children accepted roles
 */
const RoleGuard = ({ children, roles }) => {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!roles.includes(user?.role.role)) {
            navigate(-1);
        }
    }, [user, navigate]);

    return children;
};

RoleGuard.propTypes = {
    children: PropTypes.node
};

export default RoleGuard;

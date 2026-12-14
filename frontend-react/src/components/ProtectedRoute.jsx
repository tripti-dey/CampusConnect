import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import Loading from "./Loading";

export default function ProtectedRoute({ roles }) {
    const { user, authLoading } = useAuth();

    if (authLoading) {
        return <Loading message="Verifying your session..." />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.mustChangePassword) {
        return <Navigate to="/change-password" replace />;
    }

    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
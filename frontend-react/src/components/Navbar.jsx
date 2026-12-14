import {
    NavLink,
    Link,
    useNavigate
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
    const { user, logout } = useAuth();

    const navigate = useNavigate();

    const restricted = Boolean(user?.mustChangePassword);

    function handleLogout() {
        logout();
        navigate("/login");
    }

    const dashboardRoutes = {
        STUDENT: "/student-dashboard",
        RECRUITER: "/recruiter-dashboard",
        ADMIN: "/admin-dashboard"
    };

    return (
        <header className="header">
            <div className="header-container">

                <Link
                    to={restricted ? "/change-password" : "/"}
                    className="logo"
                >
                    Campus<span>Connect</span>
                </Link>

                <nav className="navigation">

                    {!restricted && (
                        <>
                            <NavLink to="/" end>Home</NavLink>

                            <NavLink to="/about">
                                About
                            </NavLink>

                            <NavLink to="/jobs">
                                Jobs
                            </NavLink>
                        </>
                    )}

                    {user ? (
                        <>
                            {!restricted && (
                                <>
                                    <NavLink
                                        to={dashboardRoutes[user.role]}
                                    >
                                        Dashboard
                                    </NavLink>

                                    {user.role === "STUDENT" && (
                                        <NavLink to="/applications">
                                            Applications
                                        </NavLink>
                                    )}

                                    <NotificationBell key={user.id} />
                                </>
                            )}

                            <NavLink to="/change-password">
                                Change Password
                            </NavLink>

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login">
                                Login
                            </NavLink>

                            <NavLink to="/register">
                                Register
                            </NavLink>
                        </>
                    )}

                </nav>

            </div>
        </header>
    );
}
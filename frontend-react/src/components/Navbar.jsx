import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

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

                <Link to="/" className="logo">
                    Campus<span>Connect</span>
                </Link>

                <nav className="navigation">

                    <NavLink to="/" end>Home</NavLink>
                    <NavLink to="/about">About</NavLink>
                    <NavLink to="/jobs">Jobs</NavLink>

                    {user ? (
                        <>
                            <NavLink to={dashboardRoutes[user.role]}>
                                Dashboard
                            </NavLink>

                            {user.role === "STUDENT" && (
                                <NavLink to="/applications">
                                    Applications
                                </NavLink>
                            )}

                            <button
                                className="secondary-button"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login">Login</NavLink>
                            <NavLink to="/register">Register</NavLink>
                        </>
                    )}

                </nav>
            </div>
        </header>
    );
}

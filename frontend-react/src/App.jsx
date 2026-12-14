import {
    Routes,
    Route,
    Navigate,
    useLocation
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import About from "./pages/About";
import Jobs from "./pages/Jobs";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RecruiterRegister from "./pages/RecruiterRegister";

import StudentDashboard from "./pages/StudentDashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import Applications from "./pages/Applications";
import PlacementDrives from "./pages/PlacementDrives";

import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import ChangePassword from "./pages/ChangePassword";

import NotFound from "./pages/NotFound";

import "./App.css";

export default function App() {
    const { user } = useAuth();
    const location = useLocation();

    if (
        user?.mustChangePassword &&
        location.pathname !== "/change-password"
    ) {
        return <Navigate to="/change-password" replace />;
    }

    return (
        <Routes>

            <Route element={<Layout />}>

                <Route index element={<Home />} />

                <Route path="about" element={<About />} />

                <Route path="jobs" element={<Jobs />} />

                <Route path="login" element={<Login />} />

                <Route path="register" element={<Register />} />

                <Route
                    path="recruiter-register"
                    element={<RecruiterRegister />}
                />

                <Route
                    path="forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="reset-password"
                    element={<ResetPassword />}
                />

                <Route
                    path="change-password"
                    element={<ChangePassword />}
                />

                <Route element={
                    <ProtectedRoute roles={[
                        "STUDENT",
                        "RECRUITER",
                        "ADMIN"
                    ]} />
                }>

                    <Route
                        path="placement-drives"
                        element={<PlacementDrives />}
                    />

                </Route>

                <Route element={
                    <ProtectedRoute roles={["STUDENT"]} />
                }>

                    <Route
                        path="student-dashboard"
                        element={<StudentDashboard />}
                    />

                    <Route
                        path="applications"
                        element={<Applications />}
                    />

                </Route>

                <Route element={
                    <ProtectedRoute roles={["RECRUITER"]} />
                }>

                    <Route
                        path="recruiter-dashboard"
                        element={<RecruiterDashboard />}
                    />

                </Route>

                <Route element={
                    <ProtectedRoute roles={["ADMIN"]} />
                }>

                    <Route
                        path="admin-dashboard"
                        element={<AdminDashboard />}
                    />

                </Route>

                <Route path="*" element={<NotFound />} />

            </Route>

        </Routes>
    );
}
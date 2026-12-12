import PlacementDrives from "./pages/PlacementDrives";
import { Routes, Route } from "react-router-dom";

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
import NotFound from "./pages/NotFound";

import "./App.css";

export default function App() {
    return (
        <Routes>

            <Route element={<Layout />}>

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

                <Route index element={<Home />} />

                <Route path="about" element={<About />} />

                <Route path="jobs" element={<Jobs />} />

                <Route path="login" element={<Login />} />

                <Route path="register" element={<Register />} />

                <Route
                    path="recruiter-register"
                    element={<RecruiterRegister />}
                />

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

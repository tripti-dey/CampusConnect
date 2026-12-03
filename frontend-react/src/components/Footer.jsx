import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="footer">
            <h3>CampusConnect</h3>

            <p>Campus Placement and Recruitment Management System</p>

            <div className="footer-links">
                <Link to="/">Home</Link>
                <Link to="/about">About</Link>
                <Link to="/jobs">Jobs</Link>
                <Link to="/recruiter-register">
                    Recruiter Registration
                </Link>
            </div>

            <p>
                Copyright {new Date().getFullYear()} CampusConnect.
                All rights reserved.
            </p>
        </footer>
    );
}

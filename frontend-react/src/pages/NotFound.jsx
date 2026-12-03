import { Link } from "react-router-dom";

export default function NotFound() {

    return (
        <section className="hero">

            <h1>404</h1>

            <h2>Page Not Found</h2>

            <p>The requested page does not exist.</p>

            <Link to="/" className="primary-button">
                Return Home
            </Link>

        </section>
    );
}

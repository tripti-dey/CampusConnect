export default function About() {

    return (
        <section className="section">

            <h1>About CampusConnect</h1>

            <article className="card">

                <h2>Our Mission</h2>

                <p>
                    CampusConnect is a Campus Placement and
                    Recruitment Management System designed
                    to connect students, recruiters and
                    placement administrators.
                </p>

            </article>

            <div className="features-grid">

                <article className="card">
                    <h3>Student Management</h3>
                    <p>
                        Student profiles, eligibility checking,
                        job applications and placement tracking.
                    </p>
                </article>

                <article className="card">
                    <h3>Recruitment Management</h3>
                    <p>
                        Job publishing, applicant management
                        and recruitment status updates.
                    </p>
                </article>

                <article className="card">
                    <h3>Placement Administration</h3>
                    <p>
                        Account approvals, announcements,
                        job monitoring and placement reports.
                    </p>
                </article>

            </div>

            <article className="card">

                <h2>Technology Stack</h2>

                <p>Current frontend: React.js and Vite.</p>

                <p>
                    Planned backend: Node.js, Express.js,
                    Prisma ORM and MySQL.
                </p>

            </article>

        </section>
    );
}

import { useEffect, useState } from "react";

import { fetchAdminRoundOverview } from "../services/roundApi";

import { getApiError } from "../services/http";

export default function AdminRoundOverview() {

    const [open, setOpen] = useState(false);
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {

        if (!open) return;

        const controller = new AbortController();
        let active = true;

        setLoading(true);
        setError("");

        fetchAdminRoundOverview(controller.signal)
            .then(result => {
                if (active) setData(result);
            })
            .catch(err => {
                if (active) setError(getApiError(err));
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
            controller.abort();
        };

    }, [open]);

    const stats = data?.statistics || data?.summary || data;

    const rounds = Array.isArray(data)
        ? data
        : data?.rounds;

    return (

        <article className="card">

            <h2>Recruitment Round Overview</h2>

            <button
                className="primary-button"
                onClick={() => setOpen(previous => !previous)}
            >
                {open ? "Hide Overview" : "View Recruitment Rounds"}
            </button>

            {open && (

                <section>

                    {loading && <p>Loading overview...</p>}

                    {error && <p className="error">{error}</p>}

                    {stats && (

                        <div className="stats-grid">

                            {Object.entries(stats)
                                .filter(([, value]) =>
                                    typeof value === "number"
                                )
                                .map(([key, value]) => (

                                    <article
                                        className="card stat-card"
                                        key={key}
                                    >

                                        <h3>
                                            {key.replace(
                                                /([A-Z])/g, " $1"
                                            )}
                                        </h3>

                                        <strong>{value}</strong>

                                    </article>

                                ))}

                        </div>

                    )}

                    {Array.isArray(rounds) && rounds.map(round => (

                        <article
                            className="card"
                            key={round.id}
                        >

                            <h3>{round.name}</h3>

                            <p>
                                Job: {round.job?.title || round.jobTitle}
                            </p>

                            <p>
                                {round.type} | {round.status}
                            </p>

                            <p>Round Number: {round.roundNumber}</p>

                        </article>

                    ))}

                    {data &&
                        !Array.isArray(rounds) &&
                        !Object.values(stats || {}).some(
                            value => typeof value === "number"
                        ) && (

                        <p>Overview response requires field mapping.</p>

                    )}

                </section>

            )}

        </article>
    );
}

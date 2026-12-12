import { useEffect, useState } from "react";

import { fetchStudentProgress } from "../services/roundApi";

import { getApiError } from "../services/http";

export default function StudentRoundProgress({ applicationId }) {

    const [open, setOpen] = useState(false);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {

        if (!open) return;

        const controller = new AbortController();
        let active = true;

        setLoading(true);
        setError("");
        setData(null);

        fetchStudentProgress(
            applicationId,
            controller.signal
        )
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

    }, [open, applicationId]);

    const rounds = Array.isArray(data)
        ? data
        : data?.rounds;

    return (

        <section>

            <button
                className="secondary-button"
                onClick={() => setOpen(previous => !previous)}
            >
                {open ? "Hide Progress" : "View Recruitment Progress"}
            </button>

            {open && (

                <div className="card">

                    <h3>Recruitment Progress</h3>

                    {loading && <p>Loading progress...</p>}

                    {error && <p className="error">{error}</p>}

                    {data && !Array.isArray(rounds) && (
                        <p>Unexpected recruitment progress response.</p>
                    )}

                    {Array.isArray(rounds) && !rounds.length && (
                        <p>No recruitment rounds available.</p>
                    )}

                    {rounds?.map(item => {

                        const round = item.round || item;

                        const result = item.result ||
                            item.roundResult ||
                            item.results?.[0];

                        return (

                            <article
                                key={round.id}
                                className="card"
                            >

                                <h3>
                                    Round {round.roundNumber}: {round.name}
                                </h3>

                                <p>{round.type}</p>

                                <p>Round status: {round.status}</p>

                                <p>
                                    Scheduled: {
                                        round.scheduledAt
                                            ? new Date(round.scheduledAt)
                                                .toLocaleString("en-IN")
                                            : "Not scheduled"
                                    }
                                </p>

                                <p>Venue: {round.venue || "-"}</p>

                                <p>
                                    Result: {
                                        result?.status ||
                                        item.resultStatus ||
                                        "Not assigned"
                                    }
                                </p>

                                {(result?.score ?? item.score) != null && (

                                    <p>
                                        Score: {result?.score ?? item.score}
                                        {" / "}
                                        {result?.maxScore ?? item.maxScore}
                                    </p>

                                )}

                                <p>{round.instructions}</p>

                                <p>{result?.feedback ?? item.feedback}</p>

                                {round.meetingLink &&
                                    /^https?:\/\//i.test(round.meetingLink) && (

                                    <a
                                        href={round.meetingLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Join Meeting
                                    </a>

                                )}

                            </article>

                        );
                    })}

                </div>

            )}

        </section>
    );
}

import { useEffect, useState, useRef } from "react";

import {
    fetchNotifications,
    fetchUnreadCount,
    markNotificationRead,
    markAllNotificationsRead
} from "../services/notificationApi";

import "../notification.css";

export default function NotificationBell() {

    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(null);
    const [loading, setLoading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [version, setVersion] = useState(0);

    const containerRef = useRef(null);
    const buttonRef = useRef(null);
    const actionLock = useRef(false);

    // Fetch unread count automatically.
    useEffect(() => {

        const controller = new AbortController();
        let active = true;
        let requesting = false;

        async function loadCount() {

            if (requesting || actionLock.current) return;

            requesting = true;

            try {

                const count = await fetchUnreadCount(
                    controller.signal
                );

                if (active && !actionLock.current) {
                    setUnreadCount(count);
                }

            } catch {

                if (active) {
                    setUnreadCount(null);
                }

            } finally {
                requesting = false;
            }
        }

        loadCount();

        const timer = setInterval(loadCount, 30000);

        return () => {
            active = false;
            clearInterval(timer);
            controller.abort();
        };

    }, [version, busy]);

    // Load notifications when the panel opens.
    useEffect(() => {

        if (!open) return;

        const controller = new AbortController();
        let active = true;

        setLoading(true);
        setError("");

        fetchNotifications(controller.signal)

            .then(data => {

                if (active) {
                    setNotifications(data);
                }

            })

            .catch(() => {

                if (active) {
                    setError("Unable to load notifications.");
                }

            })

            .finally(() => {

                if (active) {
                    setLoading(false);
                }

            });

        return () => {
            active = false;
            controller.abort();
        };

    }, [open, version]);

    // Close when clicking outside or pressing Escape.
    useEffect(() => {

        if (!open) return;

        function handleOutsideClick(event) {

            if (
                containerRef.current &&
                !containerRef.current.contains(event.target)
            ) {
                setOpen(false);
            }
        }

        function handleEscape(event) {

            if (event.key === "Escape") {
                setOpen(false);
                buttonRef.current?.focus();
            }
        }

        document.addEventListener(
            "mousedown",
            handleOutsideClick
        );

        document.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {

            document.removeEventListener(
                "mousedown",
                handleOutsideClick
            );

            document.removeEventListener(
                "keydown",
                handleEscape
            );
        };

    }, [open]);

    async function handleMarkRead(id) {

        if (actionLock.current) return;

        actionLock.current = true;
        setBusy(true);
        setError("");

        try {

            const response = await markNotificationRead(id);

            if (!response.success) {
                throw new Error(
                    response.message || "Update failed"
                );
            }

            setNotifications(previous =>
                previous.map(item =>
                    item.id === id
                        ? { ...item, isRead: true }
                        : item
                )
            );

            setVersion(previous => previous + 1);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to mark notification as read."
            );

        } finally {

            actionLock.current = false;
            setBusy(false);
        }
    }

    async function handleMarkAllRead() {

        if (actionLock.current) return;

        actionLock.current = true;
        setBusy(true);
        setError("");

        try {

            const response =
                await markAllNotificationsRead();

            if (!response.success) {
                throw new Error(
                    response.message || "Update failed"
                );
            }

            setNotifications(previous =>
                previous.map(item => ({
                    ...item,
                    isRead: true
                }))
            );

            setVersion(previous => previous + 1);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to mark all notifications as read."
            );

        } finally {

            actionLock.current = false;
            setBusy(false);
        }
    }

    return (

        <div
            className="notification-container"
            ref={containerRef}
        >

            <button
                ref={buttonRef}
                type="button"
                className="notification-bell"
                aria-label={`Notifications, ${
                    unreadCount === null
                        ? "unread count unavailable"
                        : `${unreadCount} unread`
                }`}
                aria-expanded={open}
                aria-controls="notification-panel"
                onClick={() => setOpen(previous => !previous)}
            >

                <svg
                    width="23"
                    height="23"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/>
                    <path d="M10 21h4"/>
                </svg>

                {unreadCount > 0 && (

                    <span className="notification-count">
                        {unreadCount > 99
                            ? "99+"
                            : unreadCount}
                    </span>

                )}

            </button>

            {open && (

                <section
                    className="notification-panel"
                    id="notification-panel"
                    aria-label="Notifications"
                >

                    <div className="notification-header">

                        <div>
                            <h3>Notifications</h3>
                            <small>
                                {unreadCount === null
                                    ? "Unread count unavailable"
                                    : `${unreadCount} unread`}
                            </small>
                        </div>

                        <button
                            type="button"
                            className="notification-text-button"
                            disabled={busy || loading}
                            onClick={() =>
                                setVersion(previous => previous + 1)
                            }
                        >
                            Refresh
                        </button>

                        <button
                            type="button"
                            className="notification-text-button"
                            aria-label="Close notifications"
                            onClick={() => {
                                setOpen(false);
                                buttonRef.current?.focus();
                            }}
                        >
                            Close
                        </button>

                    </div>

                    <div className="notification-actions">

                        <button
                            type="button"
                            className="notification-text-button"
                            disabled={
                                busy ||
                                loading ||
                                (
                                    unreadCount === 0 &&
                                    !notifications.some(
                                        item => !item.isRead
                                    )
                                )
                            }
                            onClick={handleMarkAllRead}
                        >
                            Mark all as read
                        </button>

                    </div>

                    {error && (

                        <p
                            className="notification-error"
                            role="alert"
                        >
                            {error}
                        </p>

                    )}

                    {loading ? (

                        <p className="notification-empty">
                            Loading notifications...
                        </p>

                    ) : notifications.length === 0 ? (

                        <p className="notification-empty">
                            {error
                                ? "Please try refreshing."
                                : "No notifications yet."}
                        </p>

                    ) : (

                        <div className="notification-list">

                            {notifications.map(item => (

                                <article
                                    key={item.id}
                                    className={
                                        `notification-item ${
                                            !item.isRead
                                                ? "notification-unread"
                                                : ""
                                        }`
                                    }
                                >

                                    <div className="notification-title">

                                        <h4>{item.title}</h4>

                                        {!item.isRead && (
                                            <span
                                                className="notification-dot"
                                                aria-label="Unread"
                                            />
                                        )}

                                    </div>

                                    <p>{item.message}</p>

                                    <small>
                                        {new Date(
                                            item.createdAt
                                        ).toLocaleString("en-IN", {
                                            dateStyle: "medium",
                                            timeStyle: "short"
                                        })}
                                    </small>

                                    {!item.isRead && (

                                        <button
                                            type="button"
                                            className="notification-text-button"
                                            disabled={busy}
                                            onClick={() =>
                                                handleMarkRead(item.id)
                                            }
                                        >
                                            Mark as read
                                        </button>

                                    )}

                                </article>

                            ))}

                        </div>

                    )}

                </section>

            )}

        </div>
    );
}

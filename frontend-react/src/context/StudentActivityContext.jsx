import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    useRef
} from "react";

import { useAuth } from "./AuthContext";

import {
    fetchApplications,
    applyForJob,
    withdrawApplication
} from "../services/applicationApi";

import {
    fetchSavedJobs,
    saveJob,
    removeSavedJob
} from "../services/savedJobApi";

import { getApiError } from "../services/http";

const StudentActivityContext = createContext(null);

export function StudentActivityProvider({ children }) {

    const { user } = useAuth();

    const studentId =
        user?.role === "STUDENT" ? user.id : null;

    return (
        <StudentActivityStore
            key={studentId ?? "guest"}
            studentId={studentId}
        >
            {children}
        </StudentActivityStore>
    );
}

function StudentActivityStore({ children, studentId }) {

    const [applications, setApplications] = useState([]);
    const [savedJobs, setSavedJobs] = useState([]);
    const [loading, setLoading] = useState(Boolean(studentId));
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [version, setVersion] = useState(0);

    const requestLock = useRef(false);
    const requestNumber = useRef(0);

    const refresh = useCallback(async (signal) => {

        if (!studentId) return false;

        const currentRequest = ++requestNumber.current;

        setLoading(true);
        setError("");

        try {

            const [applicationData, savedData] =
                await Promise.all([
                    fetchApplications(signal),
                    fetchSavedJobs(signal)
                ]);

            if (
                signal?.aborted ||
                currentRequest !== requestNumber.current
            ) {
                return false;
            }

            setApplications(applicationData);
            setSavedJobs(savedData);

            return true;

        } catch (err) {

            if (
                !signal?.aborted &&
                currentRequest === requestNumber.current
            ) {
                setError(
                    err.response || err.request
                        ? getApiError(err)
                        : err.message
                );
            }

            return false;

        } finally {

            if (
                !signal?.aborted &&
                currentRequest === requestNumber.current
            ) {
                setLoading(false);
            }
        }

    }, [studentId]);

    useEffect(() => {

        const controller = new AbortController();

        if (studentId) {
            refresh(controller.signal);
        }

        return () => controller.abort();

    }, [studentId, refresh]);

    async function executeAction(action, successMessage) {

        if (!studentId) {
            return {
                success: false,
                message: "Please log in as a student."
            };
        }

        if (requestLock.current) {
            return {
                success: false,
                message: "Please wait for the current request."
            };
        }

        requestLock.current = true;
        setBusy(true);

        try {

            const response = await action();

            if (response.success !== true) {
                return {
                    success: false,
                    message: response.message || "Request failed."
                };
            }

            const refreshed = await refresh();

            setVersion(previous => previous + 1);

            return {
                success: true,
                message: refreshed
                    ? successMessage
                    : successMessage + " Refresh to update the list."
            };

        } catch (err) {

            if (err.response?.status === 409) {
                await refresh();
            }

            return {
                success: false,
                message: getApiError(err)
            };

        } finally {

            requestLock.current = false;
            setBusy(false);
        }
    }

    function apply(jobId) {

        return executeAction(
            () => applyForJob(jobId),
            "Application submitted successfully."
        );
    }

    function toggleSaved(jobId) {

        const alreadySaved = savedJobs.some(
            item => item.jobId === jobId
        );

        return executeAction(
            () => alreadySaved
                ? removeSavedJob(jobId)
                : saveJob(jobId),
            alreadySaved
                ? "Job removed from saved jobs."
                : "Job saved successfully."
        );
    }

    function withdraw(applicationId) {

        return executeAction(
            () => withdrawApplication(applicationId),
            "Application withdrawn successfully."
        );
    }

    return (
        <StudentActivityContext.Provider value={{
            applications,
            savedJobs,
            loading,
            error,
            busy,
            version,
            refresh,
            apply,
            toggleSaved,
            withdraw
        }}>
            {children}
        </StudentActivityContext.Provider>
    );
}

export function useStudentActivity() {
    return useContext(StudentActivityContext);
}

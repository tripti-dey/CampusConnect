import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { fetchJobs } from "../services/api";
import { getStorage, setStorage } from "../services/storage";
import {
    checkEligibility,
    isJobOpen,
    getAllowedStatuses
} from "../utils/eligibility";

import { useAuth } from "./AuthContext";

const PlacementContext = createContext(null);

export function PlacementProvider({ children }) {

    const { user } = useAuth();

    const [jobs, setJobs] = useState(
        () => getStorage("jobs", [])
    );

    const [applications, setApplications] = useState(
        () => getStorage("applications", [])
    );

    const [savedJobs, setSavedJobs] = useState(
        () => getStorage("savedJobs", [])
    );

    const [announcements, setAnnouncements] = useState(
        () => getStorage("announcements", [])
    );

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        async function initializeJobs() {

            try {
                const stored = getStorage("jobs", null);

                if (stored !== null) {
                    setJobs(stored);
                } else {
                    const data = await fetchJobs({
                        signal: controller.signal
                    });

                    if (!controller.signal.aborted) {
                        setJobs(data);
                        setStorage("jobs", data);
                    }
                }

            } catch (err) {

                if (err.name !== "AbortError") {
                    setError(err.message);
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        initializeJobs();

        return () => controller.abort();

    }, []);

    function commit(key, value, setter) {

        if (!setStorage(key, value)) {
            return {
                success: false,
                message: "Unable to save changes."
            };
        }

        setter(value);

        return {
            success: true,
            message: "Changes saved successfully."
        };
    }

    function applyForJob(jobId) {

        if (user?.role !== "STUDENT") {
            return {
                success: false,
                message: "Student login required."
            };
        }

        const job = jobs.find(item => item.id === jobId);

        if (!job || !isJobOpen(job)) {
            return {
                success: false,
                message: "Job is unavailable."
            };
        }

        if (!checkEligibility(user, job).isEligible) {
            return {
                success: false,
                message: "You are not eligible."
            };
        }

        if (applications.some(item =>
            item.studentId === user.id &&
            item.jobId === jobId
        )) {
            return {
                success: false,
                message: "You have already applied."
            };
        }

        const application = {
            applicationId: crypto.randomUUID(),
            studentId: user.id,
            studentName: user.fullName,
            branch: user.branch,
            cgpa: user.cgpa,
            jobId: job.id,
            jobTitle: job.title,
            company: job.company,
            appliedDate: new Date().toISOString(),
            status: "PENDING"
        };

        return commit(
            "applications",
            [...applications, application],
            setApplications
        );
    }

    function toggleSavedJob(jobId) {

        if (user?.role !== "STUDENT") {
            return {
                success: false,
                message: "Student login required."
            };
        }

        const exists = savedJobs.some(item =>
            item.studentId === user.id &&
            item.jobId === jobId
        );

        const updated = exists
            ? savedJobs.filter(item =>
                !(item.studentId === user.id &&
                  item.jobId === jobId)
            )
            : [...savedJobs, {
                studentId: user.id,
                jobId
            }];

        return commit("savedJobs", updated, setSavedJobs);
    }

    function withdrawApplication(applicationId) {

        const application = applications.find(item =>
            item.applicationId === applicationId &&
            item.studentId === user?.id
        );

        if (
            user?.role !== "STUDENT" ||
            !application ||
            application.status !== "PENDING"
        ) {
            return {
                success: false,
                message: "Application cannot be withdrawn."
            };
        }

        const updated = applications.map(item =>
            item.applicationId === applicationId
                ? {
                    ...item,
                    status: "WITHDRAWN",
                    updatedAt: new Date().toISOString()
                }
                : item
        );

        return commit(
            "applications",
            updated,
            setApplications
        );
    }

    function publishJob(data) {

        if (user?.role !== "RECRUITER") {
            return {
                success: false,
                message: "Recruiter login required."
            };
        }

        const job = {
            ...data,
            id: Math.max(100, ...jobs.map(item => item.id)) + 1,
            recruiterId: user.recruiterId,
            company: user.companyName,
            status: "ACTIVE",
            createdAt: new Date().toISOString()
        };

        return commit("jobs", [...jobs, job], setJobs);
    }

    function updateJob(jobId, data) {

        const job = jobs.find(item =>
            item.id === jobId &&
            item.recruiterId === user?.recruiterId
        );

        if (user?.role !== "RECRUITER" || !job) {
            return {
                success: false,
                message: "Unauthorized action."
            };
        }

        const updated = jobs.map(item =>
            item.id === jobId
                ? {
                    ...item,
                    ...data,
                    id: item.id,
                    recruiterId: item.recruiterId,
                    company: item.company,
                    status: item.status
                }
                : item
        );

        return commit("jobs", updated, setJobs);
    }

    function toggleJobStatus(jobId) {

        const job = jobs.find(item => item.id === jobId);

        const allowed = user?.role === "ADMIN" ||
            (
                user?.role === "RECRUITER" &&
                job?.recruiterId === user.recruiterId
            );

        if (!job || !allowed) {
            return {
                success: false,
                message: "Unauthorized action."
            };
        }

        const updated = jobs.map(item =>
            item.id === jobId
                ? {
                    ...item,
                    status: item.status === "ACTIVE"
                        ? "CLOSED"
                        : "ACTIVE"
                }
                : item
        );

        return commit("jobs", updated, setJobs);
    }

    function updateApplicationStatus(applicationId, status) {

        const application = applications.find(item =>
            item.applicationId === applicationId
        );

        const job = jobs.find(item =>
            item.id === application?.jobId
        );

        if (
            user?.role !== "RECRUITER" ||
            !application ||
            !job ||
            job.recruiterId !== user.recruiterId
        ) {
            return {
                success: false,
                message: "Unauthorized action."
            };
        }

        if (!getAllowedStatuses(application.status).includes(status)) {
            return {
                success: false,
                message: "Invalid status transition."
            };
        }

        const updated = applications.map(item =>
            item.applicationId === applicationId
                ? {
                    ...item,
                    status,
                    updatedAt: new Date().toISOString()
                }
                : item
        );

        return commit(
            "applications",
            updated,
            setApplications
        );
    }

    function publishAnnouncement(data) {

        if (user?.role !== "ADMIN") {
            return {
                success: false,
                message: "Unauthorized action."
            };
        }

        const announcement = {
            ...data,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString()
        };

        return commit(
            "announcements",
            [...announcements, announcement],
            setAnnouncements
        );
    }

    return (
        <PlacementContext.Provider value={{
            jobs,
            applications,
            savedJobs,
            announcements,
            loading,
            error,
            applyForJob,
            toggleSavedJob,
            withdrawApplication,
            publishJob,
            updateJob,
            toggleJobStatus,
            updateApplicationStatus,
            publishAnnouncement
        }}>
            {children}
        </PlacementContext.Provider>
    );
}

export function usePlacement() {
    return useContext(PlacementContext);
}

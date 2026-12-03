import { createContext, useContext, useState } from "react";
import { getStorage, setStorage, removeStorage } from "../services/storage";

const AuthContext = createContext(null);

const demoUsers = [
    {
        id: 1,
        fullName: "Demo Student",
        email: "student@campusconnect.com",
        role: "STUDENT",
        accountStatus: "ACTIVE",
        branch: "ECE",
        cgpa: 8.25,
        graduationYear: 2027,
        backlogs: 0,
        rollNumber: "ECE001",
        college: "Example Engineering College",
        skills: ["Java", "MySQL", "JavaScript"]
    },
    {
        id: 2,
        fullName: "Demo Recruiter",
        email: "recruiter@campusconnect.com",
        role: "RECRUITER",
        companyName: "Example Technologies",
        recruiterId: 1,
        accountStatus: "APPROVED"
    },
    {
        id: 3,
        fullName: "Placement Administrator",
        email: "admin@campusconnect.com",
        role: "ADMIN",
        accountStatus: "ACTIVE"
    }
];

export function AuthProvider({ children }) {

    const [users, setUsers] = useState(
        () => getStorage("users", demoUsers)
    );

    const [sessionId, setSessionId] = useState(
        () => getStorage("session", null)
    );

    const user = users.find(
        item => item.id === sessionId &&
        ["ACTIVE", "APPROVED"].includes(item.accountStatus)
    ) || null;

    function login(email, password) {

        const account = users.find(
            item => item.email.toLowerCase() ===
            email.trim().toLowerCase()
        );

        if (!account || password !== "Demo@123") {
            return {
                success: false,
                message: "Invalid demo credentials."
            };
        }

        if (!["ACTIVE", "APPROVED"].includes(account.accountStatus)) {
            return {
                success: false,
                message: "Account is inactive or awaiting approval."
            };
        }

        if (!setStorage("session", account.id)) {
            return {
                success: false,
                message: "Unable to save session."
            };
        }

        setSessionId(account.id);

        return {
            success: true,
            user: account
        };
    }

    function logout() {
        removeStorage("session");
        setSessionId(null);
    }

    function register(data, role) {

        if (!["STUDENT", "RECRUITER"].includes(role)) {
            return {
                success: false,
                message: "Invalid registration role."
            };
        }

        const email = data.email.trim().toLowerCase();

        if (users.some(item => item.email.toLowerCase() === email)) {
            return {
                success: false,
                message: "Email already registered."
            };
        }

        const profile = { ...data };

        delete profile.password;
        delete profile.confirmPassword;
        delete profile.terms;

        const newUser = {
            ...profile,
            id: crypto.randomUUID(),
            email,
            role,
            accountStatus: role === "RECRUITER"
                ? "PENDING"
                : "ACTIVE"
        };

        if (role === "RECRUITER") {
            newUser.recruiterId = newUser.id;
        }

        const updatedUsers = [...users, newUser];

        if (!setStorage("users", updatedUsers)) {
            return {
                success: false,
                message: "Unable to save registration."
            };
        }

        setUsers(updatedUsers);

        return {
            success: true,
            message: role === "RECRUITER"
                ? "Registration submitted for approval."
                : "Demo registration successful."
        };
    }

    function updateAccountStatus(id, status) {

        if (user?.role !== "ADMIN") return false;

        const account = users.find(item => item.id === id);

        if (!account || account.role === "ADMIN") return false;

        const allowed = account.role === "STUDENT"
            ? ["ACTIVE", "INACTIVE"]
            : ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"];

        if (!allowed.includes(status)) return false;

        const updatedUsers = users.map(item =>
            item.id === id
                ? { ...item, accountStatus: status }
                : item
        );

        if (!setStorage("users", updatedUsers)) return false;

        setUsers(updatedUsers);

        return true;
    }

    return (
        <AuthContext.Provider value={{
            user,
            users,
            login,
            logout,
            register,
            updateAccountStatus,
            isAuthenticated: Boolean(user)
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

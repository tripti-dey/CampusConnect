import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import {
    loginUser,
    getCurrentUser
} from "../services/authApi";

import http, {
    saveToken,
    getToken,
    removeToken,
    getApiError
} from "../services/http";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {

        let active = true;

        const interceptor = http.interceptors.response.use(
            response => response,
            error => {

                const status = error.response?.status;

                const requestToken =
                    error.config?.headers?.Authorization;

                const currentToken = getToken();

                if (
                    status === 401 &&
                    currentToken &&
                    requestToken === `Bearer ${currentToken}`
                ) {
                    removeToken();
                    setUser(null);
                }

                return Promise.reject(error);
            }
        );

        async function restoreSession() {

            const token = getToken();

            if (!token) {
                if (active) setAuthLoading(false);
                return;
            }

            try {

                const response = await getCurrentUser();

                const account =
                    response.user ??
                    response.data?.user ??
                    response.data;

                if (!account?.id || !account?.role) {
                    throw new Error("Invalid user response.");
                }

                if (active && getToken() === token) {
                    setUser(account);
                }

            } catch {

                if (active && getToken() === token) {
                    removeToken();
                    setUser(null);
                }

            } finally {

                if (active) setAuthLoading(false);
            }
        }

        restoreSession();

        return () => {
            active = false;
            http.interceptors.response.eject(interceptor);
        };

    }, []);

    async function login(email, password) {

        try {

            const response = await loginUser({
                email: email.trim().toLowerCase(),
                password
            });

            const token =
                response.token ??
                response.data?.token;

            const account =
                response.user ??
                response.data?.user;

            if (!token || !account?.id || !account?.role) {
                return {
                    success: false,
                    message: "Invalid authentication response."
                };
            }

            saveToken(token);

            setUser(account);

            return {
                success: true,
                user: account
            };

        } catch (error) {

            return {
                success: false,
                message: getApiError(error)
            };
        }
    }

    function logout() {
        removeToken();
        setUser(null);
    }

    // Temporary compatibility until Batch 17.4
    function register() {
        return {
            success: false,
            message: "Registration integration is in progress."
        };
    }

    // Temporary compatibility until admin integration
    function updateAccountStatus() {
        return false;
    }

    return (
        <AuthContext.Provider value={{
            user,
            users: user ? [user] : [],
            login,
            logout,
            register,
            updateAccountStatus,
            authLoading,
            isAuthenticated: Boolean(user)
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
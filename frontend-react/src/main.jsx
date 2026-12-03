import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { PlacementProvider } from "./context/PlacementContext";

import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")).render(

    <StrictMode>

        <HashRouter>

            <AuthProvider>

                <PlacementProvider>

                    <App />

                </PlacementProvider>

            </AuthProvider>

        </HashRouter>

    </StrictMode>

);

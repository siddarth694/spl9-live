import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import {
  BrowserRouter,
  HashRouter
} from "react-router-dom";

import { AuctionProvider } from "./context/AuctionContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

import App from "./App.jsx";
import "./index.css";

const Router =
  import.meta.env.MODE === "github"
    ? HashRouter
    : BrowserRouter;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Router>
      <AuthProvider>
        <AuctionProvider>
          <App />
        </AuctionProvider>
      </AuthProvider>
    </Router>
  </StrictMode>
);
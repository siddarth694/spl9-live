import {
  Routes,
  Route,
  Navigate,
  Link
} from "react-router-dom";

import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Players from "./pages/Players";
import Auction from "./pages/Auction";
import Teams from "./pages/Teams";
import History from "./pages/History";
import Settings from "./pages/Settings";
import AdminLogin from "./pages/AdminLogin";

import { useAuth } from "./context/AuthContext";
import { useAuction } from "./context/AuctionContext";

import {
  Trophy,
  LoaderCircle,
  Database,
  WifiOff,
  AlertTriangle,
  ShieldCheck,
  ArrowLeft,
  Settings as SettingsIcon
} from "lucide-react";

// ==========================================
// GLOBAL LOADING SCREEN
// ==========================================

function LoadingScreen({
  message = "Connecting to live auction database..."
}) {

  return (

    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">

      <Trophy
        size={75}
        className="text-yellow-400 mb-6"
      />

      <h1 className="text-3xl font-black">

        SPL SEASON 9

      </h1>

      <p className="text-yellow-400 mt-2">

        Suraiahpalli Premier League

      </p>

      <LoaderCircle
        size={38}
        className="animate-spin text-yellow-400 mt-8"
      />

      <p className="text-slate-400 mt-4">

        {message}

      </p>

    </div>

  );
}

// ==========================================
// ADMIN ROUTE PROTECTION
// ==========================================

function AdminRoute({ children }) {

  const {
    isAdmin,
    authLoading
  } = useAuth();

  if (authLoading) {

    return (

      <LoadingScreen
        message="Verifying administrator access..."
      />

    );
  }

  if (!isAdmin) {

    return <Navigate to="/admin" replace />;
  }

  return children;
}

// ==========================================
// DATABASE READINESS SCREEN
// ==========================================

function DatabaseWaitingScreen() {

  const {
    isAdmin
  } = useAuth();

  const {
    isLive,
    syncError
  } = useAuction();

  let Icon = Database;

  let title = isAdmin

    ? "Cloud Database Not Initialized"

    : "Auction Data Coming Soon";

  let description = isAdmin

    ? "Initialize the Firebase database using your verified SPL Season 9 JSON backup from Settings."

    : "The administrator is preparing the auction database. Players, teams and auction results will appear here automatically once the database is ready.";

  let iconColor = "text-yellow-400";

  // SYNCHRONIZATION ERROR

  if (syncError) {

    Icon = AlertTriangle;

    title = "Auction Data Unavailable";

    description =
      "Unable to synchronize with the auction database. Please try again when the connection is restored.";

    iconColor = "text-red-400";

  } else if (!isLive) {

    // OFFLINE OR CONNECTION UNAVAILABLE

    Icon = WifiOff;

    title = "Waiting for Connection";

    description =
      "The live auction database is currently unavailable. Check your internet connection.";

    iconColor = "text-orange-400";
  }

  return (

    <div className="min-h-[60vh] flex items-center justify-center">

      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl p-6 sm:p-12 text-center">

        <Icon
          size={70}
          className={`${iconColor} mx-auto`}
        />

        <h1 className="text-2xl sm:text-3xl font-bold mt-6">

          {title}

        </h1>

        <p className="text-slate-400 mt-4 leading-relaxed">

          {description}

        </p>

        {/* ADMIN ERROR DETAILS */}

        {isAdmin && syncError && (

          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mt-5 text-sm break-all">

            {syncError}

          </div>

        )}

        {/* ADMIN INITIALIZATION SHORTCUT */}

        {isAdmin && isLive && !syncError && (

          <div className="mt-6">

            <Link
              to="/settings"
              className="inline-flex items-center justify-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-black font-bold rounded-xl px-6 py-3"
            >

              <SettingsIcon size={20} />

              Open Database Settings

            </Link>

          </div>

        )}

        {/* SPECTATOR WAITING MESSAGE */}

        {!isAdmin && isLive && !syncError && (

          <div className="mt-6 text-yellow-400 font-medium">

            Stay tuned for SPL Season 9!

          </div>

        )}

        {/* DASHBOARD LINK */}

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 text-slate-400 hover:text-yellow-400 mt-6"
        >

          <ArrowLeft size={18} />

          Back to Dashboard

        </Link>

      </div>

    </div>

  );
}

// ==========================================
// DATABASE ROUTE PROTECTION
// ==========================================

function DatabaseRoute({ children }) {

  const {
    loading,
    databaseReady,
    isLive,
    syncError
  } = useAuction();

  // WAIT FOR FIREBASE

  if (loading) {

    return <LoadingScreen />;
  }

  // DO NOT DISPLAY PLACEHOLDER DATA

  if (!databaseReady) {

    return <DatabaseWaitingScreen />;
  }

  // DATABASE EXISTS:
  // ALLOW LAST RECEIVED DATA DURING OFFLINE MODE

  return (

    <>

      {/* GLOBAL SYNCHRONIZATION WARNING */}

      {syncError ? (

        <div
          role="alert"
          className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-5"
        >

          <div className="flex items-start gap-3">

            <AlertTriangle
              size={22}
              className="shrink-0"
            />

            <div>

              <h3 className="font-bold">

                Synchronization Error

              </h3>

              <p className="text-sm mt-1">

                Showing the last received auction data.
                Results may be outdated.

              </p>

            </div>

          </div>

        </div>

      ) : !isLive ? (

        <div
          role="status"
          className="bg-orange-500/10 border border-orange-500/30 text-orange-400 rounded-xl p-4 mb-5"
        >

          <div className="flex items-start gap-3">

            <WifiOff
              size={22}
              className="shrink-0"
            />

            <div>

              <h3 className="font-bold">

                Live Connection Unavailable

              </h3>

              <p className="text-sm mt-1">

                Showing the last received auction data.
                Live results may be outdated.

              </p>

            </div>

          </div>

        </div>

      ) : null}

      {children}

    </>

  );
}

// ==========================================
// MAIN APPLICATION
// ==========================================

export default function App() {

  const {
    isAdmin,
    authLoading
  } = useAuth();

  return (

    <div className="min-h-screen flex flex-col bg-slate-950 text-white">

      {/* GLOBAL NAVBAR */}

      <Navbar />

      {/* MAIN APPLICATION ROUTES */}

      <main className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 py-6 flex-1">

        <Routes>

          {/* DASHBOARD */}

          <Route
            path="/"
            element={<Dashboard />}
          />

          {/* REGISTERED PLAYERS */}

          <Route
            path="/players"
            element={

              <DatabaseRoute>

                <Players />

              </DatabaseRoute>

            }
          />

          {/* LIVE AUCTION */}

          <Route
            path="/auction"
            element={

              <DatabaseRoute>

                <Auction />

              </DatabaseRoute>

            }
          />

          {/* TEAM SQUADS */}

          <Route
            path="/teams"
            element={

              <DatabaseRoute>

                <Teams />

              </DatabaseRoute>

            }
          />

          {/* AUCTION HISTORY */}

          <Route
            path="/history"
            element={

              <DatabaseRoute>

                <History />

              </DatabaseRoute>

            }
          />

          {/* ADMIN LOGIN */}

          <Route
            path="/admin"
            element={<AdminLogin />}
          />

          {/* ADMIN SETTINGS */}

          <Route
            path="/settings"
            element={

              <AdminRoute>

                <Settings />

              </AdminRoute>

            }
          />

          {/* INVALID ROUTE */}

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </main>

      {/* GLOBAL FOOTER */}

      <footer className="border-t border-slate-800 py-7 text-center px-4">

        <div className="flex items-center justify-center gap-2">

          <Trophy
            size={20}
            className="text-yellow-400"
          />

          <p className="text-yellow-400 font-bold">

            SPL SEASON 9

          </p>

        </div>

        <p className="text-slate-400 text-sm mt-2">

          Suraiahpalli Premier League

        </p>

        <p className="text-slate-500 text-xs mt-2">

          Player Auction & Team Management System

        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">

          <span className="text-slate-500 text-xs">

            Powered by Firebase

          </span>

          {!authLoading && isAdmin && (

            <span className="inline-flex items-center gap-1.5 text-green-400 text-xs">

              <ShieldCheck size={14} />

              Administrator Access

            </span>

          )}

        </div>

        <p className="text-slate-600 text-xs mt-4">

          © 2026 Suraiahpalli Premier League

        </p>

      </footer>

    </div>

  );
}
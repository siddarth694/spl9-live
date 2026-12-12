import { useState } from "react";

import {
  NavLink,
  Link,
  useNavigate
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useAuction } from "../context/AuctionContext";

import {
  Trophy,
  LayoutDashboard,
  Users,
  Gavel,
  Shield,
  History,
  Settings,
  ShieldCheck,
  LogIn,
  LogOut,
  Radio,
  WifiOff,
  Database,
  LoaderCircle,
  AlertTriangle,
  Eye
} from "lucide-react";

// ==========================================
// FIREBASE CONNECTION STATUS
// ==========================================

function ConnectionStatus() {

  const {
    loading,
    saving,
    syncError,
    databaseReady,
    isLive
  } = useAuction();

  let label;
  let description;
  let Icon;
  let color;
  let animate = false;

  if (syncError) {

    label = "SYNC ERROR";
    description = "Firebase synchronization failed";
    Icon = AlertTriangle;
    color = "text-red-400";

  } else if (loading) {

    label = "CONNECTING";
    description = "Connecting to Firebase";
    Icon = LoaderCircle;
    color = "text-slate-400";
    animate = true;

  } else if (!isLive) {

    label = "OFFLINE";
    description = "Live connection unavailable";
    Icon = WifiOff;
    color = "text-orange-400";

  } else if (saving) {

    label = "SAVING";
    description = "Saving changes to Firebase";
    Icon = LoaderCircle;
    color = "text-blue-400";
    animate = true;

  } else if (!databaseReady) {

    label = "NOT INITIALIZED";
    description = "Waiting for database initialization";
    Icon = Database;
    color = "text-yellow-400";

  } else {

    label = "LIVE";
    description = "Connected to the live auction database";
    Icon = Radio;
    color = "text-green-400";

  }

  return (

    <div
      role="status"
      aria-live="polite"
      title={description}
      className={`inline-flex items-center gap-2 font-bold text-[11px] ${color}`}
    >

      {label === "LIVE" ? (

        <span className="relative flex h-2.5 w-2.5">

          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />

          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />

        </span>

      ) : (

        <Icon
          size={15}
          className={animate ? "animate-spin" : ""}
        />

      )}

      <span>{label}</span>

    </div>

  );

}

// ==========================================
// NAVBAR
// ==========================================

export default function Navbar() {

  const {
    isAdmin,
    authLoading,
    logout
  } = useAuth();

  const { saving } = useAuction();

  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);

  // ==========================================
  // NAVIGATION LINKS
  // ==========================================

  const links = [

    {
      to: "/",
      label: "Dashboard",
      icon: LayoutDashboard
    },

    {
      to: "/players",
      label: "Players",
      icon: Users
    },

    {
      to: "/auction",
      label: "Auction",
      icon: Gavel
    },

    {
      to: "/teams",
      label: "Teams",
      icon: Shield
    },

    {
      to: "/history",
      label: "History",
      icon: History
    }

  ];

  // ADMIN ONLY SETTINGS

  if (isAdmin && !authLoading) {

    links.push({

      to: "/settings",
      label: "Settings",
      icon: Settings

    });

  }

  // ==========================================
  // ADMIN LOGOUT
  // ==========================================

  async function handleLogout() {

    if (loggingOut || saving) return;

    setLoggingOut(true);

    try {

      await logout();

      navigate("/", { replace: true });

    } catch (error) {

      console.error("Logout failed:", error);

      alert("Logout failed. Please try again.");

    } finally {

      setLoggingOut(false);

    }

  }

  // ==========================================
  // NAVBAR UI
  // ==========================================

  return (

    <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur border-b border-slate-800">

      <div className="max-w-[1600px] mx-auto px-3 sm:px-6">

        {/* MAIN NAVIGATION */}

        <div className="flex items-center justify-between min-h-16 xl:min-h-20 gap-3">

          {/* SPL BRANDING */}

          <Link
            to="/"
            className="flex items-center gap-2 sm:gap-3 shrink-0"
          >

            <div className="bg-yellow-500/10 border border-yellow-500/30 p-2 sm:p-3 rounded-xl">

              <Trophy
                className="text-yellow-400"
                size={26}
              />

            </div>

            <div>

              <h1 className="text-lg sm:text-xl font-black text-yellow-400">

                SPL SEASON 9

              </h1>

              <p className="text-[8px] sm:text-[10px] text-slate-400">

                SURAIAHPALLI PREMIER LEAGUE

              </p>

            </div>

          </Link>

          {/* ==========================================
              DESKTOP NAVIGATION
          ========================================== */}

          <nav
            aria-label="Desktop navigation"
            className="hidden xl:flex items-center gap-1"
          >

            {links.map(({ to, label, icon: Icon }) => (

              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-2.5 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive

                      ? "bg-yellow-500/10 text-yellow-400"

                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`
                }
              >

                <Icon size={17} />

                {label}

              </NavLink>

            ))}

          </nav>

          {/* DESKTOP AUTHENTICATION */}

          <div className="hidden xl:flex items-center gap-2">

            {authLoading ? (

              <div className="flex items-center gap-2 text-slate-400 text-xs">

                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />

                Verifying

              </div>

            ) : isAdmin ? (

              <>

                <Link
                  to="/admin"
                  className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 text-green-400 px-3 py-2 rounded-lg text-xs font-bold"
                >

                  <ShieldCheck size={16} />

                  ADMIN

                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut || saving}
                  title={
                    saving
                      ? "Wait until saving is completed"
                      : "Logout"
                  }
                  className="flex items-center gap-2 text-red-400 hover:bg-red-500/10 px-3 py-2 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >

                  {loggingOut ? (

                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />

                  ) : (

                    <LogOut size={17} />

                  )}

                  {loggingOut ? "Logging out..." : "Logout"}

                </button>

              </>

            ) : (

              <Link
                to="/admin"
                className="flex items-center gap-2 bg-yellow-500 text-slate-950 font-bold px-4 py-2.5 rounded-lg text-sm hover:bg-yellow-400"
              >

                <LogIn size={17} />

                Admin Login

              </Link>

            )}

          </div>

        </div>

        {/* ==========================================
            MOBILE NAVIGATION - ALWAYS VISIBLE
        ========================================== */}

        <nav
          aria-label="Mobile navigation"
          className={`xl:hidden grid gap-1.5 py-2 border-t border-slate-800/70 ${
            isAdmin && !authLoading

              ? "grid-cols-4 sm:grid-cols-8"

              : "grid-cols-3 sm:grid-cols-6"
          }`}
        >

          {links.map(({ to, label, icon: Icon }) => (

            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `min-w-0 min-h-14 flex flex-col items-center justify-center gap-1 px-1 py-2 rounded-lg border text-[10px] sm:text-xs font-semibold transition-all ${
                  isActive

                    ? "bg-yellow-500/15 border-yellow-500/40 text-yellow-400"

                    : "bg-slate-900/70 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >

              <Icon size={19} className="shrink-0" />

              <span className="text-center leading-tight">

                {label}

              </span>

            </NavLink>

          ))}

          {/* MOBILE AUTHENTICATION */}

          {authLoading ? (

            <div className="min-h-14 flex flex-col items-center justify-center gap-1 px-1 py-2 rounded-lg bg-slate-900/70 border border-slate-800 text-slate-400 text-[10px] sm:text-xs">

              <LoaderCircle
                size={19}
                className="animate-spin"
              />

              <span>Verifying</span>

            </div>

          ) : isAdmin ? (

            <>

              {/* ADMIN PROFILE */}

              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `min-h-14 flex flex-col items-center justify-center gap-1 px-1 py-2 rounded-lg border text-[10px] sm:text-xs font-semibold transition ${
                    isActive

                      ? "bg-green-500/20 border-green-500/50 text-green-300"

                      : "bg-green-500/5 border-green-500/20 text-green-400 hover:bg-green-500/10"
                  }`
                }
              >

                <ShieldCheck size={19} />

                <span>Admin</span>

              </NavLink>

              {/* LOGOUT */}

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut || saving}
                title={
                  saving
                    ? "Wait until saving is completed"
                    : "Logout"
                }
                className="min-h-14 flex flex-col items-center justify-center gap-1 px-1 py-2 rounded-lg border border-red-500/20 bg-red-500/5 text-red-400 text-[10px] sm:text-xs font-semibold hover:bg-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >

                {loggingOut ? (

                  <LoaderCircle
                    size={19}
                    className="animate-spin"
                  />

                ) : (

                  <LogOut size={19} />

                )}

                <span className="text-center leading-tight">

                  {loggingOut

                    ? "Logging out"

                    : saving

                      ? "Saving..."

                      : "Logout"
                  }

                </span>

              </button>

            </>

          ) : (

            <NavLink
              to="/admin"
              className="min-h-14 flex flex-col items-center justify-center gap-1 px-1 py-2 rounded-lg bg-yellow-500 text-slate-950 text-[10px] sm:text-xs font-bold hover:bg-yellow-400 transition"
            >

              <LogIn size={19} />

              <span className="text-center leading-tight">

                Admin Login

              </span>

            </NavLink>

          )}

        </nav>

        {/* ==========================================
            GLOBAL FIREBASE STATUS BAR
        ========================================== */}

        <div className="flex items-center justify-between gap-3 py-2 border-t border-slate-800/70">

          {/* CONNECTION STATUS */}

          <ConnectionStatus />

          {/* DESKTOP STATUS DESCRIPTION */}

          <span className="hidden md:block text-slate-500 text-xs">

            SPL Season 9 Shared Auction Database

          </span>

          {/* USER MODE */}

          {authLoading ? (

            <span className="flex items-center gap-1.5 text-slate-400 text-[11px]">

              <LoaderCircle
                size={14}
                className="animate-spin"
              />

              Verifying Access

            </span>

          ) : isAdmin ? (

            <span className="flex items-center gap-1.5 text-green-400 text-[11px] font-medium">

              <ShieldCheck size={14} />

              Administrator Mode

            </span>

          ) : (

            <span className="flex items-center gap-1.5 text-blue-400 text-[11px] font-medium">

              <Eye size={14} />

              Spectator Mode

            </span>

          )}

        </div>

      </div>

    </header>

  );

}
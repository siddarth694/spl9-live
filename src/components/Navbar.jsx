import { useState, useEffect } from "react";

import {
  NavLink,
  Link,
  useNavigate,
  useLocation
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
  Menu,
  X,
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

  const {
    saving
  } = useAuction();

  const navigate = useNavigate();

  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);

  // CLOSE MOBILE MENU AFTER NAVIGATION

  useEffect(() => {

    setMenuOpen(false);

  }, [location.pathname]);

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

      setMenuOpen(false);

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

        <div className="flex items-center justify-between min-h-20 gap-3">

          {/* SPL BRANDING */}

          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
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

          {/* DESKTOP NAVIGATION */}

          <nav className="hidden xl:flex items-center gap-1">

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

          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            onClick={() => setMenuOpen(previous => !previous)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="xl:hidden p-2 rounded-lg bg-slate-800 text-white shrink-0"
          >

            {menuOpen

              ? <X size={24} />

              : <Menu size={24} />

            }

          </button>

        </div>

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

        {/* ==========================================
            MOBILE NAVIGATION
        ========================================== */}

        {menuOpen && (

          <nav
            id="mobile-navigation"
            className="xl:hidden border-t border-slate-800 py-4 space-y-2 max-h-[70vh] overflow-y-auto"
          >

            {links.map(({ to, label, icon: Icon }) => (

              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                    isActive

                      ? "bg-yellow-500/10 text-yellow-400"

                      : "text-slate-300 hover:bg-slate-800"
                  }`
                }
              >

                <Icon size={20} />

                {label}

              </NavLink>

            ))}

            {/* MOBILE AUTHENTICATION */}

            <div className="border-t border-slate-800 pt-3">

              {authLoading ? (

                <div className="flex items-center gap-3 text-slate-400 px-4 py-3">

                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />

                  Verifying Access

                </div>

              ) : isAdmin ? (

                <>

                  <Link
                    to="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 text-green-400 px-4 py-3"
                  >

                    <ShieldCheck size={20} />

                    Administrator Verified

                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut || saving}
                    className="w-full flex items-center gap-3 text-red-400 px-4 py-3 rounded-lg hover:bg-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed"
                  >

                    {loggingOut ? (

                      <LoaderCircle
                        size={20}
                        className="animate-spin"
                      />

                    ) : (

                      <LogOut size={20} />

                    )}

                    {loggingOut

                      ? "Logging out..."

                      : saving

                        ? "Saving changes..."

                        : "Logout"

                    }

                  </button>

                </>

              ) : (

                <Link
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center gap-2 bg-yellow-500 text-slate-950 font-bold px-4 py-3 rounded-lg"
                >

                  <LogIn size={20} />

                  Admin Login

                </Link>

              )}

            </div>

          </nav>

        )}

      </div>

    </header>

  );
}
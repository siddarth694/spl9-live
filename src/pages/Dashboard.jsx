import { Link } from "react-router-dom";

import { useAuction } from "../context/AuctionContext.jsx";

import TeamCard from "../components/TeamCard.jsx";

import {
    roles,
    roleIcons,
    MAX_RETENTIONS
} from "../utils/storage.js";

import {
    Trophy,
    Users,
    UserCheck,
    UserX,
    ShieldCheck,
    Wallet,
    Gavel,
    TrendingUp,
    ArrowRight,
    Clock,
    LayoutDashboard,
    Radio,
    WifiOff,
    LoaderCircle,
    Database,
    Eye,
    AlertTriangle,
    Settings
} from "lucide-react";

const format = value =>
    value.toLocaleString("en-IN");

const sectionClass =
    "bg-slate-900 border border-slate-700 rounded-xl p-5 sm:p-6";

// ==========================================
// STATISTICS CARD
// ==========================================

function StatCard({ label, value, Icon, color }) {

    return (

        <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 sm:p-5">

            <div className="flex items-center justify-between gap-3">

                <p className="text-slate-400 text-sm">

                    {label}

                </p>

                <Icon
                    size={23}
                    className={`${color} shrink-0`}
                />

            </div>

            <h2 className={`text-2xl sm:text-3xl font-bold mt-3 ${color}`}>

                {value}

            </h2>

        </div>

    );
}

// ==========================================
// DASHBOARD
// ==========================================

function Dashboard() {

    const {

        data,
        getTeamPlayers,
        getRetainedCount,
        getBasePrice,

        // FIREBASE STATES

        isAdmin,
        loading,
        saving,
        syncError,
        databaseReady,
        isLive,
        version

    } = useAuction();

    // ==========================================
    // PLAYER STATISTICS
    // ==========================================

    const totalPlayers = data.players.length;

    const availablePlayers = data.players.filter(
        p => p.status === "Available"
    ).length;

    const soldPlayers = data.players.filter(
        p => p.status === "Sold"
    ).length;

    const unsoldPlayers = data.players.filter(
        p => p.status === "Unsold"
    ).length;

    const retainedPlayers = data.players.filter(
        p => p.status === "Retained"
    ).length;

    const allocatedPlayers =
        soldPlayers + retainedPlayers;

    const maximumRetentions =
        data.teams.length * MAX_RETENTIONS;

    // ==========================================
    // TRANSACTION STATISTICS
    // ==========================================

    const saleTransactions = data.transactions.filter(
        t => t.type !== "Retained"
    );

    const retentionTransactions = data.transactions.filter(
        t => t.type === "Retained"
    );

    const directRetentions = retentionTransactions.filter(
        t => t.points === 0
    ).length;

    const paidRetentions = retentionTransactions.filter(
        t => t.points > 0
    ).length;

    // ==========================================
    // BUDGET STATISTICS
    // ==========================================

    const totalBudget = data.teams.reduce(
        (sum, team) => sum + team.budget,
        0
    );

    const auctionSpent = saleTransactions.reduce(
        (sum, t) => sum + t.points,
        0
    );

    const retentionSpent = retentionTransactions.reduce(
        (sum, t) => sum + t.points,
        0
    );

    const totalSpent =
        auctionSpent + retentionSpent;

    const totalRemaining =
        totalBudget - totalSpent;

    // ==========================================
    // AUCTION PROGRESS
    // ==========================================

    const processedPlayers =
        allocatedPlayers + unsoldPlayers;

    const auctionProgress = totalPlayers > 0

        ? (processedPlayers / totalPlayers) * 100

        : 0;

    const teamsCompleted = data.teams.filter(
        team =>
            getTeamPlayers(team.id).length >=
            data.settings.minSquadSize
    ).length;

    // ==========================================
    // HIGHEST AUCTION BID
    // EXCLUDES RETENTIONS
    // ==========================================

    const highestTransaction = [...saleTransactions]

        .sort((a, b) => b.points - a.points)[0];

    const highestPlayer = data.players.find(
        p => p.id === highestTransaction?.playerId
    );

    const highestTeam = data.teams.find(
        t => t.id === highestTransaction?.teamId
    );

    // ==========================================
    // RECENT TRANSACTIONS
    // ==========================================

    const recentTransactions = [...data.transactions]

        .sort(
            (a, b) =>
                new Date(b.date) -
                new Date(a.date)
        )

        .slice(0, 8);

    // INCLUDE EXISTING LEGACY CATEGORIES

    const allCategories = Array.from(

        new Set([

            ...roles,

            ...data.players.map(
                player => player.role
            )

        ])
    );

    // ==========================================
    // LOADING SCREEN
    // ==========================================

    if (loading) {

        return (

            <div className="min-h-[65vh] flex flex-col items-center justify-center text-center">

                <Trophy
                    size={85}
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

                    Connecting to live auction database...

                </p>

            </div>

        );
    }

    // ==========================================
    // MAIN DASHBOARD
    // ==========================================

    return (

        <div className="p-2 sm:p-6 max-w-[1600px] mx-auto">

            {/* HERO SECTION */}

            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-yellow-400/30 rounded-2xl p-5 sm:p-8">

                <div className="flex flex-wrap items-center justify-between gap-6">

                    <div>

                        <div className="flex items-center gap-2 text-yellow-400 font-bold">

                            <LayoutDashboard size={20} />

                            {isAdmin

                                ? "AUCTION CONTROL CENTER"

                                : "LIVE AUCTION CENTER"}

                        </div>

                        <h1 className="text-4xl md:text-5xl font-black mt-4">

                            SPL SEASON 9

                        </h1>

                        <h2 className="text-xl text-yellow-400 mt-3">

                            Suraiahpalli Premier League

                        </h2>

                        <p className="text-slate-400 mt-3">

                            {isAdmin

                                ? "Player Auction & Retention Management"

                                : "Follow player auctions, team squads and results"}

                        </p>

                        {/* MODE AND CONNECTION STATUS */}

                        <div className="flex flex-wrap gap-3 mt-5">

                            {isAdmin ? (

                                <span className="flex items-center gap-2 bg-green-500/10 text-green-400 rounded-lg px-3 py-2 text-sm">

                                    <ShieldCheck size={17} />

                                    Administrator Mode

                                </span>

                            ) : (

                                <span className="flex items-center gap-2 bg-blue-500/10 text-blue-400 rounded-lg px-3 py-2 text-sm">

                                    <Eye size={17} />

                                    Spectator Mode

                                </span>

                            )}

                            {syncError ? (

                                <span className="flex items-center gap-2 bg-red-500/10 text-red-400 rounded-lg px-3 py-2 text-sm">

                                    <AlertTriangle size={17} />

                                    Sync Error

                                </span>

                            ) : !isLive ? (

                                <span className="flex items-center gap-2 bg-orange-500/10 text-orange-400 rounded-lg px-3 py-2 text-sm">

                                    <WifiOff size={17} />

                                    Connection Unavailable

                                </span>

                            ) : !databaseReady ? (

                                <span className="flex items-center gap-2 bg-yellow-500/10 text-yellow-400 rounded-lg px-3 py-2 text-sm">

                                    <Database size={17} />

                                    Awaiting Initialization

                                </span>

                            ) : (

                                <span className="flex items-center gap-2 bg-green-500/10 text-green-400 rounded-lg px-3 py-2 text-sm font-bold">

                                    <span className="relative flex h-3 w-3">

                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />

                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" />

                                    </span>

                                    LIVE UPDATES

                                </span>

                            )}

                        </div>

                        {/* NAVIGATION BUTTONS */}

                        <div className="flex flex-wrap gap-3 mt-6">

                            {databaseReady && (

                                <Link
                                    to="/auction"
                                    className="inline-flex items-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-black font-bold rounded-xl px-6 py-3"
                                >

                                    <Gavel size={20} />

                                    {isAdmin

                                        ? "Open Auction"

                                        : "View Auction"}

                                    <ArrowRight size={18} />

                                </Link>

                            )}

                            {isAdmin && (

                                <Link
                                    to="/settings"
                                    className="inline-flex items-center gap-2 bg-slate-700 hover:bg-slate-600 font-bold rounded-xl px-5 py-3"
                                >

                                    <Settings size={20} />

                                    Settings

                                </Link>

                            )}

                        </div>

                    </div>

                    <Trophy
                        size={110}
                        className="hidden sm:block text-yellow-400 opacity-80"
                    />

                </div>

            </div>

            {/* SYNCHRONIZATION ERROR */}

            {syncError && (

                <div className="mt-6 p-5 bg-red-500/10 border border-red-500/40 rounded-xl text-red-400">

                    <h3 className="font-bold flex items-center gap-2">

                        <AlertTriangle size={22} />

                        Synchronization Error

                    </h3>

                    <p className="text-sm mt-2">

                        Unable to synchronize the auction database.

                    </p>

                    {isAdmin && (

                        <p className="text-sm mt-2 break-all">

                            {syncError}

                        </p>

                    )}

                    {databaseReady && (

                        <p className="text-sm mt-2">

                            The displayed results may be outdated.

                        </p>

                    )}

                </div>

            )}

            {/* OFFLINE WARNING */}

            {!isLive && !syncError && (

                <div className="mt-6 p-5 bg-orange-500/10 border border-orange-500/40 rounded-xl text-orange-400">

                    <h3 className="font-bold flex items-center gap-2">

                        <WifiOff size={22} />

                        Live Connection Unavailable

                    </h3>

                    <p className="text-sm mt-2">

                        {databaseReady

                            ? "Showing the last received auction data. Results may be outdated."

                            : "Waiting for a connection to the auction database."}

                    </p>

                    <p className="text-sm mt-2">

                        Live updates will resume when synchronization is restored.

                    </p>

                </div>

            )}

            {/* SAVING INDICATOR */}

            {saving && isAdmin && (

                <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/40 rounded-xl text-blue-400 flex items-center gap-3">

                    <LoaderCircle
                        size={22}
                        className="animate-spin"
                    />

                    Saving auction changes to Firebase...

                </div>

            )}

            {/* DATABASE NOT READY */}

            {!databaseReady ? (

                <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 sm:p-12 mt-8 text-center">

                    <Database
                        size={65}
                        className="text-yellow-400 mx-auto"
                    />

                    <h2 className="text-2xl sm:text-3xl font-bold mt-6">

                        {syncError

                            ? "Auction Data Unavailable"

                            : !isLive

                                ? "Waiting for Connection"

                                : isAdmin

                                    ? "Cloud Database Not Initialized"

                                    : "Auction Data Coming Soon"}

                    </h2>

                    <p className="text-slate-400 mt-4 max-w-xl mx-auto">

                        {syncError

                            ? "The auction database could not be loaded."

                            : !isLive

                                ? "Check your internet connection and wait for synchronization."

                                : isAdmin

                                    ? "Initialize Firebase using your verified SPL Season 9 JSON backup from the Settings page."

                                    : "The administrator is preparing the auction database. Registered players, team budgets and auction results will appear here once the database is ready."}

                    </p>

                    {isAdmin && isLive && !syncError && (

                        <Link
                            to="/settings"
                            className="inline-flex items-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-black font-bold rounded-xl px-6 py-3 mt-6"
                        >

                            <Settings size={20} />

                            Open Database Settings

                            <ArrowRight size={18} />

                        </Link>

                    )}

                    {!isAdmin && isLive && !syncError && (

                        <p className="text-yellow-400 mt-6">

                            Stay tuned for SPL Season 9!

                        </p>

                    )}

                </div>

            ) : (

                <>

                    {/* LIVE DATABASE INFORMATION */}

                    <div className="flex flex-wrap justify-between items-center gap-3 mt-6 bg-slate-900 border border-slate-700 rounded-xl p-4">

                        <div className="flex items-center gap-2">

                            {isLive && !syncError ? (

                                <>

                                    <Radio
                                        size={20}
                                        className="text-green-400"
                                    />

                                    <span className="text-green-400 text-sm font-medium">

                                        Automatically synchronized with Firebase

                                    </span>

                                </>

                            ) : (

                                <>

                                    <WifiOff
                                        size={20}
                                        className="text-orange-400"
                                    />

                                    <span className="text-orange-400 text-sm">

                                        Showing last received data

                                    </span>

                                </>

                            )}

                        </div>

                        {isAdmin && (

                            <span className="text-slate-400 text-sm">

                                Data Version: {version ?? "—"}

                            </span>

                        )}

                    </div>

                    {/* PLAYER STATISTICS */}

                    <h2 className="text-xl font-bold mt-8 mb-4">

                        Player Overview

                    </h2>

                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">

                        <StatCard
                            label="Registered Players"
                            value={totalPlayers}
                            Icon={Users}
                            color="text-white"
                        />

                        <StatCard
                            label="Available Players"
                            value={availablePlayers}
                            Icon={Users}
                            color="text-blue-400"
                        />

                        <StatCard
                            label="Sold Players"
                            value={soldPlayers}
                            Icon={UserCheck}
                            color="text-green-400"
                        />

                        <StatCard
                            label="Retained Players"
                            value={retainedPlayers}
                            Icon={ShieldCheck}
                            color="text-purple-400"
                        />

                        <StatCard
                            label="Unsold Players"
                            value={unsoldPlayers}
                            Icon={UserX}
                            color="text-red-400"
                        />

                        <StatCard
                            label="Total Allocated"
                            value={allocatedPlayers}
                            Icon={UserCheck}
                            color="text-yellow-400"
                        />

                    </div>

                    {/* AUCTION PROGRESS */}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">

                        <div className={sectionClass}>

                            <h2 className="text-xl font-bold flex items-center gap-2">

                                <TrendingUp className="text-yellow-400" />

                                Auction Progress

                            </h2>

                            <div className="flex justify-between mt-5">

                                <span className="text-slate-400">

                                    Processed Players

                                </span>

                                <span className="font-bold">

                                    {processedPlayers}/{totalPlayers}

                                </span>

                            </div>

                            <div className="h-4 bg-slate-800 rounded-full overflow-hidden flex mt-4">

                                {totalPlayers > 0 && (

                                    <>

                                        <div
                                            className="bg-green-500 h-full transition-all duration-500"
                                            style={{
                                                width: `${
                                                    soldPlayers /
                                                    totalPlayers * 100
                                                }%`
                                            }}
                                        />

                                        <div
                                            className="bg-purple-500 h-full transition-all duration-500"
                                            style={{
                                                width: `${
                                                    retainedPlayers /
                                                    totalPlayers * 100
                                                }%`
                                            }}
                                        />

                                        <div
                                            className="bg-red-500 h-full transition-all duration-500"
                                            style={{
                                                width: `${
                                                    unsoldPlayers /
                                                    totalPlayers * 100
                                                }%`
                                            }}
                                        />

                                    </>

                                )}

                            </div>

                            <div className="flex flex-wrap gap-4 text-sm mt-4">

                                <span className="text-green-400">

                                    ● Sold

                                </span>

                                <span className="text-purple-400">

                                    ● Retained

                                </span>

                                <span className="text-red-400">

                                    ● Unsold

                                </span>

                                <span className="text-slate-400">

                                    ● Available

                                </span>

                            </div>

                            <h3 className="text-3xl font-bold text-yellow-400 mt-5">

                                {auctionProgress.toFixed(1)}%

                            </h3>

                            <p className="text-slate-400 mt-2">

                                Players processed

                            </p>

                        </div>

                        {/* SQUAD COMPLETION */}

                        <div className={sectionClass}>

                            <h2 className="text-xl font-bold flex items-center gap-2">

                                <Trophy className="text-yellow-400" />

                                Squad Completion

                            </h2>

                            <h3 className="text-4xl font-bold text-green-400 mt-5">

                                {teamsCompleted}/{data.teams.length}

                            </h3>

                            <p className="text-slate-400 mt-2">

                                Teams meeting minimum squad requirement

                            </p>

                            <div className="space-y-4 mt-5">

                                {data.teams.map(team => {

                                    const count =
                                        getTeamPlayers(team.id).length;

                                    const completed =
                                        count >= data.settings.minSquadSize;

                                    return (

                                        <div
                                            key={team.id}
                                            className="flex justify-between items-center gap-3"
                                        >

                                            <span>

                                                {team.name}

                                            </span>

                                            <span className={`font-bold ${
                                                completed

                                                    ? "text-green-400"

                                                    : "text-yellow-400"
                                            }`}>

                                                {count}/{data.settings.minSquadSize}

                                                {completed ? " ✓" : ""}

                                            </span>

                                        </div>

                                    );
                                })}

                            </div>

                        </div>

                    </div>

                    {/* LEAGUE RETENTION OVERVIEW */}

                    <div className="bg-purple-500/5 border border-purple-500/40 rounded-xl p-5 sm:p-6 mt-6">

                        <h2 className="text-xl font-bold text-purple-400 flex items-center gap-2">

                            <ShieldCheck />

                            League Retention Overview

                        </h2>

                        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mt-5">

                            {[

                                [
                                    "Total Retained",
                                    `${retainedPlayers}/${maximumRetentions}`
                                ],

                                [
                                    "Direct Retentions",
                                    directRetentions
                                ],

                                [
                                    "Paid Retentions",
                                    paidRetentions
                                ],

                                [
                                    "Slots Remaining",
                                    maximumRetentions - retainedPlayers
                                ],

                                [
                                    "Retention Points",
                                    format(retentionSpent)
                                ]

                            ].map(([label, value]) => (

                                <div
                                    key={label}
                                    className="bg-slate-900 rounded-xl p-4"
                                >

                                    <p className="text-slate-400 text-sm">

                                        {label}

                                    </p>

                                    <h3 className="text-2xl sm:text-3xl font-bold text-purple-400 mt-2">

                                        {value}

                                    </h3>

                                </div>

                            ))}

                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">

                            {data.teams.map(team => {

                                const count =
                                    getRetainedCount(team.id);

                                return (

                                    <div
                                        key={team.id}
                                        className="bg-slate-900 rounded-xl p-4"
                                        style={{
                                            borderTop: `3px solid ${team.color}`
                                        }}
                                    >

                                        <div className="flex justify-between gap-2">

                                            <span className="font-bold">

                                                {team.name}

                                            </span>

                                            <span className="text-purple-400 font-bold">

                                                {count}/{MAX_RETENTIONS}

                                            </span>

                                        </div>

                                        <div className="flex gap-2 mt-4">

                                            {Array.from(

                                                { length: MAX_RETENTIONS },

                                                (_, index) => (

                                                    <div
                                                        key={index}
                                                        className={`h-2 flex-1 rounded-full transition-all duration-500 ${
                                                            index < count

                                                                ? "bg-purple-500"

                                                                : "bg-slate-700"
                                                        }`}
                                                    />

                                                )
                                            )}

                                        </div>

                                    </div>

                                );
                            })}

                        </div>

                    </div>

                    {/* LEAGUE BUDGET */}

                    <h2 className="text-xl font-bold mt-8 mb-4">

                        League Budget Overview

                    </h2>

                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">

                        <StatCard
                            label="Total Budget"
                            value={format(totalBudget)}
                            Icon={Wallet}
                            color="text-yellow-400"
                        />

                        <StatCard
                            label="Auction Spent"
                            value={format(auctionSpent)}
                            Icon={Gavel}
                            color="text-blue-400"
                        />

                        <StatCard
                            label="Retention Spent"
                            value={format(retentionSpent)}
                            Icon={ShieldCheck}
                            color="text-purple-400"
                        />

                        <StatCard
                            label="Total Spent"
                            value={format(totalSpent)}
                            Icon={Wallet}
                            color="text-red-400"
                        />

                        <StatCard
                            label="Remaining Points"
                            value={format(totalRemaining)}
                            Icon={Wallet}
                            color="text-green-400"
                        />

                    </div>

                    {/* TEAM CARDS */}

                    <h2 className="text-xl font-bold mt-8 mb-4">

                        Team Overview

                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

                        {data.teams.map(team => (

                            <TeamCard
                                key={team.id}
                                team={team}
                            />

                        ))}

                    </div>

                    {/* CATEGORY OVERVIEW */}

                    <h2 className="text-xl font-bold mt-8 mb-4">

                        Player Category Overview

                    </h2>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

                        {allCategories.map(role => {

                            const categoryPlayers = data.players.filter(
                                p => p.role === role
                            );

                            const available = categoryPlayers.filter(
                                p => p.status === "Available"
                            ).length;

                            const sold = categoryPlayers.filter(
                                p => p.status === "Sold"
                            ).length;

                            const retained = categoryPlayers.filter(
                                p => p.status === "Retained"
                            ).length;

                            const unsold = categoryPlayers.filter(
                                p => p.status === "Unsold"
                            ).length;

                            return (

                                <div
                                    key={role}
                                    className="bg-slate-900 border border-slate-700 rounded-xl p-4 sm:p-5"
                                >

                                    <span className="text-4xl">

                                        {roleIcons[role] || "🏏"}

                                    </span>

                                    <h3 className="text-xl font-bold mt-3">

                                        {role}

                                    </h3>

                                    <h2 className="text-3xl font-bold mt-2">

                                        {categoryPlayers.length}

                                    </h2>

                                    {roles.includes(role) ? (

                                        <p className="text-yellow-400 text-sm mt-2">

                                            Base Price: {getBasePrice(role)}

                                        </p>

                                    ) : (

                                        <p className="text-orange-400 text-sm mt-2">

                                            Legacy Category

                                        </p>

                                    )}

                                    <div className="space-y-3 mt-5">

                                        <div className="flex justify-between text-blue-400">

                                            <span>Available</span>

                                            <span>{available}</span>

                                        </div>

                                        <div className="flex justify-between text-green-400">

                                            <span>Sold</span>

                                            <span>{sold}</span>

                                        </div>

                                        <div className="flex justify-between text-purple-400">

                                            <span>Retained</span>

                                            <span>{retained}</span>

                                        </div>

                                        <div className="flex justify-between text-red-400">

                                            <span>Unsold</span>

                                            <span>{unsold}</span>

                                        </div>

                                    </div>

                                </div>

                            );
                        })}

                    </div>

                    {/* HIGHEST BID */}

                    <div className="bg-slate-900 border border-yellow-400/30 rounded-xl p-5 sm:p-6 mt-8">

                        <h2 className="text-xl font-bold flex items-center gap-2">

                            <Trophy className="text-yellow-400" />

                            Highest Auction Bid

                        </h2>

                        {highestTransaction && highestPlayer ? (

                            <div className="flex flex-wrap justify-between items-center gap-5 mt-5">

                                <div>

                                    <h3 className="text-3xl font-bold">

                                        {highestPlayer.name}

                                    </h3>

                                    <p className="text-slate-400 mt-2">

                                        {roleIcons[highestPlayer.role] || "🏏"}{" "}

                                        {highestPlayer.role}

                                    </p>

                                    <p
                                        className="font-bold mt-2"
                                        style={{
                                            color: highestTeam?.color
                                        }}
                                    >

                                        {highestTeam?.name || "Unknown Team"}

                                    </p>

                                </div>

                                <div>

                                    <h2 className="text-4xl font-black text-yellow-400">

                                        {format(highestTransaction.points)}

                                    </h2>

                                    <p className="text-slate-400">

                                        Points

                                    </p>

                                </div>

                            </div>

                        ) : (

                            <p className="text-slate-400 mt-5">

                                No normal auction sales yet

                            </p>

                        )}

                    </div>

                    {/* RECENT TRANSACTIONS */}

                    <div className={`${sectionClass} mt-6`}>

                        <div className="flex flex-wrap justify-between items-center gap-3">

                            <h2 className="text-xl font-bold flex items-center gap-2">

                                <Clock className="text-yellow-400" />

                                Recent Transactions

                            </h2>

                            <Link
                                to="/history"
                                className="text-yellow-400 flex items-center gap-2"
                            >

                                View Full History

                                <ArrowRight size={18} />

                            </Link>

                        </div>

                        <div className="overflow-x-auto mt-5">

                            <table className="w-full text-left whitespace-nowrap">

                                <thead className="bg-slate-800">

                                    <tr>

                                        <th className="p-4">Player</th>

                                        <th className="p-4">Category</th>

                                        <th className="p-4">Team</th>

                                        <th className="p-4">Type</th>

                                        <th className="p-4">Points</th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {recentTransactions.map(transaction => {

                                        const player = data.players.find(
                                            p => p.id === transaction.playerId
                                        );

                                        const team = data.teams.find(
                                            t => t.id === transaction.teamId
                                        );

                                        const retained =
                                            transaction.type === "Retained";

                                        return (

                                            <tr
                                                key={transaction.id}
                                                className="border-b border-slate-800 hover:bg-slate-800/40"
                                            >

                                                <td className="p-4 font-bold">

                                                    {player?.name || "Unknown"}

                                                </td>

                                                <td className="p-4">

                                                    {roleIcons[player?.role] || "🏏"}{" "}

                                                    {player?.role || "Unknown"}

                                                </td>

                                                <td
                                                    className="p-4 font-bold"
                                                    style={{
                                                        color: team?.color
                                                    }}
                                                >

                                                    {team?.name || "Unknown"}

                                                </td>

                                                <td className="p-4">

                                                    <span className={`font-bold ${
                                                        retained

                                                            ? "text-purple-400"

                                                            : "text-green-400"
                                                    }`}>

                                                        {retained

                                                            ? transaction.points === 0

                                                                ? "Direct Retention"

                                                                : "Paid Retention"

                                                            : "Sold"}

                                                    </span>

                                                </td>

                                                <td className="p-4 font-bold">

                                                    {format(transaction.points)}

                                                </td>

                                            </tr>

                                        );
                                    })}

                                    {recentTransactions.length === 0 && (

                                        <tr>

                                            <td
                                                colSpan={5}
                                                className="text-center text-slate-400 p-10"
                                            >

                                                No transactions yet

                                            </td>

                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                    {/* LIVE UPDATE FOOTER */}

                    <div className="flex justify-center items-center gap-2 mt-8 text-sm text-slate-500">

                        {isLive && !syncError ? (

                            <>

                                <Radio
                                    size={16}
                                    className="text-green-400"
                                />

                                Auction results update automatically

                            </>

                        ) : (

                            <>

                                <WifiOff
                                    size={16}
                                    className="text-orange-400"
                                />

                                Waiting for live synchronization

                            </>

                        )}

                    </div>

                </>

            )}

        </div>

    );
}

export default Dashboard;
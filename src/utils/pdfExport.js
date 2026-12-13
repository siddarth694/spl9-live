import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import {
    roles,
    MAX_RETENTIONS
} from "./storage.js";

const COLORS = {
    dark: [15, 23, 42],
    yellow: [250, 204, 21],
    purple: [126, 34, 206],
    green: [22, 163, 74],
    blue: [37, 99, 235],
    red: [220, 38, 38],
    gray: [100, 116, 139],
    white: [255, 255, 255]
};

function formatPoints(points) {
    return Number(points).toLocaleString("en-IN");
}

function hexToRgb(hex) {

    const value = hex.replace("#", "");

    return [
        parseInt(value.substring(0, 2), 16),
        parseInt(value.substring(2, 4), 16),
        parseInt(value.substring(4, 6), 16)
    ];
}

// CREATE PDF DOCUMENT

function createDocument(title) {

    const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });

    addHeader(doc, title);

    return doc;
}

// PDF HEADER

function addHeader(doc, title) {

    const width = doc.internal.pageSize.getWidth();

    doc.setFillColor(...COLORS.dark);

    doc.rect(0, 0, width, 39, "F");

    doc.setTextColor(...COLORS.yellow);

    doc.setFont("helvetica", "bold");

    doc.setFontSize(23);

    doc.text(
        "SPL SEASON 9",
        width / 2,
        13,
        { align: "center" }
    );

    doc.setTextColor(...COLORS.white);

    doc.setFontSize(12);

    doc.text(
        "Suraiahpalli Premier League",
        width / 2,
        22,
        { align: "center" }
    );

    doc.setFontSize(10);

    doc.setFont("helvetica", "normal");

    doc.text(
        title,
        width / 2,
        31,
        { align: "center" }
    );

    doc.setTextColor(...COLORS.dark);
}

// PDF FOOTER

function addFooter(doc) {

    const totalPages = doc.getNumberOfPages();

    const width = doc.internal.pageSize.getWidth();

    const height = doc.internal.pageSize.getHeight();

    const generatedDate = new Date()
        .toLocaleString("en-IN");

    for (let page = 1; page <= totalPages; page++) {

        doc.setPage(page);

        doc.setDrawColor(203, 213, 225);

        doc.line(
            14,
            height - 17,
            width - 14,
            height - 17
        );

        doc.setFont("helvetica", "normal");

        doc.setFontSize(8);

        doc.setTextColor(...COLORS.gray);

        doc.text(
            "SPL Season 9 | Official Auction Report",
            14,
            height - 11
        );

        doc.text(
            `Page ${page} of ${totalPages}`,
            width - 14,
            height - 11,
            { align: "right" }
        );

        doc.text(
            `Generated: ${generatedDate}`,
            14,
            height - 6
        );
    }
}

// ENSURE CONTENT FITS ON PAGE

function ensureSpace(doc, y, requiredHeight = 25) {

    const pageHeight =
        doc.internal.pageSize.getHeight();

    if (y + requiredHeight > pageHeight - 22) {

        doc.addPage();

        return 18;
    }

    return y;
}

// SECTION TITLE

function addSectionTitle(doc, title, y, color) {

    y = ensureSpace(doc, y, 22);

    const width = doc.internal.pageSize.getWidth();

    doc.setFillColor(...color);

    doc.roundedRect(
        14,
        y,
        width - 28,
        10,
        2,
        2,
        "F"
    );

    doc.setTextColor(...COLORS.white);

    doc.setFont("helvetica", "bold");

    doc.setFontSize(11);

    doc.text(title, 18, y + 6.5);

    doc.setTextColor(...COLORS.dark);

    return y + 14;
}

// REUSABLE TABLE

function createTable(
    doc,
    headers,
    rows,
    startY,
    color = COLORS.dark,
    foot = []
) {

    autoTable(doc, {

        startY,

        head: [headers],

        body: rows,

        foot,

        theme: "grid",

        margin: {
            top: 18,
            bottom: 22,
            left: 14,
            right: 14
        },

        styles: {
            font: "helvetica",
            fontSize: 9,
            cellPadding: 3,
            overflow: "linebreak",
            valign: "middle",
            lineColor: [203, 213, 225],
            lineWidth: 0.15,
            textColor: COLORS.dark
        },

        headStyles: {
            fillColor: color,
            textColor: COLORS.white,
            fontStyle: "bold"
        },

        footStyles: {
            fillColor: [226, 232, 240],
            textColor: COLORS.dark,
            fontStyle: "bold"
        },

        alternateRowStyles: {
            fillColor: [248, 250, 252]
        },

        showHead: "everyPage",

        showFoot: "lastPage",

        rowPageBreak: "avoid"
    });

    return doc.lastAutoTable.finalY + 9;
}

// TEAM DETAILS

function getTeamDetails(data, team) {

    const transactions = data.transactions.filter(
        t => t.teamId === team.id
    );

    const players = transactions.map(transaction => {

        const player = data.players.find(
            p => p.id === transaction.playerId
        );

        return {
            id: transaction.playerId,
            name: player?.name ?? "Unknown Player",
            role: player?.role ?? "Unknown",
            type: transaction.type ?? "Sold",
            points: transaction.points
        };
    });

    const retainedPlayers = players.filter(
        player => player.type === "Retained"
    );

    const soldPlayers = players.filter(
        player => player.type !== "Retained"
    );

    const directRetentions = retainedPlayers.filter(
        player => player.points === 0
    ).length;

    const paidRetentions = retainedPlayers.filter(
        player => player.points > 0
    ).length;

    const retentionSpent = retainedPlayers.reduce(
        (sum, player) => sum + player.points,
        0
    );

    const auctionSpent = soldPlayers.reduce(
        (sum, player) => sum + player.points,
        0
    );

    const spent = retentionSpent + auctionSpent;

    const remaining = team.budget - spent;

    const squadSize = players.length;

    const availableSlots = Math.max(
        0,
        data.settings.maxSquadSize - squadSize
    );

    const minimumRequired = Math.max(
        0,
        data.settings.minSquadSize - squadSize
    );

    const retentionSlots = Math.max(
        0,
        MAX_RETENTIONS - retainedPlayers.length
    );

    return {

        players,
        retainedPlayers,
        soldPlayers,
        directRetentions,
        paidRetentions,
        retentionSpent,
        auctionSpent,
        spent,
        remaining,
        squadSize,
        availableSlots,
        minimumRequired,
        retentionSlots
    };
}

// FIT TEXT INSIDE A CELL WITHOUT CUTTING NAMES

function drawFittedText(
    doc,
    text,
    x,
    y,
    maxWidth,
    fontSize,
    align = "left"
) {

    const value = String(text ?? "")
        .replace(/\s+/g, " ")
        .trim();

    if (!value) {
        return;
    }

    doc.setFontSize(fontSize);

    const textWidth = doc.getTextWidth(value);

    if (textWidth > maxWidth) {

        const fittedSize =
            fontSize * (maxWidth / textWidth) * 0.98;

        doc.setFontSize(fittedSize);
    }

    doc.text(
        value,
        x,
        y,
        {
            align,
            baseline: "middle"
        }
    );
}

// REGISTERED PLAYERS PDF
// SINGLE PAGE - FOUR CATEGORY COLUMNS

export function downloadPlayersPDF(data) {

    const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4"
    });

    const width = doc.internal.pageSize.getWidth();

    const height = doc.internal.pageSize.getHeight();

    const totalPlayers = data.players.length;

    const margin = 10;

    const tableWidth = width - margin * 2;

    const columnWidth = tableWidth / 4;

    // CATEGORY WISE PLAYERS

    const allRounders = data.players.filter(
        p => p.role === "All Rounder"
    );

    const batsmen = data.players.filter(
        p => p.role === "Batsman"
    );

    const bowlers = data.players.filter(
        p => p.role === "Bowler"
    );

    const nextGen = data.players.filter(
        p => p.role === "Next Gen"
    );

    const categories = [

        {
            label: "ALL ROUNDERS",
            displayName: "All Rounders",
            players: allRounders,
            color: COLORS.purple
        },

        {
            label: "BATSMEN",
            displayName: "Batsmen",
            players: batsmen,
            color: COLORS.blue
        },

        {
            label: "BOWLERS",
            displayName: "Bowlers",
            players: bowlers,
            color: COLORS.red
        },

        {
            label: "NEXT GEN",
            displayName: "Next Gen",
            players: nextGen,
            color: COLORS.green
        }
    ];

    // COMPACT PDF HEADER

    doc.setFillColor(...COLORS.dark);

    doc.rect(
        0,
        0,
        width,
        28,
        "F"
    );

    doc.setFont("helvetica", "bold");

    doc.setFontSize(21);

    doc.setTextColor(...COLORS.yellow);

    doc.text(
        "SPL SEASON 9",
        width / 2,
        10,
        { align: "center" }
    );

    doc.setFontSize(11);

    doc.setTextColor(...COLORS.white);

    doc.text(
        "Suraiahpalli Premier League",
        width / 2,
        17,
        { align: "center" }
    );

    doc.setFont("helvetica", "normal");

    doc.setFontSize(9);

    doc.text(
        "Registered Players List",
        width / 2,
        24,
        { align: "center" }
    );

    // TOTAL REGISTERED PLAYERS

    doc.setFont("helvetica", "bold");

    doc.setFontSize(13);

    doc.setTextColor(...COLORS.dark);

    doc.text(
        `Total Registered Players: ${totalPlayers}`,
        width / 2,
        35,
        { align: "center" }
    );

    // CATEGORY COUNT CARDS

    const cardGap = 3;

    const cardWidth =
        (tableWidth - cardGap * 3) / 4;

    const cardY = 39;

    const cardHeight = 14;

    categories.forEach((category, index) => {

        const x =
            margin + index * (cardWidth + cardGap);

        doc.setFillColor(248, 250, 252);

        doc.setDrawColor(203, 213, 225);

        doc.setLineWidth(0.2);

        doc.roundedRect(
            x,
            cardY,
            cardWidth,
            cardHeight,
            1.5,
            1.5,
            "FD"
        );

        doc.setFont("helvetica", "bold");

        doc.setFontSize(13);

        doc.setTextColor(...category.color);

        doc.text(
            String(category.players.length),
            x + cardWidth / 2,
            cardY + 5.5,
            { align: "center" }
        );

        doc.setFontSize(8);

        doc.setTextColor(...COLORS.dark);

        doc.text(
            category.displayName,
            x + cardWidth / 2,
            cardY + 11,
            { align: "center" }
        );
    });

    // CHECK UNRECOGNIZED PLAYER CATEGORIES

    const recognizedRoles = [
        "All Rounder",
        "Batsman",
        "Bowler",
        "Next Gen"
    ];

    const otherPlayers = data.players.filter(
        player => !recognizedRoles.includes(player.role)
    );

    let tableStartY = 57;

    if (otherPlayers.length > 0) {

        doc.setFont("helvetica", "normal");

        doc.setFontSize(7);

        doc.setTextColor(...COLORS.red);

        doc.text(
            `${otherPlayers.length} players have unrecognized categories and are not included in the table.`,
            margin,
            57
        );

        tableStartY = 61;
    }

    // FIND MAXIMUM CATEGORY SIZE

    const maxRows = Math.max(
        allRounders.length,
        batsmen.length,
        bowlers.length,
        nextGen.length,
        1
    );

    // SINGLE PAGE HEIGHT CALCULATION

    const tableHeaderHeight = 7;

    const footerSpace = 22;

    const tableBottom = height - footerSpace;

    const availableBodyHeight =
        tableBottom -
        tableStartY -
        tableHeaderHeight;

    // DYNAMIC ROW HEIGHT

    const rowHeight = Math.min(
        7,
        availableBodyHeight / maxRows
    );

    // DYNAMIC FONT SIZE

    const fontSize = Math.min(
        10,
        rowHeight * 2
    );

    const actualTableHeight =
        tableHeaderHeight + maxRows * rowHeight;

    // DRAW TABLE HEADERS

    categories.forEach((category, index) => {

        const x = margin + index * columnWidth;

        doc.setFillColor(...COLORS.dark);

        doc.setDrawColor(203, 213, 225);

        doc.setLineWidth(0.15);

        doc.rect(
            x,
            tableStartY,
            columnWidth,
            tableHeaderHeight,
            "FD"
        );

        doc.setFont("helvetica", "bold");

        doc.setTextColor(...COLORS.white);

        drawFittedText(
            doc,
            category.label,
            x + columnWidth / 2,
            tableStartY + tableHeaderHeight / 2,
            columnWidth - 4,
            10,
            "center"
        );
    });

    // DRAW PLAYER ROWS MANUALLY
    // THIS PREVENTS AUTOMATIC PAGE BREAKS

    const bodyStartY =
        tableStartY + tableHeaderHeight;

    for (let row = 0; row < maxRows; row++) {

        const y =
            bodyStartY + row * rowHeight;

        // ALTERNATE ROW BACKGROUND

        if (row % 2 === 0) {

            doc.setFillColor(248, 250, 252);

        } else {

            doc.setFillColor(255, 255, 255);
        }

        doc.rect(
            margin,
            y,
            tableWidth,
            rowHeight,
            "F"
        );

        // DRAW PLAYER NAMES

        categories.forEach((category, col) => {

            const x =
                margin + col * columnWidth;

            const player = category.players[row];

            const name = player?.name ?? "";

            doc.setFont("helvetica", "normal");

            doc.setTextColor(...COLORS.dark);

            drawFittedText(
                doc,
                name,
                x + 2,
                y + rowHeight / 2,
                columnWidth - 4,
                fontSize
            );
        });

        // HORIZONTAL GRID LINE

        doc.setDrawColor(203, 213, 225);

        doc.setLineWidth(0.12);

        doc.line(
            margin,
            y + rowHeight,
            width - margin,
            y + rowHeight
        );
    }

    // DRAW VERTICAL GRID LINES

    for (let col = 0; col <= 4; col++) {

        const x = margin + col * columnWidth;

        doc.setDrawColor(203, 213, 225);

        doc.setLineWidth(0.15);

        doc.line(
            x,
            tableStartY,
            x,
            tableStartY + actualTableHeight
        );
    }

    // OUTER TABLE BORDER

    doc.setDrawColor(148, 163, 184);

    doc.setLineWidth(0.2);

    doc.rect(
        margin,
        tableStartY,
        tableWidth,
        actualTableHeight
    );

    // FOOTER

    addFooter(doc);

    // DOWNLOAD SINGLE PAGE PDF

    doc.save("SPL9_Registered_Players.pdf");
}

// TEAM SECTION

function addTeamSection(doc, data, team, startY = 46) {

    const details = getTeamDetails(data, team);

    const teamColor = hexToRgb(team.color);

    let y = startY;

    // TEAM HEADER

    y = addSectionTitle(
        doc,
        team.name,
        y,
        teamColor
    );

    // TEAM SUMMARY

    y = createTable(

        doc,

        ["Budget & Squad Details", "Value"],

        [
            [
                "Initial Budget",
                formatPoints(team.budget)
            ],

            [
                "Auction Points Spent",
                formatPoints(details.auctionSpent)
            ],

            [
                "Retention Points Spent",
                formatPoints(details.retentionSpent)
            ],

            [
                "Total Points Spent",
                formatPoints(details.spent)
            ],

            [
                "Remaining Points",
                formatPoints(details.remaining)
            ],

            [
                "Total Squad Size",
                `${details.squadSize}/${data.settings.maxSquadSize}`
            ],

            [
                "Auction Purchased Players",
                details.soldPlayers.length
            ],

            [
                "Retained Players",
                `${details.retainedPlayers.length}/${MAX_RETENTIONS}`
            ],

            [
                "Direct Retentions",
                details.directRetentions
            ],

            [
                "Paid Retentions",
                details.paidRetentions
            ],

            [
                "Retention Slots Remaining",
                details.retentionSlots
            ],

            [
                "Available Squad Slots",
                details.availableSlots
            ],

            [
                "Minimum Required Players",
                details.minimumRequired
            ]
        ],

        y,

        teamColor
    );

    // RETAINED PLAYERS

    y = addSectionTitle(

        doc,

        `Retained Players (${details.retainedPlayers.length}/${MAX_RETENTIONS})`,

        y,

        COLORS.purple
    );

    const retainedRows = details.retainedPlayers.map(
        (player, index) => [

            index + 1,

            player.name,

            player.role,

            player.points === 0
                ? "Direct"
                : "Paid",

            formatPoints(player.points)
        ]
    );

    y = createTable(

        doc,

        [
            "S.No",
            "Player Name",
            "Category",
            "Retention Type",
            "Points"
        ],

        retainedRows.length
            ? retainedRows
            : [
                [
                    "-",
                    "No retained players",
                    "-",
                    "-",
                    "-"
                ]
            ],

        y,

        COLORS.purple,

        [
            [
                {
                    content: "Total Retention Points",
                    colSpan: 4
                },

                formatPoints(details.retentionSpent)
            ]
        ]
    );

    // AUCTION PURCHASED PLAYERS

    y = addSectionTitle(

        doc,

        `Auction Purchased Players (${details.soldPlayers.length})`,

        y,

        COLORS.green
    );

    const soldRows = details.soldPlayers.map(
        (player, index) => [

            index + 1,

            player.name,

            player.role,

            formatPoints(player.points)
        ]
    );

    y = createTable(

        doc,

        [
            "S.No",
            "Player Name",
            "Category",
            "Sold Points"
        ],

        soldRows.length
            ? soldRows
            : [
                [
                    "-",
                    "No auction purchases",
                    "-",
                    "-"
                ]
            ],

        y,

        COLORS.green,

        [
            [
                {
                    content: "Total Auction Points",
                    colSpan: 3
                },

                formatPoints(details.auctionSpent)
            ]
        ]
    );

    // SQUAD COMPOSITION

    y = addSectionTitle(

        doc,

        "Squad Composition",

        y,

        teamColor
    );

    const categories = [
        ...new Set([
            ...roles,
            ...details.players.map(p => p.role)
        ])
    ];

    const categoryRows = categories.map(role => {

        const retainedCount =
            details.retainedPlayers.filter(
                p => p.role === role
            ).length;

        const soldCount =
            details.soldPlayers.filter(
                p => p.role === role
            ).length;

        return [

            role,

            retainedCount,

            soldCount,

            retainedCount + soldCount
        ];
    });

    y = createTable(

        doc,

        [
            "Category",
            "Retained",
            "Purchased",
            "Total"
        ],

        categoryRows,

        y,

        teamColor,

        [
            [
                "Total Squad",
                details.retainedPlayers.length,
                details.soldPlayers.length,
                details.squadSize
            ]
        ]
    );

    // FINAL SUMMARY

    y = addSectionTitle(
        doc,
        "Final Team Summary",
        y,
        COLORS.dark
    );

    y = createTable(

        doc,

        ["Description", "Value"],

        [
            [
                "Total Squad",
                details.squadSize
            ],

            [
                "Total Points Spent",
                formatPoints(details.spent)
            ],

            [
                "Remaining Points",
                formatPoints(details.remaining)
            ],

            [
                "Minimum Squad Requirement",
                details.minimumRequired === 0
                    ? "Completed"
                    : `${details.minimumRequired} more players required`
            ],

            [
                "Retention Limit",
                details.retentionSlots === 0
                    ? "Reached"
                    : `${details.retentionSlots} slots remaining`
            ]
        ],

        y
    );

    return y;
}

// INDIVIDUAL TEAM PDF

export function downloadTeamPDF(data, teamId) {

    const team = data.teams.find(
        t => t.id === Number(teamId)
    );

    if (!team) {

        throw new Error("Team not found");
    }

    const doc = createDocument(
        `${team.name} - Squad Report`
    );

    addTeamSection(
        doc,
        data,
        team,
        46
    );

    addFooter(doc);

    const safeName = team.name
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, "_");

    doc.save(
        `SPL9_${safeName || team.id}_Squad.pdf`
    );
}

// ALL TEAMS COMBINED PDF

export function downloadAllTeamsPDF(data) {

    const doc = createDocument(
        "Complete League Auction & Retention Report"
    );

    const totalBudget = data.teams.reduce(
        (sum, team) => sum + team.budget,
        0
    );

    const soldTransactions = data.transactions.filter(
        t => t.type !== "Retained"
    );

    const retainedTransactions = data.transactions.filter(
        t => t.type === "Retained"
    );

    const auctionSpent = soldTransactions.reduce(
        (sum, t) => sum + t.points,
        0
    );

    const retentionSpent = retainedTransactions.reduce(
        (sum, t) => sum + t.points,
        0
    );

    const totalSpent =
        auctionSpent + retentionSpent;

    const totalRemaining =
        totalBudget - totalSpent;

    const directRetentions =
        retainedTransactions.filter(
            t => t.points === 0
        ).length;

    const paidRetentions =
        retainedTransactions.filter(
            t => t.points > 0
        ).length;

    const maximumRetentions =
        data.teams.length * MAX_RETENTIONS;

    let y = 46;

    // LEAGUE SUMMARY

    y = addSectionTitle(
        doc,
        "League Auction Summary",
        y,
        COLORS.dark
    );

    y = createTable(

        doc,

        ["Description", "Value"],

        [
            [
                "Total Teams",
                data.teams.length
            ],

            [
                "Registered Players",
                data.players.length
            ],

            [
                "Auction Purchased Players",
                soldTransactions.length
            ],

            [
                "Retained Players",
                `${retainedTransactions.length}/${maximumRetentions}`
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
                "Total Allocated Players",
                data.transactions.length
            ],

            [
                "Available Players",
                data.players.filter(
                    p => p.status === "Available"
                ).length
            ],

            [
                "Unsold Players",
                data.players.filter(
                    p => p.status === "Unsold"
                ).length
            ],

            [
                "Total League Budget",
                formatPoints(totalBudget)
            ],

            [
                "Auction Points Spent",
                formatPoints(auctionSpent)
            ],

            [
                "Retention Points Spent",
                formatPoints(retentionSpent)
            ],

            [
                "Total Points Spent",
                formatPoints(totalSpent)
            ],

            [
                "Total Remaining Points",
                formatPoints(totalRemaining)
            ]
        ],

        y
    );

    // TEAM COMPARISON

    y = addSectionTitle(
        doc,
        "Team Budget & Squad Comparison",
        y,
        COLORS.blue
    );

    const teamRows = data.teams.map(team => {

        const details = getTeamDetails(data, team);

        return [

            team.name,

            details.retainedPlayers.length,

            details.soldPlayers.length,

            details.squadSize,

            formatPoints(team.budget),

            formatPoints(details.spent),

            formatPoints(details.remaining)
        ];
    });

    y = createTable(

        doc,

        [
            "Team",
            "Retained",
            "Purchased",
            "Squad",
            "Budget",
            "Spent",
            "Remaining"
        ],

        teamRows,

        y,

        COLORS.blue,

        [
            [
                "Total",
                retainedTransactions.length,
                soldTransactions.length,
                data.transactions.length,
                formatPoints(totalBudget),
                formatPoints(totalSpent),
                formatPoints(totalRemaining)
            ]
        ]
    );

    // SEPARATE SECTION FOR EACH TEAM

    data.teams.forEach(team => {

        doc.addPage();

        addHeader(
            doc,
            `${team.name} - Squad Report`
        );

        addTeamSection(
            doc,
            data,
            team,
            46
        );
    });

    addFooter(doc);

    doc.save("SPL9_All_Teams_Squads.pdf");
}
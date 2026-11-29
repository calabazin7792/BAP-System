const { disableValidators } = require("discord.js");
const fs = require("fs");
const path = require("path");

const dataFolder = path.join(__dirname, "../data");
const configPath = path.join(dataFolder, "config.json");
const snapshotsPath = path.join(dataFolder, "snapshots.json");

// =========================
// Crear archivos si no existen
// =========================

if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder);
}

if (!fs.existsSync(configPath)) {
    fs.writeFileSync(configPath, "{}");
}

if (!fs.existsSync(snapshotsPath)) {
    fs.writeFileSync(snapshotsPath, "{}");
}

// =========================
// CONFIG
// =========================

function setAutoBan(guildId, enabled) {

    const data = loadConfig();

    if (!data.guilds) data.guilds = {};
    if (!data.guilds[guildId]) data.guilds[guildId] = {};

    data.guilds[guildId].autoban = enabled;

    saveConfig(data);

}

function getAutoBan(guildId) {

    const data = loadConfig();

    return data.guilds?.[guildId]?.autoban ?? false;

}


function setAutoKick(guildId, enabled) {

    const data = loadConfig();

    if (!data.guilds) data.guilds = {};
    if (!data.guilds[guildId]) data.guilds[guildId] = {};

    data.guilds[guildId].autokick = enabled;

    saveConfig(data);

}

function getAutoKick(guildId) {

    const data = loadConfig();

    return data.guilds?.[guildId]?.autokick ?? false;

}

function loadConfig() {
    return JSON.parse(
        fs.readFileSync(configPath, "utf8")
    );
}

function saveConfig(data) {
    fs.writeFileSync(
        configPath,
        JSON.stringify(data, null, 4)
    );
}

function ensureGuild(guildId) {

    const data = loadConfig();

    if (!data[guildId]) {

        data[guildId] = {
            logChannel: null,
            autoScan: false,
            scanHour: "20:08",
            sendCleanScan: false
        };

        saveConfig(data);
    }

    return data;
}

// =========================
// LOG CHANNEL
// =========================

function setLogChannel(guildId, channelId) {

    const data = ensureGuild(guildId);

    data[guildId].logChannel = channelId;

    saveConfig(data);
}

function getLogChannel(guildId) {

    const data = loadConfig();

    return data[guildId]?.logChannel || null;
}

// =========================
// AUTOSCAN
// =========================

function setAutoScan(guildId, enabled) {

    const data = ensureGuild(guildId);

    data[guildId].autoScan = enabled;

    saveConfig(data);
}

function getAutoScan(guildId) {

    const data = loadConfig();

    return data[guildId]?.autoScan || false;
}

// =========================
// SCAN HOUR
// =========================

function setScanHour(guildId, hour) {

    const data = ensureGuild(guildId);

    data[guildId].scanHour = hour;

    saveConfig(data);
}

function getScanHour(guildId) {

    const data = loadConfig();

    return data[guildId]?.scanHour || "03:00";
}

// =========================
// SNAPSHOTS
// =========================

function loadSnapshots() {

    return JSON.parse(
        fs.readFileSync(snapshotsPath, "utf8")
    );

}

function saveSnapshots(data) {

    fs.writeFileSync(
        snapshotsPath,
        JSON.stringify(data, null, 4)
    );

}

function getSnapshot(guildId) {

    const data = loadSnapshots();

    return data[guildId] || {
        lastUpdated: null,
        users: []
    };

}

function setSnapshot(guildId, users) {

    const data = loadSnapshots();

    data[guildId] = {

        lastUpdated: new Date().toISOString(),

        users: users.map(user => ({
            discordId: user.discordId,
            totalScore: user.totalScore
        }))

    };

    saveSnapshots(data);
}

function setFlaggedRole(guildId, roleId) {

    const data = loadConfig();

    if (!data.guilds) {
        data.guilds = {};
    }

    if (!data.guilds[guildId]) {
        data.guilds[guildId] = {};
    }

    data.guilds[guildId].flaggedRole = roleId;

    saveConfig(data);

}


function getFlaggedRole(guildId) {

    const config = loadConfig();

    return config.guilds?.[guildId]?.flaggedRole ?? null;

}

function getWhitelist(guildId) {

    const data = loadConfig();

    return data.guilds?.[guildId]?.whitelist || [];

}


function addWhitelist(guildId, userId) {

    const data = loadConfig();

    if (!data.guilds) {
        data.guilds = {};
    }

    if (!data.guilds[guildId]) {
        data.guilds[guildId] = {};
    }

    if (!data.guilds[guildId].whitelist) {
        data.guilds[guildId].whitelist = [];
    }


    if (!data.guilds[guildId].whitelist.includes(userId)) {

        data.guilds[guildId].whitelist.push(userId);

    }

    saveConfig(data);

}


function removeWhitelist(guildId, userId) {

    const data = loadConfig();

    if (!data.guilds?.[guildId]?.whitelist) {
        return;
    }


    data.guilds[guildId].whitelist =
        data.guilds[guildId].whitelist.filter(
            id => id !== userId
        );


    saveConfig(data);

}

// =========================

module.exports = {

    loadConfig,

    setSendCleanScan,
    getSendCleanScan,

    setLogChannel,
    getLogChannel,

    setAutoScan,
    getAutoScan,

    setScanHour,
    getScanHour,

    setAutoBan,
    getAutoBan,

    getSnapshot,
    setSnapshot,

    setFlaggedRole,
    getFlaggedRole,

    getWhitelist,
    addWhitelist,
    removeWhitelist

};
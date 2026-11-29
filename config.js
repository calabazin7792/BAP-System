require("dotenv").config();

module.exports = {
    token: process.env.TOKEN,
    clientId: process.env.CLIENT_ID,
    guildId: process.env.GUILD_ID,
    apiKey: process.env.RW_API_KEY,

    embedColor: 0x5865F2,

    autoScanInterval: 60 * 60 * 1000 // 1 hora
};
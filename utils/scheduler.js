const cron = require("node-cron");
const {
    EmbedBuilder,
    Role,
    User,
} = require("discord.js");

const {
    scanUsers
} = require("./api");

const {
    loadConfig,
    getSnapshot,
    setSnapshot,
    getFlaggedRole,
    getWhitelist
} = require("./database");
const { guildId } = require("../config");

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// =========================================
// INICIAR SCHEDULER
// =========================================

function startScheduler(client) {

    console.log("⏰ Scheduler iniciado.");

    cron.schedule(
        "* * * * *",
        async () => {

            const argentina = new Intl.DateTimeFormat(
                "en-GB",
                {
                    timeZone: "UTC",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false
                }
            ).format(new Date());

            const config = loadConfig();

            for (const guildId of Object.keys(config)) {

                const guildConfig = config[guildId];

                if (!guildConfig.autoScan)
                    continue;

                if (guildConfig.scanHour !== argentina)
                    continue;

                const guild = client.guilds.cache.get(guildId);

                if (!guild)
                    continue;

                console.log(
                    `📅 Executing autoscan in ${guild.name}`
                );

                try {

                    await runGuildScan(
                        guild,
                        guildConfig
                    );

                } catch (err) {

                    console.error(err);

                }

                await sleep(1000);

            }

        },
        {
            timezone: "America/Argentina/Buenos_Aires"
        }
    );

}
// =========================================
// ESCANEO DE UN SERVIDOR
// =========================================

async function runGuildScan(guild, config) {

    console.log("🔍 Starting scan of:", guild.name);

    console.log(
        "📢 Log channel set:",
        config.logChannel
    );

    const channel = guild.channels.cache.get(
        config.logChannel
    );

    console.log(
        "📡 Channel found:",
        channel?.name
    );

    if (!channel) {
        console.log(
            "❌ Couldn't find logs channel"
        );
        return;
    }

    if (!channel)
        return;

    await guild.members.fetch();

    const memberIds = guild.members.cache
        .filter(member => !member.user.bot)
        .map(member => member.id);

    const result = await scanUsers(memberIds);

    const whitelist = getWhitelist(guild.id);

const flagged = result.filter(user =>
    user.flagged &&
    !whitelist.includes(user.discordId)
);


    if (!result)
        return;
    flagged

    const previous = getSnapshot(guild.id);

    const previousIds = new Set(
        previous.users.map(u => u.discordId)
    );

    const newFlagged = flagged.filter(
        u => !previousIds.has(u.discordId)
    );

    

    // Guardar snapshot nuevo
    setSnapshot(
        guild.id,
        flagged
    );

    // Nada nuevo
    if (newFlagged.length === 0) {

    console.log(    
        `✅ ${guild.name}: No new flagged users.`
    );


    if (config.sendCleanScan) {

        const embed = new EmbedBuilder()
            .setColor(0x00ff00)
            .setTitle("✅ Autoscan complete")
            .setDescription(
                "No new flagged users."
            )
            .addFields(
                {
                    name: "👥 Checked users",
                    value: `${memberIds.length}`,
                    inline: true
                },
                {
                    name: "🚨 Detected",
                    value: `${flagged.length}`,
                    inline: true
                }
            )
            .setTimestamp();


        await channel.send({
            embeds: [embed]
        });

    }


    return;

}

    console.log(
        `🚨 ${guild.name}: ${newFlagged.length} New flagged users.`
    );

    const header = new EmbedBuilder()
        .setColor(0xff0000)
        .setTitle("🚨 Autoscan complete")
        .setDescription(
            "Found new users."
        )
        .addFields(
            {
                name: "👥 Checked users",
                value: `${memberIds.length}`,
                inline: true
            },
            {
                name: "🚨 New flagged members",
                value: `${newFlagged.length}`,
                inline: true
            }
        )
        .setTimestamp();

    await channel.send({
        embeds: [header]
    });

    const MAX_LINES = 20;

    for (
        let i = 0;
        i < newFlagged.length;
        i += MAX_LINES
    ) {

        const chunk = newFlagged.slice(
            i,
            i + MAX_LINES
        );

        const embed = new EmbedBuilder()
            .setColor(0xff0000)
            .setTitle(
                `⚠️ Detected users (${Math.floor(i / MAX_LINES) + 1}/${Math.ceil(newFlagged.length / MAX_LINES)})`
            )
            .setDescription(

                chunk.map(user => {

                    return (
                        `🚨 <@${user.discordId}>` +
                        `\nScore: **${user.totalScore}**` +
                        `\nDiscord ID: \`${user.discordId}\``
                    );

                }).join("\n\n")

            )
            .setTimestamp();

        await channel.send({
            embeds: [embed]
        });

    }

}
// =========================================
// EXPORTS
// =========================================

module.exports = {
    startScheduler,
    runGuildScan
};
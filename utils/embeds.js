const { EmbedBuilder } = require("discord.js");


// =========================
// DIVIDIR LISTAS
// =========================

function splitList(lines, maxLength = 1000) {

    const pages = [];
    let current = "";

    for (const line of lines) {

        if ((current + line + "\n").length > maxLength) {

            pages.push(current);

            current = "";

        }

        current += line + "\n";

    }

    if (current.length > 0) {

        pages.push(current);

    }

    return pages;

}


// =========================
// FORMATEAR FECHAS
// =========================

function formatDate(date) {

    if (!date) {

        return "Not Available";

    }

    const timestamp = Math.floor(
        new Date(date).getTime() / 1000
    );

    return `<t:${timestamp}:F>`;

}


// =========================
// CREAR EMBEDS
// =========================

function createCheckEmbeds(user, data) {

    // =========================
    // DATOS DE GUILDS
    // =========================

    const guilds = data.guilds || [];


    // =========================
    // ENTRADAS ESTIMADAS
    // =========================

    const estimatedJoins = guilds
        .map(guild => guild.estimatedJoin)
        .filter(Boolean);


    // =========================
    // ÚLTIMAS ACTIVIDADES
    // =========================

    const lastActivities = guilds
        .map(guild => guild.lastActivity)
        .filter(Boolean);


    // =========================
    // FECHA DE ENTRADA MÁS ANTIGUA
    // =========================

    const estimatedJoin = estimatedJoins.length
        ? estimatedJoins.sort()[0]
        : null;


    // =========================
    // ÚLTIMA ACTIVIDAD MÁS RECIENTE
    // =========================

    const lastActivity = lastActivities.length
        ? lastActivities.sort().at(-1)
        : null;


    const embeds = [];


    // =========================
    // COLOR
    // =========================

    const color = data.flagged
        ? 0xff0000
        : 0x00ff00;


    // =========================
    // SERVIDORES
    // =========================

    const guildLines = guilds.map(guild =>
        `• **${guild.name}** — Score: **${guild.score}**`
    );

    const pages = splitList(guildLines);


    // =========================
    // ACTIVIDAD TOTAL
    // =========================

    const activity = guilds.reduce(
        (total, guild) => {

            total.messages +=
                guild.activity?.messages ?? 0;

            total.vcJoins +=
                guild.activity?.vcJoins ?? 0;

            total.boosts +=
                guild.activity?.boosts ?? 0;

            return total;

        },
        {
            messages: 0,
            vcJoins: 0,
            boosts: 0
        }
    );


    // =========================
    // EMBED PRINCIPAL
    // =========================

    const firstEmbed = new EmbedBuilder()

        .setColor(color)

        .setTitle(
            data.flagged
                ? "⚠️ Detected user"
                : "✅ Clean user"
        )

        .addFields(

            // Usuario
            {
                name: "👤 User",
                value: `${user.tag}`, //era tag el user
                inline: true
            },

            // Discord ID
            {
                name: "🆔 Discord ID",
                value: user.id,
                inline: true
            },

            // Score
            {
                name: "📊 Score",
                value: `${data.totalScore ?? 0}`,
                inline: true
            },

            // Mensajes
            {
                name: "💬 Messages",
                value: `${activity.messages}`,
                inline: true
            },

            // Entradas a VC
            {
                name: "🔊 VC Joins",
                value: `${activity.vcJoins}`,
                inline: true
            },

            // Boosts
            {
                name: "🚀 Boosts",
                value: `${activity.boosts}`,
                inline: true
            },

            // Entrada estimada
            {
                name: "📅 Estimated Join",
                value: formatDate(estimatedJoin),
                inline: true
            },

            // Última actividad
            {
                name: "🕐 Last Activity",
                value: formatDate(lastActivity),
                inline: true
            }

        )

        .setTimestamp();


    // =========================
    // ROBLOX IDs
    // =========================

    if (
        data.robloxIds &&
        data.robloxIds.length > 0
    ) {

        firstEmbed.addFields({

            name: "🎮 Roblox IDs",

            value: data.robloxIds
                .join(", ")
                .slice(0, 1024)

        });

    }


    // =========================
    // SERVIDORES DETECTADOS
    // =========================

    if (pages.length > 0) {

        firstEmbed.addFields({

            name:
                `🏠 Detected servers (1/${pages.length})`,

            value: pages[0]

        });

    } else {

        firstEmbed.addFields({

            name: "🏠 Detected servers",

            value: "Ninguno"

        });

    }


    // =========================
    // AGREGAR EMBED PRINCIPAL bro agregaba
    // =========================

    embeds.push(firstEmbed);


    // =========================
    // PÁGINAS ADICIONALES
    // =========================

    for (
        let i = 1;
        i < pages.length;
        i++
    ) {

        embeds.push(

            new EmbedBuilder()

                .setColor(color)

                .setTitle(
                    `🏠 Servidores detectados (${i + 1}/${pages.length})`
                )

                .setDescription(
                    pages[i]
                )

        );

    }


    return embeds;

}


// =========================
// EXPORTAR
// =========================

module.exports = {

    createCheckEmbeds

};
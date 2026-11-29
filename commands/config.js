const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    EmbedBuilder
} = require("discord.js");

const {
    setLogChannel,
    getLogChannel,
    setAutoScan,
    getAutoScan,
    setScanHour,
    getScanHour,
    setAutoBan ,
    getAutoBan,
    getAutoKick,
    setAutoKick,
    setFlaggedRole,
    getFlaggedRole,
} = require("../utils/database");

module.exports = {

    data: new SlashCommandBuilder()
        .setName("config")
        .setDescription("Configuration Command for BAP System")
        
        .addSubcommand(sub =>
        sub
            .setName("autoban")
            .setDescription("Enable or disable autoban")
            .addBooleanOption(option =>
                option
                    .setName("enabled")
                    .setDescription("Status")
                    .setRequired(false)
        )


        .addSubcommand(sub =>
        sub
            .setName("autokick")
            .setDescription("Enable or disable autokick")
            .addBooleanOption(option =>
                option
                    .setName("enabled")
                    .setDescription("Status")
                    .setRequired(false)
        )
        

        .addSubcommand(sub =>
            sub
                .setName("logs")
                .setDescription("Configure logs channel")
                .addChannelOption(option =>
                    option
                        .setName("canal")
                        .setDescription("Channel")
                        .addChannelTypes(ChannelType.GuildText)
                        .setRequired(true)
                )
        )

        .addSubcommand(sub =>
    sub
        .setName("flaggedrole")
        .setDescription("Configure Flagged User role")
        .addRoleOption(option =>
            option
                .setName("rol")
                .setDescription("Role")
                .setRequired(true)
        )
    )  

        .addSubcommand(sub =>
            sub
                .setName("autoscan")
                .setDescription("Enable or disable autoscan")
                .addBooleanOption(option =>
                    option
                        .setName("estado")
                        .setDescription("Enable or disable")
                        .setRequired(true)
                )
        )

        .addSubcommand(sub =>
            sub
                .setName("hour")
                .setDescription("Configure autoscan hour (UTC 0)")
                .addStringOption(option =>
                    option
                        .setName("hora")
                        .setDescription("HH:MM Format")
                        .setRequired(true)
                )
        )
        

        .addSubcommand(sub =>
            sub
                .setName("view")
                .setDescription("View configuration")
        )

        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator
        ),

    async execute(interaction) {

        const sub = interaction.options.getSubcommand();


        if (sub === "flaggedrole") {
        
        

    const rol = interaction.options.getRole("rol");

    setFlaggedRole(
        interaction.guildId,
        rol.id
    );

    return interaction.reply({
        content: `✅ Flagged role set as ${rol}.`,
        ephemeral: true
    });

}



        if (sub === "logs") {  

            const canal = interaction.options.getChannel("canal");

            setLogChannel(
                interaction.guildId,
                canal.id
            );

            return interaction.reply({
    content: `✅ Logs channel set as <#${canal.id}>.`,
    ephemeral: true
});

}

        if (sub === "autoscan") {

            const estado = interaction.options.getBoolean("estado");

            setAutoScan(
                interaction.guildId,
                estado
            );

            return interaction.reply({
                content: estado
                    ? "✅ Autoscan enabled."
                    : "❌ Autoscan disabled.",
                ephemeral: true
            });

        }

        if (sub === "hour") {

            const hora = interaction.options.getString("hora");

            if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(hora)) {

                return interaction.reply({
                    content: "❌ Format should be HH:MM.",
                    ephemeral: true
                });

            }

            setScanHour(
                interaction.guildId,
                hora
            );

            return interaction.reply({
                content: `✅ Hour set to **${hora}**.`,
                ephemeral: true
            });

        }

        if (sub === "joincheck") {

    const enabled = interaction.options.getBoolean(
        "enabled"
    );

    setJoinCheck(
        interaction.guildId,
        enabled
    );

    return interaction.reply({

        content:
            `✅ JoinCheck ${enabled ? "activado" : "desactivado"}.`,

        ephemeral: true

    });
}
if (sub === "autoban") {

    const enabled = interaction.options.getBoolean("enabled");

    setAutoBan(
        interaction.guildId,
        enabled
    );

    if (enabled) {
        setAutoKick(
            interaction.guildId,
            false
        );
    }

    return interaction.reply({

        content: enabled
            ? "🔨 Autoban enabled. Autokick disabled."
            : "❌ AutoBan Disabled.",

        ephemeral: true

    });

}

if (sub === "autokick") {

    const enabled = interaction.options.getBoolean("enabled");

    setAutoKick(
        interaction.guildId,
        enabled
    );

    if (enabled) {
        setAutoBan(
            interaction.guildId,
            false
        );
    }

    return interaction.reply({

        content: enabled
            ? "👢 AutoKick enabled. Autoban was disabled."
            : "❌ AutoKick disabled.",

        ephemeral: true

    });

}

}

        if (sub === "view") {

            const embed = new EmbedBuilder()
                .setTitle("Configuration")
                .setColor(0x5865F2)
                .addFields(
                    {
                        name: "Canal de logs",
                        value: getLogChannel(interaction.guildId)
                            ? `<#${getLogChannel(interaction.guildId)}>`
                            : "Not set"
                    },
                    {
                        name: "Autoscan",
                        value: getAutoScan(interaction.guildId)
                            ? "✅ Enabled"
                            : "❌ Disabled",
                        inline: true
                    },
                    {
                        name: "🕒 Hour",
                        value: getScanHour(interaction.guildId),
                        inline: true
                    },
                    {
    name: "🔨 Autoban",
    value: getAutoBan(interaction.guildId)
        ? "✅ Enabled"
        : "❌ Disabled",
    inline: true
},
{
    name: "👢 AutoKick",
    value: getAutoKick(interaction.guildId)
        ? "✅ Enabled"
        : "❌ Disabled",
    inline: true
},
{
    name: "Rol de detectados",
    value: getFlaggedRole(interaction.guildId)
        ? `<@&${getFlaggedRole(interaction.guildId)}>`
        : "❌ Disabled",
    inline: true
}
                    
                )
                .setTimestamp();

            return interaction.reply({
                embeds: [embed],
                ephemeral: true
            });

        }

    }

};
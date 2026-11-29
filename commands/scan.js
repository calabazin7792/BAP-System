const {
    SlashCommandBuilder,
    EmbedBuilder,
    PermissionFlagsBits,
    User,
    Role
} = require("discord.js"); 

const {
    getFlaggedRole,
    getWhitelist,
    getAutoBan,
    getAutoKick
} = require("../utils/database")

const { checkCooldown } = require("../utils/cooldown"); //Si leés esto, le rezás a Alá
const { scanUsers } = require("../utils/api");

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

module.exports = {

    data: new SlashCommandBuilder()
        .setName("scan")
        .setDescription("Scans all members")
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ModerateMembers
        ),

    async execute(interaction) {

        const cooldown = checkCooldown(
            interaction.guild.id,
            5 * 60 * 1000
        );

        if (cooldown > 0) {

            return interaction.reply({
                content: `⏳ Scan is in cooldown. Wait **${cooldown} seconds**.`, //estaba en cooldown viste :bob_jijo: AMIGO DEJA DE MORDERTE LOS LABIOS Y ENTRECERRAR LOS OJOS
                ephemeral: true
            });

        }

        if (
            !interaction.member.permissions.has(
                PermissionFlagsBits.ModerateMembers
            )
        ) {

            return interaction.reply({
                content: "❌ You dont have permissons to run this command.",
                ephemeral: true
            });

        }

        await interaction.deferReply();

        const guild = interaction.guild;
        const autoban = getAutoBan(guild.id);
        const autokick = getAutoKick(guild.id);

        await guild.members.fetch();

        const members = guild.members.cache
            .filter(member => !member.user.bot)
            .map(member => member.id);

        await interaction.editReply(
            `🔎 Scanning **${members.length} users**...` //bro escaneaba, era un escáner, recalcaca, recalnacho? si bro recalnacho
        );

        const result = await scanUsers(members);

        if (!result) {

            return interaction.editReply(
                "❌ Error consulting RobloxWatcher."
            );

        }

        const whitelist = getWhitelist(guild.id);

const flagged = result.filter(
    user =>
        user.flagged &&
        !whitelist.includes(user.discordId)
);
const ROLE_ID = getFlaggedRole(guild.id);

if (!ROLE_ID) {

    return interaction.editReply(
        "❌ There is no flagged role set. Use `/config flaggedrole`."
    );

}

for (const user of flagged) {

    try {

        const member = await guild.members.fetch(user.discordId);


if (autoBan) {

    await member.ban({
        reason: "You have been banned from (server name) (reason)."
    });

    console.log(
        `🔨 ${member.user.tag} Banned.`
    );


} else if (autoKick) {

    await member.kick(
        "You have been kicked from (server name) (reason)."
    );

    console.log(
        `👢 ${member.user.tag} expulsado automáticamente.`
    );

}
        
        

        // Si ya tiene el rol, no hacemos nada
        if (member.roles.cache.has(ROLE_ID)) {
            continue;
        }

        await member.roles.add(ROLE_ID);

        console.log(`✅ Role set to ${member.user.tag}`);

    } catch (err) {

        console.error(
            `❌ Couldn't set role to ${user.discordId}:`,
            err.message
        );

    }

}
        const resumen = new EmbedBuilder()
            .setTitle("📋 Scan result")
            .setColor(
                flagged.length
                    ? 0xff0000
                    : 0x00ff00
            )
            .addFields(
                {
                    name: "👥 Checked Members",
                    value: `${members.length}`,
                    inline: true
                },
                {
                    name: "🚨 Detected",
                    value: `${flagged.length}`,
                    inline: true
                }
            )
            .setTimestamp();

        if (!flagged.length) {

            resumen.addFields({
                name: "✅ Resultado",
                value: "Couldn't find any flagged member."
            });

            return interaction.editReply({
                embeds: [resumen]
            });

        }

        const lista = flagged.map(user =>
            `🚨 <@${user.discordId}> — Score: **${user.totalScore}**`
        );
        

        const paginas = splitList(lista);

        resumen.addFields({
            name: `⚠️ Detected users (1/${paginas.length})`,
            value: paginas[0]
        });

        await interaction.editReply({
            embeds: [resumen]
        });

        for (let i = 1; i < paginas.length; i++) {

            const embed = new EmbedBuilder()
                .setColor(0xff0000)
                .setTitle(`⚠️ Detected users (${i + 1}/${paginas.length})`)
                .setDescription(paginas[i]);

            await interaction.followUp({
                embeds: [embed]
            });

        }

    }
    
};

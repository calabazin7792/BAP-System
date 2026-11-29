const {
    SlashCommandBuilder,
    User,
    TextInputStyle,
    ThreadAutoArchiveDuration,
    Role,
    PermissionFlagsBits,
} = require("discord.js");

const { checkUser } = require("../utils/api");
const { createCheckEmbeds } = require("../utils/embeds");
const { 
    getWhitelist,
    getFlaggedRole
} = require("../utils/database");
const { guildId } = require("../config");

module.exports = {

    data: new SlashCommandBuilder()
        .setName("check")
        .setDescription("Check a user on RobloxWatcher's Database")
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("ID or username")
                .setRequired(true)
        ),

    async execute(interaction) {

        const user = interaction.options.getUser("user");

        const objetoDeMiembro = await interaction.guild.members.fetch(user.id).catch(() => null);

        await interaction.deferReply();

        const data = await checkUser(user.id);

        if (!data) {
            return interaction.editReply(
                "❌ Couldn't fetch RobloxWatcher's Info."
            );
        }
        
        const granF = data.flagged === true;
        const blanqueado = getWhitelist(guildId)

        if(granF){
            const estaBlanqueado = blanqueado.includes(user.id)
            if (!estaBlanqueado) {
                const pajin = await interaction.guild.members.fetch(user.id).catch(() => null); 
                    if (pajin) {
                        const rolDeGranF = getFlaggedRole(guildId)
                            if (rolDeGranF) {
                            await objetoDeMiembro.roles.add(rolDeGranF).catch(err => {
                            console.error("error al aplicar el rol pe", err.message)
                        });
                    };  
                };
            };
            
        };

        const embeds = createCheckEmbeds(user, data);

     

        const asadoDeJason = JSON.stringify(data, null, 2);

        const jasonEnElMensaje = {
            attachment: Buffer.from(asadoDeJason, "utf-8"),
            name: `roblox-watcher-${user.id}.json`
        };

        await interaction.editReply({
            embeds: [embeds[0]],
        });

        for (let i = 1; i < embeds.length; i++) {

            await interaction.followUp({
                embeds: [embeds[i]]
            });

        }

        await interaction.followUp({
            files: [jasonEnElMensaje]
        });

    }

};
const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");


const {
    addWhitelist,
    removeWhitelist,
    getWhitelist
} = require("../utils/database");


module.exports = {

    data: new SlashCommandBuilder()

        .setName("whitelist")

        .setDescription("Manage the whitelist")

        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator
        )


        .addSubcommand(sub =>
            sub
                .setName("add")
                .setDescription("Add a user to the whitelist")
                .addUserOption(option =>
                    option
                        .setName("usuario")
                        .setDescription("User")
                        .setRequired(true)
                )
        )


        .addSubcommand(sub =>
            sub
                .setName("remove")
                .setDescription("Remove a user from the whitelist")
                .addUserOption(option =>
                    option
                        .setName("usuario")
                        .setDescription("User")
                        .setRequired(true)
                )
        )


        .addSubcommand(sub =>
            sub
                .setName("list")
                .setDescription("Show the whitelist")
        ),


    async execute(interaction) {


        const sub =
            interaction.options.getSubcommand();



        if (sub === "add") {


            const user =
                interaction.options.getUser("usuario");


            addWhitelist(
                interaction.guildId,
                user.id
            );


            return interaction.reply({

                content:
                    `✅ ${user} Added to the whitelist.`,

                ephemeral: true

            });

        }



        if (sub === "remove") {


            const user =
                interaction.options.getUser("usuario");


            removeWhitelist(
                interaction.guildId,
                user.id
            );


            return interaction.reply({

                content:
                    `✅ ${user} Removed from the whitelist.`,

                ephemeral: true

            });

        }



        if (sub === "list") {


            const whitelist =
                getWhitelist(interaction.guildId);



            if (!whitelist.length) {

                return interaction.reply({

                    content:
                        "📄 The whitelist is empty.",

                    ephemeral: true

                });

            }



            return interaction.reply({

                content:
                    "🛡️ Whitelisted users:\n\n" +
                    whitelist.map(id => `<@${id}>`).join("\n"),

                ephemeral: true

            });


        }

    }

};

const { EmbedBuilder } = require("discord.js");

const { checkUser } = require("../utils/api");

const {
    getJoinCheck,
    getLogChannel
} = require("../utils/database");

const ROLE_ID = "123456789012345678";

module.exports = {

    name: "guildMemberAdd",

    async execute(member) {

        if (member.user.bot) return;

        if (!getJoinCheck(member.guild.id)) return;

        try {

            const result = await checkUser(member.id);

            if (!result) return;

            if (!result.flagged) return;

            if (!member.roles.cache.has(ROLE_ID)) {

                await member.roles.add(ROLE_ID);

            }

            const channelId = getLogChannel(
                member.guild.id
            );

            if (!channelId) return;

            const channel = member.guild.channels.cache.get(
                channelId
            );

            if (!channel) return;

            const embed = new EmbedBuilder()
                .setColor(0xff0000)
                .setTitle("🚨 Detected user")
                .addFields(
                    {
                        name: "👤 User",
                        value: `${member.user.tag}`,
                        inline: true
                    },
                    {
                        name: "🆔 Discord ID",
                        value: member.id,
                        inline: true
                    },
                    {
                        name: "📊 Score",
                        value: `${result.totalScore}`,
                        inline: true
                    }
                )
                .setTimestamp();

            if (result.robloxIds?.length) {

                embed.addFields({

                    name: "🎮 Roblox IDs",

                    value: result.robloxIds.join(", ")

                });

            }

            await channel.send({
                embeds: [embed]
            });

        } catch (err) {

            console.error(
                "JoinCheck:",
                err.message
            );

        }

    }

};
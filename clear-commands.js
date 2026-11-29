const { REST, Routes } = require("discord.js");
require("dotenv").config();


const rest = new REST({
    version: "10"
}).setToken(process.env.TOKEN);



(async () => {

    try {

        console.log("Deleting commands...");


        await rest.put(

            Routes.applicationGuildCommands(
                process.env.CLIENT_ID,
                process.env.GUILD_ID
            ),

            {
                body: []
            }

        );


        console.log("✅ Commands have been deleted");


    } catch(error) {

        console.error(error);

    }

})();
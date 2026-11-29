const {
    Client,
    GatewayIntentBits,
    Collection
} = require("discord.js");

const fs = require("fs");
require("dotenv").config();

console.log(require("./utils/scheduler"));

const { startScheduler } = require("./utils/scheduler");


// Crear cliente

const client = new Client({

    intents: [

        GatewayIntentBits.Guilds,

        GatewayIntentBits.GuildMembers,

        GatewayIntentBits.GuildMessages,

        GatewayIntentBits.MessageContent

    ]

});


// Colección de comandos

client.commands = new Collection();


// ==========================
// CARGAR COMANDOS
// ==========================

const commandFiles = fs.readdirSync("./commands")
    .filter(file => file.endsWith(".js"));


for (const file of commandFiles) {

    const command = require(`./commands/${file}`);

    client.commands.set(
        command.data.name,
        command
    );

    console.log(
        `✅ Command loaded: ${command.data.name}`
    );

}


// ==========================
// CARGAR EVENTOS
// ==========================

const eventFiles = fs.readdirSync("./events")
    .filter(file => file.endsWith(".js"));


for (const file of eventFiles) {

    const event = require(`./events/${file}`);

    if (event.once) {

        client.once(
            event.name,
            (...args) =>
                event.execute(...args)
        );

    } else {

        client.on(
            event.name,
            (...args) =>
                event.execute(...args)
        );

    }

}


// ==========================
// BOT LISTO
// ==========================

client.once(
    "ready",
    () => {

        console.log(
            `🌐 Servers: ${client.guilds.cache.size}`
        );


        // Iniciar autoscan

        startScheduler(client);


        console.log(
            "⏰ Scheduler started"
        );

    }
);


// ==========================
// LOGIN
// ==========================

client.login(
    process.env.TOKEN
);  
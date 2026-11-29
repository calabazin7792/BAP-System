module.exports = {
    name: "ready",
    once: true,

    execute(client) {
        console.log(`Connected as ${client.user.tag}`);
    }
};
const cooldowns = new Map();


function checkCooldown(id, tiempo) {

    const ahora = Date.now();

    if (cooldowns.has(id)) {

        const termina = cooldowns.get(id);

        if (ahora < termina) {

            return Math.ceil(
                (termina - ahora) / 1000
            );

        }

    }


    cooldowns.set(
        id,
        ahora + tiempo
    );


    return 0;
}


module.exports = {
    checkCooldown
};
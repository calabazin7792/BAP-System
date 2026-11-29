const axios = require("axios");
require("dotenv").config();

const api = axios.create({
    baseURL: "https://api.robloxwatcher.com",
    headers: {
        "X-API-Key": process.env.RW_API_KEY
    }
});

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));



async function checkUser(discordId) {

    try {

        const response = await api.get(
            `/api/v1/robloxwatcher/search/${discordId}`
        );

        return response.data;

    } catch (error) {

        console.error(
            "❌ Error Check:",
            error.response?.data || error.message
        );

        return null;

    }

}



async function scanUsers(ids) {

    try {

        // Dividir en lotes de 100 IDs (máximo permitido)
        const batches = [];

        for (let i = 0; i < ids.length; i += 100) {
            batches.push(ids.slice(i, i + 100));
        }

        const results = [];

        // Procesar 80 requests por ventana de 10 segundos
        for (let i = 0; i < batches.length; i += 80) {

            const currentWindow = batches.slice(i, i + 80); //MATUSALENE ES IGUAL A GOLTOSITO

            const responses = [];

for (const batch of currentWindow) {

    try {

        const response = await api.post(
            "/api/v1/robloxwatcher/scan",
            {
                ids: batch
            }
        );

        responses.push(response);

        await sleep(500);

    } catch(error) {

        console.error(
            "❌ Batch error:",
            error.response?.data || error.message
        );

    }

}

            responses.forEach(res => {
                results.push(...res.data);
            });

            // Esperar solamente si quedan más requests
            if (i + 80 < batches.length) {

                console.log(
                    "⏳ Rate limit alcanzado. Esperando 10 segundos..."
                );

                await sleep(10000);

            }

        }

        return results;

    } catch (error) {

        console.error(
            "❌ Error Scan:",
            error.response?.data || error.message
        );

        return null;

    }

}

module.exports = {
    checkUser,
    scanUsers
};
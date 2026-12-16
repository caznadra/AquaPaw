
// RANGE MAP – uppmätta värden från sensorn
const rangeMap = [
    { ml: 0, sensor: 15 },
    { ml: 10, sensor: 152 },
    { ml: 20, sensor: 195 },
    { ml: 30, sensor: 220 },
    { ml: 40, sensor: 256 },
    { ml: 50, sensor: 280 },
    { ml: 60, sensor: 305 },
    { ml: 70, sensor: 330 },
    { ml: 80, sensor: 344 },
    { ml: 90, sensor: 355 },
    { ml: 100, sensor: 365 },
    { ml: 110, sensor: 370 },
    { ml: 120, sensor: 377 },
    { ml: 130, sensor: 385 },
    { ml: 140, sensor: 389 },
    { ml: 150, sensor: 394 },
    { ml: 160, sensor: 400 },
    { ml: 170, sensor: 408 },
    { ml: 180, sensor: 415 },
    { ml: 190, sensor: 422 },
    { ml: 200, sensor: 425 },
    { ml: 210, sensor: 428 },
    { ml: 220, sensor: 433 },
    { ml: 230, sensor: 438 },
    { ml: 240, sensor: 441 },
    { ml: 250, sensor: 446 },
    { ml: 260, sensor: 452 },
    { ml: 270, sensor: 457 },
    { ml: 280, sensor: 460 },
    { ml: 290, sensor: 469 },
    { ml: 300, sensor: 474 }
];

// OMVANDLAR SENSORVÄRDE TILL MILLILITER
function getMilliliters(sensorValue) {

    for (let i = 0; i < rangeMap.length - 1; i++) {

        const lower = rangeMap[i];
        const upper = rangeMap[i + 1];

        if (
            sensorValue >= lower.sensor &&
            sensorValue <= upper.sensor
        ) {

            const ratio =
                (sensorValue - lower.sensor) /
                (upper.sensor - lower.sensor);

            const ml =
                lower.ml +
                ratio * (upper.ml - lower.ml);

            return ml;
        }
    }

    return null;
}


// MQTT-ANSLUTNING
const client = mqtt.connect("wss://test.mosquitto.org:8081/mqtt");

const dailyGoal = 300;
const progressBar = document.getElementById("daily-progress");


// NÄR ANSLUTNINGEN LYCKAS
client.on("connect", function () {

    console.log("Ansluten till MQTT!");

    client.subscribe("MDU/AquaPaw", function (error) {

        if (error) {
            console.error("Kunde inte prenumerera på sensordata:", error);
        }

    });

});


// TAR EMOT DATA FRÅN SENSORN
client.on("message", function (topic, message) {

    // Läs in råvärdet från sensorn
    const sensorValue = Number(message.toString().trim());

    if (!Number.isFinite(sensorValue)) {
        console.error("Ogiltigt sensorvärde:", message.toString());
        return;
    }

    // Omvandla sensorvärdet till milliliter
    const intake = getMilliliters(sensorValue);

    if (intake === null) {
        console.warn("Sensorvärdet ligger utanför Range Map:", sensorValue);
        return;
    }

    if (!progressBar) {
        console.error("Progressbaren hittades inte.");
        return;
    }

    // Beräkna dagens framsteg
    const progress = Math.min((intake / dailyGoal) * 100, 100);

    // Uppdatera progressbaren
    progressBar.style.width = `${progress}%`;

    progressBar.setAttribute(
        "aria-valuenow",
        String(Math.min(intake, dailyGoal))
    );

    progressBar.textContent =
        `${Math.round(intake)} ml / ${dailyGoal} ml`;

    // Visa värden i konsolen
    console.log("Sensorvärde:", sensorValue);
    console.log("Uppmätt vattenmängd:", intake.toFixed(1), "ml");
});

// RANGE MAP – uppmätta värden från sensorn
const rangeMap = [
    { percentage: 0, sensor: 15 },
    { percentage: 3, sensor: 152 },
    { percentage: 7, sensor: 195 },
    { percentage: 10, sensor: 220 },
    { percentage: 13, sensor: 256 },
    { percentage: 17, sensor: 280 },
    { percentage: 20, sensor: 305 },
    { percentage: 23, sensor: 330 },
    { percentage: 27, sensor: 344 },
    { percentage: 30, sensor: 355 },
    { percentage: 33, sensor: 365 },
    { percentage: 37, sensor: 370 },
    { percentage: 40, sensor: 377 },
    { percentage: 43, sensor: 385 },
    { percentage: 47, sensor: 389 },
    { percentage: 50, sensor: 394 },
    { percentage: 53, sensor: 400 },
    { percentage: 57, sensor: 408 },
    { percentage: 60, sensor: 415 },
    { percentage: 63, sensor: 422 },
    { percentage: 67, sensor: 425 },
    { percentage: 70, sensor: 428 },
    { percentage: 73, sensor: 433 },
    { percentage: 77, sensor: 438 },
    { percentage: 80, sensor: 441 },
    { percentage: 83, sensor: 446 },
    { percentage: 87, sensor: 452 },
    { percentage: 90, sensor: 457 },
    { percentage: 93, sensor: 460 },
    { percentage: 97, sensor: 469 },
    { percentage: 100, sensor: 474 }
];

// OMVANDLAR SENSORVÄRDE TILL MILLILITER
function getPercentage(sensorValue) {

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
                lower.percentage +
                ratio * (upper.percentage - lower.percentage);

            return ml;
        }
    }

    return null;
}

// MQTT-ANSLUTNING
const client = mqtt.connect("wss://test.mosquitto.org:8081/mqtt");

const dailyGoal = 100;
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
    const intake = getPercentage(sensorValue);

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

    progressBar.textContent = `${Math.round(intake)} %`;

    // Visa värden i konsolen
    console.log("Sensorvärde:", sensorValue);
    console.log("Uppmätt vattenmängd:", intake.toFixed(1), "%");
});

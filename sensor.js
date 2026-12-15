// Ansluter till MQTT-brokern
const client = mqtt.connect("wss://test.mosquitto.org:8081/mqtt");

// När anslutningen lyckas
client.on("connect", function () {
    console.log("Ansluten till MQTT!");

    // Prenumererar på vår topic
    client.subscribe("MDU/AquaPaw");
});

// Tar emot data från sensorn
client.on("message", function (topic, message) {
    console.log("Sensordata:", message.toString());
  document.getElementById("vattenniva").textContent = message.toString();  
});


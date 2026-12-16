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
// Ansluter till MQTT-brokern
const client = mqtt.connect("wss://test.mosquitto.org:8081/mqtt");

// När anslutningen lyckas
client.on("connect", function () {
    console.log("Ansluten till MQTT!");

    // Prenumererar på vår topic
    client.subscribe("MDU/AquaPaw");
});

// Sparar föregående vattenmängd
let foregaendeVattenmangd = null;

// Sparar dagens totala vattenintag
// Hämtar sparad historik
let historik = JSON.parse(localStorage.getItem("vattenHistorik")) || [];

// Hämtar dagens datum
let idag = new Date().toLocaleDateString("sv-SE");

// Summerar dagens vattenintag
let dagensIntag = historik
    .filter(post => post.datum === idag)
    .reduce((summa, post) => summa + post.mangd, 0);
// Tar emot data från sensorn
client.on("message", function (topic, message) {

    // Omvandlar meddelandet till ett nummer
    const sensorValue = Number(message.toString().trim());

    // Kontrollerar att värdet är giltigt
    if (!Number.isFinite(sensorValue)) {
        console.log("Ogiltigt sensorvärde");
        return;
    }
// Meddelar att sensorn fortfarande skickar data
if (typeof registreraSensorkontakt === "function") {
    registreraSensorkontakt();
}
    // Omvandlar sensorvärdet till milliliter
    const ml = getMilliliters(sensorValue);

    // Kontrollerar att värdet finns inom kalibreringen
    if (ml === null) {
        console.log("Sensorvärdet ligger utanför intervallet:", sensorValue);
        return;
    }

    // Avrundar till heltal
    const vattenmangd = Math.round(ml);
    if (typeof registreraMattimme === "function") {
    registreraMattimme();
}
    // Skickar vattenmängden till notisfunktionen
if (typeof kontrolleraVattenniva === "function") {
    kontrolleraVattenniva(vattenmangd);
}
    // Jämför med föregående vattenmängd
if (foregaendeVattenmangd !== null) {

    const skillnad = foregaendeVattenmangd - vattenmangd;

    if (skillnad >= 5) {

       // Hämtar datum och tid
const nu = new Date();
idag = nu.toLocaleDateString("sv-SE");

// Skapar en ny mätning
const nyPost = {
    datum: idag,
    tid: nu.toLocaleTimeString("sv-SE"),
    mangd: skillnad
};

// Sparar mätningen
historik.push(nyPost);

localStorage.setItem("vattenHistorik", JSON.stringify(historik));

// Beräknar dagens totala intag
dagensIntag = historik
    .filter(post => post.datum === idag)
    .reduce((summa, post) => summa + post.mangd, 0);

        console.log("Nytt vattenintag:", skillnad, "ml");
        console.log("Dagens totala intag:", dagensIntag, "ml");
        uppdateraDagensIntag();
        uppdateraVeckodiagram();
        uppdateraVattenTabell();
        uppdateraVeckojamforelse (); 
       // Kontrollerar om dagens vattenmål är uppnått
if (typeof kontrolleraVattenmal === "function") {
    kontrolleraVattenmal(dagensIntag);
    if (typeof kontrolleraAvvikelse === "function") {
    kontrolleraAvvikelse();
}
} 
    
      

    } else if (skillnad <= -5) {

        console.log("Vattenskålen har fyllts på");
    }
}

// Uppdaterar föregående vattenmängd
foregaendeVattenmangd = vattenmangd;

    // Visar värdena i konsolen
    console.log("Sensorvärde:", sensorValue);
    console.log("Vattenmängd:", vattenmangd, "ml");

    // Visar vattenmängden på sidor där platsen finns
    const element = document.getElementById("vattenniva");

    if (element) {
        element.textContent = vattenmangd + " ml";
    }

});
// Visar dagens vattenintag i översikten
function uppdateraDagensIntag() {

    const element = document.getElementById("dagensIntag");

    if (element) {
        element.textContent = dagensIntag + " ml";
    }
}

// Visar sparat vattenintag när sidan öppnas
uppdateraDagensIntag();
// Uppdaterar veckodiagrammet
// 0 = aktuell vecka, -1 = förra veckan
let valdVecka = 0;

// Räknar ut veckonumret
function hamtaVeckonummer(datum) {
    const d = new Date(Date.UTC(
        datum.getFullYear(),
        datum.getMonth(),
        datum.getDate()
    ));

    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));

    const arStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));

    return Math.ceil(((d - arStart) / 86400000 + 1) / 7);
}
function uppdateraVeckodiagram() {

    if (typeof veckodiagram === "undefined") return;

    // Hämtar dagens datum
    const nu = new Date();
    // Flyttar datumet till den valda veckan
nu.setDate(nu.getDate() + valdVecka * 7);

// Uppdaterar veckonumret
document.getElementById("vecka").textContent =
    "Vecka " + hamtaVeckonummer(nu);

    // Räknar ut vilken dag som är måndag
    const mandag = new Date(nu);
    mandag.setDate(nu.getDate() - ((nu.getDay() + 6) % 7));

    // Skapar en lista för veckans sju dagar
    const veckovarden = [0, 0, 0, 0, 0, 0, 0];

    // Går igenom varje veckodag
    for (let i = 0; i < 7; i++) {

        const datum = new Date(mandag);
        datum.setDate(mandag.getDate() + i);

        const datumText = datum.toLocaleDateString("sv-SE");

        // Summerar dagens sparade vattenintag
        veckovarden[i] = historik
            .filter(post => post.datum === datumText)
            .reduce((summa, post) => summa + post.mangd, 0);
    }

    // Skickar värdena till diagrammet
    veckodiagram.data.datasets[0].data = veckovarden;

    // Uppdaterar diagrammet
    veckodiagram.update();
}

// Visar sparad historik när sidan öppnas
uppdateraVeckodiagram();
// Hämtar knapparna från HTML
const bakatKnapp = document.getElementById("foregaendeVecka");
const framatKnapp = document.getElementById("nastaVecka");

// Föregående vecka
if (bakatKnapp) {
    bakatKnapp.addEventListener("click", function () {
        valdVecka--;
        uppdateraVeckodiagram();
    });
}

// Nästa vecka
if (framatKnapp) {
    framatKnapp.addEventListener("click", function () {
        if (valdVecka < 0) {
            valdVecka++;
            uppdateraVeckodiagram();
        }
    });
}
// Uppdaterar tabellen med senaste vattenintagen
function uppdateraVattenTabell() {

    const tabell = document.getElementById("vattenTabell");

    if (!tabell) return;

    // Rensar tidigare visade rader
    tabell.innerHTML = "";

    // Hämtar de tre senaste vattenintagen
    const senaste = historik.slice(-3).reverse();

    // Visar ett meddelande om historiken är tom
    if (senaste.length === 0) {
        tabell.innerHTML = `
            <tr>
                <td colspan="3">Inga registrerade vattenintag ännu</td>
            </tr>
        `;
        return;
    }

    // Skapar en rad för varje vattenintag
    senaste.forEach(post => {

        const rad = tabell.insertRow();

        const dagensDatum = new Date().toLocaleDateString("sv-SE");

        rad.insertCell().textContent =
            post.datum === dagensDatum ? "Idag" : post.datum;

        rad.insertCell().textContent = post.tid.slice(0, 5);

        rad.insertCell().textContent = post.mangd + " ml";

    });
}

// Visar sparad historik när sidan öppnas
uppdateraVattenTabell();
// Beräknar veckojämförelsen
function uppdateraVeckojamforelse() {

    const procent = document.getElementById("procent");
    const trendText = document.getElementById("trendText");
    const trendIkon = document.getElementById("trendIkon");

    if (!procent || !trendText) return;

    const nu = new Date();
    const antalDagar = (nu.getDay() + 6) % 7;

    let dennaVecka = 0;
    let forraVecka = 0;

    // Jämför samma veckodagar under båda veckorna
    for (let i = 0; i <= antalDagar; i++) {

        const datum = new Date(nu);
        datum.setDate(nu.getDate() - i);

        const tidigareDatum = new Date(datum);
        tidigareDatum.setDate(datum.getDate() - 7);

        const idagText = datum.toLocaleDateString("sv-SE");
        const tidigareText = tidigareDatum.toLocaleDateString("sv-SE");

        dennaVecka += historik
            .filter(post => post.datum === idagText)
            .reduce((summa, post) => summa + post.mangd, 0);

        forraVecka += historik
            .filter(post => post.datum === tidigareText)
            .reduce((summa, post) => summa + post.mangd, 0);
    }

    // Om det saknas tidigare värden
    if (forraVecka === 0 || dennaVecka === 0) {
        procent.textContent = "–";
        trendText.textContent = "Otillräcklig historik";
        if (trendIkon) trendIkon.className = "fa-solid fa-minus intag-ikon";
        return;
    }

    // Räknar ut procentuell förändring
    const skillnad = Math.round(
        ((dennaVecka - forraVecka) / forraVecka) * 100
    );

    if (skillnad > 0) {

        procent.textContent = "+" + skillnad + " %";
        trendText.textContent = "Mer än förra veckan";

        if (trendIkon) {
            trendIkon.className = "fa-solid fa-arrow-trend-up intag-ikon";
        }

    } else if (skillnad < 0) {

        procent.textContent = skillnad + " %";
        trendText.textContent = "Mindre än förra veckan";

        if (trendIkon) {
            trendIkon.className = "fa-solid fa-arrow-trend-down intag-ikon";
        }

    } else {

        procent.textContent = "0 %";
        trendText.textContent = "Oförändrat intag";

        if (trendIkon) {
            trendIkon.className = "fa-solid fa-minus intag-ikon";
        }
    }
}

// Visar veckojämförelsen när sidan öppnas
uppdateraVeckojamforelse();
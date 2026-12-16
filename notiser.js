// Information om lågt vattenintag
// Gemensam information om veterinärkontakt
const veterinarInfo = `
<p><strong>När bör jag kontakta veterinär?</strong></p>

<p>Vid en tydlig förändring i kattens vätskeintag,
påverkat allmäntillstånd eller andra sjukdomssymtom
bör du kontakta veterinär för rådgivning.
Vid akuta symtom bör du söka veterinärvård omgående.</p>

<p><small><em>
AquaPaw är ett hjälpmedel för att uppmärksamma
förändringar i ditt husdjurs vattenintag.
Informationen ersätter inte en veterinärmedicinsk
bedömning. Kontakta alltid veterinär vid oro
eller behov av rådgivning.
</em></small></p>
`;

// Information om lågt vattenintag
const lagInfo = `
<p><strong>Möjliga orsaker till lägre vattenintag:</strong></p>
<ul>
    <li>Katten har ätit mer blötmat än vanligt.</li>
    <li>Katten har druckit från en annan vattenkälla.</li>
    <li>Katten har fått extra vatten i maten.</li>
    <li>Sensorn kan ha missat en mätning.</li>
</ul>

${veterinarInfo}
`;

// Information om högt vattenintag
const hogInfo = `
<p><strong>Möjliga orsaker till högre vattenintag:</strong></p>
<ul>
    <li>Katten har ätit mer torrfoder än vanligt.</li>
    <li>Katten har varit mer aktiv.</li>
    <li>Det har varit varmare än vanligt.</li>
    <li>Vatten kan ha spillts ut ur skålen.</li>
</ul>

${veterinarInfo}
`;

// Vattenskålens kapacitet i ml
const skalKapacitet = 300;

// Hämtar senaste varningsnivån
let senasteNiva = Number(localStorage.getItem("senasteNiva")) || 0;

// Hämtar sparade notiser
let sparadeNotiser = JSON.parse(
    localStorage.getItem("sparadeNotiser")
) || []; 

// Kontrollerar vattennivån
function kontrolleraVattenniva(vattenmangd) {

    const procent = (vattenmangd / skalKapacitet) * 100;
    const visadProcent = Math.round(procent);

    // Återställer varningar efter påfyllning
    if (procent > 30) {
        senasteNiva = 0;
        localStorage.setItem("senasteNiva", senasteNiva);
        return;
    }

    // Röd varning
    if (procent <= 10 && senasteNiva < 3) {

        skapaNotis(
            "Vattenskålen är nästan tom!",
            `Endast ${visadProcent} % vatten kvar. Fyll på nu!`,
            "#D9534F"
        );

        senasteNiva = 3;
        localStorage.setItem("senasteNiva", senasteNiva);

    // Orange varning
    } else if (procent > 10 && procent <= 20 && senasteNiva < 2) {

        skapaNotis(
            "Låg vattennivå",
            `Endast ${visadProcent} % vatten kvar. Fyll på snarast.`,
            "#F28C28"
        );

        senasteNiva = 2;
        localStorage.setItem("senasteNiva", senasteNiva);

    // Gul varning
    } else if (procent > 20 && procent <= 30 && senasteNiva < 1) {

        skapaNotis(
            "Snart dags att fylla på!",
            `${visadProcent} % vatten kvar. Fyll gärna på med friskt vatten.`,
            "#D4A017"
        );

        senasteNiva = 1;
        localStorage.setItem("senasteNiva", senasteNiva);
    }
}

// Skapar och sparar en ny notis
function skapaNotis(rubrik, text, farg, ikon = "fa-droplet", merInfo = "") {

    const nyNotis = {
        rubrik: rubrik,
        text: text,
        farg: farg,
        ikon: ikon,
        merInfo: merInfo,
        datum: new Date().toLocaleDateString("sv-SE"),
        tid: new Date().toLocaleTimeString("sv-SE", {
            hour: "2-digit",
            minute: "2-digit"
        }),
        last: false
    };

    // Lägger senaste notisen först
    sparadeNotiser.unshift(nyNotis);

    // Sparar i webbläsaren
    localStorage.setItem(
        "sparadeNotiser",
        JSON.stringify(sparadeNotiser)
    );

    visaNotiser();
}

// Visar och sorterar sparade notiser
function visaNotiser() {

    const dagensLista = document.getElementById("dagensNotiser");
    const igarLista = document.getElementById("igarNotiser");
    const tidigareLista = document.getElementById("tidigareNotiser");

    if (!dagensLista || !igarLista || !tidigareLista) return;

    // Hämtar dagens datum
    const idagDatum = new Date();
    const idag = idagDatum.toLocaleDateString("sv-SE");

    // Hämtar gårdagens datum
    const igarDatum = new Date(idagDatum);
    igarDatum.setDate(igarDatum.getDate() - 1);

    const igar = igarDatum.toLocaleDateString("sv-SE");

    // Rensar listorna innan de uppdateras
    dagensLista.innerHTML = "";
    igarLista.innerHTML = "";
    tidigareLista.innerHTML = "";

    // Går igenom alla sparade notiser
    sparadeNotiser.forEach(notis => {

        const kort = document.createElement("article");
        kort.className = "notification-card";

        kort.innerHTML = `
            <div class="notification-icon"
                 style="color: ${notis.farg};
                 background-color: ${notis.farg}25;">
                 <i class="fa-solid ${notis.ikon || 'fa-droplet'}"></i>
            </div>

            <div class="notification-text">
                <h4>${notis.rubrik}</h4>
                <p>${notis.text}</p>
                ${notis.merInfo ? `
    <details class="las-mer">
        <summary>Läs mer</summary>
        <div>${notis.merInfo}</div>
    </details>
` : ""}
                <small>${notis.datum === idag || notis.datum === igar
                    ? "Kl. " + notis.tid
                    : notis.datum + " kl. " + notis.tid}</small>
            </div>

            ${notis.last ? "" : '<span class="unread-dot"></span>'}
        `;

        // Placerar notisen under rätt rubrik
        if (notis.datum === idag) {

            dagensLista.appendChild(kort);

        } else if (notis.datum === igar) {

            igarLista.appendChild(kort);

        } else {

            tidigareLista.appendChild(kort);

        }
    });

    // Döljer rubriker som saknar notiser
    document.getElementById("igarRubrik").hidden =
        igarLista.children.length === 0;

    document.getElementById("tidigareRubrik").hidden =
        tidigareLista.children.length === 0;

    // Visar tomt läge om inga notiser finns
    document.getElementById("empty-notifications").hidden =
        sparadeNotiser.length > 0;

    document.getElementById("notification-list").hidden =
        sparadeNotiser.length === 0;
        // Kontrollerar om det finns olästa notiser
const knapp = document.getElementById("markeraLasta");

if (knapp) {
    knapp.disabled = !sparadeNotiser.some(notis => !notis.last);
}
}

// Hämtar notiser när sidan öppnas
visaNotiser();

// Hämtar knappen från HTML
const lasKnapp = document.getElementById("markeraLasta");

// När användaren klickar på knappen
if (lasKnapp) {

    lasKnapp.addEventListener("click", function () {

        // Markerar alla notiser som lästa
        sparadeNotiser.forEach(notis => {
            notis.last = true;
        });

        // Sparar ändringarna
        localStorage.setItem(
            "sparadeNotiser",
            JSON.stringify(sparadeNotiser)
        );

        // Uppdaterar notissidan
        visaNotiser();

    });
}
// Referensområde för vattenintag i ml
const minVattenmal = 100;
const maxVattenmal = 250;

// Kontrollerar om vattenmålet är uppnått
function kontrolleraVattenmal(intag) {

    const dagensDatum = new Date().toLocaleDateString("sv-SE");

    // Hämtar datum för senaste uppnådda mål
    const senasteMal = localStorage.getItem("senasteVattenmal");

    // Kontrollerar om intaget ligger inom referensområdet
    if (intag >= minVattenmal &&
        intag <= maxVattenmal &&
        senasteMal !== dagensDatum) {

        skapaNotis(
            "Dagens vattenmål är uppnått!",
            "Din katt har nått dagens mål för registrerat vattenintag. Bra jobbat!",
            "#28A745",
            "fa-circle-check"
        );

        // Förhindrar flera målnotiser samma dag
        localStorage.setItem("senasteVattenmal", dagensDatum);
    }
}
// Kontrollerar redan registrerat intag när sidan öppnas
if (typeof dagensIntag !== "undefined") {
    kontrolleraVattenmal(dagensIntag);
}
// Tidsgräns för uteblivna sensormeddelanden
const sensorTidsgrans = 60000;

// Kommer ihåg senaste kontakten
let senasteSensordata = Date.now();

// Kontrollerar om en varning redan har skickats
let sensorVarningSkickad =
    localStorage.getItem("sensorVarning") === "true";

// Registrerar att sensorn skickar data
function registreraSensorkontakt() {

    senasteSensordata = Date.now();

    // Återställer varningen när kontakten återkommer
    if (sensorVarningSkickad) {
        sensorVarningSkickad = false;
        localStorage.setItem("sensorVarning", "false");
    }
}

// Kontrollerar hur länge sedan data mottogs
function kontrolleraSensorkontakt() {

    const tidUtanData = Date.now() - senasteSensordata;

    if (tidUtanData >= sensorTidsgrans &&
        !sensorVarningSkickad) {

        skapaNotis(
            "Kontakten med sensorn har förlorats",
            "AquaPaw tar för tillfället inte emot några mätvärden. Kontrollera sensorns strömförsörjning och internetanslutning.",
            "#8B7DCE",
          "fa-wifi"
        );

        sensorVarningSkickad = true;

        localStorage.setItem("sensorVarning", "true");
    }
}

// Kontrollerar anslutningen var femte sekund
setInterval(kontrolleraSensorkontakt, 5000);

// Skapar notiser för lågt och högt vattenintag
function skapaAvvikelseNotis(typ, antalDagar) {

    const lag = typ === "lag";

    // Dag 1
    if (antalDagar === 1) {

        skapaNotis(
            lag ? "Lite lägre vattenintag idag"
                : "Lite högre vattenintag idag",

            lag ? "Din katt har ett lägre registrerat vattenintag än dagens mål. Enstaka variationer kan förekomma. Har din katt kanske ätit mer blötmat än vanligt idag?"
                : "Din katt har ett högre registrerat vattenintag än dagens referensområde. Har din katt kanske varit mer aktiv eller ätit mer torrfoder idag?",

            "#D4A017",
            "fa-droplet",
            lag ? lagInfo : hogInfo
        );

    // Dag 2
    } else if (antalDagar === 2) {

        skapaNotis(
            lag ? "Lägre vattenintag två dagar i rad"
                : "Högre vattenintag två dagar i rad",

            lag ? "AquaPaw har registrerat ett lägre vattenintag två dagar i följd. Se till att din katt har tillgång till friskt vatten och var extra uppmärksam på förändringar i kattens beteende och allmäntillstånd."
                : "AquaPaw har registrerat ett högre vattenintag två dagar i följd. Var extra uppmärksam på förändringar i kattens dryckesvanor, toalettbesök och allmäntillstånd.",

            "#F28C28",
            "fa-triangle-exclamation",
            lag ? lagInfo : hogInfo
        );

    // Dag 3 och framåt
    } else if (antalDagar >= 3) {

        skapaNotis(
            lag ? "Återkommande lågt vattenintag"
                : "Återkommande högt vattenintag",

            lag ? "AquaPaw har registrerat ett lågt vattenintag tre eller fler dagar i följd. Vi rekommenderar att du kontaktar veterinär för rådgivning om förändringen kvarstår."
                : "AquaPaw har registrerat ett högt vattenintag tre eller fler dagar i följd. Vi rekommenderar att du kontaktar veterinär för rådgivning om förändringen kvarstår.",

            "#D9534F",
            "fa-triangle-exclamation",
            lag ? lagInfo : hogInfo
        );
    }
}
// Kontrollerar avvikande vattenintag
function kontrolleraAvvikelse() {

    const nu = new Date();
    const datum = nu.toLocaleDateString("sv-SE");

    // Hämtar dagens registrerade intag
    const intag = historik
        .filter(post => post.datum === datum)
        .reduce((summa, post) => summa + post.mangd, 0);

    let typ;

    // Högt intag kontrolleras direkt
    if (intag > maxVattenmal) {
        typ = "hog";

    // Lågt intag kontrolleras efter kl. 20
    } else if (
        nu.getHours() >= 20 &&
        intag < minVattenmal &&
        harTillrackligMatdata()
    ) {
        typ = "lag";

    } else {
        return;
    }

    // Förhindrar dubbla notiser
    const nyckel = "avvikelse_" + typ;

    const senaste = JSON.parse(
        localStorage.getItem(nyckel)
    ) || {};

    if (senaste.datum === datum) return;

    // Räknar ut gårdagens datum
    const igar = new Date(nu);
    igar.setDate(igar.getDate() - 1);

    // Räknar dagar i följd
    const antalDagar =
        senaste.datum === igar.toLocaleDateString("sv-SE")
        ? senaste.antalDagar + 1
        : 1;

    // Skapar notisen
    skapaAvvikelseNotis(typ, antalDagar);

    // Sparar avvikelsen
    localStorage.setItem(nyckel, JSON.stringify({
        datum: datum,
        antalDagar: antalDagar
    }));
} 
// Registrerar timmar med giltiga mätningar
function registreraMattimme() {

    const nu = new Date();
    const datum = nu.toLocaleDateString("sv-SE");

    localStorage.setItem(
        "mattimme_" + datum + "_" + nu.getHours(),
        "ja"
    );
}

// Kontrollerar mätningar från midnatt till kl. 20
function harTillrackligMatdata() {

    const datum = new Date().toLocaleDateString("sv-SE");

    for (let timme = 0; timme < 20; timme++) {

        if (!localStorage.getItem(
            "mattimme_" + datum + "_" + timme
        )) {
            return false;
        }
    }

    return !sensorVarningSkickad;
}

// Kontrollerar varje minut
setInterval(kontrolleraAvvikelse, 60000);

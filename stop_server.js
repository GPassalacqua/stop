/* stop_server.js - Logica multilingua Nome, Cosa, Citta (Stop!) a 5 Round Automatici */
const partiteStop = new Map();
const LETTERE = "ABCDEFGILMNOPRSTUVZ";
const CATEGORIE = new Array("Nomi", "Cose", "Citta", "Animali", "Mestieri");
const TOTALE_ROUND = 5;

function estraiLetteraNuova(usate) {
  const disponibili = LETTERE.split("").filter((l) => !usate.includes(l));
  const pool = disponibili.length > 0 ? disponibili : LETTERE.split("");
  return pool[Math.floor(Math.random() * pool.length)];
}

const DIZIONARIO_BOT = {
  A: { Nomi: ["Andrea", "Anna"], Cose: ["Anello", "Armadio"], Citta: ["Ancona", "Atene"], Animali: ["Aquila", "Ape"], Mestieri: ["Artista", "Avvocato"] },
  B: { Nomi: ["Bruno", "Beatrice"], Cose: ["Barca", "Bottiglia"], Citta: ["Bologna", "Berlino"], Animali: ["Balena", "Bufalo"], Mestieri: ["Barbiere", "Banchiere"] },
  C: { Nomi: ["Carlo", "Chiara"], Cose: ["Casa", "Coltello"], Citta: ["Catania", "Cairo"], Animali: ["Cane", "Cavallo"], Mestieri: ["Cuoco", "Cantante"] },
  D: { Nomi: ["Davide", "Diana"], Cose: ["Dado", "Divano"], Citta: ["Dublino", "Dresda"], Animali: ["Delfino", "Dromedario"], Mestieri: ["Dentista", "Dottore"] },
  E: { Nomi: ["Elena", "Enzo"], Cose: ["Elica", "Erba"], Citta: ["Empoli", "Edimburgo"], Animali: ["Elefante", "Riccio"], Mestieri: ["Elettricista", "Editore"] },
  F: { Nomi: ["Fabio", "Francesca"], Cose: ["Forchetta", "Finestra"], Citta: ["Firenze", "Francoforte"], Animali: ["Farfalla", "Foca"], Mestieri: ["Fabbro", "Farmacista"] },
  G: { Nomi: ["Gianni", "Giulia"], Cose: ["Gomma", "Giornale"], Citta: ["Genova", "Ginevra"], Animali: ["Gatto", "Giraffa"], Mestieri: ["Giardiniere", "Giornalista"] },
  I: { Nomi: ["Ivan", "Irene"], Cose: ["Imbuto", "Isola"], Citta: ["Imola", "Istanbul"], Animali: ["Istrice", "Iguana"], Mestieri: ["Idraulico", "Ingegnere"] },
  L: { Nomi: ["Luca", "Laura"], Cose: ["Libro", "Lampada"], Citta: ["Livorno", "Londra"], Animali: ["Leone", "Lupo"], Mestieri: ["Libraio", "Logopedista"] },
  M: { Nomi: ["Marco", "Maria"], Cose: ["Mela", "Martello"], Citta: ["Milano", "Madrid"], Animali: ["Mucca", "Merlo"], Mestieri: ["Medico", "Muratore"] },
  N: { Nomi: ["Nicola", "Nadia"], Cose: ["Nave", "Nastro"], Citta: ["Napoli", "Nizza"], Animali: ["Nutria", "Usignolo"], Mestieri: ["Notaio", "Navigatore"] },
  O: { Nomi: ["Omar", "Olga"], Cose: ["Orologio", "Ombrello"], Citta: ["Olbia", "Oslo"], Animali: ["Orso", "Oca"], Mestieri: ["Orafo", "Ottico"] },
  P: { Nomi: ["Paolo", "Paola"], Cose: ["Palla", "Porta"], Citta: ["Palermo", "Parigi"], Animali: ["Pecora", "Pappagallo"], Mestieri: ["Pittore", "Panettiere"] },
  R: { Nomi: ["Roberto", "Rosa"], Cose: ["Ruota", "Righello"], Citta: ["Roma", "Rotterdam"], Animali: ["Rana", "Rondine"], Mestieri: ["Regista", "Ricercatore"] },
  S: { Nomi: ["Stefano", "Sara"], Cose: ["Sedia", "Specchio"], Citta: ["Siracusa", "Stoccolma"], Animali: ["Serpente", "Scoiattolo"], Mestieri: ["Sarto", "Scrittore"] },
  T: { Nomi: ["Tommaso", "Teresa"], Cose: ["Tavolo", "Tazza"], Citta: ["Torino", "Tokyo"], Animali: ["Tigre", "Tartaruga"], Mestieri: ["Tipografo", "Tassista"] },
  U: { Nomi: ["Ugo", "Ursula"], Cose: ["Uovo", "Uncino"], Citta: ["Udine", "Utrecht"], Animali: ["Upupa", "Orso"], Mestieri: ["Ufficiale", "Urbanista"] },
  V: { Nomi: ["Valerio", "Valeria"], Cose: ["Vaso", "Valigia"], Citta: ["Venezia", "Vienna"], Animali: ["Volpe", "Vipera"], Mestieri: ["Veterinario", "Vigile"] },
  Z: { Nomi: ["Zeno", "Zoe"], Cose: ["Zaino", "Zappa"], Citta: ["Zurigo", "Zagabria"], Animali: ["Zebra", "Zanzara"], Mestieri: ["Zoologo", "Zampognaro"] }
};

function creaRisposteBot(lettera, indiceBot) {
  const voci = DIZIONARIO_BOT[lettera] || DIZIONARIO_BOT.A;
  const idx = indiceBot % 2;
  return {
    Nomi: voci.Nomi[idx],
    Cose: voci.Cose[idx],
    Citta: voci.Citta[idx],
    Animali: voci.Animali[idx],
    Mestieri: voci.Mestieri[idx]
  };
}

function calcolaPunteggi(partita) {
  const mappaParole = {};
  partita.risposte.forEach((risp) => {
    CATEGORIE.forEach((cat) => {
      const val = (risp[cat] || "").trim().toUpperCase();
      if (val.startsWith(partita.lettera) && val.length >= 2) {
        const chiave = cat + "_" + val;
        mappaParole[chiave] = (mappaParole[chiave] || 0) + 1;
      }
    });
  });

  const classifica = [];
  partita.risposte.forEach((risp, playerId) => {
    let punti = 0;
    CATEGORIE.forEach((cat) => {
      const val = (risp[cat] || "").trim().toUpperCase();
      if (val.startsWith(partita.lettera) && val.length >= 2) {
        const occorrenze = mappaParole[cat + "_" + val] || 1;
        punti += occorrenze > 1 ? 5 : 10;
      }
    });
    const precTot = partita.totali.get(risp.nome) || 0;
    const nuovoTot = precTot + punti;
    partita.totali.set(risp.nome, nuovoTot);
    classifica.push({ id: playerId, nome: risp.nome, punti, totale: nuovoTot, dettagli: risp });
  });

  classifica.sort((a, b) => b.totale - a.totale || b.punti - a.punti);
  return classifica;
}

function lanciaProssimoRoundStop(io, stanza, partita) {
  if (partita.timer) clearInterval(partita.timer);
  if (partita.timerPausa) clearTimeout(partita.timerPausa);

  partita.roundCorrente++;
  const lettera = estraiLetteraNuova(partita.lettereUsate);
  partita.lettereUsate.push(lettera);
  partita.lettera = lettera;
  partita.secondi = 60;
  partita.attiva = true;
  partita.inChiusura = false;
  partita.risposte = new Map();

  if (partita.conBot) {
    partita.risposte.set("bot_1", Object.assign({ nome: "Marco_Bot" }, creaRisposteBot(lettera, 0)));
    partita.risposte.set("bot_2", Object.assign({ nome: "Elena_Bot" }, creaRisposteBot(lettera, 1)));
  }

  io.to(stanza).emit("stop_iniziato", {
    lettera,
    secondi: 60,
    round: partita.roundCorrente,
    totaleRound: TOTALE_ROUND,
    categorie: CATEGORIE
  });

  partita.timer = setInterval(() => {
    partita.secondi--;
    if (partita.secondi <= 0) {
      avviaChiusuraRoundStop(io, stanza, partita);
    } else {
      io.to(stanza).emit("stop_tick", partita.secondi);
    }
  }, 1000);
}

function avviaChiusuraRoundStop(io, stanza, partita) {
  if (!partita.attiva || partita.inChiusura) return;
  partita.inChiusura = true;
  if (partita.timer) clearInterval(partita.timer);

  io.to(stanza).emit("stop_richiedi_tutte_risposte");

  setTimeout(() => {
    partita.attiva = false;
    const classifica = calcolaPunteggi(partita);
    const finePartita = partita.roundCorrente >= TOTALE_ROUND;

    io.to(stanza).emit("stop_risultati", {
      lettera: partita.lettera,
      round: partita.roundCorrente,
      totaleRound: TOTALE_ROUND,
      finePartita,
      classifica
    });

    if (!finePartita) {
      partita.timerPausa = setTimeout(() => {
        if (partiteStop.get(stanza) === partita) {
          lanciaProssimoRoundStop(io, stanza, partita);
        }
      }, 8000);
    }
  }, 1500);
}

function registraEventiStop(io, socket, utentiConnessi) {
  socket.on("stop_avvia", ({ conBot }) => {
    const u = utentiConnessi.get(socket.id);
    if (!u) return;
    const vecchia = partiteStop.get(u.stanza);
    if (vecchia) {
      if (vecchia.timer) clearInterval(vecchia.timer);
      if (vecchia.timerPausa) clearTimeout(vecchia.timerPausa);
    }

    const partita = {
      attiva: false,
      inChiusura: false,
      conBot: Boolean(conBot),
      roundCorrente: 0,
      lettereUsate: new Array(),
      totali: new Map(),
      lettera: "",
      secondi: 60,
      risposte: new Map(),
      timer: null,
      timerPausa: null
    };

    partiteStop.set(u.stanza, partita);
    lanciaProssimoRoundStop(io, u.stanza, partita);
  });

  socket.on("stop_invia_risposte", (dati) => {
    const u = utentiConnessi.get(socket.id);
    const partita = u ? partiteStop.get(u.stanza) : null;
    if (!partita || !partita.attiva) return;

    partita.risposte.set(socket.id, Object.assign({ nome: u.nome }, dati));
    avviaChiusuraRoundStop(io, u.stanza, partita);
  });

  socket.on("stop_consegna_finale", (dati) => {
    const u = utentiConnessi.get(socket.id);
    const partita = u ? partiteStop.get(u.stanza) : null;
    if (!partita || !partita.attiva) return;

    if (!partita.risposte.has(socket.id)) {
      partita.risposte.set(socket.id, Object.assign({ nome: u.nome }, dati));
    }
  });
}

module.exports = { registraEventiStop };

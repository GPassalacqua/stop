/* stop_client.js - Gestione round e tabella punteggi Nome, Cosa, Citta */
(function () {
  const CATS = new Array("Nomi", "Cose", "Citta", "Animali", "Mestieri");

  function impostaCampiAbilitati(abilitati, pulisci) {
    CATS.forEach((c) => {
      const inp = document.getElementById("cat-" + c);
      if (inp) {
        inp.disabled = !abilitati;
        if (pulisci) inp.value = "";
      }
    });
    const btnStop = document.getElementById("btn-stop-invia");
    if (btnStop) btnStop.disabled = !abilitati;
  }

  function inviaRisposteStop() {
    if (!window.socket) return;
    const dati = {};
    CATS.forEach((c) => {
      const inp = document.getElementById("cat-" + c);
      dati[c] = inp ? inp.value.trim() : "";
    });
    impostaCampiAbilitati(false, false);
    window.socket.emit("stop_invia_risposte", dati);
  }

  function raccogliDatiModulo() {
    const dati = {};
    CATS.forEach((c) => {
      const inp = document.getElementById("cat-" + c);
      dati[c] = inp ? inp.value.trim() : "";
    });
    return dati;
  }

  function inviaRisposteStop() {
    if (!window.socket) return;
    const dati = raccogliDatiModulo();
    impostaCampiAbilitati(false, false);
    window.socket.emit("stop_invia_risposte", dati);
  }

  function collegaStop() {
    const btnBot = document.getElementById("btn-stop-bot");
    const btnPvp = document.getElementById("btn-stop-pvp");
    const btnStop = document.getElementById("btn-stop-invia");

    if (btnBot) btnBot.onclick = () => window.socket && window.socket.emit("stop_avvia", { conBot: true });
    if (btnPvp) btnPvp.onclick = () => window.socket && window.socket.emit("stop_avvia", { conBot: false });
    if (btnStop) btnStop.onclick = inviaRisposteStop;

    if (!window.socket && typeof io === "function") window.socket = io();
    if (!window.socket) { setTimeout(collegaStop, 200); return; }

    window.socket.on("stop_iniziato", ({ lettera, secondi }) => {
      document.getElementById("stop-lettera").textContent = lettera;
      document.getElementById("stop-timer").textContent = secondi + "s";
      document.getElementById("stop-info").innerHTML = `Scrivi parole che iniziano con la lettera <b>${lettera}</b>!`;
      document.getElementById("stop-box-risultati").style.display = "none";
      impostaCampiAbilitati(true, true);
      const primo = document.getElementById("cat-Nomi");
      if (primo) primo.focus();
    });

    window.socket.on("stop_tick", (sec) => {
      document.getElementById("stop-timer").textContent = sec + "s";
    });

    window.socket.on("stop_richiedi_tutte_risposte", () => {
      const dati = raccogliDatiModulo();
      impostaCampiAbilitati(false, false);
      document.getElementById("stop-info").innerHTML = `<b>STOP!</b> Raccolta risposte in corso...`;
      window.socket.emit("stop_consegna_finale", dati);
    });

    window.socket.on("stop_risultati", ({ lettera, classifica }) => {
      impostaCampiAbilitati(false, false);
      document.getElementById("stop-info").innerHTML = `<b>Round concluso (Lettera ${lettera})!</b> Ecco i punteggi:`;
      const box = document.getElementById("stop-box-risultati");
      let html = `<table class="tabella-stop"><tr><th>Giocatore</th><th>Punti</th><th>Nomi</th><th>Cose</th><th>Citta</th><th>Animali</th><th>Mestieri</th></tr>`;
      classifica.forEach((r) => {
        html += `<tr><td><b>${r.nome}</b></td><td><b>${r.punti}</b></td><td>${r.dettagli.Nomi || "-"}</td><td>${r.dettagli.Cose || "-"}</td><td>${r.dettagli.Citta || "-"}</td><td>${r.dettagli.Animali || "-"}</td><td>${r.dettagli.Mestieri || "-"}</td></tr>`;
      });
      html += `</table>`;
      box.innerHTML = html;
      box.style.display = "block";
    });
  }

  window.addEventListener("DOMContentLoaded", collegaStop);
})();

/* Percorso: G:\Giochi\stop\stop_client.js */
(function () {
  const CATS = new Array("Nomi", "Cose", "Citta", "Animali", "Mestieri");
  let eventiAgganciati = false;

  function mostraSetupOSidebarGioco(inGioco) {
    const setupArea = document.getElementById("setup-area");
    const gameArea = document.getElementById("game-area");
    if (setupArea) setupArea.style.display = inGioco ? "none" : "flex";
    if (gameArea) gameArea.style.display = inGioco ? "flex" : "none";
  }

  function aggiungiLogStop(testo) {
    const box = document.getElementById("log-stop");
    if (!box) return;
    const ora = new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
    const riga = document.createElement("div");
    riga.style.borderBottom = "1px solid #1e293b";
    riga.style.padding = "4px 0";
    riga.textContent = "[" + ora + "] " + testo;
    box.prepend(riga);
  }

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

  function renderElencoStanze(lista) {
    const box = document.getElementById("elenco-stanze-stop");
    if (!box) return;
    const stanzeStop = (Array.isArray(lista) ? lista : []).filter((s) => s.gioco === "stop");
    if (stanzeStop.length === 0) {
      box.innerHTML = "<div style='color:#475569;'>Nessun altro tavolo aperto. Creane uno!</div>";
      return;
    }
    box.innerHTML = "";
    stanzeStop.forEach((st) => {
      const riga = document.createElement("div");
      riga.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:4px; background:#fff; border-radius:5px; margin-bottom:4px;";
      const info = document.createElement("span");
      info.textContent = st.nome + " (" + (st.giocatori || 0) + " gioc.)";
      const btn = document.createElement("button");
      btn.textContent = "Entra";
      btn.style.background = "#16a34a";
      btn.style.padding = "3px 7px";
      btn.onclick = () => {
        const u = new URL(window.location.href);
        u.searchParams.set("stanza", st.nome);
        window.location.href = u.toString();
      };
      riga.appendChild(info);
      riga.appendChild(btn);
      box.appendChild(riga);
    });
  }

  function richiediStanze() {
    if (window.socket) window.socket.emit("richiedi_stanze_gioco", "stop");
    fetch("/api/stanze?gioco=stop")
      .then((r) => r.json())
      .then((lista) => renderElencoStanze(lista))
      .catch(() => {});
  }

  function collegaStop() {
    const avviaBot = () => window.socket && window.socket.emit("stop_avvia", { conBot: true });
    const avviaPvp = () => window.socket && window.socket.emit("stop_avvia", { conBot: false });

    const btnBot = document.getElementById("btn-stop-bot");
    const btnPvp = document.getElementById("btn-stop-pvp");
    const btnRiBot = document.getElementById("btn-stop-rigioca-bot");
    const btnRiPvp = document.getElementById("btn-stop-rigioca-pvp");
    const btnTorna = document.getElementById("btn-torna-setup-stop");
    const btnStop = document.getElementById("btn-stop-invia");
    const btnCreaSt = document.getElementById("btn-crea-stanza-stop");
    const btnAggSt = document.getElementById("btn-aggiorna-stanze-stop");

    if (btnBot) btnBot.onclick = avviaBot;
    if (btnPvp) btnPvp.onclick = avviaPvp;
    if (btnRiBot) btnRiBot.onclick = avviaBot;
    if (btnRiPvp) btnRiPvp.onclick = avviaPvp;
    if (btnTorna) btnTorna.onclick = () => mostraSetupOSidebarGioco(false);
    if (btnStop) btnStop.onclick = inviaRisposteStop;
    if (btnAggSt) btnAggSt.onclick = richiediStanze;
    if (btnCreaSt) btnCreaSt.onclick = () => {
      const inp = document.getElementById("input-nuova-stanza-stop");
      const nome = (inp ? inp.value : "").trim();
      if (!nome) return alert("Scrivi il nome della stanza!");
      const u = new URL(window.location.href);
      u.searchParams.set("stanza", nome);
      window.location.href = u.toString();
    };

    function agganciaSocket() {
      if (!window.socket) { setTimeout(agganciaSocket, 250); return; }
      if (eventiAgganciati) return;
      eventiAgganciati = true;
      richiediStanze();
      window.socket.on("elenco_stanze_gioco", renderElencoStanze);
      window.socket.on("lista_stanze", renderElencoStanze);

      window.socket.on("stop_iniziato", ({ lettera, secondi, round, totaleRound }) => {
        mostraSetupOSidebarGioco(true);
        const labelRound = round ? ("Round " + round + "/" + (totaleRound || 5) + " - ") : "";
        document.getElementById("stop-lettera").textContent = lettera;
        document.getElementById("stop-timer").textContent = secondi + "s";
        document.getElementById("stop-info").innerHTML = `${labelRound}Scrivi parole che iniziano con la lettera <b>${lettera}</b>!`;
        document.getElementById("stop-box-risultati").style.display = "none";

        const sideLet = document.getElementById("sidebar-lettera");
        const sideTim = document.getElementById("sidebar-timer");
        if (sideLet) {
          sideLet.textContent = lettera;
          sideLet.classList.remove("anim-lettera-nuova");
          void sideLet.offsetWidth;
          sideLet.classList.add("anim-lettera-nuova");
        }
        if (sideTim) {
          sideTim.textContent = secondi + "s";
          sideTim.className = "";
        }

        aggiungiLogStop(labelRound + "Lettera estratta: " + lettera);
        impostaCampiAbilitati(true, true);
        const primo = document.getElementById("cat-Nomi");
        if (primo) primo.focus();
      });

      window.socket.on("stop_tick", (sec) => {
        document.getElementById("stop-timer").textContent = sec + "s";
        const sideTim = document.getElementById("sidebar-timer");
        if (sideTim) {
          sideTim.textContent = sec + "s";
          if (sec <= 10) sideTim.className = "anim-tempo-urgenza";
        }
      });

      window.socket.on("stop_richiedi_tutte_risposte", () => {
        const dati = raccogliDatiModulo();
        impostaCampiAbilitati(false, false);
        document.getElementById("stop-info").innerHTML = `<b>STOP!</b> Raccolta risposte in corso...`;
        window.socket.emit("stop_consegna_finale", dati);
      });

      window.socket.on("stop_risultati", ({ lettera, round, totaleRound, finePartita, classifica }) => {
        impostaCampiAbilitati(false, false);
        const labelRound = round ? ("Round " + round + "/" + (totaleRound || 5)) : "Round";
        const avvisoNext = finePartita
          ? `<b style="color:#facc15;"> PARTITA CONCLUSA! Vincitore assoluto: ${classifica[0] ? classifica[0].nome : ""}</b>`
          : ` Il prossimo round parte tra <b>8 secondi</b>...`;

        document.getElementById("stop-info").innerHTML = `<b>${labelRound} (Lettera ${lettera})!</b>${avvisoNext}`;
        const box = document.getElementById("stop-box-risultati");
        let html = `<table class="tabella-stop"><tr><th>Giocatore</th><th>Round</th><th>Totale</th><th>Nomi</th><th>Cose</th><th>Citta</th><th>Animali</th><th>Mestieri</th></tr>`;
        classifica.forEach((r) => {
          html += `<tr><td><b>${r.nome}</b></td><td>+${r.punti}</td><td><b>${r.totale || r.punti}</b></td><td>${r.dettagli.Nomi || "-"}</td><td>${r.dettagli.Cose || "-"}</td><td>${r.dettagli.Citta || "-"}</td><td>${r.dettagli.Animali || "-"}</td><td>${r.dettagli.Mestieri || "-"}</td></tr>`;
        });
        html += `</table>`;
        box.innerHTML = html;
        box.style.display = "block";
        if (classifica.length > 0) {
          aggiungiLogStop(labelRound + " (" + lettera + ") - In testa: " + classifica[0].nome + " (" + (classifica[0].totale || classifica[0].punti) + " pt)");
        }
      });
    }
    agganciaSocket();
  }

  window.addEventListener("DOMContentLoaded", collegaStop);
})();

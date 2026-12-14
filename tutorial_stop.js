/* tutorial_stop.js - Guida passo-passo multilingua per Nome, Cosa, Citta (Stop!) */
(function () {
  const PASSI = [
    {
      titolo: "Passo 1: Avvia il Round ed Estrai la Lettera",
      testo: "Premi 'Gioca con Bot' per sfidare Marco_Bot ed Elena_Bot, oppure 'Nuovo Round' per giocare con gli amici nella stanza. Il sistema estrae una lettera casuale."
    },
    {
      titolo: "Passo 2: Compila le 5 Categorie entro 60 Secondi",
      testo: "Scrivi una parola di almeno 2 lettere che inizia con la lettera estratta per ognuna delle 5 caselle: Nomi, Cose, Citta, Animali e Mestieri."
    },
    {
      titolo: "Passo 3: Premi STOP! per Bloccare il Tempo",
      testo: "Appena hai finito di compilare tutte le caselle, clicca subito sul tasto rosso 'STOP! Invia Risposte' per chiudere il round per tutti."
    },
    {
      titolo: "Passo 4: Punti e Classifica",
      testo: "Ogni parola valida vale 10 punti se l'hai scritta solo tu, oppure 5 punti se l'ha scritta anche un altro giocatore. Vince chi fa piu punti!"
    }
  ];

  let indiceCorrente = 0;

  function creaModaleTutorial() {
    if (document.getElementById("modale-tutorial-stop")) return;

    const overlay = document.createElement("div");
    overlay.id = "modale-tutorial-stop";
    overlay.style.cssText = "display:none; position:fixed; inset:0; background:rgba(0,0,0,0.75); z-index:9999; align-items:center; justify-content:center; padding:15px;";

    overlay.innerHTML = `
      <div style="background:#1e293b; color:#f8fafc; border:2px solid #38bdf8; border-radius:12px; max-width:460px; width:100%; padding:20px; box-shadow:0 10px 30px rgba(0,0,0,0.6);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <strong style="color:#38bdf8; font-size:1.1em;" data-ui>Tutorial Nome, Cosa, Citta</strong>
          <button type="button" onclick="chiudiTutorialStop()" style="background:#dc2626; color:#fff; border:none; border-radius:6px; padding:4px 10px; cursor:pointer; font-weight:bold;">X</button>
        </div>
        <h3 id="tut-stop-titolo" style="color:#34d399; margin:0 0 8px 0; font-size:1.05em;" data-ui></h3>
        <p id="tut-stop-testo" style="line-height:1.5; margin:0 0 16px 0; font-size:0.95em;" data-ui></p>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <button type="button" id="tut-stop-prev" onclick="cambiaPassoStop(-1)" style="background:#475569; color:#fff; border:none; border-radius:6px; padding:8px 14px; cursor:pointer;" data-ui>Indietro</button>
          <span id="tut-stop-contatore" style="font-size:0.85em; color:#94a3b8;">1 / 4</span>
          <button type="button" id="tut-stop-next" onclick="cambiaPassoStop(1)" style="background:#0284c7; color:#fff; border:none; border-radius:6px; padding:8px 14px; cursor:pointer; font-weight:bold;" data-ui>Avanti</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  function aggiornaVistaTutorial() {
    const passo = PASSI[indiceCorrente];
    const elTitolo = document.getElementById("tut-stop-titolo");
    const elTesto = document.getElementById("tut-stop-testo");
    const elCont = document.getElementById("tut-stop-contatore");
    const btnPrev = document.getElementById("tut-stop-prev");
    const btnNext = document.getElementById("tut-stop-next");

    if (!elTitolo) return;
    elTitolo.textContent = passo.titolo;
    elTesto.textContent = passo.testo;
    elCont.textContent = (indiceCorrente + 1) + " / " + PASSI.length;
    btnPrev.style.visibility = indiceCorrente === 0 ? "hidden" : "visible";
    btnNext.textContent = indiceCorrente === PASSI.length - 1 ? "Chiudi" : "Avanti";

    if (typeof traduciInterfaccia === "function") traduciInterfaccia();
  }

  window.apriTutorialStop = function () {
    creaModaleTutorial();
    indiceCorrente = 0;
    document.getElementById("modale-tutorial-stop").style.display = "flex";
    aggiornaVistaTutorial();
  };

  window.chiudiTutorialStop = function () {
    const el = document.getElementById("modale-tutorial-stop");
    if (el) el.style.display = "none";
  };

  window.cambiaPassoStop = function (delta) {
    if (delta > 0 && indiceCorrente === PASSI.length - 1) {
      window.chiudiTutorialStop();
      return;
    }
    indiceCorrente = Math.max(0, Math.min(PASSI.length - 1, indiceCorrente + delta));
    aggiornaVistaTutorial();
  };
})();

/* ==========================================================================
   LÓGICA DEL JUEGO: EL MUNDO MÁGICO DE LOS NÚMEROS
   ========================================================================== */

// --- ESTADO GENERAL DEL JUEGO ---
const state = {
  playerName: "Explorador",
  currentLevel: 1,
  unlockedLevel: 1,
  stars: 0,
  keys: 0,
  medals: 0,
  soundEnabled: true,
  currentL1Selected: null,
  currentL2Placed: null,
  currentL3Stairs: [], // Dinámico según la cantidad de peldaños (5, 10 o 15)
  currentL4Selected: null,
  currentL5LeftPlaced: null,  // Guarda qué etiqueta se colocó en la izquierda ("more" o "less")
  currentL5RightPlaced: null, // Guarda qué etiqueta se colocó en la derecha ("more" o "less")
  currentL5EqualSelected: false, // Si presionó el botón fijo "Son iguales"
  selectedTileL3: null,
  selectedLabelL5: null, // Para soporte Click/Tap en Nivel 5
  subChallengeIndex: 0, // Reto interno por nivel (0 = Reto 1, 1 = Reto 2, 2 = Reto 3)
  
  // Registro de éxito en el primer intento para la Rúbrica de Evaluación
  firstTrySuccess: [
    [true, true, true], // Nivel 1
    [true, true, true], // Nivel 2
    [true, true, true], // Nivel 3
    [true, true, true], // Nivel 4
    [true, true, true]  // Nivel 5
  ],
  hasMadeErrorInCurrentSub: false, // Auxiliar para registrar si cometió un error en el reto actual

  // Desafíos generados dinámicamente
  challengeData: {
    l1: { count: 0, options: [] },
    l2: { count: 0, options: [] },
    l3: { max: 5, order: [] },
    l4: { sequence: [], missingIndex: 0, missingValue: 0, options: [] },
    l5: { countLeft: 0, countRight: 0, answer: "" } // "more", "less" o "equal"
  }
};

// --- AVATARES SVG DE LOS PERSONAJES POR NIVEL ---
const helpersSVG = {
  1: `<!-- Hada del Bosque -->
      <svg viewBox="0 0 100 100" width="80" height="80">
        <circle cx="50" cy="50" r="46" fill="#f0fdf4" stroke="#22c55e" stroke-width="3"/>
        <path d="M25,45 C10,30 20,15 35,30 C30,10 45,10 45,35" fill="#a7f3d0" opacity="0.8"/>
        <path d="M75,45 C90,30 80,15 65,30 C70,10 55,10 55,35" fill="#a7f3d0" opacity="0.8"/>
        <path d="M35,75 L65,75 L50,45 Z" fill="#10b981"/>
        <circle cx="50" cy="38" r="16" fill="#fbcfe8" stroke="#db2777" stroke-width="2"/>
        <circle cx="45" cy="35" r="3" fill="#1e293b"/>
        <circle cx="55" cy="35" r="3" fill="#1e293b"/>
        <circle cx="50" cy="22" r="4" fill="#facc15"/>
        <circle cx="44" cy="24" r="3.5" fill="#f43f5e"/>
        <circle cx="56" cy="24" r="3.5" fill="#f43f5e"/>
        <path d="M44,44 Q50,49 56,44" fill="none" stroke="#be185d" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
  2: `<!-- Dragón de Cristal -->
      <svg viewBox="0 0 100 100" width="80" height="80">
        <circle cx="50" cy="50" r="46" fill="#ecfeff" stroke="#06b6d4" stroke-width="3"/>
        <path d="M38,30 Q30,10 25,18 Q35,22 38,32" fill="#22d3ee"/>
        <path d="M62,30 Q70,10 75,18 Q65,22 62,32" fill="#22d3ee"/>
        <ellipse cx="50" cy="48" r="20" fill="#06b6d4"/>
        <ellipse cx="50" cy="56" r="14" fill="#22d3ee"/>
        <circle cx="42" cy="42" r="6" fill="#fff"/>
        <circle cx="42" cy="42" r="3" fill="#0891b2"/>
        <circle cx="58" cy="42" r="6" fill="#fff"/>
        <circle cx="58" cy="42" r="3" fill="#0891b2"/>
        <circle cx="47" cy="54" r="1.5" fill="#0891b2"/>
        <circle cx="53" cy="54" r="1.5" fill="#0891b2"/>
        <path d="M45,60 Q50,65 55,60" fill="none" stroke="#0891b2" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
  3: `<!-- Búho Brillante -->
      <svg viewBox="0 0 100 100" width="80" height="80">
        <circle cx="50" cy="50" r="46" fill="#faf5ff" stroke="#a855f7" stroke-width="3"/>
        <path d="M30,30 L20,15 L40,25 Z" fill="#7e22ce"/>
        <path d="M70,30 L80,15 L60,25 Z" fill="#7e22ce"/>
        <ellipse cx="50" cy="55" r="22" fill="#a855f7"/>
        <ellipse cx="50" cy="58" r="14" fill="#f3e8ff"/>
        <circle cx="38" cy="40" r="10" fill="#facc15" stroke="#7e22ce" stroke-width="2"/>
        <circle cx="38" cy="40" r="5" fill="#1e293b"/>
        <circle cx="39" cy="38" r="2" fill="#fff"/>
        <circle cx="62" cy="40" r="10" fill="#facc15" stroke="#7e22ce" stroke-width="2"/>
        <circle cx="62" cy="40" r="5" fill="#1e293b"/>
        <circle cx="63" cy="38" r="2" fill="#fff"/>
        <path d="M50,46 L46,52 L54,52 Z" fill="#f97316"/>
      </svg>`,
  4: `<!-- Unicornio Arcoíris -->
      <svg viewBox="0 0 100 100" width="80" height="80">
        <circle cx="50" cy="50" r="46" fill="#fffbeb" stroke="#f59e0b" stroke-width="3"/>
        <path d="M30,35 Q10,50 35,70" fill="none" stroke="#f43f5e" stroke-width="8" stroke-linecap="round"/>
        <path d="M35,32 Q15,48 40,65" fill="none" stroke="#3b82f6" stroke-width="8" stroke-linecap="round"/>
        <path d="M35,45 Q35,30 55,30 Q75,30 75,50 Q75,65 55,65 Q35,65 35,45" fill="#fff" stroke="#f59e0b" stroke-width="2"/>
        <path d="M60,30 L65,5 L55,25 Z" fill="#facc15" stroke="#d97706" stroke-width="1.5"/>
        <circle cx="52" cy="42" r="3" fill="#1e293b"/>
        <path d="M48,39 L51,41" stroke="#1e293b" stroke-width="2"/>
        <path d="M68,52 Q72,55 70,60" fill="none" stroke="#f59e0b" stroke-width="2"/>
        <circle cx="66" cy="56" r="1.5" fill="#f59e0b"/>
      </svg>`,
  5: `<!-- Mago de las Estrellas -->
      <svg viewBox="0 0 100 100" width="80" height="80">
        <circle cx="50" cy="50" r="46" fill="#e0e7ff" stroke="#4f46e5" stroke-width="3"/>
        <path d="M25,40 L75,40 L50,10 Z" fill="#4f46e5"/>
        <circle cx="50" cy="8" r="4" fill="#facc15"/>
        <circle cx="50" cy="52" r="18" fill="#fed7aa"/>
        <circle cx="44" cy="48" r="3" fill="#1e293b"/>
        <circle cx="56" cy="48" r="3" fill="#1e293b"/>
        <path d="M35,60 Q50,85 65,60 C65,60 58,72 50,72 C42,72 35,60 35,60 Z" fill="#fff" stroke="#cbd5e1" stroke-width="1"/>
        <path d="M44,56 Q50,60 56,56" fill="none" stroke="#c2410c" stroke-width="2"/>
      </svg>`
};

// --- ELEMENTOS E ICONOS DIVERSOS EN SVG ---
const itemsSVG = {
  flower: `<svg class="magic-object float-animation" viewBox="0 0 60 60" width="45" height="45">
            <circle cx="30" cy="30" r="8" fill="#facc15" />
            <circle cx="30" cy="18" r="8" fill="#ec4899" />
            <circle cx="30" cy="42" r="8" fill="#ec4899" />
            <circle cx="18" cy="30" r="8" fill="#ec4899" />
            <circle cx="42" cy="30" r="8" fill="#ec4899" />
           </svg>`,
  star: `<svg class="comp-star float-animation" viewBox="0 0 24 24" fill="#facc15" stroke="#eab308" stroke-width="2">
          <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9"/>
         </svg>`,
  mushroom: `<svg class="magic-object float-animation" viewBox="0 0 60 60" width="45" height="45">
              <path d="M15,30 C15,12 45,12 45,30 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="1.5"/>
              <circle cx="23" cy="22" r="3.5" fill="#fff"/>
              <circle cx="37" cy="24" r="3.5" fill="#fff"/>
              <path d="M25,30 L35,30 L33,48 L27,48 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
            </svg>`,
  butterfly: `<svg class="magic-object float-animation" viewBox="0 0 60 60" width="45" height="45">
                <path d="M30,30 C18,14 10,22 18,30 C10,38 18,46 30,34" fill="#a855f7" stroke="#6b21a8" stroke-width="1.5"/>
                <path d="M30,30 C42,14 50,22 42,30 C50,38 42,46 30,34" fill="#a855f7" stroke="#6b21a8" stroke-width="1.5"/>
                <ellipse cx="30" cy="30" r="3.5" rx="2" ry="14" fill="#f59e0b"/>
                <circle cx="30" cy="14" r="2.5" fill="#f59e0b"/>
              </svg>`,
  crystal: `<svg class="magic-object float-animation" viewBox="0 0 60 60" width="45" height="45">
              <polygon points="30,6 45,18 38,48 22,48 15,18" fill="#06b6d4" stroke="#0891b2" stroke-width="1.5"/>
              <polygon points="30,6 38,18 30,48 22,18" fill="#22d3ee" stroke="#0891b2" stroke-width="1"/>
            </svg>`
};

// --- AUDIO SINTETIZADO (WEB AUDIO API) ---
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playSynthSound(type) {
  if (!state.soundEnabled) return;
  initAudio();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === "click") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(600, now);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } 
  else if (type === "success") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.4);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.5);
  } 
  else if (type === "error") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(100, now + 0.4);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.5);
  } 
  else if (type === "fanfare") {
    const notes = [261.63, 329.63, 392.00, 523.25];
    notes.forEach((freq, idx) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g);
      g.connect(audioCtx.destination);
      o.type = "triangle";
      o.frequency.setValueAtTime(freq, now + idx * 0.12);
      g.gain.setValueAtTime(0.1, now + idx * 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.2);
      o.start(now + idx * 0.12);
      o.stop(now + idx * 0.12 + 0.25);
    });
  }
}

// --- NARRACIÓN DE VOZ (WEB SPEECH API) ---
function speakText(text) {
  if (!state.soundEnabled) return;
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "es-MX";
  
  const voices = window.speechSynthesis.getVoices();
  const esVoice = voices.find(voice => voice.lang.includes("es-"));
  if (esVoice) {
    utterance.voice = esVoice;
  }
  
  utterance.pitch = 1.3;
  utterance.rate = 0.95;
  
  window.speechSynthesis.speak(utterance);
}

// --- CONFIGURACIÓN DE NIVELES ---
function updateSubChallengesUI() {
  for (let i = 1; i <= 3; i++) {
    const dot = document.getElementById(`sub-dot-${i}`);
    if (dot) {
      dot.className = "sub-challenge-dot";
      if (i - 1 < state.subChallengeIndex) {
        dot.classList.add("completed");
      } else if (i - 1 === state.subChallengeIndex) {
        dot.classList.add("active");
      }
    }
  }
}

function loadLevel(levelNum) {
  state.currentLevel = levelNum;
  state.subChallengeIndex = 0;
  state.hasMadeErrorInCurrentSub = false;
  updateSubChallengesUI();
  
  for (let i = 1; i <= 5; i++) {
    const node = document.getElementById(`node-${i}`);
    if (node) {
      node.className = "level-node";
      if (i === levelNum) {
        node.classList.add("active");
      } else if (i < state.unlockedLevel) {
        node.classList.add("completed");
      } else {
        node.classList.add("locked");
      }
    }

    if (i < 5) {
      const line = document.getElementById(`line-${i}`);
      if (line) {
        line.className = "level-line";
        if (i < state.unlockedLevel) {
          line.classList.add("completed");
        }
      }
    }
  }

  const container = document.getElementById("level-container");
  container.className = "";
  const themes = {
    1: "level-theme-bosque",
    2: "level-theme-puente",
    3: "level-theme-escalera",
    4: "level-theme-cueva",
    5: "level-theme-estrellas"
  };
  container.classList.add(themes[levelNum]);

  const avatarContainer = document.getElementById("helper-avatar");
  avatarContainer.innerHTML = helpersSVG[levelNum];

  for (let i = 1; i <= 5; i++) {
    document.getElementById(`level-${i}-view`).classList.remove("active");
  }
  document.getElementById(`level-${levelNum}-view`).classList.add("active");

  document.getElementById("btn-check-answer").classList.remove("hidden");
  document.getElementById("btn-next-challenge").classList.add("hidden");

  generateChallenge(levelNum);
}

// --- GENERACIÓN DE RETOS ---
function generateChallenge(levelNum) {
  state.hasMadeErrorInCurrentSub = false;
  const reto = state.subChallengeIndex; // 0, 1 o 2

  if (levelNum === 1) {
    // NIVEL 1: Selecciona el número correcto
    // Reto 1: 1 a 5. Reto 2: 6 a 10. Reto 3: 10 a 15.
    let minRange = 1, maxRange = 5;
    if (reto === 1) { minRange = 6; maxRange = 10; }
    else if (reto === 2) { minRange = 10; maxRange = 15; }

    const count = Math.floor(Math.random() * (maxRange - minRange + 1)) + minRange;
    state.challengeData.l1.count = count;
    state.currentL1Selected = null;

    // Opciones numéricas
    const options = [count];
    while (options.length < 3) {
      const r = Math.floor(Math.random() * (maxRange - minRange + 3)) + Math.max(1, minRange - 1);
      if (!options.includes(r) && r >= minRange && r <= maxRange + 2) options.push(r);
    }
    options.sort(() => Math.random() - 0.5);
    state.challengeData.l1.options = options;

    // Renderizar objetos
    const objectsDiv = document.getElementById("l1-objects");
    objectsDiv.innerHTML = "";
    const itemsKeys = ["flower", "mushroom", "butterfly"];
    const chosenItemKey = itemsKeys[Math.floor(Math.random() * itemsKeys.length)];

    for (let i = 0; i < count; i++) {
      const wrapper = document.createElement("div");
      wrapper.className = "magic-object-wrapper";
      wrapper.innerHTML = itemsSVG[chosenItemKey];
      
      const svgEl = wrapper.querySelector("svg");
      let clickCount = 0;
      wrapper.addEventListener("click", () => {
        playSynthSound("click");
        svgEl.classList.toggle("clicked");
        if (svgEl.classList.contains("clicked")) {
          // Contar dinámicamente al tocar
          const selectedTotal = objectsDiv.querySelectorAll(".magic-object.clicked").length;
          speakText(`${selectedTotal}`);
        }
      });
      objectsDiv.appendChild(wrapper);
    }

    // Opciones
    const optionsDiv = document.getElementById("l1-options");
    optionsDiv.innerHTML = "";
    options.forEach(num => {
      const btn = document.createElement("button");
      btn.className = "btn-option";
      btn.innerText = num;
      btn.addEventListener("click", () => {
        playSynthSound("click");
        document.querySelectorAll("#l1-options .btn-option").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        state.currentL1Selected = num;
        speakText(`¿Elegiste el número ${num}?`);
      });
      optionsDiv.appendChild(btn);
    });

    const inst = "Selecciona el número que corresponde según la cantidad de objetos expuesta.";
    document.getElementById("helper-instruction").innerText = inst;
    speakText(inst);
  } 
  
  else if (levelNum === 2) {
    // NIVEL 2: Contar cristales (Conteo 1-5, 6-10, 10-15)
    let minRange = 1, maxRange = 5;
    if (reto === 1) { minRange = 6; maxRange = 10; }
    else if (reto === 2) { minRange = 10; maxRange = 15; }

    const count = Math.floor(Math.random() * (maxRange - minRange + 1)) + minRange;
    state.challengeData.l2.count = count;
    state.currentL2Placed = null;

    // Cristales
    const itemsDiv = document.getElementById("l2-items");
    itemsDiv.innerHTML = "";
    for (let i = 0; i < count; i++) {
      itemsDiv.innerHTML += itemsSVG.crystal;
    }

    // Caja de destino
    const targetSlot = document.getElementById("l2-target-slot");
    targetSlot.innerHTML = `<div class="slot-label">Arrastra o toca el número aquí</div>`;
    targetSlot.classList.remove("dragover");

    // Números dragables
    const draggablesDiv = document.getElementById("l2-draggables");
    draggablesDiv.innerHTML = "";
    const options = [count];
    while (options.length < 3) {
      const r = Math.floor(Math.random() * (maxRange - minRange + 3)) + Math.max(1, minRange - 1);
      if (!options.includes(r) && r >= minRange && r <= maxRange + 2) options.push(r);
    }
    options.sort(() => Math.random() - 0.5);

    options.forEach(num => {
      const el = document.createElement("div");
      el.className = "draggable-number";
      el.innerText = num;
      el.setAttribute("draggable", "true");
      
      el.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", num);
        playSynthSound("click");
      });
      el.addEventListener("click", () => {
        playSynthSound("click");
        placeNumberL2(num);
      });
      draggablesDiv.appendChild(el);
    });

    const inst = "Cuenta los cristales y arrastra o selecciona el número correcto.";
    document.getElementById("helper-instruction").innerText = inst;
    speakText(inst);
  } 
  
  else if (levelNum === 3) {
    // NIVEL 3: Ordenar la escalera mágica
    // Reto 1: del 1 al 5. Reto 2: del 1 al 10. Reto 3: del 1 al 15.
    let maxRange = 5;
    if (reto === 1) maxRange = 10;
    else if (reto === 2) maxRange = 15;

    state.challengeData.l3.max = maxRange;
    state.currentL3Stairs = Array(maxRange).fill(null);
    state.selectedTileL3 = null;

    // Renderizar Escalones
    const stairsDiv = document.getElementById("l3-stairs");
    stairsDiv.innerHTML = "";
    
    // Ajustar grid de columnas y anchos dinámicamente según la cantidad
    stairsDiv.style.maxWidth = maxRange > 10 ? "700px" : "500px";

    for (let i = 1; i <= maxRange; i++) {
      const step = document.createElement("div");
      step.className = "stair-step";
      // Calcular altura porcentual
      step.style.height = `${(i / maxRange) * 100}%`;
      step.style.minWidth = maxRange > 10 ? "35px" : "48px";
      
      const slot = document.createElement("div");
      slot.className = "step-slot";
      slot.setAttribute("data-step-idx", i - 1);
      slot.innerText = "?";
      slot.style.width = maxRange > 10 ? "32px" : "44px";
      slot.style.height = maxRange > 10 ? "32px" : "44px";
      slot.style.fontSize = maxRange > 10 ? "16px" : "20px";

      slot.addEventListener("dragover", (e) => e.preventDefault());
      slot.addEventListener("drop", (e) => {
        e.preventDefault();
        const num = parseInt(e.dataTransfer.getData("text/plain"));
        if (num) placeNumberL3(num, i - 1);
      });
      slot.addEventListener("click", () => {
        if (state.selectedTileL3) {
          placeNumberL3(state.selectedTileL3, i - 1);
        }
      });

      const label = document.createElement("span");
      label.className = "step-label";
      label.innerText = i;
      label.style.fontSize = maxRange > 10 ? "10px" : "12px";

      step.appendChild(slot);
      step.appendChild(label);
      stairsDiv.appendChild(step);
    }

    // Números barajados
    const tilesDiv = document.getElementById("l3-options");
    tilesDiv.innerHTML = "";
    
    const shuffled = Array.from({length: maxRange}, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    shuffled.forEach(num => {
      const tile = document.createElement("div");
      tile.className = "stairs-number-tile";
      tile.innerText = num;
      tile.setAttribute("draggable", "true");
      tile.setAttribute("data-num", num);
      tile.style.width = maxRange > 10 ? "36px" : "48px";
      tile.style.height = maxRange > 10 ? "36px" : "48px";
      tile.style.fontSize = maxRange > 10 ? "18px" : "24px";
      
      tile.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", num);
        playSynthSound("click");
      });
      tile.addEventListener("click", () => {
        playSynthSound("click");
        document.querySelectorAll(".stairs-number-tile").forEach(t => t.style.borderColor = "#a855f7");
        tile.style.borderColor = "#eab308";
        state.selectedTileL3 = num;
        speakText(`Número ${num}`);
      });
      tilesDiv.appendChild(tile);
    });

    const inst = `Ordena la escalera mágica colocando los números del uno al ${maxRange} en orden de menor a mayor.`;
    document.getElementById("helper-instruction").innerText = inst;
    speakText(inst);
  } 
  
  else if (levelNum === 4) {
    // NIVEL 4: Completa la secuencia (Secuencia 1-5 falta 3, 1-10 falta 5, 1-15 falta 11)
    let sequence = [], missingVal = 3, missingIndex = 2;
    if (reto === 1) {
      sequence = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      missingVal = 5;
      missingIndex = 4;
    } else if (reto === 2) {
      sequence = [9, 10, 11, 12, 13, 14, 15]; // Mostramos subsección para evitar desbordar
      missingVal = 11;
      missingIndex = 2;
    } else {
      sequence = [1, 2, 3, 4, 5];
      missingVal = 3;
      missingIndex = 2;
    }

    state.challengeData.l4.sequence = [...sequence];
    state.challengeData.l4.missingIndex = missingIndex;
    state.challengeData.l4.missingValue = missingVal;
    state.currentL4Selected = null;

    const options = [missingVal];
    while (options.length < 3) {
      const r = Math.floor(Math.random() * (sequence[sequence.length-1] - sequence[0] + 1)) + sequence[0];
      if (!options.includes(r)) options.push(r);
    }
    options.sort(() => Math.random() - 0.5);
    state.challengeData.l4.options = options;

    const seqDiv = document.getElementById("l4-sequence");
    seqDiv.innerHTML = "";
    sequence.forEach((val, idx) => {
      if (idx > 0) {
        const arrow = document.createElement("div");
        arrow.className = "sequence-arrow";
        arrow.innerText = "➡️";
        seqDiv.appendChild(arrow);
      }

      const item = document.createElement("div");
      if (idx === missingIndex) {
        item.className = "sequence-item missing";
        item.id = "l4-missing-slot";
        item.innerText = "?";
      } else {
        item.className = "sequence-item";
        item.innerText = val;
      }
      seqDiv.appendChild(item);
    });

    const optionsDiv = document.getElementById("l4-options");
    optionsDiv.innerHTML = "";
    options.forEach(num => {
      const btn = document.createElement("button");
      btn.className = "btn-option";
      btn.innerText = num;
      btn.addEventListener("click", () => {
        playSynthSound("click");
        document.querySelectorAll("#l4-options .btn-option").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        state.currentL4Selected = num;
        
        const slot = document.getElementById("l4-missing-slot");
        slot.innerText = num;
        slot.className = "sequence-item filled";
        speakText(`¿Colocamos el número ${num}?`);
      });
      optionsDiv.appendChild(btn);
    });

    const inst = "Observa la secuencia de números e identifica el número que falta.";
    document.getElementById("helper-instruction").innerText = inst;
    speakText(inst);
  } 
  
  else if (levelNum === 5) {
    // NIVEL 5: ¿Dónde hay más, menos o igual?
    // Reto 1: Cantidades pequeñas (3 vs 2)
    // Reto 2: Cantidades del 1 al 5 (1 vs 4)
    // Reto 3: Dos conjuntos iguales (5 vs 5)
    let countLeft = 3, countRight = 2;
    if (reto === 1) { countLeft = 1; countRight = 4; }
    else if (reto === 2) { countLeft = 5; countRight = 5; }

    state.challengeData.l5.countLeft = countLeft;
    state.challengeData.l5.countRight = countRight;
    state.currentL5LeftPlaced = null;
    state.currentL5RightPlaced = null;
    state.currentL5EqualSelected = false;
    state.selectedLabelL5 = null;

    // Limpiar slots e indicador
    const slotLeft = document.getElementById("l5-slot-left");
    const slotRight = document.getElementById("l5-slot-right");
    slotLeft.innerHTML = `<span class="slot-label">Arrastra aquí</span>`;
    slotRight.innerHTML = `<span class="slot-label">Arrastra aquí</span>`;
    document.getElementById("btn-compare-equal").classList.remove("selected");

    // Renderizar estrellas
    const leftDiv = document.getElementById("l5-items-left");
    leftDiv.innerHTML = "";
    for (let i = 0; i < countLeft; i++) leftDiv.innerHTML += itemsSVG.star;

    const rightDiv = document.getElementById("l5-items-right");
    rightDiv.innerHTML = "";
    for (let i = 0; i < countRight; i++) rightDiv.innerHTML += itemsSVG.star;

    // Draggable / Tappable Labels (MÁS y MENOS)
    const draggablesDiv = document.getElementById("l5-draggables");
    draggablesDiv.innerHTML = `
      <div class="draggable-comp-label" draggable="true" id="label-more" data-val="more">👉 MÁS</div>
      <div class="draggable-comp-label" draggable="true" id="label-less" data-val="less">👉 MENOS</div>
    `;

    setupL5Interactions();

    const inst = "Compara las dos colecciones. Arrastra las tarjetas 'MÁS' y 'MENOS' a los lados correctos, o selecciona 'Son iguales' si tienen lo mismo.";
    document.getElementById("helper-instruction").innerText = inst;
    speakText(inst);
  }
}

// Colocaciones para Nivel 2
function placeNumberL2(num) {
  state.currentL2Placed = num;
  const targetSlot = document.getElementById("l2-target-slot");
  targetSlot.innerHTML = `<div class="draggable-number placed">${num}</div>`;
  speakText(`Pusiste el número ${num}`);
}

// Colocaciones para Nivel 3
function placeNumberL3(num, idx) {
  const oldIdx = state.currentL3Stairs.indexOf(num);
  if (oldIdx !== -1) {
    state.currentL3Stairs[oldIdx] = null;
    const slots = document.querySelectorAll(".step-slot");
    slots[oldIdx].innerText = "?";
  }

  state.currentL3Stairs[idx] = num;
  const slots = document.querySelectorAll(".step-slot");
  slots[idx].innerText = num;
  
  const tileEl = document.querySelector(`.stairs-number-tile[data-num="${num}"]`);
  if (tileEl) {
    tileEl.style.opacity = "0.5";
  }

  state.selectedTileL3 = null;
  document.querySelectorAll(".stairs-number-tile").forEach(t => t.style.borderColor = "#a855f7");
  speakText(`Pusiste el ${num}`);
}

// --- INTERACCIONES DE NIVEL 5 (DRAG & DROP Y TAP) ---
function setupL5Interactions() {
  const labels = document.querySelectorAll(".draggable-comp-label");
  const slots = document.querySelectorAll(".comp-slot-target");
  const equalBtn = document.getElementById("btn-compare-equal");

  // Dragstart
  labels.forEach(label => {
    label.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", label.getAttribute("data-val"));
      playSynthSound("click");
    });
    
    // Tap to select
    label.addEventListener("click", () => {
      playSynthSound("click");
      labels.forEach(l => l.style.borderColor = "#6366f1");
      label.style.borderColor = "#f59e0b"; // Highlight selection
      state.selectedLabelL5 = label.getAttribute("data-val");
      speakText(`Elegiste tarjeta`);
    });
  });

  // Slots Drag & Drop
  slots.forEach(slot => {
    slot.addEventListener("dragover", (e) => {
      e.preventDefault();
      slot.classList.add("dragover");
    });
    slot.addEventListener("dragleave", () => {
      slot.classList.remove("dragover");
    });
    slot.addEventListener("drop", (e) => {
      e.preventDefault();
      slot.classList.remove("dragover");
      const val = e.dataTransfer.setData ? e.dataTransfer.getData("text/plain") : null;
      if (val) placeL5Label(val, slot.getAttribute("data-side"));
    });

    // Tap to drop
    slot.addEventListener("click", () => {
      if (state.selectedLabelL5) {
        placeL5Label(state.selectedLabelL5, slot.getAttribute("data-side"));
        state.selectedLabelL5 = null;
        labels.forEach(l => l.style.borderColor = "#6366f1");
      }
    });
  });

  // Botón Fijo de Iguales
  equalBtn.addEventListener("click", () => {
    playSynthSound("click");
    // Desmarcar arrastrados previos
    document.getElementById("l5-slot-left").innerHTML = `<span class="slot-label">Arrastra aquí</span>`;
    document.getElementById("l5-slot-right").innerHTML = `<span class="slot-label">Arrastra aquí</span>`;
    state.currentL5LeftPlaced = null;
    state.currentL5RightPlaced = null;
    
    equalBtn.classList.toggle("selected");
    state.currentL5EqualSelected = equalBtn.classList.contains("selected");
    speakText("Seleccionaste: Son iguales");
  });
}

function placeL5Label(val, side) {
  // Desmarcar el botón igual
  document.getElementById("btn-compare-equal").classList.remove("selected");
  state.currentL5EqualSelected = false;

  const textLabel = val === "more" ? "MÁS" : "MENOS";

  if (side === "left") {
    state.currentL5LeftPlaced = val;
    document.getElementById("l5-slot-left").innerHTML = `<div class="draggable-comp-label placed">${textLabel}</div>`;
  } else {
    state.currentL5RightPlaced = val;
    document.getElementById("l5-slot-right").innerHTML = `<div class="draggable-comp-label placed">${textLabel}</div>`;
  }

  // Ocultar del contenedor central el elemento colocado
  const sourceEl = document.getElementById(val === "more" ? "label-more" : "label-less");
  if (sourceEl) sourceEl.style.opacity = "0.5";

  speakText(`Colocaste ${textLabel}`);
}

// --- VALIDACIÓN DE RESPUESTAS ---
document.getElementById("btn-check-answer").addEventListener("click", () => {
  let isCorrect = false;
  const currentReto = state.subChallengeIndex;

  if (state.currentLevel === 1) {
    if (state.currentL1Selected === state.challengeData.l1.count) isCorrect = true;
  } 
  
  else if (state.currentLevel === 2) {
    if (state.currentL2Placed === state.challengeData.l2.count) isCorrect = true;
  } 
  
  else if (state.currentLevel === 3) {
    // Validar orden ascendente
    isCorrect = state.currentL3Stairs.every((val, idx) => val === idx + 1);
  } 
  
  else if (state.currentLevel === 4) {
    if (state.currentL4Selected === state.challengeData.l4.missingValue) isCorrect = true;
  } 
  
  else if (state.currentLevel === 5) {
    // Reto 1: 3 vs 2 (A es MÁS, B es MENOS)
    // Reto 2: 1 vs 4 (A es MENOS, B es MÁS)
    // Reto 3: 5 vs 5 (Son IGUALES)
    if (currentReto === 0) {
      if (state.currentL5LeftPlaced === "more" && state.currentL5RightPlaced === "less") isCorrect = true;
    } else if (currentReto === 1) {
      if (state.currentL5LeftPlaced === "less" && state.currentL5RightPlaced === "more") isCorrect = true;
    } else if (currentReto === 2) {
      if (state.currentL5EqualSelected) isCorrect = true;
    }
  }

  if (isCorrect) {
    playSynthSound("success");
    state.stars += 2;
    state.keys += 1;
    
    state.subChallengeIndex++;
    updateSubChallengesUI();
    updateStats();

    let fbText = "";
    if (state.subChallengeIndex < 3) {
      const positiveFeedback = [
        "¡Excelente trabajo! ¡Vamos por el siguiente reto!",
        "¡Lo lograste! ¡Estás listo para el próximo!",
        "¡Increíble! ¡Haces magia con los números!"
      ];
      fbText = positiveFeedback[Math.floor(Math.random() * positiveFeedback.length)];
    } else {
      if (state.currentLevel === state.unlockedLevel) {
        state.unlockedLevel = Math.min(5, state.unlockedLevel + 1);
      }
      fbText = "¡Felicidades! Has completado todos los retos de este nivel. ¡Desbloqueaste el siguiente!";
    }
    document.getElementById("helper-instruction").innerText = fbText;
    speakText(fbText);

    document.getElementById("btn-check-answer").classList.add("hidden");
    document.getElementById("btn-next-challenge").classList.remove("hidden");
  } 
  
  else {
    playSynthSound("error");
    
    // Registrar fallo para la evaluación de la Rúbrica
    state.firstTrySuccess[state.currentLevel - 1][state.subChallengeIndex] = false;
    state.hasMadeErrorInCurrentSub = true;

    const encourageFeedback = [
      "¡Casi lo tienes! Inténtalo una vez más.",
      "¡Oh! Tu magia se desvió un poquito. ¡Prueba otra vez!",
      "No pasa nada, ¡vamos a intentarlo de nuevo!"
    ];
    const fbText = encourageFeedback[Math.floor(Math.random() * encourageFeedback.length)];
    document.getElementById("helper-instruction").innerText = fbText;
    speakText(fbText);
    
    setTimeout(() => {
      resetCurrentLevelView();
    }, 1500);
  }
});

function resetLevelWorkspaceOnly() {
  state.currentL1Selected = null;
  state.currentL2Placed = null;
  state.currentL3Stairs = [];
  state.currentL4Selected = null;
  state.currentL5LeftPlaced = null;
  state.currentL5RightPlaced = null;
  state.currentL5EqualSelected = false;
  state.selectedTileL3 = null;
  state.selectedLabelL5 = null;

  const targetSlot = document.getElementById("l2-target-slot");
  if (targetSlot) targetSlot.innerHTML = `<div class="slot-label">Arrastra o toca el número aquí</div>`;

  document.querySelectorAll(".step-slot").forEach(s => s.innerText = "?");
  document.querySelectorAll(".stairs-number-tile").forEach(tile => {
    tile.style.opacity = "1";
    tile.style.borderColor = "#a855f7";
  });
  
  const slot = document.getElementById("l4-missing-slot");
  if (slot) {
    slot.innerText = "?";
    slot.className = "sequence-item missing";
  }

  const slotLeft = document.getElementById("l5-slot-left");
  const slotRight = document.getElementById("l5-slot-right");
  if (slotLeft) slotLeft.innerHTML = `<span class="slot-label">Arrastra aquí</span>`;
  if (slotRight) slotRight.innerHTML = `<span class="slot-label">Arrastra aquí</span>`;
  
  const equalBtn = document.getElementById("btn-compare-equal");
  if (equalBtn) equalBtn.classList.remove("selected");
}

function resetCurrentLevelView() {
  resetLevelWorkspaceOnly();
  generateChallenge(state.currentLevel);
}

// Siguiente Reto / Escenario
document.getElementById("btn-next-challenge").addEventListener("click", () => {
  playSynthSound("click");
  if (state.subChallengeIndex < 3) {
    resetLevelWorkspaceOnly();
    generateChallenge(state.currentLevel);
    document.getElementById("btn-check-answer").classList.remove("hidden");
    document.getElementById("btn-next-challenge").classList.add("hidden");
  } else {
    if (state.currentLevel < 5) {
      loadLevel(state.currentLevel + 1);
    } else {
      state.medals += 1;
      updateStats();
      showCelebration();
    }
  }
});

function updateStats() {
  document.getElementById("stars-count").innerText = state.stars;
  document.getElementById("keys-count").innerText = state.keys;
  document.getElementById("medals-count").innerText = state.medals;
}

// --- CELEBRACIÓN Y DIPLOMA ---
function showCelebration() {
  document.getElementById("screen-game").classList.remove("active");
  document.getElementById("screen-celebration").classList.add("active");
  playSynthSound("fanfare");
  speakText(`¡Felicidades, ${state.playerName}! Completaste todo el Mundo Mágico de los Números. Eres un gran campeón.`);
  drawDiploma();
  startConfetti();
}

function drawDiploma() {
  const canvas = document.getElementById("diploma-canvas");
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fffbeb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#db2777";
  ctx.lineWidth = 12;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

  // Esquinas
  ctx.fillStyle = "#facc15";
  ctx.beginPath(); ctx.arc(32, 32, 18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(canvas.width - 32, 32, 18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(32, canvas.height - 32, 18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(canvas.width - 32, canvas.height - 32, 18, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = "#4c1d95";
  ctx.font = "bold 38px 'Fredoka', 'Outfit', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DIPLOMA MÁGICO", canvas.width / 2, 95);

  ctx.fillStyle = "#0891b2";
  ctx.font = "italic 20px 'Fredoka', 'Outfit', sans-serif";
  ctx.fillText("Se otorga con mucho orgullo y alegría a:", canvas.width / 2, 155);

  ctx.fillStyle = "#db2777";
  ctx.font = "bold 44px 'Fredoka', 'Outfit', sans-serif";
  ctx.fillText(state.playerName.toUpperCase(), canvas.width / 2, 220);

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 200, 240);
  ctx.lineTo(canvas.width / 2 + 200, 240);
  ctx.stroke();

  // Calcular cuántos niveles fueron alcanzados de manera satisfactoria (3 de 3 retos superados en el primer intento)
  let satisfactoryLevels = 0;
  for (let i = 0; i < 5; i++) {
    // Si todos los 3 retos se completaron en el primer intento sin errores
    if (state.firstTrySuccess[i].every(val => val === true)) {
      satisfactoryLevels++;
    }
  }

  ctx.fillStyle = "#1e293b";
  ctx.font = "18px 'Fredoka', 'Outfit', sans-serif";
  ctx.fillText("Por haber completado con éxito todo el recorrido por el", canvas.width / 2, 290);
  ctx.font = "bold 20px 'Fredoka', 'Outfit', sans-serif";
  ctx.fillStyle = "#10b981";
  ctx.fillText("MUNDO MÁGICO DE LOS NÚMEROS", canvas.width / 2, 325);

  ctx.fillStyle = "#64748b";
  ctx.font = "bold 16px 'Fredoka', 'Outfit', sans-serif";
  ctx.fillText(`Logro de Niveles Satisfactorios: ${satisfactoryLevels} de 5`, canvas.width / 2, 370);

  ctx.fillStyle = "#facc15";
  ctx.beginPath(); ctx.arc(120, 450, 45, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#d97706";
  ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#d97706";
  ctx.font = "bold 13px 'Fredoka', 'Outfit', sans-serif";
  ctx.fillText("CONSEJO", 120, 440);
  ctx.fillText("MATEMÁTICO", 120, 455);
  ctx.fillText("⭐ OK ⭐", 120, 470);

  ctx.strokeStyle = "#7e22ce";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(canvas.width - 220, 455);
  ctx.quadraticCurveTo(canvas.width - 170, 420, canvas.width - 120, 455);
  ctx.stroke();

  ctx.fillStyle = "#1e293b";
  ctx.font = "italic 16px 'Fredoka', 'Outfit', sans-serif";
  ctx.fillText("Duendecillo de los Números", canvas.width - 170, 475);
  
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(canvas.width - 240, 462);
  ctx.lineTo(canvas.width - 100, 462);
  ctx.stroke();
}

document.getElementById("btn-print-diploma").addEventListener("click", () => {
  playSynthSound("click");
  const canvas = document.getElementById("diploma-canvas");
  const dataURL = canvas.toDataURL("image/png");
  const windowPrint = window.open("");
  windowPrint.document.write(`
    <html>
      <head>
        <title>Mi Diploma Mágico - ${state.playerName}</title>
        <style>
          body { margin: 0; display: flex; justify-content: center; align-items: center; height: 100vh; background-color: #f3f4f6; }
          img { max-width: 90%; max-height: 90vh; border: 4px solid #db2777; border-radius: 12px; }
          @media print { body { background: none; } img { max-width: 100%; border: none; } }
        </style>
      </head>
      <body><img src="${dataURL}" onload="window.print();" /></body>
    </html>
  `);
});

// --- PANTALLA DE EVALUACIÓN PARA PADRES ---
document.getElementById("btn-go-evaluation").addEventListener("click", () => {
  playSynthSound("click");
  document.getElementById("screen-celebration").classList.remove("active");
  document.getElementById("screen-evaluation").classList.add("active");
  
  // Rellenar datos dinámicos de la evaluación
  document.getElementById("eval-student-name").innerText = state.playerName.toUpperCase();
  
  const today = new Date();
  const dateString = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}/${today.getFullYear()}`;
  document.getElementById("eval-date-display").innerText = dateString;

  // Calcular y pintar Rúbrica por Nivel
  for (let i = 0; i < 5; i++) {
    const successes = state.firstTrySuccess[i].filter(val => val === true).length;
    let ratingText = "Requiere apoyo 🔴";
    let color = "#ef4444";
    
    if (successes === 3) { ratingText = "Satisfactorio ⭐"; color = "#10b981"; }
    else if (successes === 2) { ratingText = "Muy bien 🟢"; color = "#3b82f6"; }
    else if (successes === 1) { ratingText = "Bien 🟡"; color = "#f59e0b"; }

    const badge = document.getElementById(`eval-rating-l${i + 1}`);
    badge.innerText = ratingText;
    badge.style.color = "#ffffff";
    badge.style.backgroundColor = color;
  }
});

// Imprimir Evaluación
document.getElementById("btn-print-eval").addEventListener("click", () => {
  playSynthSound("click");
  window.print();
});

// Volver a Jugar desde Evaluación
document.getElementById("btn-replay-from-eval").addEventListener("click", () => {
  playSynthSound("click");
  stopConfetti();
  resetGameState();
  document.getElementById("screen-evaluation").classList.remove("active");
  document.getElementById("screen-welcome").classList.add("active");
});

document.getElementById("btn-replay").addEventListener("click", () => {
  playSynthSound("click");
  stopConfetti();
  resetGameState();
  document.getElementById("screen-celebration").classList.remove("active");
  document.getElementById("screen-welcome").classList.add("active");
});

function resetGameState() {
  state.currentLevel = 1;
  state.unlockedLevel = 1;
  state.stars = 0;
  state.keys = 0;
  state.medals = 0;
  state.subChallengeIndex = 0;
  state.firstTrySuccess = [
    [true, true, true],
    [true, true, true],
    [true, true, true],
    [true, true, true],
    [true, true, true]
  ];
  state.hasMadeErrorInCurrentSub = false;
  updateStats();
}

// --- CONFETI ---
let confettiInterval = null;
const confettiCanvas = document.getElementById("confetti-canvas");
const confettiCtx = confettiCanvas.getContext("2d");
let confettiParticles = [];

function startConfetti() {
  confettiCanvas.style.display = "block";
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  confettiParticles = [];

  for (let i = 0; i < 120; i++) {
    confettiParticles.push({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height - confettiCanvas.height,
      r: Math.random() * 5 + 3,
      d: Math.random() * confettiCanvas.height,
      color: `hsl(${Math.random() * 360}, 100%, 50%)`,
      tilt: Math.random() * 10 - 5,
      tiltAngleIncremental: Math.random() * 0.05 + 0.02,
      tiltAngle: 0
    });
  }

  if (confettiInterval) clearInterval(confettiInterval);
  confettiInterval = setInterval(drawConfetti, 20);
}

function stopConfetti() {
  confettiCanvas.style.display = "none";
  if (confettiInterval) clearInterval(confettiInterval);
}

function drawConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles.forEach((p, idx) => {
    p.tiltAngle += p.tiltAngleIncremental;
    p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
    p.x += Math.sin(p.tiltAngle);
    p.tilt = Math.sin(p.tiltAngle - idx / 3) * 15;

    if (p.y > confettiCanvas.height) {
      confettiParticles[idx] = {
        x: Math.random() * confettiCanvas.width,
        y: -20,
        r: p.r,
        d: p.d,
        color: p.color,
        tilt: p.tilt,
        tiltAngleIncremental: p.tiltAngleIncremental,
        tiltAngle: p.tiltAngle
      };
    }

    confettiCtx.beginPath();
    confettiCtx.lineWidth = p.r;
    confettiCtx.strokeStyle = p.color;
    confettiCtx.moveTo(p.x + p.tilt + p.r / 2, p.y);
    confettiCtx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
    confettiCtx.stroke();
  });
}

window.addEventListener("resize", () => {
  if (confettiCanvas.style.display === "block") {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
});

// --- INICIAR GENERAL ---
document.getElementById("btn-start-game").addEventListener("click", () => {
  playSynthSound("click");
  const nameInput = document.getElementById("player-name").value.trim();
  state.playerName = nameInput || "Explorador";
  document.getElementById("screen-welcome").classList.remove("active");
  document.getElementById("screen-game").classList.add("active");
  loadLevel(1);
});

document.getElementById("btn-voice-repeat").addEventListener("click", () => {
  playSynthSound("click");
  speakText(document.getElementById("helper-instruction").innerText);
});

document.getElementById("btn-sound-toggle").addEventListener("click", () => {
  state.soundEnabled = !state.soundEnabled;
  const toggleBtn = document.getElementById("btn-sound-toggle");
  if (state.soundEnabled) {
    toggleBtn.innerText = "🎵";
    playSynthSound("click");
  } else {
    toggleBtn.innerText = "🔇";
    window.speechSynthesis.cancel();
  }
});

const modal = document.getElementById("pedagogy-modal");
document.getElementById("btn-pedagogy").addEventListener("click", () => {
  playSynthSound("click");
  modal.classList.add("active");
});
document.querySelector(".modal-close-btn").addEventListener("click", () => {
  playSynthSound("click");
  modal.classList.remove("active");
});
window.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.remove("active");
});

document.querySelectorAll(".level-node").forEach(node => {
  node.addEventListener("click", () => {
    const levelNum = parseInt(node.getAttribute("data-level"));
    if (levelNum <= state.unlockedLevel) {
      playSynthSound("click");
      loadLevel(levelNum);
    }
  });
});

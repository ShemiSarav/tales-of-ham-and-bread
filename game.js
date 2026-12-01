(() => {
  // ---------- SNOW PARTICLE CANVAS ----------
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  let flakes = [];

  function resizeSnow() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeSnow);
  resizeSnow();

  for (let i = 0; i < 85; i++) {
    flakes.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.2 + 0.8,
      vx: Math.random() * 0.6 - 0.2,
      vy: Math.random() * 1.1 + 0.5,
      a: Math.random() * 0.55 + 0.25,
    });
  }

  function tickSnow() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const f of flakes) {
      f.x += f.vx;
      f.y += f.vy;
      if (f.y > canvas.height) {
        f.y = -4;
        f.x = Math.random() * canvas.width;
      }
      if (f.x > canvas.width) f.x = 0;
      if (f.x < 0) f.x = canvas.width;
      ctx.fillStyle = `rgba(220, 236, 255, ${f.a})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tickSnow);
  }
  tickSnow();

  // ---------- LIGHTWEIGHT SYNTH SFX ----------
  let sfxEnabled = true;
  let audioCtx = null;

  function playTone(freq, dur, type = "triangle", vol = 0.08) {
    if (!sfxEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  const sfx = {
    roll: () => {
      playTone(220, 0.06, "square", 0.04);
      setTimeout(() => playTone(310, 0.07, "square", 0.04), 60);
    },
    hit: () => playTone(140, 0.14, "sawtooth", 0.09),
    crit: () => {
      playTone(523, 0.12, "triangle", 0.1);
      setTimeout(() => playTone(659, 0.18, "triangle", 0.1), 100);
    },
    fail: () => playTone(110, 0.25, "sawtooth", 0.08),
    horn: () => {
      playTone(92, 0.45, "sawtooth", 0.09);
      setTimeout(() => playTone(82, 0.55, "sawtooth", 0.08), 180);
    },
    heal: () => {
      playTone(392, 0.12, "sine", 0.07);
      setTimeout(() => playTone(523, 0.18, "sine", 0.07), 110);
    },
  };

  // ---------- DOM REFS ----------
  const el = {
    hud: document.getElementById("hud"),
    screenTitle: document.getElementById("screen-title"),
    screenGame: document.getElementById("screen-game"),
    screenEnd: document.getElementById("screen-end"),
    restartTop: document.getElementById("restart-top"),
    sfxToggle: document.getElementById("sfx-toggle"),
    btnStart: document.getElementById("btn-start"),
    btnReplay: document.getElementById("btn-replay"),
    btnUseHam: document.getElementById("btn-use-ham"),
    btnCopyLog: document.getElementById("btn-copy-log"),
    barThorne: document.getElementById("bar-thorne"),
    valThorne: document.getElementById("val-thorne"),
    barSaris: document.getElementById("bar-saris"),
    valSaris: document.getElementById("val-saris"),
    barCorvin: document.getElementById("bar-corvin"),
    valCorvin: document.getElementById("val-corvin"),
    barGate: document.getElementById("bar-gate"),
    valGate: document.getElementById("val-gate"),
    countHam: document.getElementById("count-ham"),
    countBread: document.getElementById("count-bread"),
    sceneImg: document.getElementById("scene-img"),
    sceneTag: document.getElementById("scene-tag"),
    sceneTitle: document.getElementById("scene-title"),
    sceneText: document.getElementById("scene-text"),
    enemyBanner: document.getElementById("enemy-banner"),
    enemyName: document.getElementById("enemy-name"),
    enemyHpText: document.getElementById("enemy-hp-text"),
    barEnemy: document.getElementById("bar-enemy"),
    diceBox: document.getElementById("dice-box"),
    d20Die: document.getElementById("d20-die"),
    diceHeadline: document.getElementById("dice-headline"),
    diceSub: document.getElementById("dice-sub"),
    choices: document.getElementById("choices"),
    endImg: document.getElementById("end-img"),
    endBadge: document.getElementById("end-badge"),
    endTitle: document.getElementById("end-title"),
    endSummary: document.getElementById("end-summary"),
    chronicleLog: document.getElementById("chronicle-log"),
  };

  // ---------- GAME STATE ----------
  let state = {};

  function resetState() {
    state = {
      thorne: { hp: 14, max: 14, alive: true },
      saris: { hp: 12, max: 12, alive: true },
      corvin: { hp: 10, max: 10, alive: true },
      gate: 100,
      ham: 1,
      bread: 2,
      hasOilFlask: false,
      hasBlackArrows: false,
      inkTrapUsed: false,
      sharpenedSteel: false,
      enemyName: "Gethernot Raiders",
      enemyHp: 14,
      enemyMax: 14,
      enemyStunned: false,
      turn: 1,
      log: ["Day 41 — Watchtower Nine. Ration count: 1 salt-cured ham, 2 loaves rye bread, 0 reinforcements."],
    };
  }

  function addLog(entry) {
    state.log.push(entry);
  }

  function updateHUD() {
    const setUnit = (u, bar, val) => {
      u.hp = Math.max(0, Math.min(u.max, u.hp));
      u.alive = u.hp > 0;
      bar.style.width = `${(u.hp / u.max) * 100}%`;
      val.textContent = u.alive ? `${u.hp}/${u.max}` : "FALLEN";
    };
    setUnit(state.thorne, el.barThorne, el.valThorne);
    setUnit(state.saris, el.barSaris, el.valSaris);
    setUnit(state.corvin, el.barCorvin, el.valCorvin);

    state.gate = Math.max(0, Math.min(100, state.gate));
    el.barGate.style.width = `${state.gate}%`;
    el.valGate.textContent = `${state.gate}%`;

    el.countHam.textContent = `x${state.ham}`;
    el.countBread.textContent = `x${state.bread}`;
    el.btnUseHam.disabled = state.ham <= 0;

    if (!el.enemyBanner.classList.contains("hidden")) {
      const ehp = Math.max(0, state.enemyHp);
      el.enemyName.textContent = state.enemyName;
      el.enemyHpText.textContent = `${ehp} / ${state.enemyMax} HP${state.enemyStunned ? " (STUNNED)" : ""}`;
      el.barEnemy.style.width = `${(ehp / state.enemyMax) * 100}%`;
    }
  }

  function showDice(d20, mod, dc, label, success) {
    el.diceBox.classList.remove("hidden", "success", "fail");
    el.diceBox.classList.add(success ? "success" : "fail");
    el.d20Die.textContent = d20;
    const total = d20 + mod;
    const natNote = d20 === 20 ? " (NATURAL 20!)" : d20 === 1 ? " (NATURAL 1!)" : "";
    el.diceHeadline.textContent = `${label}: ${total} vs DC ${dc}${natNote}`;
    el.diceSub.textContent = `Rolled d20 (${d20}) ${mod >= 0 ? "+" : ""}${mod} modifier — ${success ? "SUCCESS" : "FAILED"}`;
  }

  function hideDice() {
    el.diceBox.classList.add("hidden");
  }

  function rollD20(mod, dc) {
    sfx.roll();
    const d20 = Math.floor(Math.random() * 20) + 1;
    const success = d20 === 20 || (d20 !== 1 && d20 + mod >= dc);
    return { d20, mod, total: d20 + mod, success };
  }

  function damageRandomLiving(dmg) {
    const living = [
      { key: "thorne", name: "Capt. Thorne" },
      { key: "saris", name: "Ranger Saris" },
      { key: "corvin", name: "Scribe Corvin" },
    ].filter((u) => state[u.key].alive);
    if (living.length === 0) return null;
    const pick = living[Math.floor(Math.random() * living.length)];
    state[pick.key].hp = Math.max(0, state[pick.key].hp - dmg);
    updateHUD();
    return { name: pick.name, alive: state[pick.key].hp > 0 };
  }

  function allFallen() {
    return !state.thorne.alive && !state.saris.alive && !state.corvin.alive;
  }

  function renderScene({ img, tag, title, paragraphs, choices, showEnemy = false }) {
    el.sceneImg.src = img;
    el.sceneTag.textContent = tag;
    el.sceneTitle.textContent = title;
    el.sceneText.innerHTML = paragraphs.map((p) => `<p>${p}</p>`).join("");

    if (showEnemy) {
      el.enemyBanner.classList.remove("hidden");
    } else {
      el.enemyBanner.classList.add("hidden");
    }

    el.choices.innerHTML = "";
    for (const c of choices) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.disabled = Boolean(c.disabled);
      btn.innerHTML = `<span class="choice-title">${c.label}</span>${c.meta ? `<span class="choice-meta">${c.meta}</span>` : ""}`;
      btn.addEventListener("click", c.onClick);
      el.choices.appendChild(btn);
    }
    updateHUD();
  }

  // ---------- ACT I: THE COLD PANTRY ----------
  function startAct1() {
    hideDice();
    renderScene({
      img: "assets/duo.jpg",
      tag: "ACT I • WATCHTOWER NINE",
      title: "The Cold Pantry",
      paragraphs: [
        "Three leagues from <strong>Easgate Forest</strong>, Captain Thorne carves a sliver off the last salt-cured ham while Brother-Scribe Corvin warms his inkwell over a dying brazier.",
        "<em>\"Write 'hungry and heavily armed,'\"</em> Thorne grunts. <em>\"If the Crown thinks we're stoic, they'll send another poet instead of arrows.\"</em>",
        "The oak door explodes inward. <strong>First Ranger Saris Vale</strong> stumbles in, sleet-crusted and bleeding. <em>\"They're back,\"</em> he rasps. <em>\"The Gethernot. Eight feet tall, boiled bone armor, and they just ate my horse.\"</em>",
      ],
      choices: [
        {
          label: "Thorne bars the gate and rallies the watchtower",
          meta: "D20 +3 (Captain STR) vs DC 10 — Secure Gate Integrity before the siege",
          onClick: () => {
            const r = rollD20(3, 10);
            showDice(r.d20, 3, 10, "Captain's Barricade", r.success);
            if (r.success) {
              sfx.crit();
              addLog(`Thorne slammed the iron bar home (d20+${r.mod}=${r.total}), bracing Watchtower Nine.`);
              startAct2("Thorne's boots crack the frost as he drives the oak wedge under the gate. The watchtower groans—and holds.");
            } else {
              sfx.fail();
              state.gate -= 10;
              addLog(`A Gethernot boulder clipped the palisade before the bar locked (Gate -10%).`);
              startAct2("A fist-sized stone tears through the upper shutter before the bar drops—Gate Integrity drops by 10%.");
            }
          },
        },
        {
          label: "Corvin checks the Eastern Marches Manual for Gethernot weaknesses",
          meta: "D20 +3 (Scribe INT) vs DC 11 — Unlock +2 tactical bonus against bone armor",
          onClick: () => {
            const r = rollD20(3, 11);
            showDice(r.d20, 3, 11, "Scribe's Lore", r.success);
            if (r.success) {
              sfx.crit();
              state.inkTrapUsed = true;
              addLog(`Corvin uncovered a weakness in the ledger (d20+${r.mod}=${r.total}): Gethernot bone-armor shatters under blunt force.`);
              startAct2("Corvin flips through frozen parchment: <em>\"Boiled bone! In sub-zero wind it's brittle—blunt force and fire will crack it like dry ice!\"</em>");
            } else {
              sfx.fail();
              addLog(`Corvin's manual mostly contained old grain tariffs (d20+${r.mod}=${r.total}).`);
              startAct2("Corvin squints at three pages of obsolete tax receipts before snapping the book shut. <em>\"The manual is useless. We improvise.\"</em>");
            }
          },
        },
      ],
    });
  }

  // ---------- ACT II: SCOUT THE ICE STEPPES ----------
  function startAct2(leadText) {
    renderScene({
      img: "assets/ranger.jpg",
      tag: "ACT II • EASGATE TREE LINE",
      title: "Shadows on the Ice Steppes",
      paragraphs: [
        leadText,
        "Through the narrow arrow slit, torches flicker at the edge of <strong>Easgate Forest</strong>. Saris Vale spots a wrecked supply sled half-buried in a snowdrift fifty paces outside the palisade.",
        "<em>\"That's the ridge scouts' sled,\"</em> Saris mutters, nocking an arrow. <em>\"Give me sixty seconds—I can salvage their black-iron quiver or the oil cask before the main pack arrives.\"</em>",
      ],
      choices: [
        {
          label: "Saris sprints the snowdrift to salvage the Black-Iron Quiver",
          meta: "D20 +3 (Ranger DEX) vs DC 11 — Gain +3 Bow Damage for the siege",
          onClick: () => {
            const r = rollD20(3, 11);
            showDice(r.d20, 3, 11, "Steppes Salvage", r.success);
            if (r.success) {
              sfx.crit();
              state.hasBlackArrows = true;
              addLog(`Saris Vale recovered Black-Iron Arrows from the wrecked sled (d20+${r.mod}=${r.total}).`);
              startAct3Prep("Saris slides back through the postern gate with a quiver of heavy black-iron bodkins—armor-piercing and frost-forged.");
            } else {
              sfx.fail();
              state.saris.hp -= 3;
              addLog(`A Gethernot hound-javeliner grazed Saris at the sled (-3 HP).`);
              startAct3Prep("A bone-javelin clips Saris's shoulder (-3 HP) as he dives back through the gate empty-handed.");
            }
          },
        },
        {
          label: "Saris grabs the Fire-Oil Flask & sets a tripwire",
          meta: "D20 +3 (Ranger DEX) vs DC 10 — Gain Fire-Oil Flask (10 AoE dmg)",
          onClick: () => {
            const r = rollD20(3, 10);
            showDice(r.d20, 3, 10, "Oil Salvage", r.success);
            if (r.success) {
              sfx.crit();
              state.hasOilFlask = true;
              addLog(`Saris Vale salvaged a Fire-Oil Flask from the ridge sled (d20+${r.mod}=${r.total}).`);
              startAct3Prep("Saris returns grinning with a stoppered Fire-Oil Flask. <em>\"Wait till the bastards bunch up at the gate.\"</em>");
            } else {
              sfx.fail();
              state.saris.hp -= 2;
              addLog(`The oil cask cracked on the ice; Saris took 2 frost-burn damage retreating.`);
              startAct3Prep("The frozen cask shatters on the rocks; Saris scrambles back bruised and frostbitten (-2 HP).");
            }
          },
        },
        {
          label: "Stay behind the wall—preserve strength for the first wave",
          meta: "Safe choice — No roll, full HP",
          onClick: () => {
            hideDice();
            addLog("The knights held position behind the palisade rather than risking the snowdrift.");
            startAct3Prep("Thorne shakes his head. <em>\"Dead rangers don't shoot. Stay on the wall.\"</em>");
          },
        },
      ],
    });
  }

  // ---------- ACT III: WAVE 1 — GETHERNOT RAIDERS ----------
  function startAct3Prep(leadText) {
    sfx.horn();
    state.enemyName = "Gethernot Raiders (Vanguard)";
    state.enemyHp = 14;
    state.enemyMax = 14;
    state.enemyStunned = false;
    state.turn = 1;
    startWave1(leadText + " A pair of <strong>Gethernot Raiders</strong> burst out of the blizzard, slamming axes into the outer palisade!");
  }

  function startWave1(leadText) {
    if (allFallen() || state.gate <= 0) {
      triggerEnding("fallen");
      return;
    }
    if (state.enemyHp <= 0) {
      startAct4Breather();
      return;
    }

    renderScene({
      img: "assets/trio.jpg",
      tag: `ACT III • OUTER PALISADE (TURN ${state.turn})`,
      title: "First Wave: Gethernot Raiders",
      showEnemy: true,
      paragraphs: [
        leadText,
        state.enemyStunned
          ? "The Raiders are <strong>STUNNED</strong> in the snowdrift!"
          : "Two pale-skinned Raiders hack at the frost-rimmed gate timbers.",
      ],
      choices: [
        {
          label: "Captain Thorne: Overhead Longsword Cleave",
          meta: state.thorne.alive ? "D20 +3 (STR) vs DC 10 — Deals 5–7 damage" : "Thorne has fallen",
          disabled: !state.thorne.alive,
          onClick: () => resolveWave1("thorne"),
        },
        {
          label: `Saris Vale: Legolas Parapet Shot${state.hasBlackArrows ? " (Black-Iron +3 dmg)" : ""}`,
          meta: state.saris.alive ? "D20 +3 (DEX) vs DC 10 — Deals piercing damage" : "Saris has fallen",
          disabled: !state.saris.alive,
          onClick: () => resolveWave1("saris"),
        },
        ...(state.hasOilFlask
          ? [
              {
                label: "Hurl the Fire-Oil Flask into the Raiders!",
                meta: "Guaranteed 10 Fire Damage + Stun (Consumes Oil Flask)",
                onClick: () => resolveWave1("oil"),
              },
            ]
          : []),
        {
          label: "Corvin: Hurl a Rye Bread Loaf from the parapet",
          meta: state.corvin.alive && state.bread > 0 ? `Uses 1 Rye Bread (Remaining: ${state.bread}) — Guaranteed 5 dmg + Stun` : "No Rye Bread / Corvin fallen",
          disabled: !state.corvin.alive || state.bread <= 0,
          onClick: () => resolveWave1("bread"),
        },
      ],
    });
  }

  function resolveWave1(action) {
    let summary = "";
    if (action === "oil") {
      hideDice();
      state.hasOilFlask = false;
      state.enemyHp -= 10;
      state.enemyStunned = true;
      sfx.crit();
      summary = "The Fire-Oil Flask detonates in a roar of blue-orange flame—10 damage, leaving the Raiders blinded and screaming!";
      addLog("Saris ignited the Gethernot Raiders with salvaged Fire-Oil (10 dmg, Stunned).");
    } else if (action === "bread") {
      hideDice();
      state.bread -= 1;
      state.enemyHp -= 5;
      state.enemyStunned = true;
      sfx.hit();
      summary = "Corvin drops a frozen rye loaf straight onto the lead Raider's skull—5 damage and an instant concussion!";
      addLog("Corvin concussed a Gethernot Raider with stale rye bread (5 dmg, Stunned).");
    } else if (action === "thorne") {
      const r = rollD20(3, 10);
      showDice(r.d20, 3, 10, "Thorne's Cleave", r.success);
      if (r.success) {
        const dmg = r.d20 === 20 ? 9 : 5 + Math.floor(Math.random() * 3);
        state.enemyHp -= dmg;
        sfx.crit();
        summary = `Thorne leans over the parapet and cleaves deep for ${dmg} damage.`;
      } else {
        sfx.fail();
        summary = "Thorne's blade sparks off a Raider's boiled-bone shoulder guard.";
      }
    } else if (action === "saris") {
      const r = rollD20(3, 10);
      showDice(r.d20, 3, 10, "Saris Vale's Volley", r.success);
      if (r.success) {
        const bonus = state.hasBlackArrows ? 3 : 0;
        const dmg = (r.d20 === 20 ? 8 : 5 + Math.floor(Math.random() * 2)) + bonus;
        state.enemyHp -= dmg;
        sfx.crit();
        summary = `Saris's arrow punches straight through bone-plate for ${dmg} damage.`;
      } else {
        sfx.fail();
        summary = "Saris's shot whistles past in the crosswind.";
      }
    }

    if (state.enemyHp <= 0) {
      updateHUD();
      addLog("Wave 1 defeated: Gethernot Raiders fell outside the palisade.");
      startAct4Breather();
      return;
    }

    if (state.enemyStunned) {
      state.enemyStunned = false;
      summary += " The Raiders stagger, unable to strike the gate.";
    } else {
      state.gate -= 15;
      const hit = damageRandomLiving(2);
      sfx.hit();
      summary += ` The Raiders slam their axes into the timber (Gate -15%)${hit ? ` and nick <strong>${hit.name}</strong> for 2 damage` : ""}.`;
    }

    state.turn += 1;
    updateHUD();
    if (allFallen() || state.gate <= 0) {
      triggerEnding("fallen");
    } else {
      startWave1(summary);
    }
  }

  // ---------- ACT IV: THE INNER COURTYARD (BREATHER) ----------
  function startAct4Breather() {
    hideDice();
    renderScene({
      img: "assets/duo.jpg",
      tag: "ACT IV • EYE OF THE STORM",
      title: "The Inner Courtyard",
      paragraphs: [
        "The first wave collapses into the snow. For ten quiet heartbeats, only the wind howls off the Vintermark steppes.",
        "Then a <strong>mammoth-bone war horn</strong> bellows from the dark pines of Easgate—deeper, heavier, shaking icicles off the roof. <strong>Kragh the Bone-Horn</strong> is coming.",
        "You have one moment before the final breach.",
      ],
      choices: [
        {
          label: "Sharpen steel & mend the gate braces (Thorne)",
          meta: "Gate Integrity +20% & +1 bonus damage on Thorne's strikes",
          onClick: () => {
            state.gate = Math.min(100, state.gate + 20);
            state.sharpenedSteel = true;
            sfx.heal();
            addLog("Thorne reinforced the gate (+20%) and whetted the steel.");
            startAct5Boss("Thorne wedges fresh timber into the gate (+20%) and runs a whetstone down his edge.");
          },
        },
        {
          label: "Carve a slice of the Salt-Cured Ham together",
          meta: state.ham > 0 ? "Uses 1 Ham — Heals ALL living knights +5 HP" : "Out of Ham",
          disabled: state.ham <= 0,
          onClick: () => {
            state.ham -= 1;
            sfx.heal();
            for (const k of ["thorne", "saris", "corvin"]) {
              if (state[k].alive) state[k].hp = Math.min(state[k].max, state[k].hp + 5);
            }
            addLog("The knights shared the salt-cured ham (+5 HP to all living defenders).");
            startAct5Boss("Warm salt and fat restore feeling to frozen fingers (+5 HP to all). <em>\"Now we fight,\"</em> Thorne growls.");
          },
        },
        {
          label: "Corvin reads a dark-humored verse from the Field Ledger",
          meta: "Restores +2 HP to all & grants +2 INT lore bonus if not yet unlocked",
          onClick: () => {
            sfx.heal();
            state.inkTrapUsed = true;
            for (const k of ["thorne", "saris", "corvin"]) {
              if (state[k].alive) state[k].hp = Math.min(state[k].max, state[k].hp + 2);
            }
            addLog("Corvin read from the Field Ledger, steadying the crew (+2 HP & Lore bonus).");
            startAct5Boss("Corvin clears his throat: <em>\"'And if they breach the pantry, let them choke on the rye.'\"</em> Even Saris cracks a smile (+2 HP).");
          },
        },
      ],
    });
  }

  // ---------- ACT V: BOSS FIGHT — KRAGH THE BONE-HORN ----------
  function startAct5Boss(leadText) {
    sfx.horn();
    state.enemyName = "Kragh the Bone-Horn (Boss)";
    state.enemyHp = 24;
    state.enemyMax = 24;
    state.enemyStunned = false;
    state.turn = 1;
    renderBossTurn(
      leadText +
        " The outer palisade splinters! <strong>Kragh the Bone-Horn</strong>—eight feet of scarred pale muscle and notched iron—strides into the torchlight."
    );
  }

  function renderBossTurn(leadText) {
    if (allFallen() || state.gate <= 0) {
      triggerEnding("fallen");
      return;
    }
    if (state.enemyHp <= 0) {
      triggerVictoryEnding();
      return;
    }

    const extraBlunt = state.inkTrapUsed ? " (+2 Lore!)" : "";

    renderScene({
      img: "assets/gethernot.jpg",
      tag: `ACT V • FINAL STAND (TURN ${state.turn})`,
      title: "Kragh the Bone-Horn",
      showEnemy: true,
      paragraphs: [
        leadText,
        state.enemyStunned
          ? "<strong>Kragh is STUNNED</strong>—he cannot swing his cleaver this turn!"
          : "Kragh hefts his massive iron cleaver, frost steaming off his shoulders.",
      ],
      choices: [
        {
          label: `Captain Thorne: Shield-Bash & Cleave${state.sharpenedSteel ? " (+1)" : ""}`,
          meta: state.thorne.alive ? "D20 +3 (STR) vs DC 11 — Deals 6–9 damage" : "Thorne has fallen",
          disabled: !state.thorne.alive,
          onClick: () => resolveBossTurn("thorne"),
        },
        {
          label: `First Ranger Saris Vale: Legolas Knee-Shot${state.hasBlackArrows ? " (Black-Iron +3)" : ""}`,
          meta: state.saris.alive ? "D20 +3 (DEX) vs DC 11 — Deals 5–11 piercing damage" : "Saris has fallen",
          disabled: !state.saris.alive,
          onClick: () => resolveBossTurn("saris"),
        },
        {
          label: `Brother-Scribe Corvin: Stale Rye Bludgeon & Ink-Knife${extraBlunt}`,
          meta: state.corvin.alive
            ? state.bread > 0
              ? `D20 +${state.inkTrapUsed ? 5 : 3} vs DC 10 — Uses 1 Rye Bread (8 dmg + Stun)`
              : `D20 +${state.inkTrapUsed ? 5 : 3} vs DC 12 — Ink-knife strike (4 dmg)`
            : "Corvin has fallen",
          disabled: !state.corvin.alive,
          onClick: () => resolveBossTurn("corvin"),
        },
      ],
    });
  }

  function resolveBossTurn(actor) {
    let summary = "";
    if (actor === "thorne") {
      const r = rollD20(3, 11);
      showDice(r.d20, 3, 11, "Thorne's Cleave", r.success);
      if (r.success) {
        const dmg = (r.d20 === 20 ? 10 : 6 + Math.floor(Math.random() * 3)) + (state.sharpenedSteel ? 1 : 0);
        state.enemyHp -= dmg;
        sfx.crit();
        summary = `Thorne drives his shoulder into Kragh and carves ${dmg} damage across the brute's ribs.`;
        addLog(`Boss Turn ${state.turn}: Thorne struck Kragh for ${dmg} damage.`);
      } else {
        sfx.fail();
        summary = "Kragh bats Thorne's blade aside with a screech of iron.";
      }
    } else if (actor === "saris") {
      const r = rollD20(3, 11);
      showDice(r.d20, 3, 11, "Saris Vale's Shot", r.success);
      if (r.success) {
        const bonus = state.hasBlackArrows ? 3 : 0;
        const dmg = (r.d20 === 20 ? 10 : 5 + Math.floor(Math.random() * 4)) + bonus;
        state.enemyHp -= dmg;
        sfx.crit();
        summary = `Kneeling in the snow, Saris looses a razor-straight shaft for ${dmg} damage right beneath Kragh's collarbone.`;
        addLog(`Boss Turn ${state.turn}: Saris Vale landed an arrow for ${dmg} damage.`);
      } else {
        sfx.fail();
        summary = "A gust of blizzard wind deflects Saris's arrow into the pine trunks.";
      }
    } else if (actor === "corvin") {
      const mod = state.inkTrapUsed ? 5 : 3;
      const usingBread = state.bread > 0;
      const dc = usingBread ? 10 : 12;
      const r = rollD20(mod, dc);
      showDice(r.d20, mod, dc, usingBread ? "Corvin's Stale Rye" : "Corvin's Ink-Knife", r.success);
      if (r.success) {
        if (usingBread) {
          state.bread -= 1;
          state.enemyHp -= 8;
          state.enemyStunned = true;
          sfx.crit();
          summary = "Corvin swings the fossilized rye loaf like a warhammer—8 damage, shattering Kragh's shoulder plate and stunning him!";
          addLog(`Boss Turn ${state.turn}: Corvin shattered Kragh's armor with rye bread (8 dmg, Stunned).`);
        } else {
          state.enemyHp -= 4;
          sfx.hit();
          summary = "Corvin darts in and drives his ink-knife between Kragh's ribs for 4 damage!";
          addLog(`Boss Turn ${state.turn}: Corvin stabbed Kragh for 4 damage.`);
        }
      } else {
        sfx.fail();
        summary = "Corvin slips on frozen blood, narrowly ducking Kragh's gauntleted fist.";
      }
    }

    if (state.enemyHp <= 0) {
      updateHUD();
      triggerVictoryEnding();
      return;
    }

    if (state.enemyStunned) {
      state.enemyStunned = false;
      summary += " Kragh shakes off the stun, roaring too late to swing.";
    } else {
      const dmg = 3 + Math.floor(Math.random() * 3);
      const hit = damageRandomLiving(dmg);
      state.gate -= 20;
      sfx.hit();
      if (hit) {
        summary += ` Kragh retaliates with his cleaver—<strong>${hit.name}</strong> takes ${dmg} damage${hit.alive ? "" : " and FALLS"}! (Gate -20%)`;
        addLog(`Kragh cleaved ${hit.name} for ${dmg} damage; Gate at ${Math.max(0, state.gate)}%.`);
      }
    }

    state.turn += 1;
    updateHUD();

    if (allFallen() || state.gate <= 0) {
      triggerEnding("fallen");
    } else {
      renderBossTurn(summary);
    }
  }

  function triggerVictoryEnding() {
    if (state.ham > 0 && state.thorne.alive && state.saris.alive && state.corvin.alive) {
      triggerEnding("ham");
    } else if (state.inkTrapUsed && state.corvin.alive) {
      triggerEnding("scribe");
    } else {
      triggerEnding("bread");
    }
  }

  function triggerEnding(type) {
    el.hud.classList.add("hidden");
    el.screenGame.classList.add("hidden");
    el.screenEnd.classList.remove("hidden");

    const endings = {
      ham: {
        img: "assets/trio.jpg",
        badge: "ENDING I • PERFECT VICTORY",
        title: "Live for the Ham",
        summary:
          "Kragh the Bone-Horn crashes face-first into the crimson snow, and the remaining Gethernot melt back into Easgate Forest as grey dawn breaks over Vintermark. Inside Watchtower Nine, the salt-cured ham is still intact. Thorne slices three thick cuts, Saris cleans his bowstring, and Corvin writes one final line: 'Day 42. Morale: Well-fed.'",
      },
      scribe: {
        img: "assets/duo.jpg",
        badge: "ENDING II • TACTICAL VICTORY",
        title: "The Scribe's Ink",
        summary:
          "Brains beat eight-foot bone armor. Using Corvin's frost-brittle weakness notes, the knights shatter the Gethernot vanguard before the palisade gives way. The Crown will send medals in spring—probably—but for now, Watchtower Nine stands.",
      },
      bread: {
        img: "assets/ranger.jpg",
        badge: "ENDING III • BRUTAL VICTORY",
        title: "Choke 'Em on the Bread",
        summary:
          "Battered, bleeding, and down to splintered timber, the knights of Watchtower Nine break Kragh the Bone-Horn at the threshold. The Gethernot retreat into Easgate Forest, carrying a healthy fear of Vintermark steel—and Vintermark baking.",
      },
      fallen: {
        img: "assets/gethernot.jpg",
        badge: "ENDING IV • WATCHTOWER FALLEN",
        title: "Ashes in the Cold Pantry",
        summary:
          "The gate splinters under the mammoth-bone tide. Watchtower Nine falls in the dark—yet when the relief column arrives three days later, they find Kragh dead beside a cracked loaf of rye bread and Corvin's ledger open to one defiant page.",
      },
    };

    const e = endings[type];
    el.endImg.src = e.img;
    el.endBadge.textContent = e.badge;
    el.endTitle.textContent = e.title;
    el.endSummary.textContent = e.summary;
    addLog(`CHRONICLE END: ${e.title}`);

    el.chronicleLog.innerHTML = state.log.map((item) => `<li>${item}</li>`).join("");
  }

  // ---------- EVENTS ----------
  el.btnStart.addEventListener("click", () => {
    resetState();
    el.screenTitle.classList.add("hidden");
    el.screenEnd.classList.add("hidden");
    el.screenGame.classList.remove("hidden");
    el.hud.classList.remove("hidden");
    el.restartTop.classList.remove("hidden");
    startAct1();
  });

  const restartGame = () => {
    resetState();
    el.screenEnd.classList.add("hidden");
    el.screenGame.classList.remove("hidden");
    el.hud.classList.remove("hidden");
    startAct1();
  };

  el.restartTop.addEventListener("click", restartGame);
  el.btnReplay.addEventListener("click", restartGame);

  el.sfxToggle.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    el.sfxToggle.textContent = `SFX: ${sfxEnabled ? "ON" : "OFF"}`;
  });

  el.btnUseHam.addEventListener("click", () => {
    if (state.ham <= 0) return;
    state.ham -= 1;
    sfx.heal();
    for (const key of ["thorne", "saris", "corvin"]) {
      if (state[key].alive) {
        state[key].hp = Math.min(state[key].max, state[key].hp + 4);
      }
    }
    addLog("The knights carved the salt-cured ham (+4 HP to all living defenders).");
    updateHUD();
  });

  el.btnCopyLog.addEventListener("click", async () => {
    const text = `TALES OF HAM & BREAD — ${el.endTitle.textContent}\n\n` + state.log.map((l) => `- ${l}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      el.btnCopyLog.textContent = "Copied!";
      setTimeout(() => (el.btnCopyLog.textContent = "Copy Chronicle"), 1600);
    } catch (_) {
      el.btnCopyLog.textContent = "Copy Failed";
    }
  });
})();

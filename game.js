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
      kraghHp: 24,
      kraghMax: 24,
      kraghStunned: false,
      turn: 1,
      inkTrapUsed: false,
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
      const khp = Math.max(0, state.kraghHp);
      el.enemyHpText.textContent = `${khp} / ${state.kraghMax} HP${state.kraghStunned ? " (STUNNED)" : ""}`;
      el.barEnemy.style.width = `${(khp / state.kraghMax) * 100}%`;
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

  // ---------- STORY NODES ----------
  function startScene1() {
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
          label: "Saris Vale vaults to the parapet to thin their vanguard",
          meta: "D20 +3 (Ranger DEX) vs DC 11 — Ambush volley before the horn blows",
          onClick: () => {
            const r = rollD20(3, 11);
            showDice(r.d20, 3, 11, "Saris Vale's Volley", r.success);
            if (r.success) {
              sfx.crit();
              state.kraghHp -= r.d20 === 20 ? 6 : 4;
              addLog(`Saris Vale loosed a freezing volley from the parapet (d20+${r.mod}=${r.total}), dropping two Gethernot scouts.`);
              startScene2("Saris's arrows punch straight through the blizzard, felling two pale-skinned scouts before a single war-horn can sound.");
            } else {
              sfx.fail();
              state.saris.hp -= 3;
              addLog(`Saris Vale's bowstring iced over on the parapet (d20+${r.mod}=${r.total}); took 3 frostbite/splinter damage.`);
              startScene2("The sleet fouls Saris's first draw; a thrown bone-javelin grazes his shoulder (-3 HP) before he drops back behind the timber.");
            }
          },
        },
        {
          label: "Thorne bars the gate and rallies the watchtower",
          meta: "D20 +3 (Captain STR) vs DC 10 — Fortify Gate Integrity & brace",
          onClick: () => {
            const r = rollD20(3, 10);
            showDice(r.d20, 3, 10, "Captain's Barricade", r.success);
            if (r.success) {
              sfx.crit();
              addLog(`Captain Thorne slammed the iron bar home (d20+${r.mod}=${r.total}), bracing Watchtower Nine for impact.`);
              startScene2("Thorne's boots crack the frost as he drives the oak wedge under the gate. The watchtower groans—and holds.");
            } else {
              sfx.fail();
              state.gate -= 15;
              addLog(`A Gethernot boulder clipped the palisade before the bar locked (Gate -15%).`);
              startScene2("A fist-sized stone tears through the upper shutter before the bar drops—Gate Integrity drops by 15%.");
            }
          },
        },
        {
          label: "Corvin checks the Eastern Marches Manual for Gethernot weaknesses",
          meta: "D20 +3 (Scribe INT) vs DC 11 — Unlock tactical advantage",
          onClick: () => {
            const r = rollD20(3, 11);
            showDice(r.d20, 3, 11, "Scribe's Lore", r.success);
            if (r.success) {
              sfx.crit();
              state.inkTrapUsed = true;
              addLog(`Corvin found an ancient weakness in the ledger (d20+${r.mod}=${r.total}): Gethernot bone-armor shatters under blunt impact.`);
              startScene2("Corvin flips through frozen parchment: <em>\"Boiled bone! They're brittle in sub-zero wind—blunt force and fire will crack them like dry ice!\"</em>");
            } else {
              sfx.fail();
              addLog(`Corvin's manual mostly contained old tax receipts (d20+${r.mod}=${r.total}).`);
              startScene2("Corvin squints at three pages of obsolete grain tariffs before snapping the book shut. <em>\"The manual is useless. We improvise.\"</em>");
            }
          },
        },
      ],
    });
  }

  function startScene2(introNote) {
    sfx.horn();
    renderScene({
      img: "assets/gethernot.jpg",
      tag: "ACT II • THE MAMMOTH HORN",
      title: "Shadows at Easgate",
      paragraphs: [
        introNote,
        "A hollowed mammoth-bone horn bellows across the ice steppes, rattling the mortar between the stones. Out of the blizzard strides <strong>Kragh the Bone-Horn</strong>—eight feet of scarred pale muscle and frost-bound fury, hoisting a notched iron cleaver.",
        "Behind him, the outer palisade splinters under a hurled boulder. Corvin clutches a rock-hard loaf of rye bread in one hand and his ink-knife in the other.",
      ],
      choices: [
        {
          label: "Hurl a Rye Bread loaf to bait & stun the charging vanguard",
          meta: state.bread > 0 ? `Uses 1 Rye Bread (Remaining: ${state.bread}) — Guaranteed Stun on Kragh!` : "Out of Rye Bread",
          disabled: state.bread <= 0,
          onClick: () => {
            hideDice();
            state.bread -= 1;
            state.kraghStunned = true;
            sfx.hit();
            addLog("Corvin hurled a rock-hard loaf of rye bread straight into Kragh's teeth, stunning the brute.");
            startCombat("Kragh catches the ancient rye loaf square in the jaw. A molar cracks louder than thunder—the brute reels backward, stunned!");
          },
        },
        {
          label: "Hold the doorway—meet Kragh steel-to-cleaver",
          meta: "Enter direct combat at Watchtower Nine",
          onClick: () => {
            hideDice();
            addLog("The knights stepped into the breach to face Kragh the Bone-Horn.");
            startCombat("Thorne steps into the breached threshold, longsword raised. <em>\"If we live, we eat the ham. If we die, the bastards choke on the bread.\"</em>");
          },
        },
      ],
    });
  }

  function startCombat(leadText) {
    if (allFallen() || state.gate <= 0) {
      triggerEnding("fallen");
      return;
    }
    if (state.kraghHp <= 0) {
      triggerVictoryEnding();
      return;
    }

    const extraBlunt = state.inkTrapUsed ? " (+2 Lore Bonus!)" : "";

    renderScene({
      img: "assets/gethernot.jpg",
      tag: `ACT III • THE BREACH (TURN ${state.turn})`,
      title: "Clash with Kragh the Bone-Horn",
      showEnemy: true,
      paragraphs: [
        leadText,
        state.kraghStunned
          ? "<strong>Kragh is STUNNED</strong>—he cannot counterattack this turn!"
          : "Kragh hefts his iron cleaver, frost steaming off his shoulders as more Gethernot press against the broken gate.",
      ],
      choices: [
        {
          label: "Captain Thorne: Heavy Shield-Bash & Cleave",
          meta: state.thorne.alive ? "D20 +3 (STR) vs DC 11 — Deals 6–9 damage" : "Thorne has fallen",
          disabled: !state.thorne.alive,
          onClick: () => resolveCombatTurn("thorne"),
        },
        {
          label: "First Ranger Saris Vale: Legolas Knee-Shot",
          meta: state.saris.alive ? "D20 +3 (DEX) vs DC 11 — Deals 5–8 piercing damage" : "Saris has fallen",
          disabled: !state.saris.alive,
          onClick: () => resolveCombatTurn("saris"),
        },
        {
          label: `Brother-Scribe Corvin: Stale Rye Bludgeon & Ink-Knife${extraBlunt}`,
          meta: state.corvin.alive
            ? state.bread > 0
              ? `D20 +${state.inkTrapUsed ? 5 : 3} vs DC 10 — Uses 1 Rye Bread to crack bone armor (8 dmg + Stun)`
              : `D20 +${state.inkTrapUsed ? 5 : 3} vs DC 12 — Ink-knife strike (4 dmg)`
            : "Corvin has fallen",
          disabled: !state.corvin.alive,
          onClick: () => resolveCombatTurn("corvin"),
        },
      ],
    });
  }

  function resolveCombatTurn(actor) {
    let summary = "";
    if (actor === "thorne") {
      const r = rollD20(3, 11);
      showDice(r.d20, 3, 11, "Thorne's Cleave", r.success);
      if (r.success) {
        const dmg = r.d20 === 20 ? 10 : 6 + Math.floor(Math.random() * 3);
        state.kraghHp -= dmg;
        sfx.crit();
        summary = `Thorne drives his shoulder into Kragh and carves ${dmg} damage across the brute's ribs.`;
        addLog(`Turn ${state.turn}: Thorne struck Kragh for ${dmg} damage.`);
      } else {
        sfx.fail();
        summary = "Kragh bats Thorne's blade aside with a screech of iron.";
      }
    } else if (actor === "saris") {
      const r = rollD20(3, 11);
      showDice(r.d20, 3, 11, "Saris Vale's Shot", r.success);
      if (r.success) {
        const dmg = r.d20 === 20 ? 10 : 5 + Math.floor(Math.random() * 4);
        state.kraghHp -= dmg;
        sfx.crit();
        summary = `Kneeling in the snow, Saris looses a razor-straight shaft for ${dmg} damage right beneath Kragh's collarbone.`;
        addLog(`Turn ${state.turn}: Saris Vale landed an arrow for ${dmg} damage.`);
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
          state.kraghHp -= 8;
          state.kraghStunned = true;
          sfx.crit();
          summary = "Corvin swings the fossilized rye loaf like a warhammer—8 damage, shattering Kragh's shoulder plate and stunning him!";
          addLog(`Turn ${state.turn}: Corvin shattered Kragh's armor with a loaf of rye bread (8 dmg, Stunned).`);
        } else {
          state.kraghHp -= 4;
          sfx.hit();
          summary = "Corvin darts in and drives his ink-knife between Kragh's ribs for 4 damage!";
          addLog(`Turn ${state.turn}: Corvin stabbed Kragh for 4 damage.`);
        }
      } else {
        sfx.fail();
        summary = "Corvin slips on frozen blood, narrowly ducking Kragh's gauntleted fist.";
      }
    }

    if (state.kraghHp <= 0) {
      updateHUD();
      triggerVictoryEnding();
      return;
    }

    // Enemy counterattack if not stunned
    if (state.kraghStunned) {
      state.kraghStunned = false;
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
      startCombat(summary);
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
    startScene1();
  });

  const restartGame = () => {
    resetState();
    el.screenEnd.classList.add("hidden");
    el.screenGame.classList.remove("hidden");
    el.hud.classList.remove("hidden");
    startScene1();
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

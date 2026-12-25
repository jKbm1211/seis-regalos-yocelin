(() => {
  const config = window.GIFT_CONFIG;
  const gifts = [
    { title: "Lo que siento por ti", label: "Regalo 01", subtitle: "Unas palabras guardadas para ti", icon: "✉", kind: "letter", color: "rose" },
    { title: "Flores que nunca marchitan", label: "Regalo 02", subtitle: "Un ramo que florece despacito", icon: "❀", kind: "flowers", color: "pink" },
    { title: "Te invitaría a ver la luna", label: "Regalo 03", subtitle: "Un deseo escrito en el cielo", icon: "☾", kind: "moon", color: "blue" },
    { title: "En esta Navidad escogí esta canción para ti", label: "Regalo 04", subtitle: "", icon: "♫", kind: "music", color: "gold" },
    { title: "Descubre mi razón de amarte", label: "Regalo 05", subtitle: "Un mensaje escondido en seis fragmentos", icon: "♡", kind: "reasons", color: "violet" },
    { title: "Mi deseo de Navidad", label: "Regalo 06", subtitle: "El último regalo te espera", icon: "✧", kind: "wish", color: "final" }
  ];
  const $ = s => document.querySelector(s);
  const seen = new Set(JSON.parse(localStorage.getItem("yocelin-gifts-opened") || "[]"));
  const welcome = $("#welcome"), treeScreen = $("#tree-screen"), giftScreen = $("#gift-screen");
  let activeGift = null, toastTimer;
  $("#welcome-copy").textContent = config.welcome;

  const row = $("#gift-row");
  gifts.forEach((gift, i) => {
    const button = document.createElement("button");
    button.className = `gift gift-${i + 1} ${gift.color}`;
    button.type = "button";
    button.setAttribute("aria-label", `Abrir ${gift.label}${i === 5 ? ", bloqueado hasta abrir los otros cinco" : ""}`);
    button.innerHTML = `<span class="gift-bow"><i></i></span><span class="gift-sigil">${gift.icon}</span><span class="gift-ribbon"></span><span class="gift-lid"></span><span class="gift-label">${gift.label}</span><span class="gift-number">0${i + 1}</span><span class="gift-check">✓</span>`;
    button.addEventListener("click", () => openGift(i)); row.appendChild(button);
  });
  document.documentElement.classList.add('screen-locked');
  document.body.classList.add('screen-locked');
  renderProgress();

  $("#enter-btn").addEventListener("click", () => showScreen(treeScreen));
  $("#back-btn").addEventListener("click", () => { stopAudio(); showScreen(treeScreen); });
  function showScreen(target) {
    const lockPage = target !== giftScreen;
    document.documentElement.classList.toggle("screen-locked", lockPage);
    document.body.classList.toggle("screen-locked", lockPage);
    [welcome, treeScreen, giftScreen].forEach(el => el.classList.remove("active"));
    requestAnimationFrame(() => target.classList.add("active"));
  }
  function renderProgress() {
    $("#gift-count").textContent = seen.size;
    $("#progress-fill").style.width = `${(seen.size / 6) * 100}%`;
    [...row.children].forEach((el, i) => {
      el.classList.toggle("opened", seen.has(i));
      el.classList.toggle("locked", i === 5 && seen.size < 5);
      el.setAttribute("aria-pressed", String(seen.has(i)));
    });
  }
  function openGift(i) {
    if (i === 5 && [0, 1, 2, 3, 4].some(n => !seen.has(n))) { showToast("Abre primero los otros cinco regalos ✨"); return; }
    activeGift = i;
    seen.add(i); localStorage.setItem("yocelin-gifts-opened", JSON.stringify([...seen])); renderProgress();
    $("#gift-content").innerHTML = sceneMarkup(i);
    showScreen(giftScreen);
    bindScene(i);
    if (seen.size === 6) treeScreen.classList.add("complete");
  }
  function sceneMarkup(i) {
    const gift = gifts[i];
    let body = "";
    if (gift.kind === "letter") body = `<div class="envelope-stage"><button class="envelope" id="envelope" aria-label="Abrir el sobre"><span class="env-back"></span><span class="letter-paper"><span class="paper-lines">✦ &nbsp; para ti &nbsp; ✦</span></span><span class="env-flap"></span><span class="env-front"></span><span class="env-heart">♡</span></button><div class="letter-copy hidden" id="letter-copy"><p class="letter-body"></p><strong class="letter-closing"></strong></div><button class="text-button" id="letter-trigger">Abrir la carta <span>↗</span></button></div>`;
    if (gift.kind === "flowers") body = `<div class="flower-image-frame"><img class="flower-gift-image" src="assets/ramo-navidad.png" alt="Ramo de tulipanes de varios colores, envuelto con un lazo rojo en una noche navideña."></div><p class="scene-message">${config.flowerMessage}</p><button class="text-button" id="grow-flowers">Hazlas florecer <span>✿</span></button>`;
    if (gift.kind === "moon") body = `<div class="moon-image-frame"><img class="moon-gift-image" src="assets/deseo-luna.png" alt="Dos personas sentadas bajo la luna; un mensaje romántico habla de la distancia y de admirar la belleza de Yocelin."></div>`;
    if (gift.kind === "music") body = `<button class="music-box" id="music-box" aria-label="Abrir caja musical"><span class="box-halo">♫</span><span class="box-lid"></span><span class="box-heart">♡</span><span class="box-notes">♪ &nbsp; ♫ &nbsp; ♪</span></button><button class="text-button play-song-button" id="play-song" aria-label="Reproducir canción">♫</button><p id="audio-note" class="audio-note">${audioSource ? "" : "Añade tu MP3 y recarga la página."}</p>`;
    if (gift.kind === "reasons") body = `<div class="jar-wrap"><div class="jar-lid"></div><div class="jar"><div class="jar-shine"></div><div class="jar-bits" id="jar-bits">${config.reasons.map((_,n)=>`<button class="jar-bit bit-${n%6}" data-reason="${n}" aria-label="Leer fragmento ${n+1}">${n%2 ? "✦" : "♡"}</button>`).join("")}</div></div><div class="jar-base"></div></div><p class="reason-card" id="reason-card" aria-live="polite">Toca cada corazón y estrella para reunir los fragmentos</p><button class="text-button hidden" id="reveal-reasons">¿Organizar?</button>`;
    if (gift.kind === "wish") body = `<div class="fireworks" aria-hidden="true">${Array.from({length:22},(_,n)=>`<i style="--n:${n};left:${(n*37)%100}%;top:${(n*61)%100}%">✦</i>`).join("")}</div><div class="final-heart">♡</div><p class="final-wish">${config.finalWish}</p><h3 class="final-greeting">${config.finalGreeting}</h3>`;
    const giftEyebrow = gift.kind === "music" ? "" : `<div class="scene-eyebrow">Regalo ${String(i+1).padStart(2,"0")} <span>✧</span></div>`;
    const giftSubtitle = gift.subtitle ? `<p class="scene-subtitle">${gift.subtitle}</p>` : "";
    return `<div class="gift-scene ${gift.kind}">${giftEyebrow}<h2>${gift.title}</h2>${giftSubtitle}<div class="scene-art">${body}</div>${i === 5 ? `<div class="completion-note">Todos los regalos encontraron su lugar en tu Navidad ✧</div>` : ""}</div>`;
  }
  let audioSource = "";
  let toggleAudioSource = "";
  const audio = $("#gift-audio");
  const toggleAudio = $("#toggle-audio");
  function bindScene(i) {
    const kind = gifts[i].kind;
    if (kind === "letter") {
      $("#letter-copy .letter-body").textContent = config.letter; $("#letter-copy .letter-closing").textContent = config.letterClosing;
      const reveal = () => { $("#envelope").classList.add("opened"); $("#letter-copy").classList.remove("hidden"); $("#letter-copy").classList.add("revealed"); $("#letter-trigger").classList.add("hidden"); };
      $("#envelope").addEventListener("click", reveal); $("#letter-trigger").addEventListener("click", reveal);
    }
    if (kind === "flowers") $("#grow-flowers").addEventListener("click", e => { $(".flower-image-frame").classList.toggle("grown"); e.currentTarget.textContent = $(".flower-image-frame").classList.contains("grown") ? "Un ramo para ti ✿" : "Hazlas florecer ✿"; });
    if (kind === "music") {
      const box = $("#music-box"); box.addEventListener("click", () => box.classList.toggle("open"));
      $("#play-song").addEventListener("click", async () => {
        if (!audioSource) { showToast("Añade un MP3 en la carpeta assets para escuchar tu canción."); return; }
        if (audio.paused) { try { await audio.play(); $("#play-song").textContent = "Ⅱ"; $("#play-song").setAttribute("aria-label","Pausar canción"); box.classList.add("open","playing"); } catch { showToast("No se pudo reproducir el archivo de música."); } }
        else { audio.pause(); $("#play-song").textContent = "♫"; $("#play-song").setAttribute("aria-label","Reproducir canción"); box.classList.remove("playing"); }
      });
    }
    if (kind === "reasons") {
      const touched = new Set();
      const revealButton = $("#reveal-reasons");
      $("#jar-bits").addEventListener("click", e => {
        const bit = e.target.closest("[data-reason]");
        if (!bit) return;
        const index = Number(bit.dataset.reason);
        touched.add(index);
        bit.classList.add("touched");
        $("#reason-card").textContent = config.reasons[index];
        $("#reason-card").classList.remove("pop");
        requestAnimationFrame(() => $("#reason-card").classList.add("pop"));
        if (touched.size === config.reasons.length) {
          revealButton.classList.remove("hidden");
          revealButton.focus({ preventScroll: true });
        }
      });
      revealButton.addEventListener("click", () => {
        $("#reason-card").textContent = config.reasons.join(" ");
        $("#reason-card").classList.add("complete");
        revealButton.classList.add("hidden");
      });
    }
  }
  function stopAudio() { audio.pause(); $("#play-song")?.replaceChildren(document.createTextNode("Reproducir música "), Object.assign(document.createElement("span"), {textContent:"♫"})); }
  function showToast(message) { const t = $("#toast"); t.textContent = message; t.classList.add("visible"); clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.remove("visible"),2400); }

  // El reproductor general es opcional y se habilita cuando el MP3 exista.
  audio.addEventListener("canplay", () => { audioSource = config.song; });
  audio.addEventListener("error", () => { audioSource = ""; });
  audio.src = config.song; audio.load();
  toggleAudio.addEventListener("canplay", () => { toggleAudioSource = config.toggleSong; $("#music-toggle").disabled = false; $("#music-label").textContent = "Música: apagada"; });
  toggleAudio.addEventListener("error", () => { toggleAudioSource = ""; $("#music-toggle").disabled = true; $("#music-label").textContent = "Música no disponible"; });
  toggleAudio.src = config.toggleSong; toggleAudio.load();
  $("#music-toggle").addEventListener("click", async e => { if (!toggleAudioSource) return; if (toggleAudio.paused) { try { await toggleAudio.play(); e.currentTarget.setAttribute("aria-pressed","true"); $("#music-label").textContent = "Música: encendida"; } catch { showToast("No se pudo reproducir el audio del botón."); } } else { toggleAudio.pause(); e.currentTarget.setAttribute("aria-pressed","false"); $("#music-label").textContent = "Música: apagada"; } });

  // Cielo ligero: las estrellas se dibujan una sola vez y la nieve tiene baja densidad.
  const canvas = $("#sky"), ctx = canvas.getContext("2d"); let width, height, flakes = [], stars = [];
  function resize() { width = canvas.width = innerWidth * devicePixelRatio; height = canvas.height = innerHeight * devicePixelRatio; canvas.style.width = `${innerWidth}px`; canvas.style.height = `${innerHeight}px`; ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0); stars = Array.from({length:Math.min(85,Math.floor(innerWidth/8))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight*.8,r:Math.random()*1.3+.2,a:Math.random()*.7+.15,phase:Math.random()*7})); flakes=Array.from({length:Math.min(55,Math.floor(innerWidth/7))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.8+.5,v:Math.random()*.38+.12,drift:(Math.random()-.5)*.2})); }
  function draw(time=0) { ctx.clearRect(0,0,innerWidth,innerHeight); stars.forEach(s=>{ctx.globalAlpha=s.a*(.7+Math.sin(time*.0008+s.phase)*.3);ctx.fillStyle="#fff5d6";ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()}); ctx.globalAlpha=1; flakes.forEach(f=>{f.y+=f.v;f.x+=f.drift;if(f.y>innerHeight){f.y=-4;f.x=Math.random()*innerWidth}if(f.x<0)f.x=innerWidth;if(f.x>innerWidth)f.x=0;ctx.globalAlpha=.58;ctx.fillStyle="#d9e6ff";ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;requestAnimationFrame(draw); }
  resize(); requestAnimationFrame(draw); addEventListener("resize", resize, {passive:true});
})();

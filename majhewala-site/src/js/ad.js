(function () {
  var canvas = document.getElementById("ad-canvas");
  var ad = document.getElementById("ad");
  var ui = document.getElementById("ad-ui");
  var lineEl = document.getElementById("ad-line");
  var closeEl = document.getElementById("ad-close");
  var bar = document.getElementById("ad-progress-bar");
  var pauseBtn = document.getElementById("ad-pause");
  var skipBtn = document.getElementById("ad-skip");
  var replayBtn = document.getElementById("ad-replay");
  var soundBtn = document.getElementById("ad-sound");
  if (!canvas || !ad || !canvas.getContext) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var scenes = [
    { at: 0.0, line: "One point." },
    { at: 0.06, line: "It becomes a line." },
    { at: 0.13, line: "The line becomes a road." },
    { at: 0.22, line: "A truck drawn in light." },
    { at: 0.40, line: "Night on the highway." },
    { at: 0.50, line: "Canada and the United States." },
    { at: 0.60, line: "Majha Wala Transportation Inc." },
  ];

  var DURATION = window.MAJHA_AD_DURATION || 54;
  var score = new Audio("/audio/ad-score.mp3");
  score.loop = true;
  score.preload = "none";
  score.volume = 0.72;

  var state = {
    t: 0,
    playing: !reduceMotion,
    released: reduceMotion,
    closed: reduceMotion,
    last: 0,
    w: 0,
    h: 0,
    dpr: 1,
    soundOn: false,
    touchX: 0,
    touchY: 0,
    dragging: false,
    frames: 0,
    fpsAt: 0,
    fps: 0,
    ready: false,
  };

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function sceneAt(p) {
    var current = scenes[0];
    for (var i = 0; i < scenes.length; i++) {
      if (p >= scenes[i].at) current = scenes[i];
    }
    return current;
  }

  function resize() {
    var rect = ad.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));
    var dpr = 1;
    var renderScale = w >= 700 ? Math.min(1, 1080 / w) : 1;
    var renderW = Math.max(1, Math.round(w * renderScale));
    var renderH = Math.max(1, Math.round(h * renderScale));
    if (w === state.w && h === state.h && dpr === state.dpr && state.ready) return;
    state.w = w;
    state.h = h;
    state.dpr = dpr;
    if (window.initScene) window.initScene(canvas, renderW, renderH, dpr);
    state.ready = true;
    draw();
  }

  function draw() {
    if (!state.ready || !window.renderAd) return;
    var p = state.t / DURATION;
    var closed = p >= 0.84 || state.released;
    var logoChapter = state.t >= 31;
    state.closed = closed;
    window.MAJHA_HIDE_TITLE = closed;
    window.renderAd(state.t);
    if (bar) bar.style.width = (p * 100).toFixed(2) + "%";
    ad.classList.toggle("is-closed", closed);
    ad.classList.toggle("is-bright", p >= 0.74);
    ad.classList.toggle("is-logo", logoChapter && !closed);
    if (lineEl) lineEl.textContent = sceneAt(p).line;
    if (closeEl) closeEl.hidden = !closed;
    if (ui) ui.hidden = false;
  }

  function setReleased(on) {
    state.released = on;
    document.body.classList.toggle("ad-lock", !on);
    ad.classList.toggle("is-released", on);
    if (on) {
      state.playing = false;
      pauseScore();
    }
  }

  function pauseScore() {
    if (!score.paused) score.pause();
  }

  function syncScore() {
    if (!state.soundOn || !state.playing || document.hidden || state.released) {
      pauseScore();
      return;
    }
    if (score.paused) {
      var play = score.play();
      if (play && play.catch) play.catch(function () {});
    }
  }

  function tick(now) {
    if (!state.last) state.last = now;
    var dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    if (document.hidden) {
      pauseScore();
      requestAnimationFrame(tick);
      return;
    }
    if (state.playing && !state.released) {
      state.t = Math.min(DURATION, state.t + dt);
      if (state.t >= DURATION) {
        state.playing = false;
        setReleased(true);
      }
    }
    draw();
    syncScore();
    state.frames += 1;
    if (!state.fpsAt) state.fpsAt = now;
    if (now - state.fpsAt >= 1000) {
      state.fps = state.frames;
      state.frames = 0;
      state.fpsAt = now;
    }
    requestAnimationFrame(tick);
  }

  function scrub(delta) {
    if (reduceMotion) return;
    state.playing = false;
    state.t = clamp(state.t + delta, 0, DURATION);
    if (state.t >= DURATION - 0.05) setReleased(true);
    else if (state.released && state.t < DURATION - 0.2) setReleased(false);
    draw();
  }

  function boot() {
    if (!window.initScene || !window.renderAd) return;
    ad.classList.add("is-live");
    if (ui) ui.hidden = false;
    if (reduceMotion) {
      state.t = DURATION;
      setReleased(true);
    } else {
      setReleased(false);
    }
    resize();
    requestAnimationFrame(tick);
  }

  function waitReady() {
    if (window.sceneReady && window.initScene) {
      boot();
      return;
    }
    setTimeout(waitReady, 40);
  }

  pauseBtn &&
    pauseBtn.addEventListener("click", function () {
      if (state.released) return;
      state.playing = !state.playing;
      pauseBtn.textContent = state.playing ? "Pause" : "Play";
      syncScore();
    });

  skipBtn &&
    skipBtn.addEventListener("click", function () {
      state.t = DURATION;
      state.playing = false;
      setReleased(true);
      draw();
      var haul = document.getElementById("haul");
      if (haul) haul.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });

  replayBtn &&
    replayBtn.addEventListener("click", function () {
      window.scrollTo(0, 0);
      state.t = 0;
      state.released = false;
      state.playing = !reduceMotion;
      if (pauseBtn) pauseBtn.textContent = "Pause";
      setReleased(false);
      draw();
      syncScore();
    });

  soundBtn &&
    soundBtn.addEventListener("click", function () {
      state.soundOn = !state.soundOn;
      soundBtn.textContent = state.soundOn ? "Sound on" : "Sound off";
      soundBtn.setAttribute("aria-pressed", state.soundOn ? "true" : "false");
      if (state.soundOn) score.preload = "auto";
      syncScore();
    });

  window.addEventListener(
    "wheel",
    function (event) {
      if (state.released || reduceMotion) return;
      event.preventDefault();
      scrub(event.deltaY * 0.018);
    },
    { passive: false }
  );

  ad.addEventListener(
    "touchstart",
    function (event) {
      if (!event.touches[0]) return;
      state.touchX = event.touches[0].clientX;
      state.touchY = event.touches[0].clientY;
      state.dragging = true;
    },
    { passive: true }
  );

  ad.addEventListener(
    "touchmove",
    function (event) {
      if (!state.dragging || state.released || reduceMotion || !event.touches[0]) return;
      var dy = state.touchY - event.touches[0].clientY;
      state.touchY = event.touches[0].clientY;
      if (Math.abs(dy) > 1) {
        event.preventDefault();
        scrub(dy * 0.045);
      }
    },
    { passive: false }
  );

  ad.addEventListener("touchend", function () {
    state.dragging = false;
  });

  ad.addEventListener("click", function (event) {
    if (event.target.closest("button, a")) return;
    if (state.released || reduceMotion) return;
    scrub(DURATION * 0.06);
  });

  window.addEventListener("keydown", function (event) {
    if (state.released && event.key !== "Home") return;
    if (event.key === " " || event.key === "k") {
      event.preventDefault();
      if (pauseBtn) pauseBtn.click();
    } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      scrub(1.4);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      scrub(-1.4);
    } else if (event.key === "Escape") {
      if (skipBtn) skipBtn.click();
    }
  });

  document.addEventListener("visibilitychange", function () {
    state.last = 0;
    if (document.hidden) pauseScore();
    else syncScore();
  });

  window.addEventListener("resize", resize);

  window.__majhewalaAd = {
    seek: function (seconds) {
      state.t = clamp(seconds, 0, DURATION);
      state.playing = false;
      if (state.t >= DURATION - 0.05) setReleased(true);
      else setReleased(false);
      draw();
    },
    duration: DURATION,
    fps: function () {
      return state.fps;
    },
  };

  waitReady();
})();

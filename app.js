(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clock = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    const mm = String(m).padStart(2, "0");
    const ss = String(s).padStart(2, "0");
    return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
  };

  // Hero: the elapsed time starts once the lid has closed.
  const elapsed = $("#elapsed");
  if (elapsed) {
    let seconds = 0;
    const tick = () => {
      elapsed.textContent = clock(seconds).padStart(7, "0:");
      seconds += 1;
    };
    setTimeout(() => { tick(); setInterval(tick, 1000); }, reduceMotion ? 0 : 2600);
  }

  // The menu demo, following the app's behaviour.
  const demo = $("#demo");
  if (!demo) return;

  const awakeCard = $("#awake-card");
  const awakeSwitch = $("#awake-switch");
  const awakeIcon = $("#awake-icon");
  const remaining = $("#remaining");
  const chips = $$(".chips button", demo);
  const tiles = $("#tiles");
  const guardCard = $("#guard-card");
  const guardTitle = $("strong", guardCard);
  const guardCount = $("#guard-count");
  const note = $("#demo-note");

  let awake = true;
  let minutes = 0;
  let timerLeft = 0;
  let guardLeft = 0;
  let guardPhase = "off";

  const say = (text) => { note.textContent = text; };

  const render = () => {
    awakeCard.classList.toggle("on", awake);
    awakeSwitch.setAttribute("aria-checked", String(awake));
    awakeIcon.setAttribute("href", awake ? "#i-cup" : "#i-moon");
    chips.forEach((chip) => {
      chip.setAttribute("aria-pressed", String(awake && Number(chip.dataset.minutes) === minutes));
    });
    remaining.textContent = awake && minutes > 0 ? clock(timerLeft) : "";
    tiles.hidden = guardPhase !== "off";
    guardCard.hidden = guardPhase === "off";
    guardTitle.textContent = guardPhase === "guarding" ? "Working, lid closed" : "Close the lid";
    guardCount.textContent = guardPhase === "waiting" ? clock(guardLeft) : "";
  };

  const setAwake = (on) => {
    awake = on;
    if (!on) {
      minutes = 0;
      guardPhase = "off";
    }
    render();
  };

  awakeSwitch.addEventListener("click", () => {
    setAwake(!awake);
    say(awake ? "Your Mac won't sleep until you turn this off." : "Back to normal: your Mac sleeps as usual.");
  });

  chips.forEach((chip) => chip.addEventListener("click", () => {
    minutes = Number(chip.dataset.minutes);
    timerLeft = minutes * 60;
    awake = true;
    render();
    say(minutes ? `Awake turns itself off in ${chip.textContent}.` : "Awake stays on until you turn it off.");
  }));

  $("#guard-button").addEventListener("click", () => {
    awake = true;
    guardPhase = "waiting";
    guardLeft = 120;
    render();
    say("Close the lid within two minutes. Opening it again locks the screen.");
  });

  $("#lock-button").addEventListener("click", () => {
    awake = true;
    render();
    say("On your Mac, the screen locks now and everything behind it keeps running.");
  });

  $("#stop-button").addEventListener("click", () => {
    guardPhase = "off";
    render();
    say("Guard stopped. Your Mac is still awake.");
  });

  $("#quit-button").addEventListener("click", () => {
    say("Quit closes Awake and lets your Mac sleep again.");
  });

  $$("[data-go]", demo).forEach((button) => button.addEventListener("click", () => {
    const target = button.dataset.go;
    $$(".page", demo).forEach((page) => { page.hidden = page.dataset.page !== target; });
    $(`.page[data-page="${target}"] button`, demo).focus();
  }));

  $$('.page[data-page="settings"] .switch', demo).forEach((toggle) => toggle.addEventListener("click", () => {
    toggle.setAttribute("aria-checked", String(toggle.getAttribute("aria-checked") !== "true"));
  }));

  setInterval(() => {
    if (awake && minutes > 0 && timerLeft > 0) {
      timerLeft -= 1;
      if (timerLeft === 0) setAwake(false);
    }
    if (guardPhase === "waiting") {
      guardLeft -= 1;
      // The page can't see a lid, so pretend it closed after a few seconds.
      if (guardLeft <= 114) {
        guardPhase = "guarding";
        say("Lid closed. The Mac stays awake and unlocked until the lid opens.");
      }
    }
    render();
  }, 1000);

  render();
})();

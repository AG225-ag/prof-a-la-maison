(() => {
  const labels = {
    idle: "Je suis là pour t’aider.",
    listening: "Je t’écoute.",
    thinking: "Je réfléchis à ta question…",
    explaining: "Voilà mon explication.",
    celebrating: "Bravo, tu avances !",
  };
  let mood = "idle";
  let resetTimer = 0;

  const owlSvg = `
    <svg class="owl-svg" viewBox="0 0 120 120" focusable="false" aria-hidden="true">
      <ellipse class="owl-shadow" cx="60" cy="107" rx="27" ry="5" fill="#5d6448" opacity=".18"/>
      <g class="owl-float">
        <path class="owl-body" d="M25 62c0-17 13-27 35-27s35 10 35 27v29c0 9-13 14-35 14S25 100 25 91z" fill="#315d48" stroke="#244634" stroke-width="2"/>
        <path class="owl-belly" d="M38 68c2-10 10-15 22-15s20 5 22 15v24c-6 6-13 8-22 8s-16-2-22-8z" fill="#f5e9cc"/>
        <g class="owl-wings">
          <path class="owl-wing owl-wing-left" d="M27 65c-12 4-15 16-11 28 2 6 8 8 14 5l8-24z" fill="#bd8057" stroke="#8f5c40" stroke-width="2"/>
          <path class="owl-wing owl-wing-right" d="M93 65c12 4 15 16 11 28-2 6-8 8-14 5l-8-24z" fill="#bd8057" stroke="#8f5c40" stroke-width="2"/>
        </g>
        <path class="owl-scarf" d="M38 62c7 7 14 9 22 9s15-2 22-9l-4 11c-5 5-11 7-18 7s-13-2-18-7z" fill="#b95e42" stroke="#934832" stroke-width="1.5"/>
        <path class="owl-scarf-tail" d="M72 75l11 2-3 18-9-6z" fill="#c56a4a" stroke="#934832" stroke-width="1.5"/>
        <g class="owl-head">
          <path d="M31 33 25 16l19 10M89 33l6-17-19 10" fill="#bd8057" stroke="#8f5c40" stroke-width="2" stroke-linejoin="round"/>
          <ellipse cx="60" cy="39" rx="34" ry="28" fill="#d49a69" stroke="#8f5c40" stroke-width="2"/>
          <path d="M29 47c4-12 15-18 31-18s27 6 31 18c-6 14-17 20-31 20S35 61 29 47z" fill="#f5e9cc"/>
          <ellipse cx="46" cy="43" rx="7" ry="8" fill="#fffaf0"/>
          <ellipse cx="73" cy="43" rx="7" ry="8" fill="#fffaf0"/>
          <circle cx="48" cy="44" r="3.3" fill="#263b30"/>
          <circle cx="75" cy="44" r="3.3" fill="#263b30"/>
          <circle cx="49" cy="43" r="1" fill="#fffaf0"/>
          <circle cx="76" cy="43" r="1" fill="#fffaf0"/>
          <ellipse class="owl-lid owl-lid-left" cx="46" cy="43" rx="7.7" ry="8.4" fill="#bd8057"/>
          <ellipse class="owl-lid owl-lid-right" cx="73" cy="43" rx="7.7" ry="8.4" fill="#bd8057"/>
          <g class="owl-glasses" fill="none" stroke="#6d583d" stroke-width="2.2">
            <circle cx="73" cy="43" r="10.5"/>
            <path d="M62.5 41h-5M83.5 41l6-2"/>
          </g>
          <path class="owl-beak" d="m55 51 5-3 5 3-5 7z" fill="#d4a23c" stroke="#9d742c" stroke-width="1" stroke-linejoin="round"/>
          <path class="owl-beak-open" d="M55 52q5-4 10 0l-5 8z" fill="#d4a23c" stroke="#9d742c" stroke-width="1" stroke-linejoin="round"/>
          <path d="M52 61q8 5 16 0" fill="none" stroke="#8f5c40" stroke-width="1.5" stroke-linecap="round"/>
        </g>
        <path d="M43 84h34M45 90h30" stroke="#d9c89f" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>
        <path d="m59 77 3 4-3 4-3-4z" fill="#e7c270"/>
        <g class="owl-thought" fill="#d1a448">
          <circle cx="98" cy="24" r="2.5"/><circle cx="105" cy="17" r="3.5"/><circle cx="112" cy="9" r="4.5"/>
        </g>
        <g class="owl-stars" fill="#c37751">
          <path d="m14 42 2.5 5.5L22 50l-5.5 2.5L14 58l-2.5-5.5L6 50l5.5-2.5z"/>
          <path d="m104 60 2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z"/>
          <path d="m30 20 1.5 3.5L35 25l-3.5 1.5L30 30l-1.5-3.5L25 25l3.5-1.5z"/>
        </g>
      </g>
    </svg>`;

  function markup(size = "header") {
    return `<span class="professor-mascot mascot-${size} mascot-is-${mood}" data-professor-mascot aria-hidden="true">${owlSvg}</span>`;
  }

  function applyState() {
    document.querySelectorAll("[data-professor-mascot]").forEach((mascot) => {
      mascot.classList.remove(...Object.keys(labels).map((name) => `mascot-is-${name}`));
      mascot.classList.add(`mascot-is-${mood}`);
    });
    document.querySelectorAll("[data-professor-state-text]").forEach((text) => {
      if (text.textContent !== labels[mood]) text.textContent = labels[mood];
    });
  }

  function setState(nextMood, duration = 0) {
    mood = labels[nextMood] ? nextMood : "idle";
    applyState();
    window.clearTimeout(resetTimer);
    if (duration > 0) resetTimer = window.setTimeout(() => setState("idle"), duration);
  }

  function install() {
    document.querySelectorAll("#page .teacher-avatar").forEach((avatar) => {
      if (avatar.querySelector("[data-professor-mascot]")) return;
      avatar.classList.add("teacher-avatar-host");
      avatar.setAttribute("aria-hidden", "true");
      avatar.innerHTML = markup("header");
    });

    const note = document.querySelector("#page .study-note");
    if (note && !note.querySelector(".home-professor")) {
      note.insertAdjacentHTML("afterbegin", `<div class="home-professor">${markup("home")}<span class="home-professor-copy"><strong>Ton professeur</strong><small data-professor-state-text aria-live="polite">${labels[mood]}</small></span></div>`);
    }

    const chatStateText = document.querySelector("#page .chat-title small");
    if (chatStateText && !chatStateText.hasAttribute("data-professor-state-text")) {
      chatStateText.setAttribute("data-professor-state-text", "");
      chatStateText.setAttribute("aria-live", "polite");
    }

    const tools = document.querySelector("#page .chat-tools");
    if (tools && !tools.querySelector('[data-mode="hint"]')) {
      const hint = document.createElement("button");
      hint.type = "button";
      hint.className = "tool-chip hint-chip";
      hint.dataset.mode = "hint";
      hint.textContent = "✦ Un petit indice";
      tools.prepend(hint);
    }

    applyState();
  }

  let pendingReply = null;
  function beginTutorRequest() {
    const toast = document.querySelector("#toast");
    pendingReply = { sawTyping: false, toastText: toast?.textContent || "", toastShown: toast?.classList.contains("show") || false };
    setState("thinking", 50000);
  }
  function finishTutorRequest() {
    if (!pendingReply) return;
    const typing = document.querySelector("#typing");
    if (typing) { pendingReply.sawTyping = true; return; }
    if (!pendingReply.sawTyping) return;
    const previous = pendingReply;
    pendingReply = null;
    const toast = document.querySelector("#toast");
    const hasNewError = toast?.classList.contains("show") && (!previous.toastShown || toast.textContent !== previous.toastText);
    setState(hasNewError ? "listening" : "explaining", hasNewError ? 2200 : 3000);
  }

  document.addEventListener("focusin", (event) => {
    if (event.target?.id === "chatInput") setState("listening");
  });
  document.addEventListener("input", (event) => {
    if (event.target?.id === "chatInput") setState("listening");
  });
  document.addEventListener("change", (event) => {
    if (["chatImageFile", "chatCameraFile"].includes(event.target?.id) && event.target.files?.length) setState("listening");
  });
  document.addEventListener("click", (event) => {
    if (event.target.closest?.("[data-mode]")) beginTutorRequest();
  }, true);
  document.addEventListener("submit", (event) => {
    if (event.target?.id !== "chatForm") return;
    const hasText = document.querySelector("#chatInput")?.value.trim();
    const hasImage = document.querySelector("#chatImageFile")?.files?.length || document.querySelector("#chatCameraFile")?.files?.length;
    if (hasText || hasImage) beginTutorRequest();
  }, true);
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.('[data-action="mark-done"]');
    if (!button || /retirer|leçon comprise/i.test(button.textContent)) return;
    setState("celebrating", 2200);
  }, true);

  const page = document.querySelector("#page");
  if (page) {
    new MutationObserver(() => { install(); finishTutorRequest(); }).observe(page, { childList: true, subtree: true });
    install();
  }

  window.PAM_PROFESSEUR = { markup, setState, install };
})();

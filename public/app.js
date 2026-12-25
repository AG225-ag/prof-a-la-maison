const KEY = "prof-maison-v1";
const API_BASE = (window.PAM_API_BASE || localStorage.getItem("pam-api-base") || "").replace(/\/+$/, "");
const apiUrl = (path) => `${API_BASE}${path}`;
const fresh = () => ({ profile: { grade: "", track: "" }, goal: 3, subjects: [], selectedLessonId: null });

let state = load();
let page = "home";
let lessonSubjectId = null;
let editingSubjectId = null;
let renamingLessonId = null;
let confirmAction = null;
let toastTimer = null;
let subjectQuery = "";
let teacherQuery = "";
let focusedSubjectId = null;

let chatImageFile = null;
let chatImagePreviewUrl = null;
let programImageFile = null;
let programPreviewUrl = null;
let chatBusy = false;
let lastFailedChat = null;
let deferredInstallPrompt = null;
let apkAvailable = false;

const $ = (s, r = document) => r.querySelector(s);
const pageEl = $("#page");

function load() {
  try {
    const x = JSON.parse(localStorage.getItem(KEY) || "null");
    return x && Array.isArray(x.subjects)
      ? { ...fresh(), ...x, profile: { ...fresh().profile, ...x.profile } }
      : fresh();
  } catch {
    return fresh();
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    toast("La sauvegarde locale a échoué. Vérifie l’espace disponible dans ton navigateur.");
  }
}

function id() {
  return crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function esc(v = "") {
  return String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function inlineMd(escapedLine) {
  return escapedLine
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+?)\*(?!\*)/g, "$1<em>$2</em>");
}

function md(text = "") {
  const escaped = esc(text).replace(/\r\n/g, "\n");
  const lines = escaped.split("\n");
  let html = "";
  let list = null;
  let inCode = false;
  let codeLines = [];

  const closeList = () => {
    if (list) {
      html += `</${list}>`;
      list = null;
    }
  };

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      closeList();
      if (!inCode) {
        inCode = true;
        codeLines = [];
      } else {
        inCode = false;
        html += `<pre class="md-code"><code>${codeLines.join("\n")}</code></pre>`;
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      closeList();
      html += "<hr>";
      continue;
    }

    const ulMatch = /^[-*] (.+)$/.exec(line);
    const olMatch = /^\d+\. (.+)$/.exec(line);
    if (ulMatch || olMatch) {
      const kind = ulMatch ? "ul" : "ol";
      if (list !== kind) {
        closeList();
        html += `<${kind}>`;
        list = kind;
      }
      html += `<li>${inlineMd((ulMatch || olMatch)[1])}</li>`;
      continue;
    }
    closeList();

    if (/^&gt; ?/.test(line)) {
      html += `<blockquote>${inlineMd(line.replace(/^&gt; ?/, ""))}</blockquote>`;
    } else if (/^###? /.test(line)) {
      html += `<h3>${inlineMd(line.replace(/^###? /, ""))}</h3>`;
    } else if (line.trim()) {
      html += `<p>${inlineMd(line)}</p>`;
    }
  }
  closeList();
  if (inCode && codeLines.length) {
    html += `<pre class="md-code"><code>${codeLines.join("\n")}</code></pre>`;
  }
  return html || "<p>Je suis là. Par quoi veux-tu commencer ?</p>";
}

function toast(text) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

function lessons() {
  return state.subjects.flatMap((s) => (s.lessons || []).map((l) => ({ ...l, subjectName: s.name, subjectId: s.id })));
}

function findLesson(key) {
  for (const subject of state.subjects) {
    const lesson = (subject.lessons || []).find((x) => x.id === key);
    if (lesson) return { subject, lesson, s: subject, l: lesson };
  }
  return null;
}

function reviewed() {
  const since = Date.now() - 7 * 86400000;
  return lessons().filter((x) => x.reviewedAt && new Date(x.reviewedAt).getTime() >= since).length;
}

function formatDate(v) {
  return v ? new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(v)) : "Pas encore révisée";
}

function header(text) {
  $("#pageTitle").textContent = text;
}

function side() {
  $("#subjectCount").textContent = state.subjects.length;
  $("#sideSubjects").innerHTML = state.subjects
    .slice(0, 8)
    .map(
      (s, i) =>
        `<button class="side-subject" data-action="focus-subject" data-id="${esc(s.id)}"><span class="subject-dot d${i % 5}"></span><span>${esc(s.name)}</span></button>`
    )
    .join("");
  const profileLabel = [state.profile.grade, state.profile.track].filter(Boolean).join(" · ") || "Niveau à préciser";
  $("#gradeLabel").textContent = profileLabel;
  const active = page === "lesson" ? "teacher" : page;
  document.querySelectorAll(".nav-link[data-view]").forEach((link) => {
    const isActive = link.dataset.view === active;
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function setPage(view) {
  page = view;
  render();
}

function render() {
  side();
  if (page === "lesson") return lessonView();
  if (page === "subjects") return subjectView();
  if (page === "teacher") return teacherView();
  if (page === "goals") return goalsView();
  homeView();
}

function homeView() {
  header("Accueil");
  const ls = lessons();
  const n = reviewed();
  const done = ls.filter((x) => x.status === "done").length;
  const first = ls.find((x) => x.status !== "done") || ls[0];
  const recent = ls.slice().reverse().slice(0, 5);
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";
  const progress = Math.min(100, Math.round((n / Math.max(1, state.goal)) * 100));
  const profileLine = [state.profile.grade, state.profile.track].filter(Boolean).join(" · ") || "Niveau à préciser";

  pageEl.innerHTML = `<div class="home-screen">
    <header class="home-intro">
      <div><div class="eyebrow">TON ESPACE D’ÉTUDE</div><h1>${hello}, on s’y met ?</h1><p>Choisis ta leçon. Le professeur t’accompagne pas à pas.</p></div>
      <button class="profile-context" data-action="profile"><span class="profile-context-mark profile-context-owl"><img src="/icons/icon.svg" alt=""></span><span><small>MON PARCOURS</small><strong>${esc(profileLine)}</strong></span><span class="profile-context-arrow" aria-hidden="true">›</span></button>
    </header>
    <section class="resume-panel">
      <div class="resume-gutter" aria-hidden="true"><span>01</span><span>02</span><span>03</span></div>
      <div class="resume-body">
        <div class="resume-caption"><span class="resume-dot"></span>${first ? `À REPRENDRE · ${esc(first.subjectName)}` : "PRÊT POUR TA PREMIÈRE LEÇON"}</div>
        <h2>${first ? esc(first.title) : "Commence par ajouter une leçon"}</h2>
        <p>${first ? `Reprends où tu en étais ou pose une question sur « ${esc(first.title)} ».` : "Ajoute le nom d’une matière, puis le titre d’un cours. Pas besoin de recopier tout ton programme."}</p>
        <button class="button button-primary" data-action="${first ? "open-lesson" : "new-subject"}" ${first ? `data-id="${esc(first.id)}"` : ""}>${first ? "Ouvrir ma séance" : "Ajouter ma première matière"}<span aria-hidden="true">→</span></button>
      </div>
      <div class="resume-page-stamp" aria-hidden="true"><span>MON</span><strong>CAP</strong><small>à mon rythme</small></div>
    </section>
    <div class="study-summary" aria-label="Résumé de mes études">
      <div><span class="summary-number">${state.subjects.length}</span><span class="summary-label">matière${state.subjects.length === 1 ? "" : "s"}</span></div>
      <i></i>
      <div><span class="summary-number">${ls.length}</span><span class="summary-label">leçon${ls.length === 1 ? "" : "s"}</span></div>
      <i></i>
      <div><span class="summary-number">${done}</span><span class="summary-label">comprise${done === 1 ? "" : "s"}</span></div>
    </div>
    <div class="study-workspace">
      <div class="study-main">
        <section class="quick-launcher" aria-label="Actions rapides">
          <button class="quick-tool-card add-tool" data-action="new-subject"><span class="quick-tool-icon" aria-hidden="true">＋</span><span><strong>Ajouter</strong><small>une matière ou une leçon</small></span></button>
          <button class="quick-tool-card photo-tool" data-action="import-program"><span class="quick-tool-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7h3l1.5-2h7L17 7h3v12H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span><span><strong>Photographier</strong><small>mon programme de cours</small></span></button>
          <button class="quick-tool-card teacher-tool" data-view="teacher"><span class="quick-tool-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-7l-5 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M7 9h10M7 13h7"/></svg></span><span><strong>Voir le professeur</strong><small>choisir une leçon à expliquer</small></span></button>
        </section>
        <section class="recent-work">
          <div class="panel-heading"><div><div class="eyebrow">REPRENDRE RAPIDEMENT</div><h2>Mes leçons</h2></div><button class="text-link" data-view="subjects">Toutes les matières <span aria-hidden="true">→</span></button></div>
          ${recent.length ? `<div class="recent-list">${recent.map((item) => `<button class="recent-row" data-action="open-lesson" data-id="${esc(item.id)}"><span class="recent-subject-mark">${esc(item.subjectName.slice(0, 1).toUpperCase())}</span><span class="recent-row-copy"><strong>${esc(item.title)}</strong><small>${esc(item.subjectName)} · ${item.messages?.length ? "séance commencée" : "prête à voir"}</small></span><span class="recent-state ${item.status === "done" ? "is-done" : ""}">${item.status === "done" ? "Compris" : "Ouvrir"}</span><span class="recent-arrow" aria-hidden="true">→</span></button>`).join("")}</div>` : `<div class="app-empty"><span class="empty-illustration" aria-hidden="true">＋</span><div><h3>Ton programme n’a pas encore de leçon.</h3><p>Ajoute simplement les titres que tu veux comprendre.</p></div><button class="button button-soft" data-action="new-subject">Commencer</button></div>`}
        </section>
      </div>
      <aside class="study-rail">
        <section class="weekly-mini"><div class="rail-head"><span class="rail-icon">↗</span><span>MON OBJECTIF</span><button class="mini-settings" data-action="profile" aria-label="Modifier mon objectif">···</button></div><strong>${n} <small>/ ${state.goal}</small></strong><p>leçons révisées cette semaine</p><div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div><div class="weekly-footer"><span>${progress}%</span><button class="text-link" data-view="goals">Mon progrès →</button></div></section>
        <section class="study-note"><span class="note-pin" aria-hidden="true"></span><div class="eyebrow">PETIT RAPPEL</div><p>Le professeur connaît le titre de ta leçon. Précise la partie que tu veux comprendre pour une aide encore plus ciblée.</p></section>
      </aside>
    </div>
  </div>`;
}

function teacherView() {
  header("Professeur");
  const all = lessons().slice().reverse();
  const q = teacherQuery.trim().toLocaleLowerCase("fr-FR");
  const filtered = q ? all.filter((item) => item.title.toLocaleLowerCase("fr-FR").includes(q) || item.subjectName.toLocaleLowerCase("fr-FR").includes(q)) : all;

  pageEl.innerHTML = `<div class="teacher-screen">
    <header class="screen-intro">
      <div><div class="eyebrow">TON PROFESSEUR PARTICULIER</div><h1>Qu’est-ce qu’on étudie ?</h1><p>Choisis une leçon pour poser une question, joindre une photo ou demander un exercice.</p></div>
      <span class="teacher-status-chip"><span></span>Prêt à t’aider</span>
    </header>
    ${all.length ? `<section class="teacher-library">
      <div class="panel-heading"><div><div class="eyebrow">TON CARNET DE LEÇONS</div><h2>Choisis ton sujet</h2></div><span class="library-count">${filtered.length} / ${all.length} leçon${all.length === 1 ? "" : "s"}</span></div>
      ${all.length >= 4 ? `<div class="filter-bar"><label class="sr-only" for="teacherFilter">Filtrer les leçons</label><input id="teacherFilter" class="text-input filter-input" type="search" placeholder="Rechercher une matière ou une leçon…" value="${esc(teacherQuery)}"></div>` : ""}
      ${filtered.length ? `<div class="teacher-session-list">${filtered.map((item) => `<button class="teacher-session" data-action="open-lesson" data-id="${esc(item.id)}"><span class="teacher-session-mark">${esc(item.subjectName.slice(0, 1).toUpperCase())}</span><span class="teacher-session-copy"><small>${esc(item.subjectName)}</small><strong>${esc(item.title)}</strong><span>${item.messages?.length ? "Tu as déjà commencé cette séance" : "Démarrer une nouvelle séance"}</span></span><span class="teacher-session-go">${item.messages?.length ? "Reprendre" : "Expliquer"}<b aria-hidden="true">→</b></span></button>`).join("")}</div>` : `<div class="goal-empty">Aucune leçon ne correspond à « ${esc(teacherQuery)} ».</div>`}
    </section>` : `<section class="app-empty teacher-empty"><span class="empty-illustration" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-7l-5 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M7 9h10M7 13h7"/></svg></span><div><h2>On choisit d’abord une leçon.</h2><p>Ajoute une matière et son titre de cours. Tu pourras ensuite demander au professeur d’expliquer une notion ou une partie précise.</p></div><button class="button button-primary" data-action="new-subject">Ajouter une matière <span>→</span></button></section>`}
    <div class="teacher-footnote"><span aria-hidden="true">i</span>Le professeur s’appuie sur le titre et le contexte que tu lui donnes. Il peut te demander une précision s’il ne connaît pas le contenu exact de ton cours.</div>
  </div>`;
}

function subjectView() {
  header("Mes matières");
  const all = lessons();
  const q = subjectQuery.trim().toLocaleLowerCase("fr-FR");
  const visibleSubjects = q
    ? state.subjects
        .map((s) => {
          const subjectMatch = s.name.toLocaleLowerCase("fr-FR").includes(q);
          const matchingLessons = (s.lessons || []).filter((l) => l.title.toLocaleLowerCase("fr-FR").includes(q));
          if (subjectMatch) return s;
          if (matchingLessons.length) return { ...s, lessons: matchingLessons };
          return null;
        })
        .filter(Boolean)
    : state.subjects;

  pageEl.innerHTML = `<div class="page-heading">
    <div><div class="eyebrow">TON PROGRAMME, À TA FAÇON</div><h1>Mes matières</h1><p>${state.subjects.length} matière${state.subjects.length === 1 ? "" : "s"} · ${all.length} titre${all.length === 1 ? "" : "s"} de leçon.</p></div>
    <button class="button button-primary" data-action="new-subject">+ Ajouter une matière</button>
  </div>
  ${all.length >= 4 ? `<div class="filter-bar"><label class="sr-only" for="subjectFilter">Rechercher dans mes matières</label><input id="subjectFilter" class="text-input filter-input" type="search" placeholder="Filtrer par matière ou titre de leçon…" value="${esc(subjectQuery)}"></div>` : ""}
  ${visibleSubjects.length
    ? visibleSubjects
        .map(
          (s) => `<section class="subject-list-section" data-subject-section="${esc(s.id)}">
      <div class="section-head"><h2>${esc(s.name)}</h2><div><button class="text-link" data-action="edit-subject" data-id="${esc(s.id)}">Renommer</button> <button class="text-link" data-action="delete-subject" data-id="${esc(s.id)}">Supprimer</button> <button class="text-link" data-action="add-lesson" data-id="${esc(s.id)}">+ Ajouter une leçon</button></div></div>
      ${s.lessons?.length
        ? `<div class="lesson-list">${s.lessons
            .map(
              (l) => `<article class="lesson-row">
          <div class="lesson-symbol" aria-hidden="true">✎</div>
          <div class="lesson-row-main"><h3>${esc(l.title)}</h3><p>${l.status === "done" ? `Marquée comprise · ${formatDate(l.reviewedAt)}` : l.messages?.length ? "Séance commencée" : "Prête à découvrir"}</p></div>
          <button type="button" class="status-pill ${l.status === "done" ? "done" : ""}" data-action="mark-done" data-id="${esc(l.id)}" title="Changer le statut">${l.status === "done" ? "✓ Compris" : "À réviser"}</button>
          <div class="lesson-actions"><button class="small-icon" data-action="open-lesson" data-id="${esc(l.id)}" aria-label="Ouvrir ${esc(l.title)}">→</button><button class="small-icon" data-action="edit-lesson" data-id="${esc(l.id)}" aria-label="Renommer ${esc(l.title)}">✎</button><button class="small-icon" data-action="delete-lesson" data-id="${esc(l.id)}" aria-label="Supprimer ${esc(l.title)}">×</button></div>
        </article>`
            )
            .join("")}</div>`
        : `<div class="goal-empty">Pas encore de titre de leçon. Ajoute le titre de ton cours pour démarrer.</div>`}
    </section>`
        )
        .join("")
    : state.subjects.length
      ? `<div class="goal-empty">Aucun résultat pour « ${esc(subjectQuery)} ».</div>`
      : `<div class="empty-state"><div class="empty-illustration" aria-hidden="true">▤</div><div><h3>Ta première matière t’attend.</h3><p>Ajoute-la sans recopier tout ton programme.</p></div><button class="button button-soft" data-action="new-subject">Ajouter une matière →</button></div>`}`;

  if (focusedSubjectId) {
    const target = pageEl.querySelector(`[data-subject-section="${CSS.escape(focusedSubjectId)}"]`);
    focusedSubjectId = null;
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function goalsView() {
  header("Mes objectifs");
  const all = lessons();
  const n = reviewed();
  const done = all.filter((x) => x.status === "done").length;
  const pct = Math.min(100, Math.round((n / Math.max(1, state.goal)) * 100));

  pageEl.innerHTML = `<div class="page-heading">
    <div><div class="eyebrow">PETITS PAS, GRANDES IDÉES</div><h1>Mes objectifs</h1><p>Un repère encourageant, pas une compétition. C’est toi qui décides quand une leçon est comprise.</p></div>
    <button class="button button-outline" data-action="profile">Modifier mon objectif</button>
  </div>
  <div class="goal-panel">
    <section class="goal-card">
      <div class="eyebrow">CETTE SEMAINE</div>
      <h2>${n >= state.goal && all.length ? "Objectif atteint. Bravo pour ta régularité !" : "Chaque séance compte."}</h2>
      <p>${n} leçon${n === 1 ? "" : "s"} révisée${n === 1 ? "" : "s"} sur ton objectif de ${state.goal}. La progression évolue selon les leçons que tu marques comprises.</p>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="progress-meta"><span>${pct}% de l’objectif</span><span>${n} / ${state.goal}</span></div>
      <button class="aside-action" data-action="profile">⚙ Ajuster mon objectif hebdomadaire →</button>
    </section>
    <section class="progress-card">
      <div class="eyebrow">MON PARCOURS</div>
      <h2>${done} leçon${done === 1 ? "" : "s"} comprise${done === 1 ? "" : "s"}</h2>
      <p>Ce chiffre reflète uniquement les leçons que tu as marquées « J’ai compris ».</p>
      ${all.length ? `<div class="lesson-list">${all.filter((x) => x.status !== "done").slice(0, 4).map((l) => `<button class="lesson-row" data-action="open-lesson" data-id="${esc(l.id)}"><div class="lesson-symbol" aria-hidden="true">✦</div><div class="lesson-row-main"><h3>${esc(l.title)}</h3><p>${esc(l.subjectName)}</p></div><span class="text-link">Réviser →</span></button>`).join("") || `<div class="goal-empty">Toutes tes leçons sont marquées comprises. Tu peux les revoir quand tu veux.</div>`}</div>` : `<div class="goal-empty">Ajoute ta première matière pour planifier tes révisions.</div>`}
    </section>
  </div>
  <section class="backup-card">
    <div><div class="eyebrow">CONTINUITÉ SUR CET APPAREIL</div><h3>Sauvegarder ou restaurer mon carnet</h3><p>Tes matières, leçons et échanges restent dans ce navigateur. Tu peux exporter une copie en JSON avant de changer d’appareil.</p></div>
    <div class="backup-actions"><button type="button" class="button button-outline" data-action="export-data">Exporter mes révisions</button><label class="button button-soft import-data-label">Importer une sauvegarde<input id="importDataGoals" type="file" accept="application/json,.json" class="attachment-file-input"></label></div>
  </section>`;
}

function messageHtml(m, idx) {
  const isUser = m.role === "user";
  const timeStr = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(m.at || Date.now()));
  const copyBtn = !isUser
    ? `<button type="button" class="copy-msg-btn" data-action="copy-msg" data-msg-index="${idx}" aria-label="Copier cette réponse">Copier</button>`
    : "";
  const badgeHtml = isUser
    ? "É"
    : window.PAM_PROFESSEUR?.markup
      ? window.PAM_PROFESSEUR.markup("badge")
      : `<img src="/icons/icon.svg" alt="" class="owl-badge-img">`;
  return `<div class="message ${isUser ? "user" : "assistant"}">
    <div class="message-badge ${isUser ? "" : "message-badge-owl"}" aria-hidden="true">${badgeHtml}</div>
    <div class="message-content">
      <div class="message-body">${isUser ? `<p>${esc(m.text).replace(/\n/g, "<br>")}</p>` : md(m.text)}</div>
      <div class="message-meta-row"><span class="message-time">${isUser ? "Toi" : "Ton professeur"} · ${timeStr}</span>${copyBtn}</div>
    </div>
  </div>`;
}

function refreshChatImageStatus() {
  const label = $("#chatImageStatus");
  if (label) label.textContent = chatImageFile ? `Photo jointe : ${chatImageFile.name}` : "Aucune photo jointe.";
  const remove = $("#removeChatImage");
  if (remove) remove.hidden = !chatImageFile;
  const preview = $("#chatImagePreview");
  if (preview) {
    if (chatImagePreviewUrl) {
      preview.src = chatImagePreviewUrl;
      preview.hidden = false;
    } else {
      preview.removeAttribute("src");
      preview.hidden = true;
    }
  }
}

function setChatImage(file) {
  if (chatImagePreviewUrl) {
    URL.revokeObjectURL(chatImagePreviewUrl);
    chatImagePreviewUrl = null;
  }
  chatImageFile = file || null;
  if (chatImageFile) chatImagePreviewUrl = URL.createObjectURL(chatImageFile);
  refreshChatImageStatus();
}

function autoResizeInput(el) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${Math.min(120, Math.max(36, el.scrollHeight))}px`;
}

function setChatBusyState(busy) {
  chatBusy = busy;
  const send = $("#chatForm .send-button");
  if (send) send.disabled = busy;
  document.querySelectorAll(".tool-chip, .followup-chip").forEach((b) => {
    b.disabled = busy;
  });
}

function lessonView() {
  header("Séance de révision");
  const f = findLesson(state.selectedLessonId);
  if (!f) {
    page = "subjects";
    return subjectView();
  }
  const { s, l } = f;
  const history = l.messages || [];
  const introBadge = window.PAM_PROFESSEUR?.markup
    ? window.PAM_PROFESSEUR.markup("badge")
    : `<img src="/icons/icon.svg" alt="" class="owl-badge-img">`;
  const intro = history.length
    ? ""
    : `<div class="message assistant"><div class="message-badge message-badge-owl" aria-hidden="true">${introBadge}</div><div class="message-content"><div class="message-body"><p>Bonjour ! On va explorer <strong>${esc(l.title)}</strong> ensemble.</p><p>Je ne connais pour l’instant que le titre de ta leçon. Dis-moi ce que tu aimerais comprendre; je t’expliquerai pas à pas. Tu peux préciser ce qui est écrit dans ton cahier ou joindre une photo.</p></div><div class="message-meta-row"><span class="message-time">Ton professeur · maintenant</span></div></div></div>`;

  const hasError = lastFailedChat && lastFailedChat.lessonId === l.id;
  const errorCard = hasError
    ? `<div class="chat-error-card" role="alert"><div><strong>Envoi interrompu</strong><p>${esc(lastFailedChat.message)}</p></div><button type="button" class="button button-soft" data-action="retry-chat">↻ Réessayer</button></div>`
    : "";

  const hasAssistantReply = history.some((m) => m.role === "assistant");
  const followups = hasAssistantReply
    ? `<div class="chat-followups" aria-label="Relances rapides"><button type="button" class="followup-chip" data-followup="Explique-moi ça encore plus simplement avec des mots de tous les jours.">Plus simple</button><button type="button" class="followup-chip" data-followup="Donne-moi un exemple concret pour bien retenir.">Un exemple</button><button type="button" class="followup-chip" data-followup="Quelles sont les erreurs les plus fréquentes à éviter ?">Pièges à éviter</button></div>`
    : "";

  pageEl.innerHTML = `<div class="page-heading">
    <div><div class="eyebrow">SÉANCE DE RÉVISION · ${esc(s.name.toUpperCase())}</div><h1>${esc(l.title)}</h1><p>Pose une question, demande un exemple ou entraîne-toi en douceur.</p></div>
    <button class="button button-outline" data-action="mark-done" data-id="${esc(l.id)}">✓ ${l.status === "done" ? "Leçon comprise" : "J’ai compris"}</button>
  </div>
  <div class="chat-layout">
    <section class="chat-panel">
      <header class="chat-header">
        <div class="teacher-avatar" aria-hidden="true">✦</div>
        <div class="chat-title"><strong>Ton professeur particulier</strong><small>● À l’écoute · explications pas à pas</small></div>
        <button class="small-icon" data-action="clear-chat" data-id="${esc(l.id)}" aria-label="Effacer cette conversation" title="Nouvelle conversation">↻</button>
      </header>
      <div class="lesson-context"><span class="lesson-context-icon" aria-hidden="true">▤</span><div><small>ON TRAVAILLE ENSEMBLE</small><strong>${esc(s.name)} · ${esc(l.title)}</strong></div></div>
      <div class="chat-messages" id="messages">${intro}${history.map(messageHtml).join("")}${errorCard}</div>
      ${followups}
      <div class="chat-tools"><button type="button" class="tool-chip" data-mode="exercise">✎ Un exercice</button><button type="button" class="tool-chip" data-mode="quiz">◇ Me faire un quiz</button><button type="button" class="tool-chip" data-mode="fiche">▤ Fiche de révision</button></div>
      <form class="chat-compose" id="chatForm">
        <div id="chatImageControls" class="attachment-tools chat-attachment-tools">
          <label class="attachment-choice">▧ Joindre une image<input id="chatImageFile" class="attachment-file-input" type="file" accept="image/*"></label>
          <label class="attachment-choice">◎ Prendre une photo<input id="chatCameraFile" class="attachment-file-input" type="file" accept="image/*" capture="environment"></label>
          <img id="chatImagePreview" class="attachment-thumb" alt="Aperçu de la photo jointe" hidden>
          <span id="chatImageStatus" class="attachment-status">Aucune photo jointe.</span>
          <button type="button" id="removeChatImage" class="text-link remove-attachment" data-action="remove-chat-image" hidden>Retirer</button>
          <span class="attachment-disclosure">La photo sera envoyée au service IA, puis conservée dans le stockage privé du projet. Elle n’est pas publique et ne peut pas être supprimée automatiquement. Évite les informations personnelles.</span>
        </div>
        <div class="compose-wrap"><label class="sr-only" for="chatInput">Ta question</label><textarea id="chatInput" rows="1" maxlength="3000" placeholder="Écris ta question ici…"></textarea><button class="send-button" type="submit" aria-label="Envoyer la question">↑</button></div>
        <div class="compose-hint">Entrée pour envoyer · Maj + Entrée pour aller à la ligne</div>
      </form>
    </section>
    <aside class="chat-aside">
      <section class="aside-card tip-card"><h3>Un espace sans jugement</h3><p>Tu peux demander autant d’explications que tu veux. On peut recommencer autrement.</p></section>
      <section class="aside-card"><h3>Pour mieux t’aider</h3><p>${state.profile.grade ? `Niveau : <strong>${esc(state.profile.grade)}</strong>${state.profile.track ? ` · ${esc(state.profile.track)}` : ""}.` : "Indique ton niveau pour recevoir des exemples adaptés."}</p><button class="aside-action" data-action="profile">⚙ Préciser mon niveau →</button></section>
      <section class="aside-card"><h3>Rappel utile</h3><p>À partir d’un titre seul, le tuteur explique le thème général et te demandera des précisions pour coller exactement à ton cours.</p></section>
      <section class="aside-card"><h3>Ta progression</h3><p>${l.status === "done" ? `Leçon marquée comprise le ${formatDate(l.reviewedAt)}.` : "Quand tu te sens prêt·e, marque cette leçon comme comprise."}</p><button class="aside-action" data-action="mark-done" data-id="${esc(l.id)}">✓ ${l.status === "done" ? "Retirer le statut compris" : "Marquer comme compris"}</button></section>
    </aside>
  </div>`;

  refreshChatImageStatus();
  const box = $("#messages");
  if (box) box.scrollTop = box.scrollHeight;
}

function subjectDialog(s = null) {
  editingSubjectId = s?.id || null;
  $("#subjectDialogTitle").textContent = s ? "Renommer la matière" : "Ajouter une matière";
  $("#subjectName").value = s?.name || "";
  $("#firstLesson").value = "";
  $("#firstLessonWrap").hidden = !!s;
  $("#saveSubject").innerHTML = s ? "Enregistrer le nom <span>→</span>" : "Enregistrer la matière <span>→</span>";
  $("#subjectDialog").showModal();
  setTimeout(() => $("#subjectName").focus(), 30);
}

function lessonDialog(s) {
  if (!s) return;
  lessonSubjectId = s.id;
  $("#lessonSubjectName").textContent = `Matière : ${s.name}. Saisis le titre tel qu’il apparaît dans ton cahier.`;
  $("#lessonName").value = "";
  $("#lessonDialog").showModal();
  setTimeout(() => $("#lessonName").focus(), 30);
}

function openRenameLessonDialog(lessonId) {
  const f = findLesson(lessonId);
  if (!f) return;
  renamingLessonId = lessonId;
  $("#renameLessonInput").value = f.lesson.title;
  $("#renameLessonDialog").showModal();
  setTimeout(() => $("#renameLessonInput").focus(), 30);
}

function openConfirmDialog({ title, message, submitLabel = "Confirmer", onConfirm }) {
  $("#confirmTitle").textContent = title;
  $("#confirmMessage").textContent = message;
  $("#confirmSubmit").textContent = submitLabel;
  confirmAction = onConfirm;
  $("#confirmDialog").showModal();
}

function saveSubject(e) {
  e.preventDefault();
  const name = $("#subjectName").value.trim();
  if (!name) return;
  if (editingSubjectId) {
    const s = state.subjects.find((x) => x.id === editingSubjectId);
    if (s) s.name = name;
    editingSubjectId = null;
    $("#subjectDialog").close();
    save();
    render();
    toast("Matière renommée.");
    return;
  }
  const s = { id: id(), name, lessons: [] };
  const first = $("#firstLesson").value.trim();
  if (first) s.lessons.push({ id: id(), title: first, status: "new", messages: [] });
  state.subjects.push(s);
  $("#subjectDialog").close();
  save();
  render();
  if (!first) lessonDialog(s);
  toast("Matière ajoutée.");
}

function saveLesson(e) {
  e.preventDefault();
  const s = state.subjects.find((x) => x.id === lessonSubjectId);
  const title = $("#lessonName").value.trim();
  if (s && title) {
    s.lessons ||= [];
    s.lessons.push({ id: id(), title, status: "new", messages: [] });
    $("#lessonDialog").close();
    save();
    render();
    toast("Titre de leçon ajouté.");
  }
}

function saveRenameLesson(e) {
  e.preventDefault();
  const f = findLesson(renamingLessonId);
  const title = $("#renameLessonInput").value.trim();
  if (f && title) {
    f.lesson.title = title.slice(0, 120);
    save();
    render();
    toast("Titre de leçon modifié.");
  }
  renamingLessonId = null;
  $("#renameLessonDialog").close();
}

function fillSchoolTrackOptions() {
  const select = $("#trackSelect");
  if (!select || !window.PAM_SCHOOL_CATALOG) return;
  const selectedClass = $("#gradeSelect")?.value || "";
  const cycle = window.PAM_SCHOOL_CATALOG.classes.find((item) => item.value === selectedClass)?.cycle || "";
  const previous = select.dataset.pendingValue || select.value || state.profile.track || "";
  delete select.dataset.pendingValue;

  const tracks = window.PAM_SCHOOL_CATALOG.tracks;
  const matching = cycle ? tracks.filter((t) => t.cycle === cycle) : [];
  const others = cycle ? tracks.filter((t) => t.cycle !== cycle) : tracks;

  let html = '<option value="">Non précisé</option>';
  if (matching.length) {
    html += `<optgroup label="Parcours correspondant à ta classe">${matching.map((item) => `<option value="${esc(item.value)}">${esc(item.value)}</option>`).join("")}</optgroup>`;
    if (others.length) {
      html += `<optgroup label="Autres parcours">${others.map((item) => `<option value="${esc(item.value)}">${esc(item.value)}</option>`).join("")}</optgroup>`;
    }
  } else {
    html += tracks.map((item) => `<option value="${esc(item.value)}">${esc(item.value)}</option>`).join("");
  }
  select.innerHTML = html;
  select.value = tracks.some((item) => item.value === previous) ? previous : "";

  const hint = $("#trackHint");
  const item = tracks.find((entry) => entry.value === select.value);
  if (hint) {
    hint.textContent = item
      ? `${item.status}. Le tuteur n’inventera pas de programme à partir de ce seul choix.`
      : "Le collège est un parcours commun; les séries de bac, qualifications CAP/BT et BTS sont distinctes.";
  }

  const sourcesList = $("#catalogSources");
  if (sourcesList && !sourcesList.children.length && Array.isArray(window.PAM_SCHOOL_CATALOG.sources)) {
    sourcesList.innerHTML = window.PAM_SCHOOL_CATALOG.sources
      .map((url) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a></li>`)
      .join("");
  }
}

function profileDialog() {
  $("#gradeSelect").value = state.profile.grade || "";
  $("#trackSelect").dataset.pendingValue = state.profile.track || "";
  fillSchoolTrackOptions();
  $("#goalInput").value = state.goal || 3;
  $("#profileDialog").showModal();
}

function saveProfile(e) {
  e.preventDefault();
  state.profile.grade = $("#gradeSelect").value;
  state.profile.track = $("#trackSelect").value;
  state.goal = Math.max(1, Math.min(20, Number($("#goalInput").value) || 3));
  $("#profileDialog").close();
  save();
  render();
  toast("Préférences scolaires enregistrées sur cet appareil.");
}

function markDone(key) {
  const f = findLesson(key);
  if (!f) return;
  const l = f.lesson;
  if (l.status === "done") {
    l.status = "learning";
    l.reviewedAt = null;
    toast("Leçon remise dans les révisions.");
  } else {
    l.status = "done";
    l.reviewedAt = new Date().toISOString();
    toast("Bravo ! Leçon marquée comprise.");
  }
  save();
  render();
}

function deleteLesson(key) {
  const f = findLesson(key);
  if (!f) return;
  openConfirmDialog({
    title: "Supprimer cette leçon ?",
    message: `« ${f.lesson.title} » et sa conversation seront supprimées de cet appareil.`,
    submitLabel: "Supprimer",
    onConfirm: () => {
      f.subject.lessons = f.subject.lessons.filter((x) => x.id !== key);
      if (state.selectedLessonId === key) page = "subjects";
      save();
      render();
      toast("Leçon supprimée.");
    }
  });
}

function deleteSubject(key) {
  const s = state.subjects.find((x) => x.id === key);
  if (!s) return;
  openConfirmDialog({
    title: "Supprimer cette matière ?",
    message: `« ${s.name} », ses leçons et ses conversations seront supprimées de cet appareil.`,
    submitLabel: "Supprimer",
    onConfirm: () => {
      if ((s.lessons || []).some((x) => x.id === state.selectedLessonId)) page = "subjects";
      state.subjects = state.subjects.filter((x) => x.id !== key);
      save();
      render();
      toast("Matière supprimée.");
    }
  });
}

function clearChat(key) {
  const f = findLesson(key);
  if (!f) return;
  openConfirmDialog({
    title: "Effacer cette conversation ?",
    message: `Les échanges sur « ${f.lesson.title} » seront effacés. Le titre de la leçon reste conservé.`,
    submitLabel: "Effacer",
    onConfirm: () => {
      f.lesson.messages = [];
      if (lastFailedChat?.lessonId === key) lastFailedChat = null;
      save();
      render();
      toast("Conversation effacée.");
    }
  });
}

async function ask(mode, text = "") {
  if (chatBusy) return;
  const f = findLesson(state.selectedLessonId);
  if (!f) return;
  const { s, l } = f;
  l.messages ||= [];
  lastFailedChat = null;

  if (mode === "chat" && text.trim()) {
    l.messages.push({ role: "user", text: text.trim(), at: new Date().toISOString() });
  }
  save();
  lessonView();
  setChatBusyState(true);

  const box = $("#messages");
  const bubble = document.createElement("div");
  bubble.className = "message assistant";
  bubble.id = "typing";
  const typingBadge = window.PAM_PROFESSEUR?.markup ? window.PAM_PROFESSEUR.markup("badge") : `<img src="/icons/icon.svg" alt="" class="owl-badge-img">`;
  bubble.innerHTML = `<div class="message-badge message-badge-owl" aria-hidden="true">${typingBadge}</div><div class="message-content"><div class="message-body">Je prépare une explication <span class="loading-dot"></span><span class="loading-dot"></span><span class="loading-dot"></span></div></div>`;
  box?.append(bubble);
  if (box) box.scrollTop = box.scrollHeight;

  const history = l.messages.slice(-12).map((m) => ({ role: m.role, content: m.text }));
  try {
    const r = await fetch(apiUrl("/api/tutor"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject: s.name,
        lesson: l.title,
        grade: state.profile.grade,
        track: state.profile.track,
        mode,
        text,
        history
      })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || "Le tuteur est momentanément indisponible.");
    l.messages.push({ role: "assistant", text: data.answer, at: new Date().toISOString() });
    if (l.status === "new") l.status = "learning";
    save();
    lessonView();
  } catch (err) {
    if (mode === "chat" && l.messages.at(-1)?.role === "user") l.messages.pop();
    lastFailedChat = { lessonId: l.id, mode, text, file: null, message: err.message || "Vérifie ta connexion puis réessaie." };
    save();
    lessonView();
    if (mode === "chat" && $("#chatInput")) $("#chatInput").value = text;
    toast(lastFailedChat.message);
  } finally {
    setChatBusyState(false);
  }
}

async function askWithImage(text, file) {
  if (chatBusy) return;
  const f = findLesson(state.selectedLessonId);
  if (!f) return;
  const { s, l } = f;
  l.messages ||= [];
  lastFailedChat = null;

  const prompt = text.trim() || "Regarde cette photo et aide-moi à comprendre ce qu’elle montre.";
  const userMessage = { role: "user", text: `📷 Image jointe${text.trim() ? ` — ${text.trim()}` : ""}`, at: new Date().toISOString() };
  l.messages.push(userMessage);
  save();
  lessonView();
  setChatBusyState(true);

  const box = $("#messages");
  const bubble = document.createElement("div");
  bubble.className = "message assistant";
  bubble.id = "typing";
  const typingBadge = window.PAM_PROFESSEUR?.markup ? window.PAM_PROFESSEUR.markup("badge") : `<img src="/icons/icon.svg" alt="" class="owl-badge-img">`;
  bubble.innerHTML = `<div class="message-badge message-badge-owl" aria-hidden="true">${typingBadge}</div><div class="message-content"><div class="message-body">Je regarde la photo <span class="loading-dot"></span><span class="loading-dot"></span><span class="loading-dot"></span></div></div>`;
  box?.append(bubble);
  if (box) box.scrollTop = box.scrollHeight;

  try {
    const imageData = await imageToDataUrl(file);
    const history = l.messages.slice(-13, -1).map((m) => ({ role: m.role, content: m.text }));
    const response = await fetch(apiUrl("/api/tutor"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject: s.name,
        lesson: l.title,
        grade: state.profile.grade,
        track: state.profile.track,
        mode: "chat",
        text: prompt,
        imageData,
        history
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Le professeur n’a pas pu lire cette photo.");
    l.messages.push({ role: "assistant", text: data.answer, at: new Date().toISOString() });
    if (l.status === "new") l.status = "learning";
    save();
    lessonView();
  } catch (error) {
    if (l.messages.at(-1) === userMessage) l.messages.pop();
    lastFailedChat = { lessonId: l.id, mode: "chat", text, file, message: error.message || "La photo n’a pas pu être envoyée. Tu peux réessayer." };
    save();
    lessonView();
    if ($("#chatInput")) $("#chatInput").value = text;
    setChatImage(file);
    toast(lastFailedChat.message);
  } finally {
    setChatBusyState(false);
  }
}

function imageToDataUrl(file) {
  return new Promise(async (resolve, reject) => {
    try {
      if (!file || !file.type.startsWith("image/")) throw new Error("Choisis un fichier image.");
      if (file.size > 25 * 1024 * 1024) throw new Error("Cette image dépasse 25 Mo. Choisis une photo moins volumineuse.");
      if (!window.createImageBitmap) throw new Error("Ce navigateur ne peut pas préparer la photo. Essaie un navigateur plus récent.");
      const bitmap = await createImageBitmap(file);
      const limit = 1800;
      const scale = Math.min(1, limit / bitmap.width, limit / bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d", { alpha: false });
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      let blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.82));
      if (blob && blob.size > 2_800_000) {
        const smaller = document.createElement("canvas");
        const scale2 = Math.min(1, 1400 / canvas.width, 1400 / canvas.height);
        smaller.width = Math.max(1, Math.round(canvas.width * scale2));
        smaller.height = Math.max(1, Math.round(canvas.height * scale2));
        smaller.getContext("2d", { alpha: false }).drawImage(canvas, 0, 0, smaller.width, smaller.height);
        blob = await new Promise((done) => smaller.toBlob(done, "image/jpeg", 0.72));
      }
      if (!blob || blob.size > 3_000_000) throw new Error("La photo reste trop volumineuse après compression. Essaie une image plus petite.");
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("La photo n’a pas pu être lue par ce navigateur."));
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    } catch (error) {
      reject(error);
    }
  });
}

function createProgramDialog() {
  if ($("#programDialog")) return $("#programDialog");
  const dialog = document.createElement("dialog");
  dialog.id = "programDialog";
  dialog.className = "modal program-modal";
  dialog.innerHTML = `<div class="program-modal-content">
    <div class="modal-top"><span class="modal-kicker">IMPORTER TON PROGRAMME</span><button type="button" class="close-button" data-action="close-program" aria-label="Fermer">×</button></div>
    <h2>Photographie ton programme</h2>
    <p class="modal-intro">Je repère les matières et les titres visibles. Vérifie et corrige les propositions avant de les ajouter.</p>
    <div class="attachment-tools program-photo-actions">
      <label class="attachment-choice">▧ Choisir une image<input id="programFile" class="attachment-file-input" type="file" accept="image/*"></label>
      <label class="attachment-choice">◎ Prendre une photo<input id="programCamera" class="attachment-file-input" type="file" accept="image/*" capture="environment"></label>
    </div>
    <div class="program-preview-row"><img id="programPreview" class="program-thumb" alt="Aperçu du programme" hidden><p id="programFileName" class="attachment-status">Aucune photo choisie.</p></div>
    <div class="modal-note privacy-warning"><span>!</span>La photo sera envoyée au service IA et conservée dans le stockage privé du projet. Elle n’est pas publique, mais ne peut pas être supprimée automatiquement. Évite les documents avec des informations personnelles.</div>
    <button type="button" id="analyzeProgramButton" class="button button-primary" data-action="analyze-program">Lire la photo <span>→</span></button>
    <div id="programResults" class="program-results" hidden></div>
  </div>`;
  document.body.append(dialog);
  return dialog;
}

function setProgramImage(file) {
  if (programPreviewUrl) {
    URL.revokeObjectURL(programPreviewUrl);
    programPreviewUrl = null;
  }
  programImageFile = file || null;
  const img = $("#programPreview");
  if (programImageFile) {
    programPreviewUrl = URL.createObjectURL(programImageFile);
    if (img) {
      img.src = programPreviewUrl;
      img.hidden = false;
    }
    $("#programFileName").textContent = `${programImageFile.name} · ${(programImageFile.size / 1024 / 1024).toFixed(1)} Mo`;
  } else {
    if (img) {
      img.removeAttribute("src");
      img.hidden = true;
    }
    $("#programFileName").textContent = "Aucune photo choisie.";
  }
}

function openProgramDialog() {
  const dialog = createProgramDialog();
  setProgramImage(null);
  $("#programResults").hidden = true;
  $("#programResults").innerHTML = "";
  $("#programFile").value = "";
  $("#programCamera").value = "";
  $("#analyzeProgramButton").hidden = false;
  dialog.showModal();
}

function closeProgramDialog() {
  const dialog = $("#programDialog");
  if (dialog?.open) dialog.close();
  setProgramImage(null);
}

function showProgramSuggestions(subjects) {
  const results = $("#programResults");
  results.hidden = false;
  if (!subjects.length) {
    results.innerHTML = `<p class="goal-empty">Aucun titre n’a été détecté. Essaie une photo plus nette ou ajoute les titres à la main.</p>`;
    return;
  }
  results.innerHTML = `<p class="program-review-note">Vérifie les noms. Décoche ce qui n’est pas correct.</p>${subjects
    .map(
      (subject, i) => `<article class="program-import-subject" data-program-subject="${i}">
      <label class="program-subject-toggle"><input type="checkbox" class="program-subject-check" checked> Importer cette matière</label>
      <input class="text-input program-subject-name" maxlength="60" aria-label="Nom de la matière" value="${esc(subject.name)}">
      ${subject.lessons
        .map(
          (lesson) => `<div class="program-lesson-row"><input type="checkbox" class="program-lesson-check" checked aria-label="Importer le titre de leçon"><input class="text-input program-lesson-title" maxlength="120" aria-label="Titre de la leçon" value="${esc(lesson)}"></div>`
        )
        .join("")}
    </article>`
    )
    .join("")}<button type="button" class="button button-primary" data-action="add-program-items">Ajouter les éléments cochés <span>→</span></button>`;
}

async function analyzeProgramPhoto() {
  if (!programImageFile) return toast("Choisis ou prends d’abord une photo de ton programme.");
  const button = $("#analyzeProgramButton");
  button.disabled = true;
  button.textContent = "Lecture de la photo…";
  try {
    const imageFile = programImageFile;
    $("#programFile").value = "";
    $("#programCamera").value = "";
    const imageData = await imageToDataUrl(imageFile);
    const response = await fetch(apiUrl("/api/import-program"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageData })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "La photo n’a pas pu être lue.");
    showProgramSuggestions(data.subjects || []);
    button.hidden = true;
    if (data.message) toast(data.message);
  } catch (error) {
    toast(error.message || "La photo n’a pas pu être lue. Réessaie.");
  } finally {
    button.disabled = false;
    if (!button.hidden) button.innerHTML = "Lire la photo <span>→</span>";
  }
}

function addProgramItems() {
  const cards = [...document.querySelectorAll(".program-import-subject")];
  let subjectCount = 0;
  let lessonCount = 0;
  const normalize = (value) => value.trim().toLocaleLowerCase("fr-FR");
  for (const card of cards) {
    if (!$(".program-subject-check", card)?.checked) continue;
    const name = $(".program-subject-name", card)?.value.trim();
    if (!name) continue;
    let subject = state.subjects.find((item) => normalize(item.name) === normalize(name));
    if (!subject) {
      subject = { id: id(), name: name.slice(0, 60), lessons: [] };
      state.subjects.push(subject);
      subjectCount++;
    }
    subject.lessons ||= [];
    for (const row of card.querySelectorAll(".program-lesson-row")) {
      if (!$(".program-lesson-check", row)?.checked) continue;
      const title = $(".program-lesson-title", row)?.value.trim();
      if (!title || subject.lessons.some((item) => normalize(item.title) === normalize(title))) continue;
      subject.lessons.push({ id: id(), title: title.slice(0, 120), status: "new", messages: [] });
      lessonCount++;
    }
  }
  if (!subjectCount && !lessonCount) return toast("Aucun élément coché à ajouter.");
  save();
  closeProgramDialog();
  page = "subjects";
  render();
  toast(`${subjectCount} matière${subjectCount === 1 ? "" : "s"} et ${lessonCount} leçon${lessonCount === 1 ? "" : "s"} ajoutée${lessonCount === 1 ? "" : "s"}.`);
}

function exportData() {
  const payload = JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `prof-a-la-maison-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Sauvegarde exportée.");
}

async function importData(file) {
  if (!file) return;
  try {
    const raw = await file.text();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.subjects)) throw new Error("Format de sauvegarde invalide.");
    const cleaned = {
      ...fresh(),
      profile: {
        grade: typeof parsed.profile?.grade === "string" ? parsed.profile.grade : "",
        track: typeof parsed.profile?.track === "string" ? parsed.profile.track : ""
      },
      goal: Math.max(1, Math.min(20, Number(parsed.goal) || 3)),
      subjects: parsed.subjects
        .filter((s) => s && typeof s.name === "string" && s.name.trim())
        .map((s) => ({
          id: typeof s.id === "string" ? s.id : id(),
          name: s.name.trim().slice(0, 60),
          lessons: Array.isArray(s.lessons)
            ? s.lessons
                .filter((l) => l && typeof l.title === "string" && l.title.trim())
                .map((l) => ({
                  id: typeof l.id === "string" ? l.id : id(),
                  title: l.title.trim().slice(0, 120),
                  status: ["new", "learning", "done"].includes(l.status) ? l.status : "new",
                  reviewedAt: l.reviewedAt || null,
                  messages: Array.isArray(l.messages)
                    ? l.messages.filter((m) => m && ["user", "assistant"].includes(m.role) && typeof m.text === "string")
                    : []
                }))
            : []
        })),
      selectedLessonId: typeof parsed.selectedLessonId === "string" ? parsed.selectedLessonId : null
    };
    state = cleaned;
    save();
    if ($("#profileDialog")?.open) $("#profileDialog").close();
    render();
    toast("Sauvegarde restaurée sur cet appareil.");
  } catch {
    toast("Impossible de lire ce fichier de sauvegarde.");
  }
}

document.addEventListener("click", (e) => {
  const v = e.target.closest("[data-view]");
  if (v) {
    e.preventDefault();
    setPage(v.dataset.view);
    return;
  }
  const mode = e.target.closest("[data-mode]");
  if (mode) {
    ask(mode.dataset.mode);
    return;
  }
  const followup = e.target.closest("[data-followup]");
  if (followup) {
    ask("chat", followup.dataset.followup);
    return;
  }
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const key = b.dataset.id;
  switch (b.dataset.action) {
    case "new-subject":
      subjectDialog();
      break;
    case "profile":
      profileDialog();
      break;
    case "edit-subject":
      subjectDialog(state.subjects.find((x) => x.id === key));
      break;
    case "add-lesson":
      lessonDialog(state.subjects.find((x) => x.id === key));
      break;
    case "open-lesson":
      state.selectedLessonId = key;
      save();
      page = "lesson";
      render();
      break;
    case "focus-subject":
      focusedSubjectId = key;
      subjectQuery = "";
      page = "subjects";
      render();
      break;
    case "mark-done":
      markDone(key);
      break;
    case "delete-lesson":
      deleteLesson(key);
      break;
    case "delete-subject":
      deleteSubject(key);
      break;
    case "edit-lesson":
      openRenameLessonDialog(key);
      break;
    case "clear-chat":
      clearChat(key);
      break;
    case "import-program":
      openProgramDialog();
      break;
    case "close-program":
      closeProgramDialog();
      break;
    case "analyze-program":
      analyzeProgramPhoto();
      break;
    case "add-program-items":
      addProgramItems();
      break;
    case "remove-chat-image":
      if ($("#chatImageFile")) $("#chatImageFile").value = "";
      if ($("#chatCameraFile")) $("#chatCameraFile").value = "";
      setChatImage(null);
      break;
    case "export-data":
      exportData();
      break;
    case "copy-msg": {
      const f = findLesson(state.selectedLessonId);
      const idx = Number(b.dataset.msgIndex);
      const msg = f?.lesson?.messages?.[idx];
      if (msg && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(msg.text).then(() => toast("Réponse copiée."));
      }
      break;
    }
    case "retry-chat": {
      if (!lastFailedChat || chatBusy) break;
      const retry = lastFailedChat;
      lastFailedChat = null;
      if (retry.file) {
        setChatImage(null);
        askWithImage(retry.text, retry.file);
      } else {
        ask(retry.mode, retry.text);
      }
      break;
    }
  }
});

$("#subjectForm").addEventListener("submit", saveSubject);
$("#lessonForm").addEventListener("submit", saveLesson);
$("#renameLessonForm").addEventListener("submit", saveRenameLesson);
$("#profileForm").addEventListener("submit", saveProfile);
$("#confirmForm").addEventListener("submit", () => {
  const fn = confirmAction;
  confirmAction = null;
  $("#confirmDialog").close();
  fn?.();
});

$("#gradeSelect")?.addEventListener("change", fillSchoolTrackOptions);
$("#trackSelect")?.addEventListener("change", fillSchoolTrackOptions);

document.addEventListener("input", (e) => {
  if (e.target.id === "chatInput") autoResizeInput(e.target);
  if (e.target.id === "subjectFilter") {
    subjectQuery = e.target.value;
    const pos = e.target.selectionStart;
    subjectView();
    const next = $("#subjectFilter");
    if (next) {
      next.focus();
      next.setSelectionRange(pos, pos);
    }
  }
  if (e.target.id === "teacherFilter") {
    teacherQuery = e.target.value;
    const pos = e.target.selectionStart;
    teacherView();
    const next = $("#teacherFilter");
    if (next) {
      next.focus();
      next.setSelectionRange(pos, pos);
    }
  }
});

document.addEventListener("change", (e) => {
  if (["programFile", "programCamera"].includes(e.target.id)) {
    setProgramImage(e.target.files?.[0] || null);
    $("#programResults").hidden = true;
    $("#analyzeProgramButton").hidden = false;
  }
  if (["chatImageFile", "chatCameraFile"].includes(e.target.id)) {
    const file = e.target.files?.[0] || null;
    const other = $(e.target.id === "chatImageFile" ? "#chatCameraFile" : "#chatImageFile");
    if (other) other.value = "";
    setChatImage(file);
  }
  if (["importDataInput", "importDataGoals"].includes(e.target.id)) {
    const file = e.target.files?.[0];
    e.target.value = "";
    importData(file);
  }
});

document.addEventListener("submit", (e) => {
  if (e.target.id !== "chatForm") return;
  e.preventDefault();
  if (chatBusy) return;
  const input = $("#chatInput");
  const text = input.value.trim();
  if (chatImageFile) {
    const file = chatImageFile;
    input.value = "";
    autoResizeInput(input);
    if ($("#chatImageFile")) $("#chatImageFile").value = "";
    if ($("#chatCameraFile")) $("#chatCameraFile").value = "";
    setChatImage(null);
    askWithImage(text, file);
    return;
  }
  if (text) {
    input.value = "";
    autoResizeInput(input);
    ask("chat", text);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.target.id === "chatInput" && e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    $("#chatForm")?.requestSubmit();
  }
});

createProgramDialog();
fillSchoolTrackOptions();
render();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

fetch(apiUrl("/api/health"))
  .then((r) => r.json())
  .then((d) => {
    apkAvailable = Boolean(d?.apkAvailable);
  })
  .catch(() => {});

const apkBtn = $("#apkFloatingBtn");
if (apkBtn) {
  const isStandalone =
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    window.navigator.standalone === true ||
    Boolean(window.Capacitor?.isNativePlatform?.());
  if (isStandalone || localStorage.getItem("pam-apk-downloaded") === "1") {
    apkBtn.remove();
  } else {
    apkBtn.href = apiUrl("/downloads/prof-a-la-maison.apk");
    apkBtn.addEventListener("click", (e) => {
      try {
        localStorage.setItem("pam-apk-downloaded", "1");
      } catch {}
      if (apkAvailable) {
        setTimeout(() => apkBtn.remove(), 300);
        return;
      }
      e.preventDefault();
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.catch(() => {});
        deferredInstallPrompt = null;
        apkBtn.remove();
        return;
      }
      toast("APK non encore déposé : génère-le via GitHub Actions ou place-le dans public/downloads/prof-a-la-maison.apk.");
    });
  }
}

const S = window.SITE;
const page = document.body.dataset.page;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);
const HEART = '<svg viewBox="0 0 7 6" shape-rendering="crispEdges" aria-hidden="true"><path fill="#ef6fa4" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/></svg>';

function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.filter(Boolean));
  return node;
}

/* ---------- shared header and footer ---------- */
const pages = [["home", "index.html", "Home"], ["projects", "projects.html", "Projects"], ["skills", "skills.html", "Skills"], ["contact", "contact.html", "Contact"]];
const heartBtn = el("button", { type: "button", innerHTML: HEART });
heartBtn.setAttribute("aria-label", "Send some hearts");
$("nav").append(
  el("div", { className: "brand" }, heartBtn, el("span", { textContent: S.name })),
  el("nav", {}, ...pages.map(([id, href, label]) => {
    const a = el("a", { href, textContent: label });
    if (id === page) a.setAttribute("aria-current", "page");
    return a;
  }))
);
$("foot").textContent = `Made by ${S.name}, ${new Date().getFullYear()}`;
document.title = page === "home" ? `${S.name} | ${S.role}` : `${document.title} | ${S.name}`;
document.querySelectorAll("[data-text]").forEach((n) => (n.textContent = S[n.dataset.text]));

heartBtn.addEventListener("click", () => {
  if (calm) return;
  const box = heartBtn.getBoundingClientRect();
  for (let i = 0; i < 10; i++) {
    const h = el("span", { className: "heart", innerHTML: HEART });
    h.style.left = `${box.left + 8}px`;
    h.style.top = `${box.top + 8}px`;
    document.body.append(h);
    const x = Math.random() * 180 - 50, y = Math.random() * 130 + 30;
    h.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${x}px, ${y}px) scale(.4)`, opacity: 0 }],
      { duration: 800 + Math.random() * 400, easing: "ease-out" }).onfinish = () => h.remove();
  }
});

/* ---------- projects: from GitHub, or the examples in config.js ---------- */
async function loadProjects() {
  const examples = (note) => ({ list: S.examples, note });
  if (!S.github) return examples("These are example projects. Add your GitHub username in config.js to show your own.");
  const key = `repos:${S.github}`;
  let repos;
  try { repos = JSON.parse(sessionStorage.getItem(key)); } catch {}
  if (!repos) {
    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(S.github)}/repos?per_page=100&sort=pushed`);
      if (!res.ok) throw new Error(res.status);
      repos = await res.json();
      try { sessionStorage.setItem(key, JSON.stringify(repos)); } catch {}
    } catch {
      return { list: [], note: "GitHub couldn't be reached just now. Refresh in a little while, or visit github.com/" + S.github };
    }
  }
  const rank = (r) => { const i = S.featured.indexOf(r.name); return i < 0 ? Infinity : i; };
  const list = repos
    .filter((r) => !r.fork && !S.hide.includes(r.name) && r.name.toLowerCase() !== S.github.toLowerCase())
    .sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)))
    .map((r) => ({
      name: r.name,
      description: r.description || "No description yet.",
      tags: [...new Set([r.language, ...(r.topics || [])].filter(Boolean))],
      code: r.html_url,
      demo: r.homepage
    }));
  return { list, note: list.length ? "" : "No public projects yet. New repositories will appear here." };
}

const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const has = (p, tag) => p.tags.some((t) => same(t, tag));
const web = (url) => /^https?:\/\//i.test(url || "");

function card(p, i) {
  const link = (url, text) => web(url) && el("a", { href: url, textContent: text });
  const node = el("article", { className: "card" },
    el("h3", { textContent: p.name }),
    el("p", { textContent: p.description }),
    el("ul", { className: "tags" }, ...p.tags.slice(0, 6).map((t) => el("li", { textContent: t }))),
    el("div", { className: "links" }, link(p.code, "View code"), link(p.demo, "Live demo"))
  );
  node.dataset.tab = p.tags[0] || "Project";
  node.style.animationDelay = `${i * 60}ms`;
  return node;
}

/* ---------- home: the typed code window ---------- */
function typeCode() {
  const known = Object.values(S.skills);
  const q = (s) => [JSON.stringify(s), "s"];
  const list = (a) => [["["], ...a.slice(0, 3).flatMap((s, i) => (i ? [[", "], q(s)] : [q(s)])), ["]"]];
  const parts = [["const ", "k"], ["me = {\n  name: "], q(S.name), [",\n  role: "], q(S.role),
    [",\n  loves: "], ...list(known[0] || []), [",\n  learning: "], ...list(known[known.length - 1] || []),
    [",\n  openToWork: "], ["true", "k"], ["\n};"]];
  const spans = parts.map(([text, cls]) => ({ text, node: el("span", { className: cls || "" }) }));
  $("code").append(...spans.map((s) => s.node));
  if (calm) return spans.forEach((s) => (s.node.textContent = s.text));
  let part = 0, char = 0;
  (function tick() {
    if (part >= spans.length) return;
    const s = spans[part];
    s.node.textContent = s.text.slice(0, ++char);
    if (char >= s.text.length) { part++; char = 0; }
    setTimeout(tick, 24);
  })();
}

/* ---------- page content ---------- */
if (page === "home") {
  typeCode();
  loadProjects().then(({ list, note }) => {
    $("latest").append(...list.slice(0, 3).map(card));
    $("note").textContent = note;
  });
}

if (page === "projects") {
  loadProjects().then(({ list, note }) => {
    const count = {};
    list.forEach((p) => p.tags.forEach((t) => (count[t] = (count[t] || 0) + 1)));
    const tags = Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, 10);
    const wanted = new URLSearchParams(location.search).get("tag");
    if (wanted && !tags.some((t) => same(t, wanted))) tags.push(wanted);
    let active = tags.find((t) => wanted && same(t, wanted)) || "All";
    const buttons = ["All", ...tags].map((t) => {
      const b = el("button", { type: "button", className: "chip", textContent: t });
      b.addEventListener("click", () => { active = t; draw(); });
      return b;
    });
    function draw() {
      buttons.forEach((b) => b.setAttribute("aria-pressed", b.textContent === active));
      $("all").replaceChildren(...list.filter((p) => active === "All" || has(p, active)).map(card));
    }
    if (list.length) $("filters").append(...buttons);
    draw();
    $("note").textContent = note;
  });
}

if (page === "skills") {
  loadProjects().then(({ list }) => {
    $("skills").append(...Object.entries(S.skills).map(([title, skills]) =>
      el("section", { className: "group" },
        el("h2", { textContent: title }),
        el("div", {}, ...skills.map((s) => {
          const n = list.filter((p) => has(p, s)).length;
          return n
            ? el("a", { className: "chip", href: `projects.html?tag=${encodeURIComponent(s)}`, title: `${n} project(s) using ${s}` }, s, el("b", { textContent: n }))
            : el("span", { className: "chip", textContent: s });
        }))
      )));
  });
}

if (page === "contact") {
  const items = [el("a", { className: "btn", href: `mailto:${S.email}`, textContent: "Email me" })];
  const copy = el("button", { type: "button", className: "btn ghost", textContent: "Copy email address" });
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(S.email); $("copied").textContent = "Email address copied."; }
    catch { $("copied").textContent = `Copy it from here: ${S.email}`; }
  });
  items.push(copy);
  if (S.github) items.push(el("a", { className: "btn ghost", href: `https://github.com/${encodeURIComponent(S.github)}`, textContent: "GitHub" }));
  if (web(S.linkedin)) items.push(el("a", { className: "btn ghost", href: S.linkedin, textContent: "LinkedIn" }));
  $("contact").append(...items);
}

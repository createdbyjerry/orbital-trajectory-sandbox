/**
 * Design system entry, for design-system/index.html and design-system/tokens.html.
 * Reads tokens/tokens.json (the same file that builds assets/css/tokens.css), so neither page can drift
 * from the source:
 *   index.html   one section per token group, with a preview for each token
 *   tokens.html  one table per group plus the media overrides, click a name to copy var(--name)
 * Needs http(s): browsers block fetch() on file://, so run `npm start`.
 */

const TOKENS_URL = "../tokens/tokens.json";
const REF = /\{([a-z0-9-]+)\}/g;
const $ = (id) => document.getElementById(id);

/** Tiny element builder: h("div", { class: "x" }, child, "text") */
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  for (const c of children.flat()) if (c != null) el.append(c);
  return el;
}

/** Flatten groups into one list; each token keeps its raw value and its fully resolved value. */
function flatten(source) {
  const list = [];
  for (const g of source.groups) for (const [name, t] of Object.entries(g.tokens)) list.push({ name, cssVar: `--${name}`, group: g, ...t });
  const byName = new Map(list.map((t) => [t.name, t]));
  const resolve = (v, depth = 0) => (depth > 12 ? v : v.replace(REF, (_, r) => resolve(byName.get(r)?.value ?? `{${r}}`, depth + 1)));
  for (const t of list) t.resolved = resolve(t.value);
  return list;
}

/* ---------- copy to clipboard ---------- */
let toastTimer;
async function copy(text) {
  const toast = $("dsToast");
  try {
    await navigator.clipboard.writeText(text);
    toast.textContent = `Copied ${text}`;
  } catch {
    toast.textContent = `Copy ${text} by hand: the clipboard isn't available here`;
  }
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 1600);
}
const nameButton = (t) => {
  const b = h("button", { type: "button", class: "ds-name", title: `Copy var(${t.cssVar})` }, t.cssVar);
  b.addEventListener("click", () => copy(`var(${t.cssVar})`));
  return b;
};
const shownValue = (t) => (t.resolved === t.value ? t.value : `${t.resolved}  ←  ${t.value.replace(REF, "--$1")}`);

/* ---------- previews (index.html). Styles are set from JS because the values are data. ---------- */
const isRgbList = (t) => /^\d+, \d+, \d+$/.test(t.resolved);
function preview(t) {
  const v = `var(${t.cssVar})`;
  const el = (cls, text) => h("div", { class: cls }, text);
  if (t.type === "color") {
    const chip = el("ds-chip"), fill = h("span");
    fill.style.background = isRgbList(t) ? `rgb(${v})` : v;
    chip.append(fill);
    return chip;
  }
  if (t.type === "font-family") { const s = el("ds-specimen", "Orbital Trajectory Sandbox 0123456789"); s.style.fontFamily = v; return s; }
  if (t.type === "font-size") { const s = el("ds-specimen", "Periapsis altitude 408 km"); s.style.fontSize = v; return s; }
  if (t.type === "font-weight") { const s = el("ds-specimen", "Telemetry"); s.style.fontWeight = v; return s; }
  if (t.name.startsWith("lh-")) { const s = el("ds-specimen ds-specimen-para", "Semimajor axis and eccentricity set the ellipse's size and shape."); s.style.lineHeight = v; return s; }
  if (t.name.startsWith("ls-")) { const s = el("ds-specimen ds-specimen-caps", "Orbital elements"); s.style.letterSpacing = v; return s; }
  if (t.group.id === "spacing" && /^space-\d+$/.test(t.name)) { const b = el("ds-bar"); b.style.width = v; return b; }
  if (t.name.startsWith("radius-")) { const r = el("ds-radius"); r.style.borderRadius = v; return r; }
  if (t.name.startsWith("shadow-")) { const s = el("ds-shadow"); s.style.boxShadow = v; return s; }
  if (t.name === "blur-panel") { const s = el("ds-blur", "Glass"); s.style.backdropFilter = v; return s; }
  return null;
}

function renderGroups(tokens, source) {
  const box = $("tokenGroups");
  for (const g of source.groups) {
    const list = tokens.filter((t) => t.group === g);
    const id = `group-${g.id}`;
    const rows = list.map((t) => {
      const p = preview(t);
      return h("div", { class: `ds-token${t.type === "color" ? " ds-token-color" : ""}` },
        p ? h("div", { class: "ds-preview" }, p) : null,
        h("div", { class: "ds-meta" },
          nameButton(t),
          h("span", { class: "ds-value" }, shownValue(t)),
          t.description ? h("span", { class: "ds-token-desc" }, t.description) : null));
    });
    const colors = list.every((t) => t.type === "color");
    box.append(h("section", { class: "ds-section", "aria-labelledby": id },
      h("h2", { id }, `${g.title} · ${list.length}`),
      h("div", { class: colors ? "ds-swatches" : "ds-rows" }, rows)));
  }
  box.append(mediaSection(source));
}

function mediaSection(source) {
  const media = source.media ?? [];
  return h("section", { class: "ds-section", "aria-labelledby": "group-media" },
    h("h2", { id: "group-media" }, `Media overrides · ${media.length}`),
    h("p", { class: "ds-desc" }, "Tokens that change under a media query. tokens.css writes each block as an @media rule on :root."),
    h("div", { class: "ds-table-wrap" }, h("table", { class: "ds-table" },
      h("thead", {}, h("tr", {}, h("th", {}, "Query"), h("th", {}, "Token"), h("th", {}, "Value"))),
      h("tbody", {}, media.flatMap((m) => Object.entries(m.tokens).map(([name, t]) =>
        h("tr", {}, h("td", {}, h("code", {}, `@media ${m.query}`)), h("td", {}, h("code", {}, `--${name}`)), h("td", {}, t.value.replace(REF, "var(--$1)")))))))));
}

/* ---------- tables (tokens.html) ---------- */
function renderTables(tokens, source) {
  const box = $("tokenTables");
  for (const g of source.groups) {
    const id = `group-${g.id}`;
    const list = tokens.filter((t) => t.group === g);
    box.append(h("section", { class: "ds-section", "aria-labelledby": id },
      h("h2", { id }, `${g.title} · ${list.length}`),
      h("div", { class: "ds-table-wrap" }, h("table", { class: "ds-table" },
        h("thead", {}, h("tr", {}, h("th", {}, "Token"), h("th", {}, "Type"), h("th", {}, "Value"), h("th", {}, "Description"))),
        h("tbody", {}, list.map((t) => h("tr", {},
          h("td", {}, nameButton(t)), h("td", {}, t.type), h("td", { class: "ds-value" }, shownValue(t)), h("td", {}, t.description ?? ""))))))));
  }
  box.append(mediaSection(source));
}

/* ---------- live values in the hand-written copy, and the demo slider ---------- */
const css = getComputedStyle(document.documentElement);
for (const el of document.querySelectorAll("[data-token]")) {
  const value = css.getPropertyValue(el.dataset.token).trim();
  if (value) el.textContent = value;
}
const demo = $("demoEcc");
if (demo) demo.addEventListener("input", () => { $("demoEccVal").textContent = Number(demo.value).toFixed(2); });

try {
  const res = await fetch(TOKENS_URL, { cache: "no-cache" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const source = await res.json();
  const tokens = flatten(source);
  if ($("tokenGroups")) renderGroups(tokens, source);
  if ($("tokenTables")) renderTables(tokens, source);
  $("tokenStatus").textContent = `${tokens.length} tokens in ${source.groups.length} groups, read live from tokens/tokens.json.`;
} catch (e) {
  console.error(e);
  const status = $("tokenStatus");
  status.classList.add("is-error");
  status.textContent = `Couldn't load tokens.json (${e.message}). If you opened this file directly, serve the folder instead: run "npm start" and open http://localhost:8080/design-system/.`;
}

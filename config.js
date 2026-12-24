/* =====================================================================
   CONDOLENCE CARD: SHARED SETTINGS (used by index.html and admin.html)

   1) Connection: paste your Supabase Project URL and anon public key.
      The anon key is meant to be public. NEVER put the service_role key here.
   2) Card details: the values below are DEFAULTS / PLACEHOLDERS.
      The owner fills in the real details on admin.html, and those
      override these. Blank fields fall back to these defaults.

   Text fields may use these tokens, filled in automatically:
     {deceased_name} {relationship} {recipient_name} {group_name}
     {dates} {sign_by} {link}  and  {he_she} {him_her} {his_her}
   ===================================================================== */

export const CONFIG = {
  supabaseUrl:     "https://zuzjovrcmoiqtgjxmaer.supabase.co",
  supabaseAnonKey: "sb_publishable_1d2IZ8xmL5ms_tVE93Gp2Q_E0OR0j5f",

  // --- People ---
  deceased_name:  "[Full name of the person who passed]",
  relationship:   "[relationship, e.g. mother]",
  recipient_name: "[Colleague's name]",
  pronoun:        "he",                       // "he", "she" or "they"
  group_name:     "[Group name, e.g. Your colleagues at NYC Transit]",

  // --- Cover ---
  dates:          "[Year of birth – Year of passing]",
  show_dates:     true,
  photo_url:      "",                         // blank = laurel emblem with initials
  show_photo:     true,
  relation:       "Beloved {relationship} of {recipient_name}",
  verse:          "Those we love never truly leave us. They live on in every kindness they showed and every heart they touched.",
  verse_source:   "",

  // --- Messages ---
  tribute:        "We were deeply saddened to hear of the passing of your {relationship}. You are a valued member of our team, and we want you to know that you and your family are in our thoughts. Please take all the time you need. We are here for you. The messages below come from all of us, with heartfelt sympathy.",
  sign_by:        "[Sign-by date, e.g. Friday, December 26]",
  whatsapp_post:  "Dear colleagues,\nAs many of you know, our colleague {recipient_name} recently lost {his_her} {relationship}, {deceased_name}. As a team, we've put together a condolence card to let {him_her} and the family know we're thinking of them.\nPlease tap the link, write a short message, and add your name: {link}\nKindly sign by {sign_by}. Thank you. 🙏",

  palette:        "navy"   // ivory, sage, lavender, rose, sky, navy, burgundy, charcoal
};

/* ---------------- Below here: no need to edit ---------------- */

export const PALETTES = {
  ivory:    { name: "Ivory & Gold",      paper: "#faf6ee", accent: "#a9894e" },
  sage:     { name: "Sage & Cream",      paper: "#f3f5ef", accent: "#6f8560" },
  lavender: { name: "Lavender",          paper: "#f6f2f7", accent: "#83699a" },
  rose:     { name: "Dusty Rose",        paper: "#fbf3f1", accent: "#a8736b" },
  sky:      { name: "Soft Blue",         paper: "#f4f7fb", accent: "#476a90" },
  navy:     { name: "Navy & Gold",       paper: "#18223a", accent: "#d2b97f" },
  burgundy: { name: "Burgundy",          paper: "#3a1d24", accent: "#d8b27a" },
  charcoal: { name: "Charcoal & Silver", paper: "#232323", accent: "#c9c3b8" }
};

export const SETTING_FIELDS = [
  "deceased_name", "relationship", "recipient_name", "pronoun", "group_name",
  "dates", "show_dates", "photo_url", "show_photo", "relation", "verse", "verse_source",
  "tribute", "sign_by", "whatsapp_post", "palette"
];

export const isConfigured = () =>
  !CONFIG.supabaseUrl.includes("YOUR-PROJECT") && !CONFIG.supabaseAnonKey.includes("YOUR-ANON");

export const isPalette = k => typeof k === "string" && Object.hasOwn(PALETTES, k);

/** Merge saved settings over the defaults and fill in the {tokens}. */
export function buildSettings(saved, link) {
  const S = { ...CONFIG };
  for (const [k, v] of Object.entries(saved || {})) {
    if (!SETTING_FIELDS.includes(k)) continue;
    if (v !== null && v !== undefined && !(typeof v === "string" && v.trim() === "")) S[k] = v;
  }
  const P = { he: ["he", "him", "his"], she: ["she", "her", "her"], they: ["they", "them", "their"] }
    [String(S.pronoun).toLowerCase()] || ["they", "them", "their"];
  const tok = {
    deceased_name: S.deceased_name, relationship: S.relationship, recipient_name: S.recipient_name,
    group_name: S.group_name, dates: S.dates, sign_by: S.sign_by,
    link, he_she: P[0], him_her: P[1], his_her: P[2]
  };
  const fill = t => String(t ?? "").replace(/\{(\w+)\}/g, (m, k) => (Object.hasOwn(tok, k) ? String(tok[k] ?? "") : m));
  for (const k of ["relation", "tribute", "verse", "verse_source", "whatsapp_post", "group_name", "sign_by"]) S[k] = fill(S[k]);
  S.whatsapp_post = S.whatsapp_post.replace(/\\n/g, "\n");
  if (!isPalette(S.palette)) S.palette = "navy";
  return S;
}

/** The public card's address (folder of the current page). */
export const cardLink = () => new URL("./", location.href).href;

/** Initials for the emblem: "Mrs. Hawa Kamara" -> "HK". Placeholders give "". */
export function initials(name) {
  const n = String(name || "").trim();
  if (!n || n.startsWith("[")) return "";
  const skip = /^(mr|mrs|ms|miss|dr|rev|pastor|prof|sir|madam|alhaji|alhaja|hajia|hajja|pa|mama|late|the)\.?$/i;
  const words = n.split(/\s+/).filter(w => !skip.test(w));
  if (!words.length) return "";
  const first = words[0][0], last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/** Draw the laurel-wreath emblem (SVG) into `svg`, using the page's accent color. */
export function drawEmblem(svg, name) {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  svg.replaceChildren();
  svg.setAttribute("viewBox", "0 0 200 240");
  const cx = 100, cy = 118, r = 70;
  const g = el("g", { fill: "none", stroke: "currentColor" });
  const pt = (deg, rad) => [cx + rad * Math.cos(deg * Math.PI / 180), cy + rad * Math.sin(deg * Math.PI / 180)];
  for (const side of [1, -1]) {                     // right branch, then the mirrored left branch
    const mx = x => (side === 1 ? x : 200 - x);
    const [sx, sy] = pt(104, r), [ex, ey] = pt(-50, r);
    g.append(el("path", { d: `M${mx(sx)},${sy} A${r},${r} 0 0,${side === 1 ? 0 : 1} ${mx(ex)},${ey}`, "stroke-width": "1.2" }));
    for (let a = 76; a >= -40; a -= 11.6) {
      for (const [off, tilt] of [[7, 35], [-7, -35]]) {
        const [x, y] = pt(a, r + off);
        let rot = a - 90 + tilt;
        if (side === -1) rot = 180 - rot;
        g.append(el("ellipse", { cx: mx(x).toFixed(1), cy: y.toFixed(1), rx: 8.5, ry: 3.3,
          transform: `rotate(${rot.toFixed(1)} ${mx(x).toFixed(1)} ${y.toFixed(1)})`,
          fill: "currentColor", "fill-opacity": "0.85", stroke: "none" }));
      }
    }
  }
  svg.append(g);
  const ini = initials(name);
  if (ini) {
    const t = el("text", { x: "100", y: "136", "text-anchor": "middle", fill: "currentColor",
      "font-family": "'Pinyon Script', cursive", "font-size": ini.length > 1 ? "50" : "60" });
    t.textContent = ini;
    svg.append(t);
  } else {
    svg.append(el("path", { d: "M100,100 L106,116 L100,132 L94,116 Z", fill: "currentColor" }));
  }
}

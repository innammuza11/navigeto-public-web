/*
 * Renders the Christmas / New Year artwork used by src/app/festive.css:
 *   public/festive/garland.webp    tileable fir garland with glass baubles
 *   public/festive/lights-a.webp   warm fairy lights (first half)
 *   public/festive/lights-b.webp   warm fairy lights (second half)
 *   public/festive/sprig.webp      fir branch with three hanging baubles
 *
 * Everything is drawn procedurally (seeded, so re-running gives the same
 * files) and baked to WebP with sharp, which ships with Next.js.
 * Run: node scripts/festive-art.mjs [previewDir]
 */
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "public", "festive");
const PREVIEW = process.argv[2];
mkdirSync(OUT, { recursive: true });

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => n.toFixed(1);
const pick = (rand, list) => list[Math.floor(rand() * list.length)];

const DARK = ["#0b3320", "#0f3d26", "#13482c", "#0d3a2a"];
const MID = ["#1c6238", "#22703f", "#2a7d47", "#1f6a44"];
const LIGHT = ["#4f9f5e", "#6bb673", "#86c98a", "#5aa978"];

/** Fir needles along a curve. point(t) → {x,y,angle}; returns three paint layers. */
function needles(rand, point, steps, { length = 1, taper = 0, sweep = 1 } = {}) {
  const layers = { dark: [], mid: [], light: [] };
  const add = (layer, colours, p, len, width, opacity) => {
    const side = rand() < 0.5 ? -1 : 1;
    const spread = (22 + rand() * 52) * Math.PI / 180;
    const angle = p.angle + side * spread * sweep;
    const jitter = (rand() - 0.5) * 4;
    const x1 = p.x - Math.sin(p.angle) * jitter, y1 = p.y + Math.cos(p.angle) * jitter;
    const x2 = x1 + Math.cos(angle) * len, y2 = y1 + Math.sin(angle) * len;
    layers[layer].push(`<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="${pick(rand, colours)}" stroke-width="${width}" opacity="${opacity}"/>`);
  };
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, p = point(t), scale = length * (1 - taper * t);
    add("dark", DARK, p, (13 + rand() * 6) * scale, 1.5, 1);
    add("dark", DARK, p, (12 + rand() * 6) * scale, 1.4, 1);
    add("mid", MID, p, (10 + rand() * 6) * scale, 1.15, 0.95);
    add("mid", MID, p, (9 + rand() * 6) * scale, 1.1, 0.95);
    if (rand() < 0.55) add("light", LIGHT, p, (6 + rand() * 5) * scale, 0.8, 0.9);
  }
  return layers;
}

const PALETTE = {
  red: ["#ff8fa0", "#d7193f", "#6d0a1e"],
  gold: ["#ffe9a3", "#f0b000", "#8a5a00"],
  blue: ["#a9dcff", "#1e86c8", "#0c3f66"],
};

/** A glass bauble: off-centre radial shading, specular highlights, gold cap and thread. */
function bauble(id, cx, cy, r, tone, threadTop) {
  const [light, base, dark] = PALETTE[tone];
  return {
    defs: `<radialGradient id="b${id}" cx="34%" cy="28%" r="78%"><stop offset="0" stop-color="#fff"/><stop offset=".1" stop-color="${light}"/><stop offset=".48" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`,
    shadow: `<ellipse cx="${f(cx + r * 0.3)}" cy="${f(cy + r * 0.42)}" rx="${f(r * 0.95)}" ry="${f(r * 0.9)}" fill="#141a3a" opacity=".3"/>`,
    body: [
      `<path d="M${f(cx)} ${f(threadTop)}L${f(cx)} ${f(cy - r - r * 0.3)}" stroke="#b8891b" stroke-width="${f(Math.max(0.7, r * 0.06))}"/>`,
      `<circle cx="${f(cx)}" cy="${f(cy - r - r * 0.3)}" r="${f(r * 0.13)}" fill="none" stroke="#c9981f" stroke-width="${f(Math.max(0.6, r * 0.06))}"/>`,
      `<rect x="${f(cx - r * 0.24)}" y="${f(cy - r - r * 0.2)}" width="${f(r * 0.48)}" height="${f(r * 0.3)}" rx="${f(r * 0.06)}" fill="url(#cap)"/>`,
      `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#b${id})"/>`,
      // bounce light on the lower rim
      `<path d="M${f(cx - r * 0.2)} ${f(cy + r * 0.86)}A${f(r * 0.9)} ${f(r * 0.9)} 0 0 0 ${f(cx + r * 0.8)} ${f(cy + r * 0.34)}" fill="none" stroke="${light}" stroke-width="${f(r * 0.09)}" stroke-linecap="round" opacity=".38" filter="url(#soft)"/>`,
      // window highlight
      `<ellipse cx="${f(cx - r * 0.36)}" cy="${f(cy - r * 0.42)}" rx="${f(r * 0.26)}" ry="${f(r * 0.14)}" transform="rotate(-38 ${f(cx - r * 0.36)} ${f(cy - r * 0.42)})" fill="#fff" opacity=".85" filter="url(#soft)"/>`,
      `<circle cx="${f(cx + r * 0.18)}" cy="${f(cy - r * 0.62)}" r="${f(r * 0.06)}" fill="#fff" opacity=".8"/>`,
    ].join(""),
  };
}

const SHARED_DEFS = `<linearGradient id="cap" x1="0" x2="1"><stop offset="0" stop-color="#8a6410"/><stop offset=".35" stop-color="#fff0ae"/><stop offset=".7" stop-color="#d9a520"/><stop offset="1" stop-color="#7a560a"/></linearGradient>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".7"/></filter>
<filter id="shade" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4.5"/></filter>
<radialGradient id="glow"><stop offset="0" stop-color="#ffd778" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb93c" stop-opacity=".45"/><stop offset="1" stop-color="#ffa600" stop-opacity="0"/></radialGradient>
<radialGradient id="bulb" cx="40%" cy="35%"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff3c4"/><stop offset="1" stop-color="#ffc24a"/></radialGradient>`;

async function render(name, width, height, body, defs = "") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height * 2}" viewBox="0 0 ${width} ${height}" stroke-linecap="round"><defs>${SHARED_DEFS}${defs}</defs>${body}</svg>`;
  const image = sharp(Buffer.from(svg), { density: 144 }).resize(width * 2, height * 2);
  const info = await image.clone().webp({ quality: 80, alphaQuality: 90, effort: 6 }).toFile(join(OUT, `${name}.webp`));
  if (PREVIEW) await image.clone().flatten({ background: "#fbfcff" }).png().toFile(join(PREVIEW, `${name}.png`));
  console.log(`${name}.webp ${width * 2}x${height * 2} ${(info.size / 1024).toFixed(1)} kB`);
}

/* ---- Garland tile (repeats horizontally) ------------------------------ */
const W = 480, H = 76;
const swagY = (x) => 6 + 25 * (1 - (2 * x / W - 1) ** 2);
const swag = (t) => {
  const x = t * W, slope = -25 * 2 * (2 * x / W - 1) * (2 / W);
  return { x, y: swagY(x), angle: Math.atan(slope) };
};
// Draw the content three times so needles and glows wrap cleanly across the tile seam.
const wrap = (content) => [-W, 0, W].map((dx) => `<g transform="translate(${dx} 0)">${content}</g>`).join("");

{
  const rand = rng(20261225);
  const layers = needles(rand, swag, 520);
  let line = "";
  for (let x = 0; x <= W; x += 8) line += `${x ? "L" : "M"}${x} ${f(swagY(x))}`;
  const baubles = [
    bauble(1, W * 0.5, 56, 9.5, "red", swagY(W * 0.5) + 4),
    bauble(2, W * 0.24, 44.5, 6.6, "blue", swagY(W * 0.24) + 4),
    bauble(3, W * 0.76, 44.5, 6.6, "gold", swagY(W * 0.76) + 4),
    bauble(4, W * 0.02, 27, 5.6, "gold", 8),
  ];
  const body =
    wrap(`<path d="${line}" fill="none" stroke="#16224a" stroke-width="17" opacity=".2" transform="translate(0 8)" filter="url(#shade)"/>`) +
    wrap(`<path d="${line}" fill="none" stroke="#3a2a18" stroke-width="2.4"/>`) +
    wrap(layers.dark.join("")) + wrap(layers.mid.join("")) +
    wrap(`<g filter="url(#shade)" opacity=".8">${baubles.map((b) => b.shadow).join("")}</g>`) +
    wrap(baubles.map((b) => b.body).join("")) +
    wrap(layers.light.join(""));
  await render("garland", W, H, body, baubles.map((b) => b.defs).join(""));

  // Fairy lights nestled in the needles, split into two sets that twinkle out of phase.
  const lightRand = rng(77);
  const sets = [[], []];
  let index = 0;
  for (let x = 22; x < W - 10; x += 38) {
    const px = x + (lightRand() - 0.5) * 10, py = swagY(px) + (lightRand() - 0.5) * 10;
    sets[index++ % 2].push(`<circle cx="${f(px)}" cy="${f(py)}" r="13" fill="url(#glow)"/><ellipse cx="${f(px)}" cy="${f(py)}" rx="2.3" ry="3" fill="url(#bulb)"/>`);
  }
  await render("lights-a", W, H, wrap(sets[0].join("")));
  await render("lights-b", W, H, wrap(sets[1].join("")));
}

/* ---- Fir sprig with hanging baubles (homepage card) ------------------- */
{
  const SW = 300, SH = 236;
  const rand = rng(1225);
  const quad = (p0, p1, p2) => (t) => {
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
    const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    return { x, y, angle: Math.atan2(dy, dx) };
  };
  const branches = [
    quad([312, -8], [220, 26], [86, 44]),
    quad([306, -2], [252, 62], [186, 118]),
    quad([314, 6], [292, 66], [266, 128]),
    quad([250, 12], [200, 6], [150, 14]),
  ];
  const stems = [[312, -8, 220, 26, 86, 44], [306, -2, 252, 62, 186, 118], [314, 6, 292, 66, 266, 128], [250, 12, 200, 6, 150, 14]]
    .map(([a, b, c, d, e, g]) => `<path d="M${a} ${b}Q${c} ${d} ${e} ${g}" fill="none" stroke="#3a2a18" stroke-width="2.6"/>`).join("");
  const layers = { dark: [], mid: [], light: [] };
  branches.forEach((branch, i) => {
    const part = needles(rand, branch, i === 0 ? 210 : i === 3 ? 90 : 150, { length: 1.15, taper: 0.45 });
    for (const key of Object.keys(layers)) layers[key].push(...part[key]);
  });
  const a = branches[0](0.78), b = branches[1](0.97), c = branches[0](0.42);
  const baubles = [
    bauble(11, c.x, 96, 15, "gold", c.y),
    bauble(12, a.x, 112, 21, "blue", a.y),
    bauble(13, b.x + 2, 180, 27, "red", b.y),
  ];
  const body =
    `<g filter="url(#shade)" opacity=".16" transform="translate(4 9)">${stems.replaceAll('stroke-width="2.6"', 'stroke-width="16"').replaceAll("#3a2a18", "#16224a")}</g>` +
    stems + layers.dark.join("") + layers.mid.join("") +
    `<g filter="url(#shade)" opacity=".75">${baubles.map((x) => x.shadow).join("")}</g>` +
    baubles.map((x) => x.body).join("") + layers.light.join("");
  await render("sprig", SW, SH, body, baubles.map((x) => x.defs).join(""));
}

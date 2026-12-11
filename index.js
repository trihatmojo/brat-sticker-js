import sharp from 'sharp';

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export function estimateTextWidthPx(str, fontSize) {
  let u = 0;
  for (const ch of String(str || '')) {
    if ('WM@%mw'.includes(ch)) u += 0.86;
    else if ("ilI1tfr.,!'`:;| ".includes(ch)) u += 0.36;
    else if (ch >= 'A' && ch <= 'Z') u += 0.72;
    else u += 0.63;
  }
  return u * fontSize;
}

export function wrapTextByPx(text, fontSize, maxWidthPx, maxLines = 8) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return ['...'];
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (estimateTextWidthPx(w, fontSize) > maxWidthPx) return null;
    const cand = cur ? `${cur} ${w}` : w;
    if (estimateTextWidthPx(cand, fontSize) <= maxWidthPx) cur = cand;
    else { if (cur) lines.push(cur); cur = w; if (lines.length >= maxLines) return null; }
  }
  if (cur) lines.push(cur);
  return lines.length <= maxLines ? lines : null;
}

export function fitTextLayout(text, { maxWidth = 404, maxHeight = 420, maxFontSize = 82, minFontSize = 24, lineHeightRatio = 1.15, maxLines = 8 } = {}) {
  const clean = String(text || '...').trim();
  for (let fsPx = maxFontSize; fsPx >= minFontSize; fsPx -= 2) {
    const lines = wrapTextByPx(clean, fsPx, maxWidth, maxLines);
    if (!lines) continue;
    const lh = Math.round(fsPx * lineHeightRatio);
    if (lines.length * lh <= maxHeight) return { fontSize: fsPx, lineHeight: lh, lines };
  }
  const maxC = Math.max(8, Math.floor(maxWidth / (minFontSize * 0.65)));
  const lines = [];
  let buf = clean;
  while (buf.length && lines.length < maxLines) { lines.push(buf.slice(0, maxC)); buf = buf.slice(maxC).trim(); }
  return { fontSize: minFontSize, lineHeight: Math.round(minFontSize * lineHeightRatio), lines: lines.length ? lines : ['...'] };
}

function buildBratSvg(lines, fsPx, lh, bg = '#ffffff', fg = '#000000') {
  const sy = Math.round((512 - lines.length * lh) / 2 + fsPx * 0.82);
  const t = lines.map((l, i) => `<text x="256" y="${sy + i * lh}" text-anchor="middle" fill="${fg}" font-size="${fsPx}" font-weight="700" letter-spacing="-1" font-family="Arial, Helvetica, DejaVu Sans, sans-serif">${esc(l)}</text>`).join('');
  return `<svg width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="26" fill="${bg}"/>${t}</svg>`;
}

export async function createBratSticker(text, { background = '#ffffff', color = '#000000', blur = 0.35, quality = 86 } = {}) {
  const clean = String(text || 'halo').trim().toLowerCase().slice(0, 160);
  const lay = fitTextLayout(clean);
  const svg = buildBratSvg(lay.lines, lay.fontSize, lay.lineHeight, background, color);
  let p = sharp(Buffer.from(svg)).resize(512, 512);
  if (blur > 0) p = p.blur(blur);
  return p.webp({ quality }).toBuffer();
}

export async function createAnimatedBratSticker(text, { background = '#ffffff', color = '#000000', wordDelayMs = 420, finalDelayMs = 1800, blur = 0.35, quality = 76 } = {}) {
  const words = String(text || 'halo').trim().toLowerCase().slice(0, 140).split(/\s+/).filter(Boolean).slice(0, 12);
  if (!words.length) words.push('halo');
  const fullLay = fitTextLayout(words.join(' '));
  const steps = words.length === 1
    ? Array.from({ length: Math.min(6, words[0].length) }, (_, i) => words[0].slice(0, Math.ceil(((i + 1) * words[0].length) / Math.min(6, words[0].length))))
    : words.map((_, i) => words.slice(0, i + 1).join(' '));
  const frames = [];
  const delays = [];
  for (let i = 0; i < steps.length; i++) {
    const lines = wrapTextByPx(steps[i], fullLay.fontSize, 404, 8) || [steps[i]];
    frames.push(await sharp(Buffer.from(buildBratSvg(lines, fullLay.fontSize, fullLay.lineHeight, background, color))).resize(512, 512).blur(blur).ensureAlpha().raw().toBuffer());
    delays.push(i === steps.length - 1 ? finalDelayMs : wordDelayMs);
  }
  return sharp(Buffer.concat(frames), {
    raw: { width: 512, height: 512 * frames.length, channels: 4, pages: frames.length, pageHeight: 512 }
  }).webp({ quality, effort: 4, loop: 0, delay: delays }).toBuffer();
}

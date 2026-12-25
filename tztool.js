/* 🕒 Store time → Thai time. Address (typed or screenshot) → time zone → convert. Uses the browser's own time-zone data (daylight saving included). */
import { ocrText } from './tableqr.js';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TH = 'Asia/Bangkok';
const AU = { NSW: 'Australia/Sydney', ACT: 'Australia/Sydney', VIC: 'Australia/Melbourne', QLD: 'Australia/Brisbane', SA: 'Australia/Adelaide', WA: 'Australia/Perth', TAS: 'Australia/Hobart', NT: 'Australia/Darwin' };
const AUN = { 'NEW SOUTH WALES': 'NSW', 'VICTORIA': 'VIC', 'QUEENSLAND': 'QLD', 'SOUTH AUSTRALIA': 'SA', 'WESTERN AUSTRALIA': 'WA', 'TASMANIA': 'TAS', 'NORTHERN TERRITORY': 'NT', 'AUSTRALIAN CAPITAL TERRITORY': 'ACT' };
const US = { AL: 'America/Chicago', AK: 'America/Anchorage', AZ: 'America/Phoenix', AR: 'America/Chicago', CA: 'America/Los_Angeles', CO: 'America/Denver', CT: 'America/New_York', DE: 'America/New_York', DC: 'America/New_York', FL: 'America/New_York', GA: 'America/New_York', HI: 'Pacific/Honolulu', ID: 'America/Boise', IL: 'America/Chicago', IN: 'America/Indiana/Indianapolis', IA: 'America/Chicago', KS: 'America/Chicago', KY: 'America/New_York', LA: 'America/Chicago', ME: 'America/New_York', MD: 'America/New_York', MA: 'America/New_York', MI: 'America/Detroit', MN: 'America/Chicago', MS: 'America/Chicago', MO: 'America/Chicago', MT: 'America/Denver', NE: 'America/Chicago', NV: 'America/Los_Angeles', NH: 'America/New_York', NJ: 'America/New_York', NM: 'America/Denver', NY: 'America/New_York', NC: 'America/New_York', ND: 'America/Chicago', OH: 'America/New_York', OK: 'America/Chicago', OR: 'America/Los_Angeles', PA: 'America/New_York', RI: 'America/New_York', SC: 'America/New_York', SD: 'America/Chicago', TN: 'America/Chicago', TX: 'America/Chicago', UT: 'America/Denver', VT: 'America/New_York', VA: 'America/New_York', WA: 'America/Los_Angeles', WV: 'America/New_York', WI: 'America/Chicago', WY: 'America/Denver' };
const ZL = { 'Australia/Sydney': 'Sydney · NSW / ACT', 'Australia/Melbourne': 'Melbourne · VIC', 'Australia/Brisbane': 'Brisbane · QLD (ไม่มี daylight saving)', 'Australia/Adelaide': 'Adelaide · SA', 'Australia/Perth': 'Perth · WA', 'Australia/Hobart': 'Hobart · TAS', 'Australia/Darwin': 'Darwin · NT', 'Pacific/Auckland': 'New Zealand', 'Europe/London': 'United Kingdom', 'America/New_York': 'US Eastern', 'America/Chicago': 'US Central', 'America/Denver': 'US Mountain', 'America/Phoenix': 'Arizona (ไม่มี daylight saving)', 'America/Los_Angeles': 'US Pacific', 'America/Anchorage': 'Alaska', 'Pacific/Honolulu': 'Hawaii', 'America/Boise': 'Idaho', 'America/Detroit': 'Michigan', 'America/Indiana/Indianapolis': 'Indiana' };
const auByPost = p => { p = +p; if (p >= 2600 && p <= 2618 || p >= 2900 && p <= 2920) return 'ACT'; if (p >= 1000 && p <= 2999) return 'NSW'; if (p >= 3000 && p <= 3999 || p >= 8000 && p <= 8999) return 'VIC'; if (p >= 4000 && p <= 4999 || p >= 9000 && p <= 9999) return 'QLD'; if (p >= 5000 && p <= 5999) return 'SA'; if (p >= 6000 && p <= 6999) return 'WA'; if (p >= 7000 && p <= 7999) return 'TAS'; if (p >= 800 && p <= 999) return 'NT'; return null; };
export function detectTz(txt) {
  const t = ' ' + String(txt || '').replace(/\s+/g, ' ') + ' ', U = t.toUpperCase();
  for (const [n, c] of Object.entries(AUN)) if (U.includes(n)) return { tz: AU[c], why: n };
  const isUS = /\bUSA\b|UNITED STATES|\b[A-Z]{2} \d{5}\b/.test(U); let m = isUS ? null : U.match(/\b(NSW|ACT|VIC|QLD|SA|WA|TAS|NT)\b[ ,]*(\d{4}\b)?/); if (m && (m[2] || /AUSTRALIA|\bAU\b/.test(U) || !/\b(USA|UNITED STATES|US)\b/.test(U))) { if (!(m[1] === 'WA' || m[1] === 'SA') || m[2] || /AUSTRALIA/.test(U)) return { tz: AU[m[1]], why: m[1] + (m[2] ? ' ' + m[2] : '') }; }
  if (/NEW ZEALAND|\bNZ\b|AUCKLAND|WELLINGTON|CHRISTCHURCH|HAMILTON \d{4}/.test(U)) return { tz: 'Pacific/Auckland', why: 'New Zealand' };
  if (/UNITED KINGDOM|\bUK\b|ENGLAND|SCOTLAND|WALES|LONDON/.test(U) || /\b[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}\b/.test(U)) return { tz: 'Europe/London', why: 'UK' };
  m = U.match(/\b([A-Z]{2})\s+\d{5}(-\d{4})?\b/); if (m && US[m[1]]) return { tz: US[m[1]], why: m[1] + ' (US)' };
  m = U.match(/,\s*([A-Z]{2})\s*(,|$| USA| UNITED)/); if (m && US[m[1]] && /USA|UNITED STATES/.test(U)) return { tz: US[m[1]], why: m[1] + ' (US)' };
  const CITY = [['SYDNEY|PARRAMATTA|NEWCASTLE|WOLLONGONG|CANBERRA', 'Australia/Sydney', 'NSW'], ['MELBOURNE|GEELONG|BALLARAT|BENDIGO', 'Australia/Melbourne', 'VIC'], ['BRISBANE|GOLD COAST|SUNSHINE COAST|CAIRNS|TOWNSVILLE|TOOWOOMBA|NOOSA', 'Australia/Brisbane', 'QLD'], ['ADELAIDE', 'Australia/Adelaide', 'SA'], ['PERTH|FREMANTLE', 'Australia/Perth', 'WA'], ['HOBART|LAUNCESTON', 'Australia/Hobart', 'TAS'], ['DARWIN', 'Australia/Darwin', 'NT']];
  for (const [re, tz, st] of CITY) if (new RegExp('\\b(' + re + ')\\b').test(U) && !/USA|UNITED STATES/.test(U)) return { tz, why: 'city · ' + st };
  if (/AUSTRALIA/.test(U)) { m = U.match(/\b(\d{4})\b/g); if (m) for (const p of m) { const c = auByPost(p); if (c) return { tz: AU[c], why: 'postcode ' + p }; } }
  return null;
}
const parts = (tz, d) => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(d).filter(x => x.type !== 'literal').map(x => [x.type, +x.value]));
const offMin = (tz, d) => { const p = parts(tz, d); return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(d.getTime() / 1000) * 1000) / 60000; };
const fromLocal = (tz, y, mo, d, h, mi) => { let g = Date.UTC(y, mo - 1, d, h, mi); for (let i = 0; i < 3; i++) g = Date.UTC(y, mo - 1, d, h, mi) - offMin(tz, new Date(g)) * 60000; return new Date(g); };
const fmt = (tz, d) => new Intl.DateTimeFormat('th-TH-u-ca-gregory', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d) + ' · ' + new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true }).format(d);
const ymd = (tz, d) => { const p = parts(tz, d); return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`; };
const parseTime = s => { s = String(s || '').trim().toLowerCase().replace(/\s+/g, ''); let m = s.match(/^(\d{1,2})(?:[:.](\d{2}))?(am|pm|น\.?)?$/); if (!m) return null; let h = +m[1], mi = +(m[2] || 0); if (m[3] === 'pm' && h < 12) h += 12; if (m[3] === 'am' && h === 12) h = 0; return h < 24 && mi < 60 ? [h, mi] : null; };
const ST = { txt: '', tz: '', why: '', time: '13:00', date: '', dir: 's2t', busy: false };
export function mountTzTool(host) {
  if (!host) return;
  let drawing = false, again = false;
  const draw = () => { if (drawing) { again = true; return; } drawing = true; try { drawNow(); } finally { drawing = false; } if (again) { again = false; setTimeout(draw, 0); } };
  const drawNow = () => {
    const tz = ST.tz; let res = '';
    if (tz) { const now = new Date(); if (!ST.date) ST.date = ymd(tz, now);
      const t = parseTime(ST.time), [y, mo, d] = ST.date.split('-').map(Number);
      if (t && y) { const from = ST.dir === 's2t' ? tz : TH, to = ST.dir === 's2t' ? TH : tz; const at = fromLocal(from, y, mo, d, t[0], t[1]); const diff = (offMin(tz, at) - offMin(TH, at)) / 60;
        res = `<div class="tzres"><div class="small muted">${ST.dir === 's2t' ? 'เวลาร้าน' : 'เวลาไทย'}: ${esc(fmt(from, at))}</div><div class="tzbig">${ST.dir === 's2t' ? '🇹🇭 เวลาไทย' : '🏪 เวลาร้าน'}: <b>${esc(fmt(to, at))}</b></div>
          <div class="small muted">ร้าน${diff >= 0 ? 'เร็วกว่า' : 'ช้ากว่า'}ไทย ${Math.abs(diff)} ชั่วโมง ในวันนั้น${tz.startsWith('Australia/Brisbane') || tz === 'America/Phoenix' ? '' : ' (รวม daylight saving แล้ว)'} · ตอนนี้ที่ร้าน ${esc(new Intl.DateTimeFormat('th-TH-u-ca-gregory', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now))} น.</div>
          <button class="btn s" data-tzcp="${esc((ST.dir === 's2t' ? 'เวลาร้าน ' + fmt(from, at) + ' = เวลาไทย ' + fmt(to, at) : 'เวลาไทย ' + fmt(from, at) + ' = เวลาร้าน ' + fmt(to, at)))}">📋 Copy</button></div>`; }
      else res = '<p class="small" style="color:#B91C1C">ใส่เวลาแบบ 13:00 · 1pm · 4:30pm</p>'; }
    host.innerHTML = `<div class="card tzt"><h2 style="margin:0 0 4px">🕒 เวลาร้าน → เวลาไทย <small>ใส่ที่อยู่ร้าน หรือวาง screenshot (Google Maps / Google Business) แล้วบอกเวลาไทยให้</small></h2>
      <div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-start">
        <div style="flex:2;min-width:260px"><textarea id="tzad" rows="3" placeholder="พิมพ์ / วางที่อยู่ เช่น 3/7 Potter St, Waterloo NSW 2017, Australia — หรือกด ⌘V วางรูป screenshot ที่เห็นที่อยู่">${esc(ST.txt)}</textarea>
          <label class="btn s" style="margin-top:4px">🖼 เลือกรูป screenshot<input type="file" id="tzimg" accept="image/*" hidden></label> <span class="small muted">${ST.busy ? '⏳ กำลังอ่านที่อยู่จากรูป…' : 'รูปอ่านในเครื่องนี้ ไม่อัปโหลด'}</span></div>
        <div style="flex:1;min-width:220px">${tz ? `<div style="color:#15803D;font-weight:600">✓ ร้านอยู่เขตเวลา ${esc(ZL[tz] || tz)}</div><div class="small muted">หาเจอจาก ${esc(ST.why)}</div>` : (ST.txt ? '<div class="small" style="color:#B91C1C">หาเขตเวลาจากที่อยู่นี้ไม่เจอ — ใส่ที่อยู่เต็มที่มีรัฐ / postcode หรือชื่อเมือง เช่น “Waterloo NSW 2017”</div>' : '<div class="small muted">ระบบหาเขตเวลาให้เองจากรัฐ / postcode / เมือง</div>')}</div></div>
      <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px">
        <select id="tzdir"><option value="s2t" ${ST.dir === 's2t' ? 'selected' : ''}>เวลาร้าน → เวลาไทย</option><option value="t2s" ${ST.dir === 't2s' ? 'selected' : ''}>เวลาไทย → เวลาร้าน</option></select>
        ${(() => { const [h24, mm] = (ST.time || '13:00').split(':').map(Number), ap = h24 >= 12 ? 'PM' : 'AM', h12 = h24 % 12 || 12, m5 = Math.round((mm || 0) / 5) * 5 % 60;
          return `<select id="tzh" style="width:auto;display:inline-block">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(h => `<option value="${h}" ${h === h12 ? 'selected' : ''}>${h}</option>`).join('')}</select> :
          <select id="tzm" style="width:auto;display:inline-block">${Array.from({ length: 12 }, (_, i) => i * 5).map(m => `<option value="${m}" ${m === m5 ? 'selected' : ''}>${String(m).padStart(2, '0')}</option>`).join('')}</select>
          <select id="tzap" style="width:auto;display:inline-block"><option ${ap === 'AM' ? 'selected' : ''}>AM</option><option ${ap === 'PM' ? 'selected' : ''}>PM</option></select>`; })()}
        <input type="date" id="tzdate" value="${esc(ST.date || ymd(ST.tz || Intl.DateTimeFormat().resolvedOptions().timeZone, new Date()))}" title="ไม่เลือก = วันนี้">
        </div>
      ${res}</div>`;
    const g = s => host.querySelector(s);
    const setTxt = v => { ST.txt = v; const r = detectTz(v); if (r) { ST.tz = r.tz; ST.why = r.why; } else { ST.tz = ''; ST.why = ''; } draw(); };
    g('#tzad').onchange = e => setTxt(e.target.value);
    g('#tzad').onpaste = e => { const f = [...(e.clipboardData || {}).items || []].find(i => i.kind === 'file'); if (f) { e.preventDefault(); e.stopPropagation(); readImg(f.getAsFile()); } else setTimeout(() => setTxt(g('#tzad').value), 0); };
    g('#tzimg').onchange = e => { const f = e.target.files[0]; if (f) readImg(f); };
    g('#tzdir').onchange = e => { ST.dir = e.target.value; draw(); };
    g('#tzdate').onchange = e => { ST.date = e.target.value; draw(); };
    const setT = () => { const h = +g('#tzh').value, m = +g('#tzm').value, pm = g('#tzap').value === 'PM'; ST.time = ((h % 12) + (pm ? 12 : 0)) + ':' + String(m).padStart(2, '0'); draw(); };
    ['#tzh', '#tzm', '#tzap'].forEach(k => g(k).onchange = setT);
    host.querySelectorAll('[data-tzcp]').forEach(b => b.onclick = () => navigator.clipboard.writeText(b.dataset.tzcp).then(() => { b.textContent = '✓ คัดลอกแล้ว'; }));
    const ad = host.querySelector('.tzt'); ad.ondragover = e => e.preventDefault(); ad.ondrop = e => { const f = [...e.dataTransfer.files].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); readImg(f); } };
  };
  const readImg = async f => { ST.busy = true; draw(); try { const t = await ocrText(f); const lines = t.split('\n').map(x => x.trim()).filter(Boolean); const hit = lines.find(l => detectTz(l)) || ''; ST.txt = hit || lines.slice(0, 6).join('\n'); const r = detectTz(hit || t); if (r) { ST.tz = r.tz; ST.why = r.why; } } catch (e) { alert(e.message || String(e)); } ST.busy = false; draw(); };
  draw();
}

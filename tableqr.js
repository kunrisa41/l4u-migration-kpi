/* 🧾 Screenshot → CSV (Food Amigo Table QR links)
   Drop / paste screenshots of Order settings › Order Methods › Table ordering › Tables.
   Text is read in the browser (Tesseract.js) — nothing is uploaded. The team checks the table, then downloads CSV. */
const TJS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
const LANG = 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int';
const ST = { rows: [], busy: false, msg: '', pad: true, files: 0 };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let tjsP = null, workerP = null, curText = null, curRun = null, curHost = null, pasteOn = false;
const loadTjs = () => tjsP || (tjsP = new Promise((ok, bad) => { if (window.Tesseract) return ok(window.Tesseract); const s = document.createElement('script'); s.src = TJS; s.onload = () => ok(window.Tesseract); s.onerror = () => { tjsP = null; bad(new Error('โหลดตัวอ่านตัวอักษรไม่ได้ (เช็กอินเทอร์เน็ต)')); }; document.head.appendChild(s); }));
const getWorker = () => workerP || (workerP = loadTjs().then(T => T.createWorker('eng', 1, { langPath: LANG })).catch(e => { workerP = null; throw e; }));
const imgOf = file => new Promise((ok, bad) => { const u = URL.createObjectURL(file); const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('เปิดรูปไม่ได้')); i.src = u; });
const scaled = (img, s) => { const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return c; };
const crop = (cv, r) => { const c = document.createElement('canvas'); c.width = Math.max(1, r.width); c.height = Math.max(1, r.height); c.getContext('2d').drawImage(cv, r.left, r.top, r.width, r.height, 0, 0, r.width, r.height); return c; };
const words = data => { const out = []; for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) for (const w of l.words || []) out.push(w); return out; };
const URLRE = /([a-z0-9][a-z0-9.\-]*\.[a-z]{2,})\/t\/([A-Za-z0-9]{3,})/i, CODERE = /\/t\/([A-Za-z0-9]{3,})/;
/* domain may be split into several words: join the words on the same line, left of the code */
const domOf = (W, u) => { const b = u.bbox, h = b.y1 - b.y0; const t = W.filter(x => x === u || (x.bbox.x1 <= b.x0 + 2 && Math.abs(x.bbox.y0 - b.y0) < h * 0.6 && x.bbox.x0 > b.x0 - h * 40)).sort((a, c) => a.bbox.x0 - c.bbox.x0).map(x => x.text).join('').replace(/[—–]/g, '-'); const m = t.match(URLRE); return m ? m[1].toLowerCase() : ''; };
/* table codes never use 0 O 1 I L (all real codes checked) → extra 1/I/L are reading noise */
const cleanCode = s => { s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); const fixed = s.length > 6 ? s.replace(/[1IL]/g, '') : s; return { code: fixed, odd: fixed !== s || /[01ILO]/.test(fixed) || fixed.length !== 6 }; };

async function readShot(file, onStep) {
  const w = await getWorker(); const img = await imgOf(file);
  await w.setParameters({ tessedit_pageseg_mode: '3' });
  onStep('อ่านรอบ 1/2'); const big = scaled(img, 2); const A = words((await w.recognize(big, {}, { blocks: true })).data);
  onStep('อ่านรอบ 2/2'); const mid = scaled(img, 1.5); const B = words((await w.recognize(mid, {}, { blocks: true })).data);
  const us = A.filter(x => CODERE.test(x.text)); const rows = [];
  await w.setParameters({ tessedit_pageseg_mode: '7' });
  for (const u of us) { const m = [null, domOf(A, u), u.text.match(CODERE)[1]], b = u.bbox, h = b.y1 - b.y0;
    /* same link in pass 2 (≈ same place) */
    const twin = B.find(x => CODERE.test(x.text) && Math.abs(x.bbox.y0 * 2 / 1.5 - b.y0) < h * 0.8);
    const c1 = cleanCode(m[2]), c2 = twin ? cleanCode(twin.text.match(CODERE)[1]) : null;
    let code = c1.code, odd = c1.odd; if (c2 && c2.code !== c1.code) { odd = true; if (c1.odd && !c2.odd) code = c2.code; }
    /* table name = the line just above the link */
    const r = { left: Math.max(0, b.x0 - 4), top: Math.max(0, b.y0 - Math.round(h * 2.6)), width: Math.min(big.width - Math.max(0, b.x0 - 4), Math.round(h * 25)), height: Math.round(h * 2.5) };
    let name = r.top >= 0 && r.width > 0 ? (await w.recognize(crop(big, r))).data.text.replace(/\s+/g, ' ').trim() : '';
    name = name.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9)]+$/g, '');
    rows.push({ name, dom: m[1], code, odd, y: b.y0 }); }
  return rows;
}
/* exact mode: text copied from the Tables page (⌘A ⌘C) — no reading of pixels, so no reading mistakes */
const NOISE = /^(on|off|copy link|download qr code|table and link|tables|add table|add a table|search tables|\d+ tables?)$/i;
function parseText(txt) { const L = String(txt || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean); const out = [];
  L.forEach((l, i) => { const m = l.match(URLRE); if (!m) return; let name = l.slice(0, l.indexOf(m[0])).replace(/https?:\/\/$/i, '').trim();
    for (let j = i - 1; !name && j >= 0 && j >= i - 4; j--) { if (URLRE.test(L[j])) break; if (!NOISE.test(L[j])) name = L[j]; }
    out.push({ name, dom: m[1].toLowerCase(), code: m[2], odd: !name, exact: true }); });
  return out; }
const padNo = (n, on) => on && /^\d$/.test(n) ? '0' + n : n;
function finalRows() {
  /* one shop = one domain: use the most common reading for every row */
  const cnt = {}; ST.rows.forEach(r => { if (r.dom) cnt[r.dom] = (cnt[r.dom] || 0) + 1; }); const dom = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || '';
  return ST.rows.map(r => ({ ...r, url: 'https://' + (r.domFix || dom) + '/t/' + r.code }));
}
function natSort() { ST.rows.sort((a, b) => { const x = parseFloat(a.name), y = parseFloat(b.name); if (!isNaN(x) && !isNaN(y) && x !== y) return x - y; return String(a.name).localeCompare(String(b.name), undefined, { numeric: true }); }); }
function fillGaps() { /* a lone number that could not be read: neighbours 3 and 5 → 4 */
  ST.rows.forEach((r, i) => { if (r.name) return; const p = ST.rows[i - 1], n = ST.rows[i + 1]; const pv = p && /^\d+$/.test(p.name) ? +p.name : null, nv = n && /^\d+$/.test(n.name) ? +n.name : null;
    if (pv != null && (nv == null || nv === pv + 2)) { r.name = String(pv + 1); r.odd = true; } else if (nv != null && pv == null) { r.name = String(nv - 1); r.odd = true; } });
}
function csv() { const q = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; return 'TableNo,URL\n' + finalRows().map(r => q(padNo(r.name, ST.pad)) + ',' + q(r.url)).join('\n') + '\n'; }

const VID = 'amigo/table-qr-csv/video.mp4';
export function mountTableQr(host, opt = {}) {
  if (!host) return;
  /* 📋 table links the LFY Recorder kept during the Food Amigo check — newest run per store */
  const recList = () => { if (!opt.recorderTables) return '';
    if (!ST.rec && !ST.recLoading) { ST.recLoading = true; opt.recorderTables().then(r => { ST.rec = r || []; }).catch(e => { ST.rec = []; ST.recErr = e.message || String(e); }).finally(() => { ST.recLoading = false; draw(); }); }
    const L = (ST.rec || []).filter(x => !ST.recQ || x.store.toLowerCase().includes(ST.recQ.toLowerCase()));
    return `<div class="tqrrec"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><b style="flex:1">📋 ดึงจาก LFY Recorder อัตโนมัติ <span class="small muted" style="font-weight:400">ร้านที่รัน Final check (Check Food Amigo) แล้วเจอโต๊ะ · ใช้ผลตรวจล่าสุดของแต่ละร้าน</span></b><input id="tqrrq" type="search" placeholder="🔎 ค้นชื่อร้าน" value="${esc(ST.recQ || '')}" style="max-width:220px"></div>
      ${!ST.rec ? '<p class="small muted">กำลังโหลด…</p>' : !ST.rec.length ? `<p class="small muted">ยังไม่มี — รัน Final check ด้วย Team Pack V18.91 ขึ้นไป แล้วรายชื่อโต๊ะจะขึ้นที่นี่เอง${ST.recErr ? ' · ' + esc(ST.recErr) : ''}</p>` :
        `<table class="tqrt"><thead><tr><th>ร้าน</th><th>ตรวจเมื่อ</th><th>โต๊ะ</th><th></th></tr></thead><tbody>${L.map((x, i) => `<tr><td><b>${esc(x.store)}</b>${x.shown && x.shown !== x.store ? `<div class="small muted">ใน Food Amigo: ${esc(x.shown)}</div>` : ''}</td><td class="small">${esc(x.at)}</td><td>${x.tables.length}</td>
          <td style="white-space:nowrap"><button class="btn s p" data-tqrx="${i}">⬇ Export CSV</button> <button class="btn s" data-tqrv="${i}">${ST.recOpen === i ? 'ซ่อน' : 'ดู'}</button></td></tr>
          ${ST.recOpen === i ? `<tr><td colspan="4" class="small">${x.tables.map(t => `${esc(padNo(t.name, ST.pad))} · <a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.url)}</a>${t.active === false ? ' <span class="muted">(ปิดอยู่)</span>' : ''}`).join('<br>')}</td></tr>` : ''}`).join('')}</tbody></table>`}</div>`; };
  /* 🍽 Dine-in switched on in the OLD system but no dine-in orders → send QR codes later */
  const dineList = () => { if (!opt.recorderDine) return '';
    if (!ST.dine && !ST.dineLoading) { ST.dineLoading = true; opt.recorderDine().then(r => { ST.dine = r || []; }).catch(() => { ST.dine = []; }).finally(() => { ST.dineLoading = false; draw(); }); }
    const L = (ST.dine || []).filter(x => x.status === 'on_not_used');
    return `<div class="tqrrec" style="background:#FFF7ED;border-color:#FDBA74"><b>🍽 Dine-in เปิดไว้ในระบบเก่า แต่ไม่มีออเดอร์ Dine-in (30 วันล่าสุด)</b> <span class="small muted">ร้านที่เคยได้ QR แต่ไม่ได้ใช้ · ไว้ส่ง QR ให้ทีหลัง · จาก Final check ด้วย V18.93 ขึ้นไป</span>
      ${!ST.dine ? '<p class="small muted">กำลังโหลด…</p>' : !L.length ? '<p class="small muted">ยังไม่มีร้านในกลุ่มนี้</p>' :
        `<table class="tqrt"><thead><tr><th>ร้าน</th><th>ตรวจเมื่อ</th><th>โต๊ะใน Food Amigo</th></tr></thead><tbody>${L.map(x => `<tr><td><b>${esc(x.store)}</b></td><td class="small">${esc(x.at)}</td><td>${x.tables || '—'}</td></tr>`).join('')}</tbody></table>
        <div class="row" style="gap:8px;margin-top:8px"><button class="btn s" data-dinecp="1">📋 Copy รายชื่อร้าน (${L.length})</button><button class="btn s" data-dinecsv="1">⬇ Export CSV</button></div>`}</div>`; };
  const recCsv = x => { const q = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; return 'TableNo,URL\n' + x.tables.map(t => q(padNo(t.name, ST.pad)) + ',' + q(t.url)).join('\n') + '\n'; };
  const draw = () => { const R = finalRows(); const odd = R.filter(r => r.odd).length;
    host.innerHTML = `<div class="card tqr"><div class="row" style="align-items:center;gap:8px"><h2 style="margin:0 0 4px;flex:1">🧾 Table QR → CSV <small>copy หน้า Tables (หรือโยน screenshot) แล้วได้ไฟล์ CSV (TableNo, URL)</small></h2>${opt.getUrls ? `<button class="btn s ${ST.vid ? 'p' : ''}" id="tqrvid">▶ วิดีโอสอน (1:19)</button>` : ''}</div>
      ${ST.vid ? '<video id="tqrv" controls playsinline style="width:100%;max-width:960px;border-radius:10px;background:#0F172A;margin:6px 0 10px"></video>' : ''}
      <p class="small muted" style="margin:0 0 6px">Food Amigo › Order settings › Order Methods › <b>Table ordering</b> › Tables · ร้านมีหลายโต๊ะให้เลื่อนแคปทีละหน้า แล้วโยนลงมาพร้อมกันได้ (โต๊ะซ้ำจะถูกรวมให้) · อ่านในเครื่องนี้ ไม่อัปโหลดรูปไปไหน</p>
      <p class="small" style="margin:0 0 10px;color:#9A3412">⚠️ ลิงก์ที่ผิดจะ<b>ไม่ขึ้น error</b> แต่จะโชว์ Table ล่าสุดที่เคยเปิดค้างไว้ — ต้องดูว่าเลข Table ตรงกับแถว และรอให้หน้าโหลดเสร็จก่อน (ระหว่างโหลดจะเห็นเลขโต๊ะเก่าแวบหนึ่ง) · ตัวพิมพ์เล็ก/ใหญ่ในลิงก์ใช้ได้เหมือนกัน</p>
      <div class="tqrbest"><div><b>✅ วิธีแม่นที่สุด (ไม่มีทางอ่านผิด):</b> ที่หน้า Tables ของ Food Amigo คลิกที่ว่างบนหน้า → กด <b>⌘A</b> (เลือกทั้งหน้า) → <b>⌘C</b> → กลับมาที่นี่แล้วกด <b>⌘V</b> หรือวางในช่องนี้</div>
        <textarea id="tqrtx" rows="2" placeholder="วางข้อความที่ copy จากหน้า Tables ที่นี่ (⌘V)"></textarea>
        <span class="small muted">ระบบจะดึงลิงก์จากตัวหนังสือจริงทุกตัว · ถ้ามีโต๊ะเยอะ เลื่อนลงให้ครบก่อนกด ⌘A · ใช้รูป screenshot ด้านล่างเมื่อ copy ไม่ได้เท่านั้น</span></div>
      <label class="tqrdrop" id="tqrdrop"><input type="file" id="tqrf" accept="image/*" multiple hidden>
        <b>${ST.busy ? '⏳ ' + esc(ST.msg) : '📷 สำรอง: ลากรูป screenshot มาวาง · ⌘V วางรูป · หรือคลิกเลือกไฟล์'}</b>
        <span class="small muted">${ST.busy ? 'ครั้งแรกจะช้าหน่อย (โหลดตัวอ่านตัวอักษร ~10 วินาที)' : 'PNG / JPG · หลายรูปได้'}</span></label>
      ${R.length ? `<div class="row" style="align-items:center;gap:8px;margin:10px 0;flex-wrap:wrap"><b>${R.length} โต๊ะ</b>
          ${R.length && R.every(r => r.exact) && !odd ? '<span class="small" style="color:#15803D">✅ ดึงจากข้อความจริงทั้งหมด — ตรงกับใน Food Amigo 100%</span>' : ''}${odd ? `<span class="tqrwarn">⚠️ ${odd} แถวสีเหลือง: กด “ลองเปิด ↗” รอหน้าโหลดเสร็จ แล้วดูว่าขึ้น <b>Table เลขเดียวกับแถว</b> ไหม · ถูก = กด ✓ · ผิด = กด Copy link ใน Food Amigo มาวางทับ</span>` : (R.every(r => r.exact) ? '' : '<span class="small" style="color:#15803D">✅ อ่านชัดทุกแถว (จากรูป) — ยังแนะนำให้กดลองเปิดลิงก์ 1–2 อัน</span>')}
          <label class="small" style="margin-left:auto"><input type="checkbox" id="tqrpad" ${ST.pad ? 'checked' : ''}> เลขโต๊ะหลักเดียวใส่ 0 ข้างหน้า (01, 02 …)</label></div>
        <table class="tqrt"><thead><tr><th>TableNo</th><th>URL</th><th></th></tr></thead><tbody>${R.map((r, i) => `<tr class="${r.odd ? 'odd' : ''}">
          <td><input data-tqn="${i}" value="${esc(r.name)}" style="width:110px"></td>
          <td><span class="small muted">https://${esc(r.url.slice(8, r.url.lastIndexOf('/') + 1))}</span><input data-tqc="${i}" value="${esc(r.code)}" style="width:110px;font-family:monospace"> <a href="${esc(r.url)}" target="_blank" rel="noopener" class="small">ลองเปิด ↗</a>${r.odd ? ` <button class="btn s" data-tqok="${i}" title="เปิดแล้วเห็น Table ${esc(r.name)} ตรงกัน">✓ เปิดแล้วเห็น Table ${esc(r.name)}</button>` : ''}</td>
          <td><button class="btn s" data-tqd="${i}" title="ลบแถว">🗑</button></td></tr>`).join('')}</tbody></table>
        <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn p" id="tqrdl">⬇ Download CSV</button><button class="btn" id="tqrcp">📋 Copy CSV</button><button class="btn" id="tqradd">➕ เพิ่มแถว</button><button class="btn" id="tqrclr">🗑 ล้างทั้งหมด</button></div>` : ''}${recList()}${dineList()}</div>`;
    { const L = (ST.dine || []).filter(x => x.status === 'on_not_used'); const b1 = host.querySelector('[data-dinecp]'); if (b1) b1.onclick = () => navigator.clipboard.writeText(L.map(x => x.store).join('\n')).then(() => { b1.textContent = '✓ คัดลอกแล้ว'; });
      const b2 = host.querySelector('[data-dinecsv]'); if (b2) b2.onclick = () => { const q = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['Store,Checked,FoodAmigoTables\n' + L.map(x => q(x.store) + ',' + q(x.at) + ',' + (x.tables || 0)).join('\n') + '\n'], { type: 'text/csv' })); a.download = 'dine_in_on_not_used.csv'; document.body.appendChild(a); a.click(); a.remove(); }; }
    host.querySelectorAll('[data-tqrx]').forEach(b => b.onclick = () => { const L = (ST.rec || []).filter(x => !ST.recQ || x.store.toLowerCase().includes(ST.recQ.toLowerCase())); const x = L[+b.dataset.tqrx]; if (!x) return;
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([recCsv(x)], { type: 'text/csv' })); a.download = 'table_qr_' + x.store.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') + '.csv'; document.body.appendChild(a); a.click(); a.remove(); });
    host.querySelectorAll('[data-tqrv]').forEach(b => b.onclick = () => { ST.recOpen = ST.recOpen === +b.dataset.tqrv ? null : +b.dataset.tqrv; draw(); });
    { const rq = host.querySelector('#tqrrq'); if (rq) rq.oninput = () => { ST.recQ = rq.value; ST.recOpen = null; const pos = rq.selectionStart; draw(); const n = host.querySelector('#tqrrq'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch { } } }; }
    const vb = host.querySelector('#tqrvid'); if (vb) vb.onclick = () => { ST.vid = !ST.vid; draw(); };
    const ve = host.querySelector('#tqrv'); if (ve && opt.getUrls) opt.getUrls([VID]).then(U => { if (U && U[VID]) ve.src = U[VID]; }).catch(() => { });
    const drop = host.querySelector('#tqrdrop'), inp = host.querySelector('#tqrf');
    const tx = host.querySelector('#tqrtx'); tx.onpaste = e => { const t = e.clipboardData.getData('text/plain'); if (t) { e.preventDefault(); e.stopPropagation(); runText(t); } }; tx.onchange = () => { if (tx.value.trim()) runText(tx.value); };
    inp.onchange = () => run([...inp.files]);
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('on'); }; drop.ondragleave = () => drop.classList.remove('on');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('on'); run([...e.dataTransfer.files]); };
    host.querySelectorAll('[data-tqn]').forEach(x => x.onchange = () => { ST.rows[+x.dataset.tqn].name = x.value.trim(); ST.rows[+x.dataset.tqn].odd = false; draw(); });
    host.querySelectorAll('[data-tqc]').forEach(x => x.onchange = () => { ST.rows[+x.dataset.tqc].code = x.value.trim().toUpperCase(); ST.rows[+x.dataset.tqc].odd = false; draw(); });
    host.querySelectorAll('[data-tqok]').forEach(x => x.onclick = () => { ST.rows[+x.dataset.tqok].odd = false; draw(); });
    host.querySelectorAll('[data-tqd]').forEach(x => x.onclick = () => { ST.rows.splice(+x.dataset.tqd, 1); draw(); });
    const g = id => host.querySelector(id);
    if (g('#tqrpad')) g('#tqrpad').onchange = e => { ST.pad = e.target.checked; draw(); };
    if (g('#tqradd')) g('#tqradd').onclick = () => { const l = ST.rows[ST.rows.length - 1]; ST.rows.push({ name: '', dom: l ? l.dom : '', code: '', odd: true }); draw(); };
    if (g('#tqrclr')) g('#tqrclr').onclick = () => { if (confirm('ล้างตารางทั้งหมด?')) { ST.rows = []; draw(); } };
    if (g('#tqrcp')) g('#tqrcp').onclick = e => navigator.clipboard.writeText(csv()).then(() => { e.target.textContent = '✓ คัดลอกแล้ว'; setTimeout(() => { e.target.textContent = '📋 Copy CSV'; }, 1500); });
    if (g('#tqrdl')) g('#tqrdl').onclick = () => { const R2 = finalRows(); const shop = ((R2[0] || {}).url || '').replace(/^https:\/\//, '').split('.')[0] || 'tables';
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv()], { type: 'text/csv' })); a.download = `table_qr_${shop}.csv`; document.body.appendChild(a); a.click(); a.remove(); };
  };
  const run = async files => { files = files.filter(f => /^image\//.test(f.type)); if (!files.length || ST.busy) return;
    ST.busy = true; let done = 0;
    try { for (const f of files) { ST.msg = `กำลังอ่านรูป ${done + 1}/${files.length}…`; draw();
        const got = await readShot(f, s => { ST.msg = `รูป ${done + 1}/${files.length}: ${s}…`; draw(); });
        for (const r of got) { const ex = ST.rows.find(x => x.code === r.code); if (ex) { if (!ex.name && r.name) ex.name = r.name; } else ST.rows.push(r); }
        done++; }
      natSort(); fillGaps(); natSort();
      if (!ST.rows.length) alert('ไม่เจอลิงก์โต๊ะในรูป — แคปหน้า Tables ให้เห็นบรรทัดลิงก์ …online-orders.com/t/… ชัดๆ'); }
    catch (e) { alert(e.message || String(e)); }
    ST.busy = false; draw(); };
  const runText = txt => { const got = parseText(txt); if (!got.length) { alert('ไม่เจอลิงก์โต๊ะในข้อความ — ที่หน้า Tables กด ⌘A แล้ว ⌘C (คัดลอกทั้งหน้า) แล้วมาวางที่นี่'); return; }
    for (const r of got) { const ex = ST.rows.find(x => x.code.toUpperCase() === r.code.toUpperCase()); if (ex) Object.assign(ex, r, { name: r.name || ex.name }); else ST.rows.push(r); }
    natSort(); draw(); };
  curRun = run; curText = runText; curHost = host;
  if (!pasteOn) { pasteOn = true; document.addEventListener('paste', e => { if (!curHost || !document.body.contains(curHost) || !curHost.querySelector('#tqrdrop')) return; if (/INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
      const fs = [...(e.clipboardData || {}).items || []].filter(i => i.kind === 'file').map(i => i.getAsFile()).filter(Boolean); if (fs.length) { e.preventDefault(); curRun(fs); return; } const tx = (e.clipboardData || { getData: () => '' }).getData('text/plain'); if (/\/t\//.test(tx)) { e.preventDefault(); curText(tx); } }); }
  draw();
}

/* shared OCR for other tools (address screenshots etc.) — read in this browser, nothing uploaded */
export async function ocrText(file) { const w = await getWorker(); const img = await imgOf(file); await w.setParameters({ tessedit_pageseg_mode: '3' }); return (await w.recognize(scaled(img, 2))).data.text || ''; }

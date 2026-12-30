import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import * as C from './calc.js';
import { defaultsCard, bindDefaults } from './defaults.js';
import { mountGuides } from './amigo.js';
import { mountTzTool } from './tztool.js';

const SB_URL = 'https://fpmlikgwjijgylszeiba.supabase.co';
const SB_KEY = 'sb_publishable_G7d7dT7BRpkATd7I1GfBrw_NC3A4B-7';
const sbMain = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
let sb = sbMain; let sbMgr = null;
const MGR_IDLE = 30 * 60 * 1000;

const L = {
  STAGE: ['Not Started', 'In Progress', 'Completed', 'Blocked'],
  MKT: ['Not Required', 'Pending', 'In Progress', 'Completed'],
  BOOK: ['Not Booked', 'Booked', 'Rescheduled', 'Attended', 'No-show', 'Cancelled by Customer'],
  MIG: ['Not Ready', 'Ready to Live', 'Live Scheduled', 'Live In Progress', 'Live Completed', 'On Hold', 'Cancelled'],
  CHK: ['', 'Yes', 'No', 'N/A'],
  ISSUE: ['Back to queue to go live', 'Pre-Live Incomplete', 'Website Button (External)', 'No-show', 'Customer Not Responding', 'Customer Requested Reschedule', 'Missing Menu / Info from Customer', 'Marketing Delay', 'Technical / System Issue', 'Printer / Hardware Issue', 'Payment Setup Issue', 'Customer Data Export', 'Flyers Missing', 'Dine-in QR Missing', 'Employee Error / Delay', 'Other'],
  PARTY: ['Employee', 'Shared', 'Customer', 'Marketing', 'Technical / Development', 'Third Party', 'Manager'],
  BST: ['Open', 'Follow-up Done', 'Resolved', 'Escalated'],
  REVIEW: ['Pending', 'Confirmed External', 'Rejected - Employee Responsible', 'Needs More Info'],
  ROLE: ['System Setup', 'Menu & Website', 'Live Specialist', 'Manager', 'Visitor'],
};
const REST_FIELDS = ['rid', 'name', 'country', 'case_owner', 'setup_owner', 'menu_owner', 'live_agent', 'setup_status', 'setup_date', 'menu_status', 'menu_date', 'mkt_status',
  'booking', 'booked_on', 'appt_date', 'target_build', 'target_live', 'actual_live', 'mig_status', 'chk_install', 'chk_printer', 'chk_test', 'chk_booking', 'blocker', 'next_fu', 'notes'];
const DATE_FIELDS = new Set(['setup_date', 'menu_date', 'booked_on', 'appt_date', 'target_build', 'target_live', 'actual_live', 'next_fu', 'log_date', 'fu_due', 'fu_done', 'res_date']);
const CSV_HEAD = { rid: 'Restaurant ID', name: 'Restaurant Name', country: 'Country', case_owner: 'Assigned Case Owner', setup_owner: 'System Setup Owner', menu_owner: 'Menu & Website Owner',
  live_agent: 'Live Agent', setup_status: 'System Setup Status', menu_status: 'Menu & Website Status', mkt_status: 'Marketing Status', booking: 'Booking Status', appt_date: 'Appointment Date',
  actual_live: 'Actual Live Date', mig_status: 'Migration Status', blocker: 'Blocker Reason', next_fu: 'Next Follow-up Date', notes: 'Notes', setup_date: 'System Setup Completed Date',
  menu_date: 'Menu & Website Completed Date', target_build: 'Target Build Date', target_live: 'Target Live Date', booked_on: 'Appointment Booked On', chk_install: 'Live check: Installation',
  chk_printer: 'Live check: Printer Connected', chk_test: 'Live check: Test Order', chk_booking: 'Live check: Booking Test' };

const S = { session: null, me: null, members: [], settings: null, rests: [], blockers: [], daily: [], kpi: [], acts: [], prelive: [], feedback: [], content: [], reports: [], tab: 'home', period: 'all', memberFilter: '',
  month: null, q: '', filter: 'all', owner: '', dailyDate: C.iso(C.today()), charts: [] };

// ---------------- utils ----------------
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = v => v === null || v === undefined || isNaN(v) ? '–' : Math.round(v * 100) + '%';
const n1 = v => v === null || v === undefined || isNaN(v) ? '–' : (Math.round(v * 10) / 10).toString();
const fd = d => d instanceof Date ? C.fmtD(d) : (d ? C.fmtD(d) : '');
const isMgr = () => !!(S.mgrOn && S.me && S.me.is_manager);
const curUid = () => S.mgrOn ? S.mgrUid : S.session.user.id;
const memberName = code => (S.members.find(m => m.code === code) || {}).name || code || '';
/* who opens LIVE for this appointment (auto queue Ton ⇄ Phat) — short name shown before the shop name */
/* CW / Food Amigo label per store — click to change: none → CW → FA → none · stores in the Food Amigo list show FA automatically */
const sysOf = name => { const k = rkey(name); if (!k) return null; const x = (S.storeSys || {})[k]; if (x) return { sys: x };
  return (S.faNames || []).some(f => f === k || (k.length >= 5 && (f.includes(k) || k.includes(f)))) ? { sys: 'FA', auto: true } : null; };
const sysTag = name => { const v = sysOf(name); const lab = v ? (v.sys === 'FA' ? 'FA' : 'CW') : '?';
  return `<span class="systag ${v ? 'sys-' + v.sys.toLowerCase() : 'sys-none'}${v && v.auto ? ' auto' : ''}" data-sys="${esc(name)}" title="${v ? (v.sys === 'FA' ? 'Food Amigo' : 'CloudWaitress') + (v.auto ? ' (อัตโนมัติ จากรายชื่อร้าน Food Amigo)' : '') + ' · กดเพื่อเปลี่ยน' : 'กดเพื่อใส่ label CW / Food Amigo'}">${lab}</span> `; };
const sysRow = name => { const v = name ? sysOf(name) : null; const b = (val, lab) => `<button type="button" class="btn s ${(v && v.sys) === val || (!v && !val) ? 'p' : ''}" data-sysset="${val}">${lab}</button>`;
  return `<div class="row small" style="gap:6px;margin-top:6px;align-items:center"><b>ระบบของร้าน:</b>${b('CW', '☁️ CloudWaitress')}${b('FA', '🍽️ Food Amigo')}${b('', 'ไม่ระบุ')}${v && v.auto ? '<span class="muted">(อัตโนมัติ จากรายชื่อร้าน Food Amigo)</span>' : ''}</div>`; };
async function sysSet(name, next) { if (!S.me || S.me.is_visitor) { toast('บัญชี Visitor แก้ label ไม่ได้', true); return false; } const k = rkey(name); if (!k) { toast('ใส่ชื่อร้านก่อน', true); return false; }
  const r = next ? await sb.from('store_sys').upsert({ k, name, sys: next, set_by: S.me.name || S.me.code || null, updated_at: new Date().toISOString() }) : await sb.from('store_sys').delete().eq('k', k);
  if (r.error) { toast('บันทึก label ไม่ได้: ' + r.error.message, true); return false; }
  S.storeSys = S.storeSys || {}; if (next) S.storeSys[k] = next; else delete S.storeSys[k]; toast(next ? `${name}: ${next === 'FA' ? 'Food Amigo' : 'CloudWaitress'} ✓` : `${name}: ไม่ระบุระบบ`); return true; }
if (!window.__sysSetBound) { window.__sysSetBound = true; document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-sysset]'); if (!t) return; e.preventDefault(); e.stopPropagation();
  const inp = document.getElementById('a_r'); const name = inp ? inp.value.trim() : ''; if (await sysSet(name, t.dataset.sysset || null)) { const row = document.getElementById('a_sysrow'); if (row) row.innerHTML = sysRow(name); if (S.tab === 'home') { const y = window.scrollY; render(); window.scrollTo(0, y); } } }, true); }
if (!window.__sysTagBound) { window.__sysTagBound = true; document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-sys]'); if (!t) return; e.preventDefault(); e.stopPropagation();
  const name = t.dataset.sys, v = sysOf(name); const next = !v ? 'CW' : v.auto ? 'CW' : v.sys === 'CW' ? 'FA' : null;
  if (await sysSet(name, next)) { const y = window.scrollY; render(); window.scrollTo(0, y); } }, true); }
const laTag = a => a && a.kind === 'appointment' && a.live_agent ? `<span class="latag">${esc(memberName(a.live_agent).split(/[\s(]/)[0])}</span> ` : '';
const asof = () => C.asOfDate(S.settings);
function toast(msg, err) { if (err && S.me && S.me.is_visitor && /row-level security|violates|permission/i.test(String(msg))) msg = '👀 บัญชี Visitor ดูข้อมูลได้อย่างเดียว บันทึกหรือแก้ไขไม่ได้'; const t = $('#toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); clearTimeout(toast._t); toast._t = setTimeout(() => t.className = 'toast hidden', err ? 6000 : 2800); }
const opts = (list, val, blank) => (blank ? '<option value=""></option>' : '') + list.map(o => `<option ${o === (val ?? '') ? 'selected' : ''}>${esc(o)}</option>`).join('');
const memberOpts = (val, blank = true) => (blank ? '<option value=""></option>' : '') + S.members.filter(m => m.active).map(m => `<option value="${esc(m.code)}" ${m.code === val ? 'selected' : ''}>${esc(m.name)}</option>`).join('');
function badge(text, kind) { return `<span class="badge b-${kind}">${esc(text)}</span>`; }
function bsBadge(s) { return badge(s, { 'Fully Built': 'good', Blocked: 'bad', 'Marketing Pending': 'warn', 'In Progress': 'blue' }[s] || 'grey'); }
function openModal(html) { $('#modal-box').innerHTML = html; $('#modal').classList.remove('hidden'); }
// Any picture with data-zoom opens full size (works on every page)
document.addEventListener('click', e => { const im = e.target.closest && e.target.closest('[data-zoom]'); if (!im || im.onclick) return; e.preventDefault();
  openModal(`<div class="zoomwrap"><img src="${esc(im.dataset.zoom)}" alt=""></div><div class="actions"><a class="btn" href="${esc(im.dataset.zoom)}" target="_blank" rel="noopener">↗ เปิดในแท็บใหม่</a><button class="btn p" id="zoomx">ปิด</button></div>`);
  $('#modal-box').classList.add('wide'); const x = $('#zoomx'); if (x) x.onclick = () => { $('#modal-box').classList.remove('wide'); closeModal(); }; });
function closeModal() { $('#modal').classList.add('hidden'); $('#modal-box').innerHTML = ''; $('#modal-box').classList.remove('wide'); }
function formData(root) {
  const o = {};
  root.querySelectorAll('[name]').forEach(el => { let v = el.value; if (typeof v === 'string') v = v.trim(); o[el.name] = v === '' ? null : v; });
  return o;
}
function download(name, text) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click();
}
function toCsv(rows) { return rows.map(r => r.map(v => { v = v ?? ''; v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',')).join('\n'); }
function parseCsv(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',' || c === '\t') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim() !== ''));
}
function normDate(v) {
  if (!v) return null; v = String(v).trim();
  let m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  const d = new Date(v); return isNaN(d) ? null : C.iso(d);
}

// ---------------- data ----------------
async function loadAll() {
  const [m, s, r, b, d, k] = await Promise.all([
    sb.from('members').select('*').order('created_at'), sb.from('settings').select('*').eq('id', 1).maybeSingle(),
    sb.from('restaurants').select('*').order('rid'), sb.from('blockers').select('*').order('log_date', { ascending: false }),
    sb.from('daily').select('*'), sb.from('kpi_months').select('*')]);
  const [ac, pl, fb, ct, rp, cl, rr] = await Promise.all([sb.from('activities').select('*').order('created_at', { ascending: false }),
    sb.from('prelive').select('*').order('updated_at', { ascending: false }), sb.from('feedback').select('*').order('created_at', { ascending: false }),
    sb.from('content').select('*'), sb.from('reports').select('*').order('created_at', { ascending: false }),
    sb.from('call_log').select('*').gte('call_date', C.iso(new Date(Date.now() - 120 * C.DAY))).order('created_at'),
    sb.from('recorder_runs').select('*').order('created_at', { ascending: false }).limit(300)]);
  const err = [m, s, r, b, d, k, ac, pl, fb, ct, rp, cl].find(x => x.error);
  S.runs = rr.error ? [] : rr.data;
  { const x = await sb.from('recorder_releases').select('version,released_at'); S.recRel = x.data || []; }
  { const x = await sb.from('menu_notices').select('msg_id,sent_at,sender,body,rid,store_name').gte('sent_at', new Date(Date.now() - 150 * C.DAY).toISOString()).order('sent_at', { ascending: false }).limit(800); S.notices = x.data || []; }
  { const x = await sb.from('custdb_files').select('id,name,folder,url,modified,k,kind').limit(3000); S.custdb = x.data || []; const st = await sb.rpc('custdb_status'); S.custdbAt = st.data || null; }
  { const x = await sb.from('day_off').select('member_code,d').gte('d', C.iso(new Date(Date.now() - 400 * C.DAY))); S.dayoff = x.data || []; }
  { const x = await sb.from('store_sys').select('k,sys'); S.storeSys = Object.fromEntries((x.data || []).map(r => [r.k, r.sys])); }
  { const x = await sb.from('fa_stores').select('name'); S.faNames = (x.data || []).map(r => rkey(r.name)).filter(k => k.length >= 5); }
  if (err) throw err.error;
  S.members = m.data; S.settings = s.data ? s.data.data : null; S.rests = r.data; S.blockers = b.data; S.daily = d.data; S.kpi = k.data;
  S.acts = ac.data; S.calls = cl.data; S.prelive = pl.data; S.feedback = fb.data; S.content = ct.data; S.reports = rp.data;
  healAppts();
  const acct = S.members.find(x => x.user_id === curUid()) || null;
  S.acct = acct; S.me = acct;
  if (acct && acct.is_team && !S.mgrOn) {
    let code = null; try { code = localStorage.getItem('l4u-actor'); } catch (e) {}
    const who = S.members.find(x => x.code === code && x.active);
    S.me = who ? Object.assign({}, who, { is_manager: false, via_team: true }) : null; S.needActor = !who;
  } else S.needActor = false;
  if (!S.month) { const ms = C.periods(S.settings).filter(p => p.month); const cur = C.monthKey(asof()); S.month = (ms.find(p => p.month === cur) || ms[0]).month; }
}
/* same store? same id, same letters, or a close name ("Kang Thai on Williamson" = "Kang Thai (Williamson Street)") */
function sameStore(a, b) {
  if (a.rid && b.rid && a.rid === b.rid) return true;
  const x = a.store_name || a.name || '', y = b.store_name || b.name || '';
  return !!x && !!y && (rkey(x) === rkey(y) || nameMatch(x, y) || nameMatch(y, x));
}
/* a LIVE record turns that store's open appointment ON THE SAME DAY green ✅ (older appointments keep their own status) */
function healAppts() {
  const aDay = a => a.appt_at ? C.iso(new Date(a.appt_at)) : a.act_date;
  const appts = (S.acts || []).filter(a => a.kind === 'appointment');
  (S.acts || []).filter(a => a.kind === 'live' && a.status === 'LIVE Completed').forEach(l => {
    const same = appts.filter(a => aDay(a) === l.act_date && sameStore(a, l));
    if (!same.length || same.some(a => a.status === 'LIVE Completed')) return;
    const ap = same.filter(a => a.status === 'Scheduled' || a.status === 'Rescheduled').sort((x, y) => (y.appt_at || '').localeCompare(x.appt_at || ''))[0];
    if (!ap) return;
    ap.status = 'LIVE Completed';
    sb.from('activities').update({ status: 'LIVE Completed' }).eq('id', ap.id).then(() => {});
  });
}
let reloadTimer;
// While the Default Settings page is on screen, background updates do not redraw the page (it stays where you are until you act or refresh)
function defaultsOnScreen() { const b = document.querySelector('.cxpage'); if (!b || document.hidden) return false; const r = b.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; }
/* Live updates from other people must never yank the page: wait until the user has stopped scrolling / typing,
   keep the page at least as tall as before while the new content loads, and put the scroll position back. */
let lastUserAct = 0;
['wheel', 'scroll', 'keydown', 'mousedown', 'touchmove'].forEach(ev => window.addEventListener(ev, () => { lastUserAct = Date.now(); }, { passive: true, capture: true }));
async function liveRefresh() {
  const busy = Date.now() - lastUserAct < 6000 || document.hidden || !$('#modal').classList.contains('hidden')
    || (document.activeElement && /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(document.activeElement.tagName));
  if (busy) { clearTimeout(reloadTimer); reloadTimer = setTimeout(liveRefresh, 3000); return; }
  try {
    const y = window.scrollY; await loadAll(); if (defaultsOnScreen()) return;
    if (Date.now() - lastUserAct < 6000) { clearTimeout(reloadTimer); reloadTimer = setTimeout(liveRefresh, 3000); return; }
    const main = $('#main'); const h = main ? main.scrollHeight : 0; if (main) main.style.minHeight = h + 'px';
    const t0 = Date.now(); render(); window.scrollTo(0, y);
    [150, 600, 1500].forEach(t => setTimeout(() => { if (lastUserAct < t0) window.scrollTo(0, y); }, t));
    setTimeout(() => { if (main) main.style.minHeight = ''; }, 2500);
  } catch (e) { console.error(e); }
}
function subscribe() {
  sb.channel('kpi-all').on('postgres_changes', { event: '*', schema: 'public' }, () => {
    clearTimeout(reloadTimer); reloadTimer = setTimeout(liveRefresh, 400);
  }).subscribe();
}
async function save(promise, ok) {
  const { error } = await promise;
  if (error) { toast(error.message, true); return false; }
  if (ok) toast(ok);
  await loadAll(); render(); return true;
}

// ---------------- auth ----------------
function renderLogin(msg) {
  $('#app').innerHTML = `<div class="login">
    <div class="brand muted small" style="font-weight:700;letter-spacing:.08em">LOCAL FOR YOU</div>
    <h1>Restaurant Migration Tracker</h1><p class="muted small">Migration team workspace + KPI · Dec 2026 – Feb 2027</p>
    ${msg ? `<div class="note">${esc(msg)}</div>` : ''}
    <label>E-mail</label><input id="em" type="email" autocomplete="username">
    <label>Password</label><input id="pw" type="password" autocomplete="current-password">
    <div class="actions"><button class="btn p" id="signin">Sign in</button></div>
    <p class="muted small">ล็อกอินครั้งเดียว ระบบจะจำไว้ใน Browser นี้ ครั้งต่อไปเปิดแล้วเข้าได้เลย · ใช้บัญชีทีม (Team) ที่ Manager สร้างให้</p></div>`;
  $('#pw').onkeydown = e => { if (e.key === 'Enter') $('#signin').click(); };
  $('#signin').onclick = async () => {
    const { error } = await sb.auth.signInWithPassword({ email: $('#em').value.trim(), password: $('#pw').value });
    if (error) toast(error.message, true);
  };
}

// ---------------- shared team account: who am I + manager lock ----------------
function renderActor() {
  const list = S.members.filter(m => m.active);
  $('#app').innerHTML = `<div class="login"><div class="brand muted small" style="font-weight:700;letter-spacing:.08em">LOCAL FOR YOU</div>
    <h1>วันนี้ใครใช้งานอยู่?</h1><p class="muted small">เลือกชื่อตัวเอง งานที่บันทึกจะลงชื่อนี้ (เปลี่ยนได้ทุกเมื่อที่ปุ่ม 👤 มุมขวาบน)</p>
    <div class="actorgrid">${list.map(m => `<button class="btn" data-actor="${esc(m.code)}"><b>${esc(m.name)}</b><br><span class="small muted">${esc(m.role)}</span></button>`).join('')}</div>
    ${S.me ? '<div class="actions"><button class="btn s" id="acx">ยกเลิก</button></div>' : ''}</div>`;
  document.querySelectorAll('[data-actor]').forEach(b => b.onclick = async () => {
    try { localStorage.setItem('l4u-actor', b.dataset.actor); } catch (e) {}
    const who = S.members.find(x => x.code === b.dataset.actor);
    S.me = Object.assign({}, who, { is_manager: false, via_team: true }); S.needActor = false; render();
  });
  if ($('#acx')) $('#acx').onclick = () => { S.needActor = false; render(); };
}
function unlockModal() {
  const mgr = S.members.find(m => m.is_manager && m.email);
  openModal(`<h2>🔒 เข้าหน้า Manager KPI</h2><p class="small muted">ใส่รหัสผ่านของ Manager · ระบบจะล็อกเองเมื่อรีเฟรชหน้า กด 🔒 ล็อก Manager หรือไม่ได้ใช้งาน 30 นาที</p>
    <label>E-mail</label><input id="mem" type="email" value="${esc(mgr ? mgr.email : '')}">
    <label>Password</label><input id="mpw" type="password" autocomplete="off">
    <div class="actions"><button class="btn" id="mcx">ยกเลิก</button><button class="btn p" id="mok">ปลดล็อก</button></div>`);
  setTimeout(() => $('#mpw').focus(), 50);
  $('#mcx').onclick = closeModal;
  $('#mpw').onkeydown = e => { if (e.key === 'Enter') $('#mok').click(); };
  $('#mok').onclick = async () => {
    $('#mok').disabled = true;
    const c = createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'l4u-mgr' } });
    const { data, error } = await c.auth.signInWithPassword({ email: $('#mem').value.trim(), password: $('#mpw').value });
    if (error) { $('#mok').disabled = false; return toast('รหัสผ่านไม่ถูกต้อง', true); }
    const m = S.members.find(x => x.user_id === data.user.id);
    if (!m || !m.is_manager) { await c.auth.signOut(); $('#mok').disabled = false; return toast('บัญชีนี้ไม่ใช่ Manager', true); }
    sbMgr = c; sb = c; S.mgrOn = true; S.mgrUid = data.user.id; S.lastAct = Date.now();
    closeModal(); S.tab = 'score';
    try { await loadAll(); } catch (e) { toast(e.message || String(e), true); }
    render(); toast('ปลดล็อก Manager แล้ว');
  };
}
async function lockMgr(msg) {
  const c = sbMgr; sbMgr = null; sb = sbMain; S.mgrOn = false; S.mgrUid = null;
  if (KPI_TABS.some(t => t[0] === S.tab)) S.tab = 'home';
  try { if (c) await c.auth.signOut({ scope: 'local' }); } catch (e) {}
  try { await loadAll(); } catch (e) { console.error(e); }
  render(); toast(msg || 'ล็อก Manager แล้ว');
}
['click', 'keydown'].forEach(ev => document.addEventListener(ev, () => { S.lastAct = Date.now(); }, true));
setInterval(() => { if (S.mgrOn && Date.now() - (S.lastAct || 0) > MGR_IDLE) lockMgr('ล็อก Manager อัตโนมัติ (ไม่ได้ใช้งาน 30 นาที)'); }, 60000);

// ---------------- change log (manager) ----------------
const TBL_TH = { activities: 'นัด / LIVE', blockers: 'ปัญหา & Followup', prelive: 'Pre-Live Checklist', restaurants: 'ร้าน', call_log: 'บันทึกการโทร', feedback: 'Feedback',
  content: 'ข้อความ / ลิงก์ / โน้ต', reports: 'Audit Report', members: 'ทีม', settings: 'KPI Settings', kpi_months: 'KPI รายเดือน' };
const ACT_TH = { INSERT: ['เพิ่ม', 'good'], UPDATE: ['แก้ไข', 'blue'], DELETE: ['ลบ', 'bad'] };
/* --- Access log: who opened which page, from which browser / device (Manager can read it in 🕵️ Log การเข้าใช้) --- */
function devInfo() { let d = ''; try { d = localStorage.getItem('lfy_dev') || ''; if (!d) { d = Math.random().toString(16).slice(2, 10); localStorage.setItem('lfy_dev', d); } } catch { }
  return { device_id: d, screen: `${screen.width}x${screen.height}`, tz: (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || '' }; }
/* Visitor accounts are shared by several people: also send the device position (browser asks once; refreshed every 10 min) */
function visitorGps() {
  if (!S.me || !S.me.is_visitor) return Promise.resolve(null);
  if (!S.gpsP || Date.now() - (S.gpsAt || 0) > 10 * 60000) { S.gpsAt = Date.now();
    S.gpsP = new Promise(res => { if (!navigator.geolocation) return res({ status: 'unsupported' });
      navigator.geolocation.getCurrentPosition(p => res({ gps: { lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy) } }),
        e => res({ status: e.code === 1 ? 'denied' : e.code === 3 ? 'timeout' : 'unavailable' }), { enableHighAccuracy: true, timeout: 15000, maximumAge: 300000 }); }); }
  return S.gpsP;
}
async function accessLog(kind, page, detail) { try { if (!S.me) return; const g = await visitorGps();
  sb.functions.invoke('access-log', { body: Object.assign({ kind, page, detail, actor_code: S.me.via_team ? S.me.code : null, gps: g && g.gps, gps_status: g && g.status }, devInfo()) }).catch(() => { }); } catch { } }
function uaShort(ua) { ua = ua || ''; const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : '?';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : '?';
  const v = (ua.match(/(?:Edg|OPR|Chrome|Firefox|Version)\/(\d+)/) || [])[1]; return `${br}${v ? ' ' + v : ''} · ${os}`; }
const ALOG_PAGE = { home: 'Dashboard & Calendar', tools: 'Tools', audit: 'Audit Reports', flow: 'LIVE Process Flow', blockers: 'ปัญหา & Followup', howto: 'How-to', hbank: 'Hour Bank', perf: 'Team Performance', amigo: 'Food Amigo', health: 'Health Check',
  score: 'Scorecard', tracker: 'รายชื่อร้าน', settings: 'KPI Settings', team: 'Team & Logins', chlog: 'Log การแก้ไข', alog: 'Log การเข้าใช้', gcal: 'Calendar & Chat', hres: 'Health Check ผล', fy27: 'FY2027', run: 'Recorder run' };
const ALOG_KIND = { login: '🔑 เข้าระบบ', page: '📄 เปิดหน้า', share_open: '🔗 เปิดลิงก์แชร์', share_page: '🔗 หน้าในลิงก์แชร์', creds_unlock: '🔐 ดู Credentials' };
async function viewAlog() {
  $('#main').innerHTML = '<div class="card"><p class="muted">กำลังโหลด...</p></div>';
  const { data, error } = await sb.rpc('access_log_list', { p_days: S.alDays || 30, p_limit: 5000 });
  if (error) { $('#main').innerHTML = `<div class="card"><p>${esc(error.message)}</p></div>`; return; }
  S.alData = data || []; drawAlog();
}
const placeOf = r => [r.city, r.region, r.country].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ');
const GPS_ST = { denied: '❌ ไม่อนุญาตตำแหน่ง', timeout: '⏱️ หาตำแหน่งไม่ทัน', unavailable: '⚠️ หาตำแหน่งไม่ได้', unsupported: '⚠️ เบราว์เซอร์ไม่รองรับ', none: '–' };
const gpsCell = r => r.address ? `📍 ${esc(r.address)}${r.gps_acc ? ` <span class="muted">(±${Math.round(r.gps_acc)} ม.)</span>` : ''} <a class="small" href="https://www.google.com/maps?q=${r.gps_lat},${r.gps_lon}" target="_blank" rel="noopener">🗺️</a>` : r.gps_lat != null ? `📍 ${r.gps_lat.toFixed(5)}, ${r.gps_lon.toFixed(5)} <a class="small" href="https://www.google.com/maps?q=${r.gps_lat},${r.gps_lon}" target="_blank" rel="noopener">🗺️</a>` : r.gps_status ? `<span style="color:#B91C1C">${GPS_ST[r.gps_status] || esc(r.gps_status)}</span>` : '';
const mapLink = r => r.lat != null && r.lon != null ? ` <a class="small" href="https://www.google.com/maps?q=${r.lat},${r.lon}" target="_blank" rel="noopener">🗺️</a>` : '';
function drawAlog() {
  const D = S.alData || [], F = S.alF = S.alF || {};
  const who = r => r.via && r.via.startsWith('share') ? '🔗 ลิงก์แชร์ (ไม่ได้ login)' : (memberName(r.member_code) || r.email || '?') + (r.actor_code && r.actor_code !== r.member_code ? ` → เลือกเป็น ${memberName(r.actor_code)}` : '');
  const pageT = p => { p = p || ''; const [a, b] = p.split('/'); return (ALOG_PAGE[a] || a) + (b ? ' › ' + b : ''); };
  const people = [...new Set(D.map(who))].sort();
  const rows = D.filter(r => (!F.who || who(r) === F.who) && (!F.kind || r.kind === F.kind) && (!F.q || [r.ip, r.ua, r.email, r.page, r.detail, r.device_id, r.country, r.region, r.city, r.isp, r.address].join(' ').toLowerCase().includes(F.q.toLowerCase())));
  // devices: one browser = one device_id → who used it
  const dev = {}; D.forEach(r => { if (!r.device_id) return; const d = dev[r.device_id] = dev[r.device_id] || { ua: r.ua, ips: new Set(), places: new Set(), who: new Set(), last: r.at, n: 0 }; d.ips.add(r.ip); if (r.address) d.places.add('📍 ' + r.address); else if (placeOf(r)) d.places.add(placeOf(r)); d.who.add(who(r)); d.n++; });
  const devRows = Object.entries(dev).sort((a, b) => String(b[1].last).localeCompare(String(a[1].last)));
  $('#main').innerHTML = `<div class="card"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><h2 style="flex:1;margin:0">🕵️ Log การเข้าใช้ <small>ใคร · เปิดหน้าไหน · เมื่อไหร่ · จากเบราว์เซอร์ / เครื่อง / IP ไหน (ดูได้เฉพาะ Manager · เก็บ 1 ปี)</small></h2>
      <select id="al_d">${[1, 7, 30, 90, 365].map(d => `<option value="${d}" ${(S.alDays || 30) === d ? 'selected' : ''}>${d} วัน</option>`).join('')}</select></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><select id="al_w"><option value="">ทุกคน</option>${people.map(p => `<option ${F.who === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
      <select id="al_k"><option value="">ทุกการกระทำ</option>${Object.entries(ALOG_KIND).map(([k, t]) => `<option value="${k}" ${F.kind === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <input id="al_q" placeholder="ค้น IP / อีเมล / หน้า / รหัสเครื่อง" value="${esc(F.q || '')}" style="flex:1;min-width:200px"></div>
    <p class="small muted" style="margin:6px 0 0">"รหัสเครื่อง" = เบราว์เซอร์นั้นในเครื่องนั้น (ล้างข้อมูลเบราว์เซอร์ / โหมดไม่ระบุตัวตน จะได้รหัสใหม่) · IP บอกเครือข่ายที่ใช้ (ออฟฟิศ / บ้าน / มือถือ) · สถานที่จาก IP เป็นแค่ค่าประมาณ: มักเป็นที่ตั้งชุมสายของเครือข่าย (เช่น AIS / True) ไม่ใช่ที่ที่คนนั้นอยู่จริง อาจคลาดเป็นจังหวัด (50–200 กม.) โดยเฉพาะเน็ตมือถือ · ตำแหน่งจริงดูจาก 📍 GPS (เก็บเฉพาะบัญชี Visitor)</p></div>
  <div class="card"><h2>💻 เครื่องที่เข้าใช้ <small>${devRows.length} เครื่อง/เบราว์เซอร์ · ช่วง ${S.alDays || 30} วัน</small></h2><div class="tblwrap"><table><thead><tr><th>รหัสเครื่อง</th><th>เบราว์เซอร์ · ระบบ</th><th>ใช้โดย</th><th>สถานที่ (จาก IP ≈ ประมาณ)</th><th>IP</th><th>ล่าสุด</th><th>ครั้ง</th></tr></thead><tbody>
    ${devRows.map(([id, d]) => `<tr><td><code>${esc(id)}</code></td><td>${esc(uaShort(d.ua))}</td><td>${[...d.who].map(esc).join('<br>')}</td><td class="small">${[...d.places].map(esc).join('<br>')}</td><td class="small">${[...d.ips].filter(Boolean).map(esc).join('<br>')}</td><td class="small">${esc(fmtDT(d.last))}</td><td>${d.n}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">ยังไม่มีข้อมูล</td></tr>'}</tbody></table></div></div>
  <div class="card"><h2>📜 รายการ <small>${rows.length} รายการ · คนเดียวกัน เครื่องเดียวกัน ต่อกัน = 1 บรรทัด (กด ▸ เพื่อดูแต่ละครั้ง)</small></h2><div class="tblwrap"><table><thead><tr><th>เวลา</th><th>ใคร</th><th>ทำอะไร</th><th>หน้า</th><th>เบราว์เซอร์ · ระบบ</th><th>รหัสเครื่อง</th><th>สถานที่ <span class="small muted">(📍 GPS เฉพาะ Visitor · อื่นๆ จาก IP ≈ ประมาณ)</span></th><th>IP · เครือข่าย</th></tr></thead><tbody>
    ${(() => { const one = (r, sub) => `<tr${sub ? ' class="alsub"' : ''}><td class="small">${sub ? '↳ ' : ''}${esc(fmtDT(r.at))}</td><td>${esc(who(r))}${r.email && !(r.via || '').startsWith('share') ? `<div class="small muted">${esc(r.email)}</div>` : ''}</td><td>${ALOG_KIND[r.kind] || esc(r.kind)}${r.detail ? `<div class="small ${/wrong|blocked/.test(r.detail) ? '' : 'muted'}" style="${/wrong|blocked/.test(r.detail) ? 'color:#B91C1C' : ''}">${esc(r.detail)}</div>` : ''}</td><td>${esc(pageT(r.page))}</td><td class="small">${esc(uaShort(r.ua))}<div class="muted">${esc(r.screen || '')} ${esc(r.tz || '')}</div></td><td><code>${esc(r.device_id || '')}</code></td><td class="small">${gpsCell(r) ? `<div>${gpsCell(r)}</div><div class="muted">IP: ${esc(placeOf(r))}</div>` : `${esc(placeOf(r))}${r.postal ? ' ' + esc(r.postal) : ''}${mapLink(r)}`}</td><td class="small">${esc(r.ip || '')}${r.isp ? `<div class="muted">${esc(r.isp)}</div>` : ''}</td></tr>`;
      // consecutive rows by the same person on the same device -> 1 line, open to see each
      const G = []; rows.slice(0, 3000).forEach(r => { const k = who(r) + '|' + (r.device_id || ''); const g = G[G.length - 1]; if (g && g.k === k) g.r.push(r); else G.push({ k, r: [r] }); });
      S.alOpen = S.alOpen || {};
      return G.slice(0, 800).map(g => { const r = g.r[0]; if (g.r.length === 1) return one(r, false);
        const id = String(r.id || r.at); const open = !!S.alOpen[id]; const last = g.r[g.r.length - 1];
        const kinds = {}; g.r.forEach(x => kinds[x.kind] = (kinds[x.kind] || 0) + 1);
        const pages = [...new Set(g.r.map(x => pageT(x.page)).filter(Boolean))];
        const bad = g.r.filter(x => /wrong|blocked/.test(x.detail || '')).length;
        return `<tr class="algrp"><td class="small">${esc(fmtDT(last.at))}<div class="muted">ถึง ${esc(fmtDT(r.at))}</div></td><td>${esc(who(r))}${r.email && !(r.via || '').startsWith('share') ? `<div class="small muted">${esc(r.email)}</div>` : ''}</td>
          <td><button class="btn s ${open ? '' : 'p'}" data-algrp="${esc(id)}">${open ? '▾' : '▸'} ${g.r.length} ครั้ง</button><div class="small muted">${Object.entries(kinds).map(([k, n]) => `${ALOG_KIND[k] || esc(k)} ×${n}`).join(' · ')}</div>${bad ? `<div class="small" style="color:#B91C1C">⚠️ รหัสผิด / ถูกบล็อก ${bad} ครั้ง</div>` : ''}</td>
          <td class="small">${pages.slice(0, 6).map(esc).join(' · ')}${pages.length > 6 ? ` +${pages.length - 6}` : ''}</td><td class="small">${esc(uaShort(r.ua))}<div class="muted">${esc(r.screen || '')} ${esc(r.tz || '')}</div></td><td><code>${esc(r.device_id || '')}</code></td>
          <td class="small">${gpsCell(r) ? gpsCell(r) : esc(placeOf(r)) + mapLink(r)}</td><td class="small">${[...new Set(g.r.map(x => x.ip).filter(Boolean))].map(esc).join('<br>')}${r.isp ? `<div class="muted">${esc(r.isp)}</div>` : ''}</td></tr>` + (open ? g.r.map(x => one(x, true)).join('') : ''); }).join(''); })() || '<tr><td colspan="8" class="muted">ยังไม่มีข้อมูล</td></tr>'}</tbody></table></div></div>`;
  $('#al_d').onchange = e => { S.alDays = +e.target.value; viewAlog(); };
  $('#al_w').onchange = e => { F.who = e.target.value; drawAlog(); };
  $('#al_k').onchange = e => { F.kind = e.target.value; drawAlog(); };
  $('#al_q').onchange = e => { F.q = e.target.value.trim(); drawAlog(); };
  document.querySelectorAll('[data-algrp]').forEach(b => b.onclick = () => { const k = b.dataset.algrp; S.alOpen[k] = !S.alOpen[k]; drawAlog(); });
}
async function viewChlog() {
  $('#main').innerHTML = '<div class="card"><p class="muted">กำลังโหลด...</p></div>';
  const { data, error } = await sb.from('audit_log').select('*').order('at', { ascending: false }).limit(S.clAll ? 3000 : 400);
  if (error) { $('#main').innerHTML = `<div class="card"><p>${esc(error.message)}</p></div>`; return; }
  S.clData = data; drawChlog();
}
function drawChlog() {
  const f = S.clF || {}; const q = (f.q || '').toLowerCase();
  const short = v => { if (v === null || v === undefined || v === '') return '–'; let t = typeof v === 'string' ? v : JSON.stringify(v); return t.length > 80 ? t.slice(0, 80) + '…' : t; };
  const rows = S.clData.filter(r => (!f.who || r.member_code === f.who) && (!f.tbl || r.tbl === f.tbl) && (!q || (r.store || '').toLowerCase().includes(q)));
  const who = [...new Set(S.clData.map(r => r.member_code).filter(Boolean))];
  const detail = r => {
    const c = r.changes || {};
    if (r.action === 'UPDATE') return Object.entries(c).map(([k, v]) => `<div class="small"><b>${esc(k)}</b>: <span class="muted">${esc(short(v.old))}</span> → ${esc(short(v.new))}</div>`).join('');
    const keys = ['status', 'kind', 'act_date', 'result', 'category', 'mig_status', 'done'].filter(k => c[k] !== undefined && c[k] !== null);
    return keys.map(k => `<span class="small"><b>${k}</b>: ${esc(short(c[k]))}</span>`).join(' · ');
  };
  $('#main').innerHTML = `<div class="card"><h2>📜 Log การแก้ไข <small>ใครเพิ่ม / แก้ / ลบ อะไร เมื่อไหร่ — บันทึกอัตโนมัติจากบัญชีที่ล็อกอิน</small></h2>
    <div class="row" style="margin:8px 0">
      <div><label>คน</label><select id="clw"><option value="">ทุกคน</option>${who.map(c => `<option value="${esc(c)}" ${c === f.who ? 'selected' : ''}>${esc(c === 'SYSTEM' ? 'ระบบ / Recorder' : memberName(c))}</option>`).join('')}</select></div>
      <div><label>หน้า</label><select id="clt"><option value="">ทั้งหมด</option>${Object.entries(TBL_TH).map(([k, v]) => `<option value="${k}" ${k === f.tbl ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div><label>ค้นหาร้าน</label><input id="clq" value="${esc(f.q || '')}" placeholder="ชื่อร้าน"></div>
      <div style="align-self:flex-end"><button class="btn s" id="clr">🔄 โหลดใหม่</button> ${S.clAll ? '' : '<button class="btn s" id="cla">แสดงย้อนหลังทั้งหมด</button>'}</div></div>
    <div class="tw"><table><thead><tr><th>เวลา (ไทย)</th><th>ใคร</th><th>ทำอะไร</th><th>หน้า</th><th>ร้าน / รายการ</th><th>รายละเอียด</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td class="small" style="white-space:nowrap">${new Date(r.at).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })}</td>
      <td>${esc(r.member_name || r.member_code || '–')}</td><td>${badge(ACT_TH[r.action][0], ACT_TH[r.action][1])}</td><td class="small">${esc(TBL_TH[r.tbl] || r.tbl)}</td>
      <td>${esc(r.store || '')}</td><td>${detail(r)}</td></tr>`).join('') || '<tr><td colspan="6" class="muted">ยังไม่มีรายการ</td></tr>'}</tbody></table></div></div>`;
  const set = (k, v) => { S.clF = Object.assign({}, S.clF, { [k]: v }); drawChlog(); };
  $('#clw').onchange = e => set('who', e.target.value); $('#clt').onchange = e => set('tbl', e.target.value);
  $('#clq').onchange = e => set('q', e.target.value);
  $('#clr').onclick = () => viewChlog(); if ($('#cla')) $('#cla').onclick = () => { S.clAll = true; viewChlog(); };
}

// ---------------- Tools (team bookmarks, one place) ----------------
function toolsList() { try { const v = JSON.parse(content('tools_links') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
/* 🎬 How-to videos (Local For You YouTube playlists) — copy link to send to the shop */
const HOWTO = [
  { t: '🖥️ Backend — Online Ordering System', d: 'คู่มือการใช้งานหลังบ้าน (Backend)', pl: 'https://www.youtube.com/playlist?list=PLDFTrIZmT9vE', v: [
    ['XUxEIfRxpLY', 'How to View and Email the Sales Report', '1:45'], ['IG57_7tu0Rc', 'How to Review Accept and Reprint Print an Order on Application', '1:41'],
    ['ig_hmmsqnIU', 'How to update order and Add More time to Order', '1:12'], ['uFtncRRMZ8k', 'How to Switch to Uber Driver', '1:49'],
    ['Ak7JA00oJUM', 'How to Check Transaction and Refund Online payment', '1:02'], ['JwnNiYx2Mxg', 'How to customize receipt', '2:10'],
    ['Zhk4B0janmA', 'How to Track Uber Driver', '1:02'], ['iNA1scy1oUk', 'Setup additional charge', '1:58'], ['0-WGTbEDlBc', 'How to update menu', '1:40'],
    ['Yh0URt4hGQE', 'Check and confirm booking', '0:46'], ['lBUHnnKFen4', 'How to Sold Out Menu', '1:08'], ['2PVRxVbkr0k', 'How to Pause service', '0:57'],
    ['QRe_s4Q3bsA', 'Check Notification & Sound', '0:31']] },
  { t: '📱 Application — Introduce Online Ordering Application', d: 'วิดีโอแนะนำการใช้งาน Application (แอปรับออเดอร์)', pl: 'https://www.youtube.com/playlist?list=PLAZzTPdvL7wM', v: [
    ['oQ47P_tbijg', 'How to Cancel an Order with a Reason', '0:50'], ['mfpHcCKJzZc', 'How to Accept Orders for Later and View Order History', '1:39'],
    ['zotz2BcsUZs', 'Whats New in Order Taking App (2.0.2+60)', '2:58'], ['VZO0vcgjqfQ', 'How to Check and Track an Uber Delivery Order', '3:49'],
    ['ugrohHOfJIo', 'How to Add a Bluetooth Printer', '1:03'], ['t2pdE0YTWhM', 'How to Add a WiFi Network Printer', '1:11'],
    ['3IKWQP_CQDI', 'How to Set Default Order Accept Behaviour', '1:37'], ['-1qI2VF6Qn0', 'How to Set Alert Sounds and Voice', '1:19'],
    ['Bf8QG33LRQE', 'How to Change Appearance Settings', '1:02'], ['36RwH6fW5R4', 'How to Confirm a Table Booking', '0:44'],
    ['qpERVZRpWC8', 'How to Change an Order Status', '0:35'], ['FKLgH1w9crs', 'How to Pause and Resume Services', '0:57'],
    ['IG57_7tu0Rc', 'How to Review Accept and Reprint Print an Order on Application', '1:41']] }];
const HOWTO_IMG = [
  { f: 'img/howto_printer.png', t: '🖨️ การเชื่อมต่อเครื่องปริ้นเตอร์กับอุปกรณ์ (Printer Connection)', d: 'STAR (Chinese Pushprinter) · Epson Bluetooth · LAN · Epson 2 ระบบ + ตั้ง Receipt เป็น STAR',
    m: 'คู่มือการเชื่อมต่อเครื่องปริ้นเตอร์กับอุปกรณ์ค่ะ (STAR / Epson Bluetooth / LAN) — Printer connection guide for your shop.' },
  { f: 'img/howto_stripe.png', t: '💳 วิธีเชื่อมต่อระบบชำระเงินออนไลน์ (Stripe)', d: 'เปิดลิงก์ลงทะเบียน → ใส่อีเมล → มีบัญชีแล้ว / สมัครใหม่ → ตั้งบัญชีรับเงิน → แจ้งทีม',
    m: 'วิธีเชื่อมต่อระบบชำระเงินออนไลน์ด้วย Stripe ค่ะ เมื่อทำเสร็จแล้วรบกวนแจ้งทีมงานเพื่อตรวจสอบและเปิดใช้งานนะคะ — How to connect Online Payment with Stripe. Please let us know once completed.' }];
function viewHowto() {
  const q = (S.howQ || '').toLowerCase();
  const yt = id => 'https://youtu.be/' + id;
  $('#main').innerHTML = `<div class="card"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">🎬 How-to Videos <small>กด 📋 เพื่อคัดลอกลิงก์ไปส่งให้ร้านได้เลย · ▶ เปิดดูวิดีโอ</small></h2>
      <input id="hq" placeholder="ค้นหา เช่น printer, refund, menu" value="${esc(S.howQ || '')}" style="width:260px"></div>
    <div class="row" style="margin-top:10px;gap:8px"><button class="btn p s" data-cpl="${esc(HOWTO.map(p => p.d + ': ' + p.pl).join('\n'))}">📋 Copy ลิงก์ Playlist ทั้ง 2 อัน</button></div></div>
    <div class="card"><h2>📘 How-to Guides (รูปคู่มือส่งให้ร้าน) <small>📋 Copy รูป แล้ววางในแชท respond.io ได้เลย · หรือดาวน์โหลด</small></h2>
      <div class="higgrid">${HOWTO_IMG.map((g, i) => `<div class="hig"><img src="${g.f}" alt="${esc(g.t)}" data-zoom="${g.f}" class="real"><div class="hgt"><b>${esc(g.t)}</b><div class="small muted">${esc(g.d)}</div>
        <div class="row" style="gap:6px;margin-top:8px"><button class="btn s p" data-cpimg="${g.f}">📋 Copy รูป</button><a class="btn s" href="${g.f}" download>⬇️ ดาวน์โหลด</a></div></div></div>`).join('')}</div></div>
    <div class="howgrid">${HOWTO.map(p => { const vs = p.v.filter(v => !q || v[1].toLowerCase().includes(q)); return `<div class="card"><h2>${esc(p.t)} <small>${p.v.length} วิดีโอ</small></h2>
      <div class="howpl"><span class="small">${esc(p.d)} — <b>Playlist รวม</b></span><a class="btn s" href="${esc(p.pl)}" target="_blank" rel="noopener">▶ เปิด</a><button class="btn s p" data-cpl="${esc(p.pl)}">📋 Copy ลิงก์ Playlist</button></div>
      ${vs.map((v, i) => `<div class="howrow"><span class="hown">${p.v.indexOf(v) + 1}</span><span class="howt">${esc(v[1])} <span class="small muted">${v[2]}</span></span>
        <a class="btn s" href="${yt(v[0])}" target="_blank" rel="noopener">▶</a><button class="btn s" data-cpl="${yt(v[0])}">📋 Copy ลิงก์</button></div>`).join('') || '<div class="muted small">ไม่พบวิดีโอที่ค้นหา</div>'}</div>`; }).join('')}</div>`;
  document.querySelectorAll('[data-cpl]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.cpl); toast('คัดลอกลิงก์แล้ว — วางส่งให้ร้านได้เลย'); } catch (e) { toast('คัดลอกไม่ได้', true); } });
  document.querySelectorAll('[data-cpimg]').forEach(b => b.onclick = async () => {
    try { const blob = await (await fetch(b.dataset.cpimg)).blob(); await navigator.clipboard.write([new ClipboardItem({ [blob.type || 'image/png']: blob })]); toast('คัดลอกรูปแล้ว — กด Cmd+V วางในแชทได้เลย'); }
    catch (e) { toast('เบราว์เซอร์นี้ Copy รูปไม่ได้ — ใช้ ⬇️ ดาวน์โหลด แทน', true); } });
  $('#hq').oninput = e => { S.howQ = e.target.value; const pos = e.target.selectionStart; viewHowto(); const n = $('#hq'); n.focus(); n.setSelectionRange(pos, pos); };
}
/* "Name (detail)" -> name, then the detail on its own line */
const toolName = n => { const m = String(n || '').match(/^(.*?)\s*\((.+)\)\s*$/); return m ? `${esc(m[1])}<small class="tsub">${esc(m[2])}</small>` : esc(n); };
function viewTools() {
  const q = (S.toolQ || '').toLowerCase(); const all = toolsList(); const list = all.filter(t => !q || (t.n + ' ' + t.g).toLowerCase().includes(q));
  const groups = [...new Set(list.map(t => t.g || 'อื่นๆ'))];
  const s2 = d => 'https://www.google.com/s2/favicons?sz=64&domain=' + d;
  const GI = { docs: 'https://ssl.gstatic.com/docs/documents/images/kix-favicon-2023q4.ico', sheets: 'https://ssl.gstatic.com/docs/spreadsheets/spreadsheets_2023q4.ico',
    drive: 'https://ssl.gstatic.com/images/branding/product/2x/drive_2020q4_48dp.png', gmail: 'https://ssl.gstatic.com/ui/v1/icons/mail/rfr/gmail.ico',
    gsc: 'https://ssl.gstatic.com/search-console/scfe/search_console-64.png' };
  /* real product logo: by name first (e.g. "Stripe"), then by the kind of link */
  const fav = (u, n) => { try { const h = new URL(u).hostname, p = new URL(u).pathname;
    if (/stripe/i.test(n || '')) return s2('stripe.com');
    if (/youcanbook\.me$/.test(h) || /calendar|book .*team|appointment/i.test(n || '')) return 'https://ssl.gstatic.com/calendar/images/dynamiclogo_2020q4/calendar_31_2x.png';
    if (/kml|map/i.test(n || '') && /drive\.google/.test(h)) return GI.drive;
    if (/docs\.google\.com$/.test(h)) return /\/spreadsheets\//.test(p) ? GI.sheets : /\/presentation\//.test(p) ? s2('slides.google.com') : GI.docs;
    if (/drive\.google\.com$/.test(h)) return GI.drive;
    if (/mail\.google\.com$/.test(h)) return GI.gmail;
    if (/search\.google\.com$/.test(h)) return GI.gsc;
    if (/monday\.com$/.test(h)) return s2('monday.com');
    if (/localforyou\.com$/.test(h) || /netlify\.app$/.test(h)) return s2('localforyou.com');
    return s2(h); } catch (e) { return ''; } };
  $('#main').innerHTML = `<div class="card"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">🧰 Tools <small>ลิงก์ทั้งหมดที่ทีมใช้ — เปิดจากที่นี่ที่เดียว ไม่ต้องใช้ bookmark</small></h2>
      <input id="tq" placeholder="ค้นหา เช่น Stripe, KML, Monday" value="${esc(S.toolQ || '')}" style="width:260px">${isMgr() ? '<button class="btn p s" id="tedit">✏️ จัดการลิงก์</button>' : ''}</div></div>
    <div id="tzbox"></div><div id="prbox"></div><div id="dnsbox"></div>
    ${groups.map(g => `<div class="card"><h2>${esc(g)}</h2><div class="toolgrid">${list.filter(t => (t.g || 'อื่นๆ') === g).map(t => t.u
      ? `<a class="tool" href="${esc(t.u)}" target="_blank" rel="noopener">${t.i && !/^https?:/.test(t.i) ? `<span class="toolemo" aria-hidden="true">${esc(t.i)}</span>` : `<img src="${esc(t.i && /^https?:/.test(t.i) ? t.i : fav(t.u, t.n))}" alt="" onerror="this.onerror=null;this.src='https://www.google.com/s2/favicons?sz=64&domain='+new window.URL(this.closest('a').href).hostname">`}<span>${toolName(t.n)}</span></a>`
      : `<div class="tool off" title="ยังไม่มีลิงก์ — Manager ใส่ได้ที่ ✏️ จัดการลิงก์"><span>${esc(t.n)}</span><small>รอลิงก์</small></div>`).join('')}</div></div>`).join('') || '<div class="card"><p class="muted">ไม่พบลิงก์</p></div>'}<div id="emobox"></div>`;
  emojiCard(); dnsCard(); printerCard(); mountTzTool($('#tzbox'));
  $('#tq').oninput = e => { S.toolQ = e.target.value; const pos = e.target.selectionStart; viewTools(); const n = $('#tq'); n.focus(); n.setSelectionRange(pos, pos); };
  if ($('#tedit')) $('#tedit').onclick = () => toolsEditor();
}
/* 😀 Emoji ที่ใช้บ่อยกับร้านอาหาร — กดแล้วคัดลอกทันที (ใส่ชื่อเมนู / คำอธิบาย / ประกาศ) */
const EMOJI = [
  ['🌶️ ความเผ็ด', [['🌶️', 'chili พริก เผ็ด spicy'], ['🌶️🌶️', 'medium เผ็ดกลาง'], ['🌶️🌶️🌶️', 'hot เผ็ดมาก'], ['🔥', 'fire ไฟ hot popular ขายดี'], ['🔥🔥', 'very hot'], ['🥵', 'very spicy เผ็ดมาก'], ['🫑', 'capsicum mild พริกหวาน ไม่เผ็ด']]],
  ['⭐ ป้าย / แนะนำ', [['⭐', 'star แนะนำ recommended'], ['🌟', 'star'], ['👍', 'like good'], ['❤️', 'love favourite'], ['🏆', 'best seller'], ['👨‍🍳', 'chef special เชฟแนะนำ'], ['🆕', 'new ใหม่'], ['✨', 'new sparkle'], ['💯', 'best'], ['🎉', 'promo party'], ['🎁', 'gift free ฟรี'], ['💰', 'deal save'], ['🏷️', 'sale tag ลดราคา'], ['⏰', 'limited time เวลาจำกัด'], ['📣', 'announcement ประกาศ'], ['⚠️', 'warning note หมายเหตุ'], ['❗', 'important'], ['✅', 'available yes'], ['❌', 'no not available'], ['🚫', 'sold out หมด']]],
  ['🥗 อาหารเฉพาะ / Dietary', [['🌱', 'vegan เจ วีแกน'], ['🥬', 'vegetarian มังสวิรัติ ผัก'], ['🌾', 'gluten wheat กลูเตน'], ['🥜', 'peanut nut ถั่ว allergy'], ['🦐', 'shellfish prawn กุ้ง seafood'], ['🐟', 'fish ปลา'], ['🥛', 'dairy milk นม lactose'], ['🥚', 'egg ไข่'], ['🫘', 'soy bean ถั่วเหลือง'], ['🐖', 'pork หมู'], ['🐄', 'beef เนื้อ'], ['🐔', 'chicken ไก่'], ['☪️', 'halal ฮาลาล'], ['🧄', 'garlic กระเทียม']]],
  ['🍜 อาหาร', [['🍜', 'noodle soup ก๋วยเตี๋ยว'], ['🍝', 'pasta pad thai เส้น'], ['🍛', 'curry แกง rice'], ['🍚', 'rice ข้าว'], ['🍙', 'rice ball'], ['🍣', 'sushi ซูชิ'], ['🍱', 'bento lunch box ข้าวกล่อง'], ['🥟', 'dumpling เกี๊ยว ขนมจีบ'], ['🍤', 'tempura fried prawn กุ้งทอด'], ['🥢', 'chopsticks ตะเกียบ'], ['🍲', 'hot pot stew ต้ม'], ['🥘', 'pan paella'], ['🥗', 'salad สลัด ยำ'], ['🍢', 'skewer satay สะเต๊ะ'], ['🍗', 'chicken wing ไก่ทอด'], ['🍖', 'meat bbq'], ['🥩', 'steak'], ['🦀', 'crab ปู'], ['🦑', 'squid ปลาหมึก'], ['🐙', 'octopus'], ['🍕', 'pizza พิซซ่า'], ['🍔', 'burger เบอร์เกอร์'], ['🍟', 'fries chips เฟรนช์ฟรายส์'], ['🌭', 'hot dog'], ['🌮', 'taco'], ['🌯', 'wrap burrito'], ['🥪', 'sandwich'], ['🥙', 'kebab'], ['🍳', 'egg breakfast'], ['🥞', 'pancake'], ['🧆', 'falafel'], ['🫕', 'fondue']]],
  ['🍰 ของหวาน / เครื่องดื่ม', [['🍰', 'cake เค้ก'], ['🧁', 'cupcake'], ['🍨', 'ice cream ไอศกรีม'], ['🍦', 'soft serve'], ['🍧', 'shaved ice น้ำแข็งไส'], ['🥭', 'mango sticky rice มะม่วง'], ['🍮', 'custard pudding'], ['🍩', 'donut'], ['🍪', 'cookie'], ['🍫', 'chocolate'], ['🧋', 'bubble tea ชานมไข่มุก'], ['☕', 'coffee กาแฟ'], ['🍵', 'tea ชา matcha'], ['🥤', 'soft drink น้ำอัดลม'], ['🧃', 'juice box น้ำผลไม้'], ['🍹', 'cocktail'], ['🍺', 'beer เบียร์'], ['🍷', 'wine ไวน์'], ['🥥', 'coconut มะพร้าว'], ['🍉', 'watermelon แตงโม'], ['🍋', 'lemon มะนาว']]],
  ['🛵 บริการ / ร้าน', [['🛵', 'delivery ส่ง'], ['🚗', 'drive car'], ['🛍️', 'pickup takeaway รับเอง'], ['🥡', 'takeaway box'], ['🍽️', 'dine in ทานที่ร้าน'], ['🪑', 'table seat โต๊ะ'], ['📅', 'booking reservation จอง'], ['📞', 'phone call โทร'], ['📍', 'location address ที่อยู่'], ['🕒', 'opening hours เวลาเปิด'], ['🎄', 'christmas คริสต์มาส'], ['🎆', 'new year ปีใหม่'], ['🧧', 'chinese new year ตรุษจีน'], ['💳', 'card payment'], ['💵', 'cash เงินสด'], ['🏪', 'store shop ร้าน'], ['👋', 'hello welcome สวัสดี'], ['🙏', 'thank you ขอบคุณ'], ['😋', 'yummy อร่อย']]],
];
function emojiCard() {
  const box = $('#emobox'); if (!box) return; const q = (S.emoQ || '').toLowerCase().trim();
  const grp = EMOJI.map(([g, L]) => [g, L.filter(([e, k]) => !q || (g + ' ' + k + ' ' + e).toLowerCase().includes(q))]).filter(([, L]) => L.length);
  box.innerHTML = `<details class="card emocard" ${S.emoOpen !== false ? 'open' : ''}><summary><h2 style="display:inline;margin:0">😀 Emoji ร้านอาหาร</h2> <small class="muted">กดที่ emoji = คัดลอกทันที · กดหลายอันต่อกันได้ แล้วกด "คัดลอกทั้งหมด"</small></summary>
    <div class="row" style="gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap"><input id="emoq" placeholder="🔎 ค้นหา เช่น เผ็ด, vegan, กุ้ง, new" value="${esc(S.emoQ || '')}" style="width:240px">
      <input id="emotray" value="${esc(S.emoTray || '')}" placeholder="emoji ที่กดจะมาต่อกันตรงนี้" style="width:260px;font-size:18px"><button class="btn s p" id="emocp">📋 คัดลอกทั้งหมด</button><button class="btn s" id="emoclr">ล้าง</button></div>
    ${grp.map(([g, L]) => `<div class="emogrp"><div class="small muted">${esc(g)}</div><div class="emorow">${L.map(([e, k]) => `<button class="emo" data-emo="${esc(e)}" title="${esc(k)}">${e}</button>`).join('')}</div></div>`).join('') || '<p class="small muted">ไม่พบ emoji</p>'}</details>`;
  const cp = async t => { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } };
  box.querySelector('details').ontoggle = e => { S.emoOpen = e.target.open; };
  box.querySelectorAll('[data-emo]').forEach(b => b.onclick = async () => { const e = b.dataset.emo; await cp(e); S.emoTray = ($('#emotray').value || '') + e; $('#emotray').value = S.emoTray; toast('คัดลอก ' + e + ' แล้ว'); });
  $('#emotray').oninput = e => { S.emoTray = e.target.value; };
  $('#emocp').onclick = async () => { const t = $('#emotray').value; if (!t) return toast('ยังไม่ได้เลือก emoji', true); await cp(t); toast('คัดลอก ' + t + ' แล้ว'); };
  $('#emoclr').onclick = () => { S.emoTray = ''; $('#emotray').value = ''; };
  $('#emoq').oninput = e => { S.emoQ = e.target.value; const pos = e.target.selectionStart; emojiCard(); const n = $('#emoq'); n.focus(); n.setSelectionRange(pos, pos); };
}
/* 🌐 Old DNS records — keep the domain's old name servers so they can be reused later */
const dnsClean = d => String(d || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
async function dnsCard() {
  const box = $('#dnsbox'); if (!box) return;
  if (!S.dns) { const { data, error } = await sb.from('dns_records').select('*').order('domain'); if (error) { box.innerHTML = ''; return; } S.dns = data || []; }
  const q = dnsClean(S.dnsQ || ''); const all = !!S.dnsAll; const L = (q || all) ? S.dns.filter(x => !q || x.domain.includes(q) || (x.note || '').toLowerCase().includes(q) || x.ns.some(n => n.includes(q))) : [];
  box.innerHTML = `<div class="card"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><h2 style="flex:1;margin:0">🌐 DNS เก่าของร้าน <small>${S.dns.length} โดเมน · เก็บ Name Servers เดิมไว้ใช้ทีหลัง</small></h2>
      <input id="dnsq" placeholder="🔎 พิมพ์ชื่อโดเมน เช่น letseatthaieatery" value="${esc(S.dnsQ || '')}" style="width:280px"><button class="btn p s" id="dnsadd">+ เพิ่มโดเมน</button></div>
    ${L.length ? `<div class="tw dnsscroll"><table class="small dnst"><thead><tr><th>โดเมน</th><th>Name Servers เดิม</th><th>หมายเหตุ / รูป</th><th>บันทึกโดย</th><th></th></tr></thead><tbody>
      ${L.slice(0, 300).map(x => `<tr><td><b>${esc(x.domain)}</b></td><td>${x.ns.map((n, i) => `<div class="dnsns"><span class="muted">NS${i + 1}</span> <code>${esc(n)}</code></div>`).join('')}</td><td>${esc(x.note || '')}${(x.img || []).length ? `<div class="bimgs dnsimgs">${x.img.map(p => `<a class="bimg" data-dnsimg="${esc(p)}" href="#" target="_blank" rel="noopener" title="เปิดรูปขนาดเต็ม"><img alt=""></a>`).join('')}</div>` : ''}</td>
        <td class="muted">${esc(memberName(x.updated_by || x.created_by) || '')}<br>${fd(String(x.updated_at).slice(0, 10))}</td>
        <td style="white-space:nowrap"><button class="btn s p" data-dnscp="${x.id}" title="คัดลอก Name Servers ทั้งหมด">📋 คัดลอก NS</button> <button class="btn s" data-dnsed="${x.id}">✏️</button></td></tr>`).join('')}</tbody></table></div>`
      : `<p class="muted small">${!S.dns.length ? 'ยังไม่มีข้อมูล — กด + เพิ่มโดเมน แล้ววาง Name Servers จากหน้าโดเมนเดิม' : q ? 'ไม่พบโดเมนนี้ — กด + เพิ่มโดเมน เพื่อบันทึก' : 'พิมพ์ชื่อโดเมนในช่องค้นหาเพื่อดู Name Servers'}</p>`}
    ${S.dns.length && !q ? `<button class="btn s" id="dnsall">${all ? '▲ ซ่อนรายการ' : `▼ ดูทั้งหมด (${S.dns.length})`}</button>` : ''}</div>`;
  const inp = $('#dnsq'); inp.oninput = e => { S.dnsQ = e.target.value; const pos = e.target.selectionStart; dnsCard().then(() => { const n = $('#dnsq'); n.focus(); n.setSelectionRange(pos, pos); }); };
  $('#dnsadd').onclick = () => dnsModal(null);
  { const ims = [...box.querySelectorAll('[data-dnsimg]')]; if (ims.length) blkImgUrls(ims.map(a => a.dataset.dnsimg)).then(u => ims.forEach(a => { const v = u[a.dataset.dnsimg]; if (v) { a.href = v; a.querySelector('img').src = v; } })); }
  if ($('#dnsall')) $('#dnsall').onclick = () => { S.dnsAll = !S.dnsAll; dnsCard(); };
  box.querySelectorAll('[data-dnsed]').forEach(b => b.onclick = () => dnsModal(S.dns.find(x => String(x.id) === b.dataset.dnsed)));
  box.querySelectorAll('[data-dnscp]').forEach(b => b.onclick = async () => { const x = S.dns.find(y => String(y.id) === b.dataset.dnscp); if (!x) return; const t = x.ns.join('\n');
    try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); }
    toast(`คัดลอก Name Servers ${x.ns.length} ตัวของ ${x.domain} แล้ว`); });
}
function dnsModal(x) {
  const isNew = !x; x = x || { domain: dnsClean(S.dnsQ || ''), ns: [], note: '' };
  const ns = x.ns.length ? x.ns.slice() : ['', '', '', ''];
  openModal(`<h3>🌐 ${isNew ? 'เพิ่ม' : 'แก้'} DNS เก่า</h3>
    <label>ชื่อโดเมน *</label><input id="dn_d" value="${esc(x.domain)}" placeholder="เช่น letseatthaieatery.com.au">
    <label>Name Servers เดิม <span class="small muted">วางทีละบรรทัด หรือวางทั้งก้อนจากหน้าโดเมนก็ได้ ระบบแยกให้เอง</span></label>
    <textarea id="dn_ns" rows="5" placeholder="ns-1230.awsdns-25.org&#10;ns-970.awsdns-57.net&#10;ns-1705.awsdns-21.co.uk&#10;ns-60.awsdns-07.com">${esc(ns.filter(Boolean).join('\n'))}</textarea>
    <div class="small muted" id="dn_pv"></div>
    <label>หมายเหตุ</label><input id="dn_n" value="${esc(x.note || '')}" placeholder="เช่น ชื่อร้าน, ผู้ให้บริการเดิม (Crazy Domains), วันที่ย้าย">
    <label>รูปหลักฐาน <span class="small muted">หน้า DNS / Name Servers เดิม ไว้เป็นแผนสำรอง</span></label>
    <div class="dnsdrop" id="dn_drop" tabindex="0">📋 แคปหน้าจอแล้วคลิกตรงนี้ กด <b>Cmd+V</b> · หรือลากรูปมาวาง · หรือ <label style="display:inline;cursor:pointer;color:#1D4ED8;text-decoration:underline">เลือกไฟล์<input type="file" id="dn_f" accept="image/*" multiple style="display:none"></label></div>
    <div class="bimgs" id="dn_imgs"></div>
    <div class="actions">${!isNew ? '<button class="btn r s" id="dn_del" style="margin-right:auto">ลบ</button>' : ''}<button class="btn" id="dn_cx">ยกเลิก</button><button class="btn p" id="dn_sv">บันทึก</button></div>`);
  const imgs = Array.isArray(x.img) ? [...x.img] : []; let upN = 0;
  const drawImgs = async () => { const box = $('#dn_imgs'); if (!box) return; if (!imgs.length && !upN) { box.innerHTML = ''; return; }
    const urls = await blkImgUrls(imgs);
    box.innerHTML = imgs.map((p, i) => `<div class="bimg"><a href="${esc(urls[p] || '#')}" target="_blank" rel="noopener"><img src="${esc(urls[p] || '')}" alt=""></a><button type="button" data-dnimgx="${i}" title="เอารูปนี้ออก">×</button></div>`).join('') + (upN ? `<div class="bimg up">กำลังอัปโหลด…</div>` : '');
    box.querySelectorAll('[data-dnimgx]').forEach(b => b.onclick = () => { imgs.splice(+b.dataset.dnimgx, 1); drawImgs(); }); };
  const addFiles = async files => { for (const f of files) { if (!/^image\//.test(f.type)) continue; if (f.size > 10 * 1024 * 1024) { toast('รูปใหญ่เกิน 10 MB', true); continue; }
      upN++; drawImgs(); const ext = (f.type.split('/')[1] || 'png').replace('jpeg', 'jpg'); const path = `dns/${new Date().toISOString().slice(0, 7)}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await sb.storage.from('blocker-images').upload(path, f, { contentType: f.type }); upN--;
      if (error) toast('อัปโหลดรูปไม่สำเร็จ: ' + error.message, true); else imgs.push(path); drawImgs(); } };
  const pasteImgs = e => { const files = [...(e.clipboardData?.items || [])].filter(it => it.kind === 'file' && /^image\//.test(it.type)).map(it => it.getAsFile()).filter(Boolean);
    if (files.length) { e.preventDefault(); addFiles(files); toast('กำลังแนบรูป ' + files.length + ' รูป…'); } };
  ['#dn_drop', '#dn_ns', '#dn_n', '#dn_d'].forEach(sel => $(sel).addEventListener('paste', pasteImgs));
  const dz = $('#dn_drop'); dz.ondragover = e => { e.preventDefault(); dz.classList.add('on'); }; dz.ondragleave = () => dz.classList.remove('on');
  dz.ondrop = e => { e.preventDefault(); dz.classList.remove('on'); addFiles([...e.dataTransfer.files]); };
  $('#dn_f').onchange = e => { addFiles([...e.target.files]); e.target.value = ''; };
  drawImgs();
  const parse = () => [...new Set(($('#dn_ns').value.match(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/gi) || []).map(s => s.toLowerCase()).filter(s => /^ns|dns|\bns\d|name/i.test(s) || s.split('.').length >= 2))];
  const pv = () => { const L = parse(); $('#dn_pv').textContent = L.length ? `จะบันทึก ${L.length} ตัว: ${L.join(' · ')}` : ''; };
  $('#dn_ns').oninput = pv; pv();
  $('#dn_cx').onclick = closeModal;
  if ($('#dn_del')) $('#dn_del').onclick = async () => { if (!confirm(`ลบ DNS ของ ${x.domain}?`)) return; const { error } = await sb.from('dns_records').delete().eq('id', x.id);
    if (error) return toast('ลบไม่ได้: ' + error.message, true); closeModal(); S.dns = null; toast('ลบแล้ว'); dnsCard(); };
  $('#dn_sv').onclick = async () => { const d = dnsClean($('#dn_d').value); const L = parse();
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) return toast('ใส่ชื่อโดเมนให้ถูก เช่น shopname.com.au', true);
    if (upN) return toast('รอรูปอัปโหลดให้เสร็จก่อนนะ', true);
    if (!L.length && !imgs.length) return toast('ใส่ Name Servers หรือแนบรูปอย่างน้อย 1 อย่าง', true);
    const rec = { domain: d, ns: L, img: imgs, note: $('#dn_n').value.trim() || null, updated_by: S.me.code, updated_at: new Date().toISOString() };
    const q = isNew ? sb.from('dns_records').insert(Object.assign(rec, { created_by: S.me.code })) : sb.from('dns_records').update(rec).eq('id', x.id);
    const { error } = await q; if (error) return toast(/duplicate|unique/i.test(error.message) ? `มีโดเมน ${d} อยู่แล้ว — ค้นหาแล้วกด ✏️ เพื่อแก้` : 'บันทึกไม่ได้: ' + error.message, true);
    closeModal(); S.dns = null; S.dnsQ = d; toast('บันทึก DNS แล้ว'); dnsCard(); };
}
function toolsEditor() {
  let rows = toolsList().map(x => Object.assign({}, x));
  const draw = () => {
    openModal(`<h2>✏️ จัดการลิงก์ Tools</h2><p class="small muted">กลุ่ม · ชื่อ · ลิงก์ (https://...) — ลบแถวได้ที่ 🗑 · ลากลำดับด้วยปุ่ม ↑ ↓</p>
      <div class="tedit">${rows.map((r, i) => `<div class="trow"><input data-tg="${i}" value="${esc(r.g || '')}" placeholder="กลุ่ม"><input data-tn="${i}" value="${esc(r.n || '')}" placeholder="ชื่อ"><input data-tu="${i}" value="${esc(r.u || '')}" placeholder="https://...">
        <button class="btn s" data-up="${i}">↑</button><button class="btn s" data-dn="${i}">↓</button><button class="btn s r" data-del="${i}">🗑</button></div>`).join('')}</div>
      <div class="actions"><button class="btn" id="tadd">+ เพิ่มลิงก์</button><span style="flex:1"></span><button class="btn" id="tcx">ยกเลิก</button><button class="btn p" id="tsv">บันทึก</button></div>`);
    const sync = () => document.querySelectorAll('[data-tn]').forEach(x => { const i = +x.dataset.tn; rows[i] = { g: $(`[data-tg="${i}"]`).value.trim(), n: x.value.trim(), u: $(`[data-tu="${i}"]`).value.trim() }; });
    $('#tadd').onclick = () => { sync(); rows.push({ g: rows.length ? rows[rows.length - 1].g : '🛠️ เครื่องมือ', n: '', u: '' }); draw(); };
    document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { sync(); rows.splice(+b.dataset.del, 1); draw(); });
    document.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { sync(); const i = +b.dataset.up; if (i > 0) [rows[i - 1], rows[i]] = [rows[i], rows[i - 1]]; draw(); });
    document.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => { sync(); const i = +b.dataset.dn; if (i < rows.length - 1) [rows[i + 1], rows[i]] = [rows[i], rows[i + 1]]; draw(); });
    $('#tcx').onclick = closeModal;
    $('#tsv').onclick = async () => { sync(); const bad = rows.find(r => r.u && !/^https?:\/\//i.test(r.u)); if (bad) return toast('ลิงก์ต้องขึ้นต้นด้วย https:// — ' + bad.n, true);
      closeModal(); await save(sb.from('content').upsert({ key: 'tools_links', body: JSON.stringify(rows.filter(r => r.n)) }, { onConflict: 'key' }), 'บันทึกลิงก์แล้ว'); };
  };
  draw();
}

// ---------------- shell ----------------
const STAFF_TABS = [['home', 'Dashboard & Calendar'], ['tools', '🧰 Tools'], ['amigo', '🍽️ Food Amigo'], ['audit', 'Audit Reports'],
  ['blockers', 'ปัญหา & Followup'], ['hbank', '⏳ Hour Bank'], ['perf', 'Team Performance'], ['report', '📑 Report'], ['howto', '🎬 CW How to'], ['health', '🌱 Health Check']];
const KPI_TABS = [['score', '⭐ Scorecard & ประเมินเดือน'], ['tracker', 'รายชื่อร้าน'], ['settings', 'KPI Settings'], ['team', 'Team & Logins'], ['chlog', '📜 Log การแก้ไข'], ['alog', '🕵️ Log การเข้าใช้'], ['gcal', '🔔 Calendar & Chat'], ['hres', '🌱 Health Check ผล'], ['fy27', '🎯 เป้าหมาย FY2027']];
const VIEWS = { run: () => viewRun(), howto: () => viewHowto(), tools: () => viewTools(), home: () => viewHome(), tracker: () => viewTracker(), prelive: () => viewPrelive(), flow: () => viewFlow(), blockers: () => viewBlockers(), daily: () => viewDaily(),
  perf: () => viewPerf(), audit: () => viewAudit(), report: () => viewReport(), amigo: () => viewAmigo(), health: () => viewHealth(), hbank: () => viewHbank(), hres: () => viewHealthRes(), fy27: () => viewFy27(), score: () => viewScore(), feedback: () => viewFeedback(), gcal: () => viewGcal(), chlog: () => viewChlog(), alog: () => viewAlog(), dash: () => viewDash(), weekly: () => viewWeekly(), indiv: () => viewIndiv(), settings: () => viewSettings(), team: () => viewTeam() };
function render() {
  S.charts.forEach(c => c.destroy()); S.charts = [];
  document.documentElement.classList.remove('noscroll');
  if (S.needActor) return renderActor();
  if (!S.me) {
    $('#app').innerHTML = `<div class="login"><h1>Account not linked</h1><p>You are signed in as <b>${esc(S.session.user.email)}</b>, but this e-mail is not on the team list yet. Ask the Manager to add you in the Team tab.</p><button class="btn" id="out">Sign out</button></div>`;
    $('#out').onclick = () => sb.auth.signOut(); return;
  }
  { const hb = location.hash.match(/^#blk=(\d+)/), ht = location.hash.match(/^#tab=([a-z]+)/);
    if (hb || ht) { S.tab = hb ? 'blockers' : ht[1]; if (hb) S.blkHi = +hb[1]; history.replaceState(null, '', location.pathname + location.search); }
    const hm = location.hash.match(/^#run=(\d+)/); if (hm) { S.tab = 'run'; S.runId = +hm[1]; } else if (S.tab === 'run') S.tab = 'home'; }
  if (S.tab === 'daily') S.tab = 'perf';
  if (S.tab === 'prelive') S.tab = 'flow'; // Pre-Live Checklist now lives inside LIVE Process Flow + Record LIVE
  if (S.tab === 'feedback') { S.tab = 'flow'; S.scrollFb = true; }
  const inKpi = KPI_TABS.some(t => t[0] === S.tab);
  if (inKpi && !isMgr()) S.tab = 'home';
  S.lastAct = Date.now();
  const kpiOn = inKpi && isMgr();
  const override = kpiOn && S.settings.asof ? `<span class="badge b-warn">As-of override: ${fd(S.settings.asof)}</span>` : '';
  const vis = !!S.me.is_visitor; document.body.classList.toggle('visitor', vis);
  if (vis && ['hbank', 'health'].includes(S.tab)) S.tab = 'home';
  $('#app').innerHTML = `${vis ? '<div class="visbar">👀 บัญชี <b>Visitor</b> — เข้ามาดูข้อมูลได้อย่างเดียว ไม่ได้อยู่ในคิว LIVE และบันทึก/แก้ไขอะไรไม่ได้ · 📍 บัญชีนี้บันทึกตำแหน่งที่เข้าใช้ (กดอนุญาตตำแหน่งในเบราว์เซอร์)</div>' : ''}<div class="top"><div><div class="brand">LOCAL FOR YOU</div><h1>Restaurant Migration Tracker</h1></div>${override}<div class="sp"></div>
    <div class="who">${S.me.via_team ? `<button class="btn s" id="actor" title="เปลี่ยนคนที่ใช้งาน">👤 ${esc(S.me.name)} ▾</button>` : `${esc(S.me.name)} · ${esc(S.me.role)}`}${isMgr() ? ' ⭐' : ''}</div>
    ${S.mgrOn ? '<button class="btn s r" id="mlock">🔒 ล็อก Manager</button>' : `${S.me.via_team ? '' : '<button class="btn s" id="chpw">🔑 เปลี่ยนรหัส</button>'}<button class="btn s" id="out">Sign out</button>`}</div>
    <nav class="tabs">${STAFF_TABS.filter(t => !vis || !['hbank', 'health'].includes(t[0])).map(t => `<button data-tab="${t[0]}" class="${S.tab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}
      ${vis ? '' : isMgr() ? `<button data-tab="${kpiOn ? S.tab : 'score'}" class="kpitab ${kpiOn ? 'on' : ''}">🔓 KPI (Manager)</button>` : '<button class="kpitab" id="munlock">🔒 KPI (Manager)</button>'}</nav>
    ${kpiOn ? `<nav class="tabs sub">${KPI_TABS.map(t => `<button data-tab="${t[0]}" class="${S.tab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</nav>` : ''}<main id="main"></main>`;
  if ($('#out')) $('#out').onclick = () => { if (confirm('Sign out จาก Browser นี้? ครั้งหน้าต้องล็อกอินบัญชีทีมใหม่')) sbMain.auth.signOut(); };
  if ($('#mlock')) $('#mlock').onclick = () => lockMgr();
  if ($('#chpw')) $('#chpw').onclick = () => {
    openModal(`<h2>🔑 เปลี่ยนรหัสผ่าน</h2><p class="small muted">บัญชี ${esc(S.session.user.email)}</p><label>รหัสใหม่ (อย่างน้อย 8 ตัว)</label><input id="np1" type="password" autocomplete="new-password">
      <label>พิมพ์รหัสใหม่อีกครั้ง</label><input id="np2" type="password" autocomplete="new-password"><div class="actions"><button class="btn" id="cx">ยกเลิก</button><button class="btn p" id="sv">บันทึก</button></div>`);
    $('#cx').onclick = closeModal;
    $('#sv').onclick = async () => {
      const a = $('#np1').value, b = $('#np2').value;
      if (a.length < 8) return toast('รหัสต้องมีอย่างน้อย 8 ตัว', true); if (a !== b) return toast('รหัสสองช่องไม่ตรงกัน', true);
      const { error } = await sbMain.auth.updateUser({ password: a }); if (error) return toast(error.message, true);
      closeModal(); toast('เปลี่ยนรหัสผ่านแล้ว');
    };
  };
  if ($('#munlock')) $('#munlock').onclick = () => unlockModal();
  if ($('#actor')) $('#actor').onclick = () => { S.needActor = true; render(); };
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; if (/^#run=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); render(); });
  document.querySelectorAll('.top [data-new]').forEach(b => b.onclick = () => activityModal(b.dataset.new));
  if (S.tab !== S.logTab) { accessLog(S.logTab === undefined ? 'login' : 'page', S.tab); S.logTab = S.tab; }
  VIEWS[S.tab]();
}

// ---------------- dashboard ----------------
function viewDash() {
  const st = S.settings, a = asof();
  const per = C.periods(st); const p = per.find(x => x.key === S.period) || per[0];
  const D = C.dashboard(st, S.rests, S.blockers, a, p, S.memberFilter || null);
  const W = C.weekly(st, S.rests, a);
  const s = W.summary;
  const card = (l, v, sub) => `<div class="kpi"><div class="l">${l}</div><div class="v">${v}</div><div class="s">${sub || ''}</div></div>`;
  const fc = x => x instanceof Date ? fd(x) : (x || 'Not enough data yet');
  const statusCls = 'status-' + s.status.split(' ')[0];
  const prog = (num, cls) => { const v = D.total ? Math.min(1, num / D.total) : 0; return `<div class="bar ${cls}"><i style="width:${v * 100}%"></i></div><div class="small muted">${num} / ${D.total} (${pct(v)})</div>`; };
  const indiv = S.members.filter(m => m.active && !m.is_manager).map(m => {
    const out = k => S.rests.filter(r => r[C.STAGES[k].owner] === m.code && (() => { const d = C.STAGES[k].done(r); return d && d >= p.start && d <= p.end; })()).length;
    const mk = p.month || C.monthKey(p.start);
    const kr = S.kpi.find(k => k.month === mk && k.member_code === m.code);
    const res = kr && kr.finalized && kr.snapshot ? kr.snapshot : C.individual(st, m, mk, S.rests, S.blockers, kr, a);
    const apN = (S.acts || []).filter(x => x.kind === 'appointment' && x.member_code === m.code && (() => { const d = C.parseD(apptDay(x)); return d >= p.start && d <= p.end; })());
    return `<tr><td>${esc(m.name)}</td><td>${esc(m.role)}</td><td class="num">${apN.length}</td><td class="num">${apN.filter(x => x.status === 'No-show').length}</td><td class="num">${out('live')}</td>
      <td class="num">${pct(res.achievement)}</td><td class="num"><b>${res.score ?? '–'}</b></td><td class="small muted">${esc(mk)}${kr && kr.finalized ? ' · finalized' : ''}</td></tr>`;
  }).join('');
  const cats = Object.entries(D.cats).map(([c, v]) => `<tr><td>${esc(c)}</td><td class="num">${v.logged}</td><td class="num">${v.emp}</td><td class="num">${v.ext}</td><td class="num">${v.open}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No blockers logged</td></tr>';
  $('#main').innerHTML = `
  <div class="row card" style="align-items:center">
    <div><label>Period</label><select id="per">${per.map(x => `<option value="${x.key}" ${x.key === p.key ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</select></div>
    <div><label>Employee</label><select id="memf"><option value="">All</option>${S.members.filter(m => m.active).map(m => `<option value="${m.code}" ${m.code === S.memberFilter ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></div>
    <div class="sp" style="flex:1"></div>
    <div><div class="small muted">As of ${fd(a)}</div><span class="badge ${statusCls}" style="font-size:14px;padding:6px 14px">${s.status}</span></div>
  </div>
  <div class="card"><h2>Project overview <small>all time</small></h2><div class="grid">
    ${card('Go-Live target', D.total, 'project scope')}${card('Live completed', D.live, 'verified checklist only')}${card('Remaining to Live', Math.max(0, D.total - D.live))}
    ${card('Appointments booked', D.booked, 'booked + rescheduled')}${card('Open problems', S.blockers.filter(b => b.status !== 'Resolved').length, 'ปัญหา & Followup ที่ยังไม่เสร็จ')}${card('Forecast (Live)', fc(s.fcL), 'at current pace')}</div>
    <div style="margin-top:14px"><label>Live progress</label>${prog(D.live, 'live')}</div></div>
  <div class="card"><h2>Selected period <small>${esc(p.label)} · ${fd(p.start)} – ${fd(p.end)}</small></h2><div class="grid">
    ${card('Live in period', D.liveP, 'target ' + D.liveTargetP)}${card('No-show rate', pct(D.noShowRate), D.noShows + ' no-shows')}${card('Technical blockers', D.techOpen, 'open, incl. printer')}
    ${card('Required run rate', n1(s.reqL), 'Lives per effective day')}</div></div>
  <div class="charts"><div class="card"><h2>Weekly Live — target vs actual</h2><div class="chartbox"><canvas id="c2"></canvas></div></div>
    <div class="card"><h2>Cumulative Live</h2><div class="chartbox"><canvas id="c3"></canvas></div></div>
    <div class="card"><h2>Country breakdown</h2><div class="chartbox"><canvas id="c4"></canvas></div></div></div>
  <div class="card"><h2>Individual performance <small>output in period · score for the month of the period start</small></h2>
    <div class="tw"><table><thead><tr><th>Employee</th><th>Role</th><th class="num">Appointments</th><th class="num">No-shows</th><th class="num">Lives</th><th class="num">Month achievement</th><th class="num">Score (1-5)</th><th></th></tr></thead><tbody>${indiv}</tbody></table></div></div>
  <div class="charts"><div class="card"><h2>Blockers & no-shows <small>in period · employee-controlled vs external</small></h2>
    <div class="tw"><table><thead><tr><th>Category</th><th class="num">Logged</th><th class="num">Employee</th><th class="num">External</th><th class="num">Open now</th></tr></thead><tbody>${cats}</tbody></table></div></div>
    <div class="card"><h2>Overdue follow-ups <small>${D.overdueFU.length}</small></h2><div class="tw" style="max-height:300px"><table><thead><tr><th>Restaurant</th><th>Next follow-up</th><th>Owner</th><th>Blocker</th></tr></thead><tbody>
    ${D.overdueFU.slice(0, 50).map(r => `<tr><td>${esc(r.rid)} · ${esc(r.name)}</td><td>${badge(fd(r.next_fu), 'bad')}</td><td>${esc(memberName(r.case_owner))}</td><td class="small">${esc(r.blocker || '')}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">None 🎉</td></tr>'}</tbody></table></div></div></div>`;
  $('#per').onchange = e => { S.period = e.target.value; render(); };
  $('#memf').onchange = e => { S.memberFilter = e.target.value; render(); };
  if (window.Chart) {
    const labels = W.rows.map(r => r.label);
    const mk = (id, cfg) => S.charts.push(new Chart(document.getElementById(id), Object.assign({ options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } } }, cfg)));
    mk('c2', { type: 'bar', data: { labels, datasets: [{ label: 'Target', data: W.rows.map(r => r.live), backgroundColor: '#CBD5E1' }, { label: 'Actual', data: W.rows.map(r => r.la), backgroundColor: '#1D4ED8' }] } });
    mk('c3', { type: 'line', data: { labels, datasets: [{ label: 'Cumulative target', data: W.rows.map(r => r.cl), borderColor: '#94A3B8' }, { label: 'Cumulative actual', data: W.rows.map(r => r.start <= a ? r.cla : null), borderColor: '#1D4ED8' }] } });
    mk('c4', { type: 'bar', data: { labels: D.countries.map(c => c.country), datasets: [{ label: 'Restaurants', data: D.countries.map(c => c.total), backgroundColor: '#CBD5E1' }, { label: 'Live', data: D.countries.map(c => c.live), backgroundColor: '#1D4ED8' }] }, options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } } });
  }
}

// ---------------- tracker ----------------
function trackerRows() {
  const a = asof(); const ctx = { loggedRids: new Set(S.blockers.map(b => b.rid)), asof: a };
  const q = S.q.toLowerCase();
  return S.rests.map(r => ({ r, bs: C.buildStatus(r), live: C.isLive(r), flags: C.restaurantFlags(r, ctx) })).filter(x => {
    const r = x.r;
    if (q && !(r.rid + ' ' + r.name + ' ' + (r.country || '')).toLowerCase().includes(q)) return false;
    if (S.owner && ![r.case_owner, r.setup_owner, r.menu_owner, r.live_agent].includes(S.owner)) return false;
    switch (S.filter) {
      case 'notbuilt': return x.bs !== 'Fully Built';
      case 'built': return x.bs === 'Fully Built';
      case 'ready': return x.bs === 'Fully Built' && !x.live && r.mig_status !== 'Cancelled' && r.mig_status !== 'On Hold';
      case 'live': return x.live;
      case 'notlive': return !x.live && r.mig_status !== 'Cancelled';
      case 'blocked': return x.bs === 'Blocked' || !!r.blocker;
      case 'flags': return x.flags.length > 0;
      default: return true;
    }
  });
}
function viewTracker() {
  const rows = trackerRows();
  const sm = (k, r) => r[k] === 'Completed' ? badge('Done', 'good') : r[k] === 'Blocked' ? badge('Blocked', 'bad') : r[k] === 'In Progress' ? badge('In progress', 'blue') : badge('Not started', 'grey');
  $('#main').innerHTML = `<div class="card"><div class="row">
    <div style="flex:1;min-width:200px"><label>Search</label><input id="q" value="${esc(S.q)}" placeholder="ID, name, country"></div>
    <div><label>Show</label><select id="flt">${[['all', 'All'], ['notlive', 'Not Live yet'], ['live', 'Live completed'], ['blocked', 'Has problem / blocker'], ['flags', 'Needs attention']].map(o => `<option value="${o[0]}" ${o[0] === S.filter ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
    <div><label>Owner</label><select id="own">${memberOpts(S.owner)}</select></div>
    <button class="btn p" id="add">+ Restaurant</button><button class="btn" id="imp">Import CSV</button><button class="btn" id="exp">Export CSV</button></div>
    <p class="small muted">${rows.length} of ${S.rests.length} restaurants · Live is counted only when Migration Status = Live Completed, Actual Live Date set and all 4 Live checks are Yes / N/A.</p>
  <div class="tw"><table><thead><tr><th>ID</th><th>Restaurant</th><th>Country</th><th>Booking</th><th>Appt</th><th>Migration</th><th>Problem / blocker</th><th>Next FU</th><th>Live agent</th><th>Quick</th></tr></thead><tbody>
  ${rows.map(({ r, bs, live, flags }) => `<tr>
    <td><a href="#" data-edit="${esc(r.rid)}"><b>${esc(r.rid)}</b></a></td><td>${esc(r.name)}${flags.map(f => `<span class="flag">⚠ ${esc(f)}</span>`).join('')}</td><td>${esc(r.country || '')}</td>
    <td>${r.booking === 'No-show' ? badge('No-show', 'bad') : esc(r.booking || '')}</td><td class="small">${fd(r.appt_date)}</td>
    <td>${live ? badge('LIVE ✓', 'good') : esc(r.mig_status || '')}</td><td class="small">${esc(r.blocker || '')}</td><td class="small">${fd(r.next_fu)}</td>
    <td class="small">${esc(memberName(r.live_agent))}</td>
    <td style="white-space:nowrap"><button class="btn s r" data-q="live" data-rid="${esc(r.rid)}" ${live ? 'disabled' : ''}>Live</button></td></tr>`).join('') || '<tr><td colspan="10" class="muted">No restaurants yet — add one or import a CSV.</td></tr>'}
  </tbody></table></div></div>`;
  $('#q').oninput = e => { S.q = e.target.value; const pos = e.target.selectionStart; render(); const el = $('#q'); el.focus(); el.setSelectionRange(pos, pos); };
  $('#flt').onchange = e => { S.filter = e.target.value; render(); };
  $('#own').onchange = e => { S.owner = e.target.value; render(); };
  $('#add').onclick = () => restaurantModal(null);
  $('#imp').onclick = importModal;
  $('#exp').onclick = () => {
    const keys = Object.keys(CSV_HEAD);
    download('migration-master-tracker.csv', toCsv([keys.map(k => CSV_HEAD[k]).concat(['Overall Build Status', 'Live Completed (verified)', 'Last Updated'])]
      .concat(S.rests.map(r => keys.map(k => r[k]).concat([C.buildStatus(r), C.isLive(r) ? 'Yes' : 'No', (r.updated_at || '').slice(0, 10)])))));
  };
  document.querySelectorAll('[data-edit]').forEach(a => a.onclick = e => { e.preventDefault(); restaurantModal(S.rests.find(r => r.rid === a.dataset.edit)); });
  document.querySelectorAll('[data-q]').forEach(b => b.onclick = async () => {
    const r = S.rests.find(x => x.rid === b.dataset.rid); const t = C.iso(C.today());
    if (b.dataset.q === 'live') return restaurantModal(r, true);
    const patch = b.dataset.q === 'setup' ? { setup_status: 'Completed', setup_date: r.setup_date || t, setup_owner: r.setup_owner || S.me.code }
      : { menu_status: 'Completed', menu_date: r.menu_date || t, menu_owner: r.menu_owner || S.me.code };
    await save(sb.from('restaurants').update(patch).eq('rid', r.rid), r.rid + ' updated');
  });
}
function restaurantModal(r, focusLive) {
  const isNew = !r; r = r || { country: 'Australia', setup_status: 'Not Started', menu_status: 'Not Started', mkt_status: 'Not Required', booking: 'Not Booked', mig_status: 'Not Ready', case_owner: S.me.code };
  if (focusLive) r = Object.assign({}, r, { live_agent: r.live_agent || S.me.code, mig_status: 'Live Completed', actual_live: r.actual_live || C.iso(C.today()) });
  const f = (name, label, type = 'text') => `<div><label>${label}</label><input name="${name}" type="${type}" value="${esc(r[name] ?? '')}"></div>`;
  const s = (name, label, list) => `<div><label>${label}</label><select name="${name}">${opts(list, r[name])}</select></div>`;
  const m = (name, label) => `<div><label>${label}</label><select name="${name}">${memberOpts(r[name])}</select></div>`;
  openModal(`<h3>${isNew ? 'New restaurant' : esc(r.rid) + ' · ' + esc(r.name)}</h3>
  <div id="rf"><div class="fg">${isNew ? f('rid', 'Restaurant ID *') : `<input type="hidden" name="rid" value="${esc(r.rid)}">`}${f('name', 'Restaurant name *')}${s('country', 'Country', S.settings.countries || ['Australia'])}${m('case_owner', 'Assigned case owner')}</div>
  <div class="sec">Booking</div><div class="fg">${s('booking', 'Booking status', L.BOOK)}${f('booked_on', 'Appointment booked on', 'date')}${f('appt_date', 'Appointment date', 'date')}</div>
  <div class="sec" id="livesec">Live / migration</div><div class="fg">${m('live_agent', 'Live agent')}${s('mig_status', 'Migration status', L.MIG)}${f('target_live', 'Target Live date', 'date')}${f('actual_live', 'Actual Live date', 'date')}
    ${s('chk_install', 'Live check: Installation', L.CHK)}${s('chk_printer', 'Live check: Printer connected', L.CHK)}${s('chk_test', 'Live check: Test order', L.CHK)}${s('chk_booking', 'Live check: Booking test', L.CHK)}</div>
  <div class="sec">Follow-up</div><div class="fg">${f('blocker', 'Blocker reason')}${f('next_fu', 'Next follow-up date', 'date')}</div>
  <label>Notes</label><textarea name="notes">${esc(r.notes ?? '')}</textarea></div>
  <p class="small muted">Live is counted only with Migration Status = Live Completed, an Actual Live date and all 4 checks Yes / N/A. If there is a blocker, also add it to the Blocker Log.</p>
  <div class="actions">${!isNew && isMgr() ? '<button class="btn r" id="del" style="margin-right:auto">Delete</button>' : ''}<button class="btn" id="cx">Cancel</button><button class="btn p" id="sv">Save</button></div>`);
  if (focusLive) document.getElementById('livesec').scrollIntoView();
  $('#cx').onclick = closeModal;
  if ($('#del')) $('#del').onclick = async () => { if (confirm('Delete ' + r.rid + '? This cannot be undone.')) { closeModal(); await save(sb.from('restaurants').delete().eq('rid', r.rid), 'Deleted'); } };
  $('#sv').onclick = async () => {
    const d = formData($('#rf'));
    if (!d.rid || !d.name) return toast('Restaurant ID and name are required', true);
    if (isNew && S.rests.some(x => x.rid.toLowerCase() === d.rid.toLowerCase())) return toast('Restaurant ID already exists', true);
    if (d.mig_status === 'Live Completed' && !C.isLive(d)) { if (!confirm('Live checks / date are not complete — this restaurant will NOT be counted as Live yet. Save anyway?')) return; }
    closeModal();
    await save(isNew ? sb.from('restaurants').insert(d) : sb.from('restaurants').update(d).eq('rid', r.rid), 'Saved');
  };
}
function importModal() {
  openModal(`<h3>Import restaurants (CSV)</h3><p class="small muted">Paste CSV/TSV with a header row, or choose a file. Recognised headers: ${Object.values(CSV_HEAD).map(esc).join(', ')}. Also accepts the Google Sheet "Migration Master Tracker" export. Existing IDs are updated, new IDs are added. Owners can be team codes (e.g. TON) or names.</p>
  <input type="file" id="cf" accept=".csv,.txt,.tsv"><label>…or paste here</label><textarea id="ct" style="min-height:180px"></textarea>
  <div id="cprev" class="small muted"></div><div class="actions"><button class="btn" id="cx">Cancel</button><button class="btn" id="pv">Preview</button><button class="btn p" id="go">Import</button></div>`);
  $('#cx').onclick = closeModal;
  $('#cf').onchange = async e => { const f = e.target.files[0]; if (f) $('#ct').value = await f.text(); };
  const build = () => {
    const rows = parseCsv($('#ct').value); if (rows.length < 2) return { recs: [], err: 'Need a header row and at least one data row' };
    const head = rows[0].map(h => h.trim().toLowerCase());
    const idx = {}; for (const [k, h] of Object.entries(CSV_HEAD)) { const i = head.indexOf(h.toLowerCase()); if (i >= 0) idx[k] = i; }
    if (idx.rid === undefined || idx.name === undefined) return { recs: [], err: 'Columns "Restaurant ID" and "Restaurant Name" are required' };
    const byName = {}; S.members.forEach(m => { byName[m.name.toLowerCase()] = m.code; byName[m.code.toLowerCase()] = m.code; byName[m.name.split(' ')[0].toLowerCase()] = m.code; });
    const seen = new Set(); const recs = []; const dup = [];
    rows.slice(1).forEach(row => {
      const o = {}; for (const [k, i] of Object.entries(idx)) { let v = (row[i] || '').trim(); if (DATE_FIELDS.has(k)) v = normDate(v); else if (['case_owner', 'setup_owner', 'menu_owner', 'live_agent'].includes(k) && v) v = byName[v.toLowerCase()] || v; o[k] = v === '' ? null : v; }
      if (!o.rid) return; if (seen.has(o.rid)) { dup.push(o.rid); return; } seen.add(o.rid); recs.push(o);
    });
    return { recs, dup };
  };
  $('#pv').onclick = () => { const b = build(); $('#cprev').innerHTML = b.err ? `<span class="flag">${esc(b.err)}</span>` : `${b.recs.length} restaurants ready (${b.recs.filter(r => S.rests.some(x => x.rid === r.rid)).length} updates)${b.dup.length ? ` · skipped duplicate IDs in file: ${esc(b.dup.join(', '))}` : ''}`; };
  $('#go').onclick = async () => {
    const b = build(); if (b.err) return toast(b.err, true); if (!b.recs.length) return toast('Nothing to import', true);
    closeModal();
    for (let i = 0; i < b.recs.length; i += 200) { const { error } = await sb.from('restaurants').upsert(b.recs.slice(i, i + 200), { onConflict: 'rid' }); if (error) return toast(error.message, true); }
    toast(b.recs.length + ' restaurants imported'); await loadAll(); render();
  };
}

// ---------------- blockers ----------------
const REVIEW2 = [['Pending', '—'], ['Noted', '✓ Noted'], ['Confirmed External', '✓ ปัญหาภายนอก (ลดเป้าได้)'], ['Rejected - Employee Responsible', '✗ พนักงานรับผิดชอบ'], ['Needs More Info', '? ขอข้อมูลเพิ่ม']];
const BST2 = [['Open', '🔴 Open'], ['Follow-up Done', '🟡 ตามแล้ว รอผล'], ['Escalated', '🟠 Escalated'], ['Resolved', '✅ เสร็จแล้ว']];
async function setBlocker(b, patch, msg) {
  const t = C.iso(C.today());
  if (patch.status === 'Resolved') Object.assign(patch, { res_date: t, fu_done: b.fu_done || t });
  if (patch.status === 'Follow-up Done' && !b.fu_done) patch.fu_done = t;
  if (patch.status && patch.status !== 'Resolved' && b.status === 'Resolved') patch.res_date = null;
  const ids = [b.id, ...((S.blkDups || {})[b.id] || [])]; /* duplicates of the same problem change together */
  await save(sb.from('blockers').update(patch).in('id', ids), msg);
}
/* LIVE follow-up fixed -> choose: LIVE done, or another call is needed */
function liveOutcomeModal(b, name, onCancel) {
  openModal(`<h2>✅ แก้เสร็จแล้ว — ${esc(name)}</h2><p class="small muted">${esc(b.category || '')}${b.description ? ' · ' + esc(b.description) : ''}</p>
    <div class="grid" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px">
      <button class="btn p" id="lo_live" style="padding:16px;font-size:16px">🎉 LIVE แล้ว<div class="small" style="font-weight:400;opacity:.9;margin-top:4px">นับ LIVE ร้านนี้ · 486 = Completed · แจ้งแชท</div></button>
      <button class="btn t" id="lo_call" style="padding:16px;font-size:16px">📅 Another call is needed<div class="small" style="font-weight:400;opacity:.9;margin-top:4px">ยังไม่นับ LIVE · ลงประกาศให้ทีมนัด LIVE call ใหม่</div></button></div>
    <div class="actions"><button class="btn" id="lo_cx">ยกเลิก</button></div>`);
  $('#lo_cx').onclick = () => { closeModal(); if (onCancel) onCancel(); };
  $('#lo_live').onclick = async () => { closeModal(); await setBlocker(b, { status: 'Resolved', outcome: 'live' }, 'LIVE แล้ว 🎉 นับ LIVE ร้านนี้แล้ว'); };
  $('#lo_call').onclick = async () => { closeModal(); await setBlocker(b, { status: 'Resolved', outcome: 'call' }, 'บันทึกแล้ว — ยังไม่นับ LIVE');
    annModal({ d: C.iso(C.today()), blk: b.id, t: `📅 Need to reschedule LIVE call — ${name}`,
      b: `สิ่งที่ทำให้ LIVE ไม่ได้ แก้เรียบร้อยแล้ว (${b.category || ''}${b.description ? ': ' + b.description : ''})\nต้องนัดร้าน LIVE call ใหม่ · ผู้ดูแล: ${memberName(b.employee)}\nนัดแล้วลงใน Dashboard & Calendar` }); };
}
function viewBlockers() {
  const a = asof();
  const rn = b => (S.rests.find(r => r.rid === b.rid) || {}).name || b.store_name || b.rid || '';
  /* No-show is kept for KPI but not shown in Problems & Follow-up (it is not a problem to follow up) */
  const isNs = b => b.category === 'No-show'; const BL = S.blockers.filter(b => !isNs(b));
  let openN = 0;
  const isCdb = b => b.created_by === 'system:custdb';
  /* the same problem logged twice (same store + type + text) shows once; ticking it closes all copies */
  S.blkDups = {}; const dedupe = L => { const seen = {}; return L.slice().sort((x, y) => (x.id || 0) - (y.id || 0)).filter(b => {
      const k = rkey(rn(b)) + '|' + (b.category || '') + '|' + String(b.description || '').toLowerCase().replace(/[^a-z0-9ก-๙]+/g, '');
      if (seen[k]) { (S.blkDups[seen[k].id] = S.blkDups[seen[k].id] || []).push(b.id); return false; } seen[k] = b; return true; })
    .sort((x, y) => L.indexOf(x) - L.indexOf(y)); };
  const openL = dedupe(BL.filter(b => b.status !== 'Resolved' && !isCdb(b)));
  openN = openL.length + BL.filter(b => b.status !== 'Resolved' && isCdb(b)).length;
  const cdbC = S.blockers.filter(b => b.status !== 'Resolved' && isCdb(b) && b.tag !== 'queue');
  const cdbQ = S.blockers.filter(b => b.status !== 'Resolved' && isCdb(b) && b.tag === 'queue');
  const doneL = S.bOpen ? [] : dedupe(BL.filter(b => b.status === 'Resolved')).sort((x, y) => String(y.res_date || y.log_date || '').localeCompare(String(x.res_date || x.log_date || '')));
  const brow = (b, span) => { const i = C.blockerInfo(b, a); const done = b.status === 'Resolved'; const days = Math.round((C.today() - C.parseD(b.log_date)) / C.DAY);
    const can = true; /* everyone in the team can open and edit a problem */
    return `<tr class="${done ? 'done' : ''}${S.blkHi === b.id ? ' blkhi' : ''}" data-blkrow="${b.id}"><td style="text-align:center"><input type="checkbox" class="tick" data-tick="${b.id}" ${done ? 'checked' : ''} ${can ? '' : 'disabled'} title="ติ๊กเมื่อแก้เสร็จ"></td>
    ${span === 0 ? '' : `<td class="small"${span > 1 ? ` rowspan="${span}"` : ''}>${fd(b.log_date)}${!done && days > 0 ? `<div style="color:${days >= 2 ? 'var(--badT)' : 'var(--warnT)'};font-weight:700">${days} วัน</div>` : ''}${done && b.res_date ? `<div class="small" style="color:var(--goodT)">เสร็จ ${fd(b.res_date)}</div>` : ''}</td>
    <td${span > 1 ? ` rowspan="${span}"` : ''}><b>${esc(rn(b))}</b>${span > 1 ? `<div class="small muted">${span} เรื่อง</div>` : ''}</td><td${span > 1 ? ` rowspan="${span}"` : ''}>${esc(memberName(b.employee))}</td>`}<td class="small">${esc(b.category || '')}${b.activity_id && b.status !== 'Resolved' ? `<div>${(S.acts || []).some(x => x.id === b.activity_id && x.kind === 'live') ? `<button class="bpill" data-blive="${b.activity_id}" title="เปิดบันทึก LIVE เดิมของร้านนี้ แล้วติ๊กข้อที่ค้างต่อ">▶ Continue LIVE</button>` : badge('⏳ LIVE รอติ๊ก', 'warn')}</div>` : b.activity_id && b.outcome === 'call' ? `<div>${badge('📅 ต้องนัด call ใหม่', 'warn')}</div>` : b.activity_id && done ? `<div>${badge('🎉 LIVE แล้ว', 'good')}</div>` : ''}${b.party && b.created_by !== 'system:custdb' ? `<div class="muted">${esc(b.party)}</div>` : ''}</td>
    <td class="small">${esc(b.description || '')}${b.evidence ? ` <a href="${esc(b.evidence)}" target="_blank" rel="noopener">หลักฐาน</a>` : ''}${(b.images || []).length ? `<div class="bthumbs">${b.images.map(p => `<a data-bimg="${esc(p)}" target="_blank" rel="noopener"><img data-bimgsrc="${esc(p)}" alt="🖼️"></a>`).join('')}</div>` : ''}</td>
    <td class="small">${fd(b.fu_due)}${!done && i.fu === 'Overdue' ? ' ' + badge('เลยกำหนด', 'bad') : ''}</td>
    <td><select class="mini" data-bst="${b.id}" ${can ? '' : 'disabled'}>${BST2.map(o => `<option value="${o[0]}" ${(b.status || 'Open') === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></td>
    <td>${isMgr() ? `<select class="mini" data-brv="${b.id}">${REVIEW2.map(o => `<option value="${o[0]}" ${(b.review || 'Pending') === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>` : `<span class="small">${esc((REVIEW2.find(o => o[0] === (b.review || 'Pending')) || ['', ''])[1])}</span>`}</td>
    <td style="white-space:nowrap">${can ? `<button class="btn s" data-b="${b.id}">แก้ไข</button>` : ''}${(isMgr() || (S.me && S.me.is_manager)) ? ` <button class="btn s r" data-bdel="${b.id}" title="ลบรายการนี้ (เช่น บันทึกซ้ำ)">🗑️ ลบ</button>` : ''}${done && (b.activity_id ? b.outcome === 'call' : /no-show|reschedule/i.test(b.category || '')) ? (annList().some(x => x.blk === b.id) ? `<div class="small" style="color:var(--goodT);margin-top:4px">📢 ประกาศนัด LIVE ใหม่แล้ว</div>` : `<button class="btn s t" style="margin-top:4px" data-resched="${b.id}" title="สิ่งที่ทำให้ LIVE ไม่ได้แก้แล้ว — ต้องนัด LIVE call ใหม่ · ลงประกาศให้ทีม">📅 Need to reschedule LIVE call</button>`) : ''}</td></tr>`; };
  /* merge: one store cell for consecutive rows of the same store (problems listed separately on the right) */
  const bRows = (L, merge) => { if (!merge) return L.map(b => brow(b)).join('');
    let out = '';
    for (let i = 0; i < L.length;) { let j = i + 1; while (j < L.length && rn(L[j]) === rn(L[i])) j++;
      for (let k = i; k < j; k++) out += brow(L[k], k === i ? j - i : 0); i = j; }
    return out; };
  const bTable = (L, empty, merge) => `<div class="tw"><table class="blk${merge ? ' merged' : ''}"><thead><tr><th>เสร็จ</th><th>วันที่</th><th>ร้าน</th><th>ผู้ดูแล</th><th>ปัญหา</th><th>รายละเอียด</th><th>ต้องตามภายใน</th><th>สถานะ</th><th>Manager Noted</th><th></th></tr></thead><tbody>${bRows(L, merge) || empty}</tbody></table></div>`;
  $('#main').innerHTML = `<div class="card"><div class="row" style="align-items:center"><button class="btn p" id="addb">+ บันทึกปัญหา & Followup</button><button class="btn" id="expb">Export CSV</button>
    <div style="flex:1"></div><label class="small" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" id="bopen" style="width:auto" ${S.bOpen ? 'checked' : ''}> แสดงเฉพาะที่ยังไม่เสร็จ (${openN})</label></div>
  <div class="note" style="margin-top:10px">💬 บันทึกแล้วแจ้งเข้า <b>Google Chat</b> ทันที และ<b>เตือนซ้ำทุก 2 วัน</b>จนกว่าจะ<b>ติ๊ก ✓ เสร็จ</b> · วันที่แก้เสร็จ = วันที่ติ๊ก · เปลี่ยนสถานะได้จากตารางนี้เลย</div>
  ${bTable(openL, '<tr><td colspan="10" class="muted">🎉 ไม่มีปัญหาค้าง</td></tr>')}
  ${[['cdbq', '⏳ งานหลัง LIVE ที่ยังขาดไฟล์ — MIG QUEUE to LIVE', cdbQ, 'ร้านที่รอ LIVE'], ['cdbc', '📂 งานหลัง LIVE ที่ยังขาดไฟล์ — MIG Complete', cdbC, 'ร้านที่ LIVE แล้ว (รวมร้านที่กลับไประบบเก่า)']].filter(x => x[2].length).map(([id, t, L, sub]) =>
    `<details class="blkdone cdbgrp" data-cdbg="${id}" ${S['bOpen_' + id] ? 'open' : ''}><summary><b>${t}</b> <span class="small muted">${new Set(L.map(b => b.rid || b.store_name)).size} ร้าน · ${L.length} รายการ (📂 Customer DB ${L.filter(b => b.category === 'Customer Data Export').length} · 🎨 Flyers ${L.filter(b => b.category === 'Flyers Missing').length} · 🔳 Dine-in QR ${L.filter(b => b.category === 'Dine-in QR Missing').length}) · ${sub} · ระบบเช็ก Drive ทุก 15 นาที พอไฟล์ขึ้นจะปิดให้เอง</span></summary>${bTable(L.slice().sort((a, b) => rn(a).localeCompare(rn(b)) || String(a.category).localeCompare(String(b.category))), '', true)}</details>`).join('')}${doneL.length ? `<details class="blkdone" ${S.bDoneOpen ? 'open' : ''}><summary><b>✅ แก้เสร็จแล้ว</b> <span class="small muted">${doneL.length} รายการ · กดเพื่อดู</span></summary>${bTable(doneL, '')}</details>` : ''}</div>`;
  { const ps = [...document.querySelectorAll('[data-bimgsrc]')].map(x => x.dataset.bimgsrc); if (ps.length) blkImgUrls(ps).then(u => { document.querySelectorAll('[data-bimgsrc]').forEach(im => { if (u[im.dataset.bimgsrc]) { im.src = u[im.dataset.bimgsrc]; im.parentElement.href = u[im.dataset.bimgsrc]; } }); }); }
  if (S.blkHi) { const row = document.querySelector(`[data-blkrow="${S.blkHi}"]`); if (row) setTimeout(() => row.scrollIntoView({ block: 'center' }), 50); else if (S.blockers.length) toast('ไม่พบรายการนี้ (อาจถูกลบไปแล้ว)', true); setTimeout(() => { S.blkHi = null; }, 15000); }
  document.querySelectorAll('[data-resched]').forEach(x => x.onclick = () => { const b = S.blockers.find(y => String(y.id) === x.dataset.resched); if (!b) return;
    annModal({ d: C.iso(C.today()), blk: b.id, t: `📅 Need to reschedule LIVE call — ${rn(b)}`,
      b: `สิ่งที่ทำให้ LIVE ไม่ได้ แก้เรียบร้อยแล้ว (${b.category || ''}${b.description ? ': ' + b.description : ''})\nต้องนัดร้าน LIVE call ใหม่ · ผู้ดูแล: ${memberName(b.employee)}\nนัดแล้วลงใน Dashboard & Calendar` }); });
  $('#bopen').onchange = e => { S.bOpen = e.target.checked; render(); };
  document.querySelectorAll('.blkdone').forEach(dd => dd.ontoggle = () => { if (dd.dataset.cdbg) S['bOpen_' + dd.dataset.cdbg] = dd.open; else S.bDoneOpen = dd.open; });
  $('#addb').onclick = () => blockerModal(null);
  $('#expb').onclick = () => download('blocker-noshow-log.csv', toCsv([['Date', 'Restaurant ID', 'Restaurant Name', 'Employee', 'Issue Category', 'Issue Description', 'Evidence Link', 'Responsible Party', 'Follow-up Due Date', 'Follow-up Completed Date', 'Resolved Date', 'Status', 'Manager Noted']]
    .concat(S.blockers.map(b => [b.log_date, b.rid, rn(b), b.employee, b.category, b.description, b.evidence, b.party, b.fu_due, b.fu_done, b.res_date, b.status, b.review]))));
  document.querySelectorAll('[data-b]').forEach(x => x.onclick = () => blockerModal(S.blockers.find(b => String(b.id) === x.dataset.b)));
  document.querySelectorAll('[data-blive]').forEach(x => x.onclick = e => { e.preventDefault(); e.stopPropagation(); const act = (S.acts || []).find(y => String(y.id) === x.dataset.blive); if (act) activityModal('live', act); else toast('ไม่เจอบันทึก LIVE นี้', true); });
  /* click anywhere on a row (not on its controls) = open the problem to edit */
  document.querySelectorAll('tr[data-blkrow]').forEach(tr => { tr.style.cursor = 'pointer'; tr.onclick = e => { if (e.target.closest('input,select,button,a,label')) return;
    const b = S.blockers.find(y => String(y.id) === tr.dataset.blkrow); if (b) blockerModal(b); }; });
  document.querySelectorAll('[data-bdel]').forEach(x => x.onclick = async () => { const b = S.blockers.find(y => String(y.id) === x.dataset.bdel); if (!b) return;
    if (!confirm(`ลบปัญหานี้?\n\n${rn(b)} · ${b.category || ''}\n${String(b.description || '').slice(0, 120)}\n\nลบแล้วกู้คืนไม่ได้ และจะหยุดเตือนใน Chat`)) return;
    x.disabled = true; await save(sb.from('blockers').delete().eq('id', b.id), 'ลบแล้ว'); });
  const toPrelive = b => { goFlow(rn(b));
    toast('ติ๊กข้อที่แก้แล้วในกล่อง ✅ Pre-Live System Check — ครบแล้วระบบจะปิด follow-up นี้ให้เอง'); };
  document.querySelectorAll('[data-tick]').forEach(x => x.onchange = async () => {
    const b = S.blockers.find(y => String(y.id) === x.dataset.tick);
    if (x.checked && b.category === 'Pre-Live Incomplete') { x.checked = false; return toPrelive(b); }
    if (x.checked && b.category === 'Website Button (External)') {
      if (!confirm(`ร้าน / เจ้าของเว็บติดปุ่มเสร็จแล้ว?\n${rn(b)}\n\nระบบจะปิด follow-up แล้วพาไปบันทึก LIVE ร้านนี้`)) { x.checked = false; return; }
      await setBlocker(b, { status: 'Resolved' }, 'ปิด follow-up แล้ว');
      const n = rn(b).trim().toLowerCase(); const p = plStores().find(z => z.store_name.trim().toLowerCase() === n);
      S.flowStore = p ? p.store_name : ''; S.tab = 'flow'; render(); setTimeout(() => { const el = $('#fpick'); if (el) el.scrollIntoView(); }, 600);
      return toast('บันทึก LIVE ร้านนี้ได้แล้ว — กด ✅ LIVE สำเร็จ');
    }
    if (x.checked && b.activity_id) { x.checked = false; return liveOutcomeModal(b, rn(b)); }
    if (x.checked) { if (!confirm(b.activity_id ? `แก้เสร็จแล้ว?\n${rn(b)} — ${b.category || ''}\n\nระบบจะนับ LIVE ร้านนี้ เปลี่ยน 486 เป็น Completed และแจ้ง Google Chat` : `แก้เสร็จแล้ว?\n${rn(b)} — ${b.category || ''}\n\nระบบจะหยุดเตือน และแจ้ง Google Chat ว่าแก้เรียบร้อย`)) { x.checked = false; return; } await setBlocker(b, { status: 'Resolved' }, 'เรียบร้อย ✅ แจ้ง Google Chat แล้ว'); }
    else { if (!confirm('เปิดปัญหานี้ใหม่? (ระบบจะเริ่มเตือนอีกครั้ง)')) { x.checked = true; return; } await setBlocker(b, { status: 'Open' }, 'เปิดใหม่แล้ว'); }
  });
  document.querySelectorAll('[data-bst]').forEach(x => x.onchange = async () => {
    const b = S.blockers.find(y => String(y.id) === x.dataset.bst);
    if (x.value === 'Resolved' && b.category === 'Pre-Live Incomplete') { x.value = b.status || 'Open'; return toPrelive(b); }
    if (x.value === 'Resolved' && b.activity_id) { const prev = b.status || 'Open'; x.value = prev; return liveOutcomeModal(b, rn(b)); }
    if (x.value === 'Resolved' && !confirm('แก้เสร็จแล้ว? ระบบจะหยุดเตือน')) { x.value = b.status || 'Open'; return; }
    await setBlocker(b, { status: x.value }, 'อัปเดตสถานะแล้ว');
  });
  document.querySelectorAll('[data-brv]').forEach(x => x.onchange = async () => { const b = S.blockers.find(y => String(y.id) === x.dataset.brv); await setBlocker(b, { review: x.value }, 'บันทึก Manager Noted แล้ว'); });
}
const __blkUrl = {};
async function blkImgUrls(paths) { const need = paths.filter(p => !__blkUrl[p] || __blkUrl[p].t < Date.now() - 50 * 60000);
  if (need.length) { const { data } = await sb.storage.from('blocker-images').createSignedUrls(need, 3600); (data || []).forEach(x => { if (x.signedUrl) __blkUrl[x.path] = { u: x.signedUrl, t: Date.now() }; }); }
  const o = {}; paths.forEach(p => { if (__blkUrl[p]) o[p] = __blkUrl[p].u; }); return o; }
function blockerModal(b) {
  const isNew = !b; b = b || { log_date: C.iso(C.today()), employee: S.me.code, status: 'Open', review: 'Pending', fu_due: C.iso(C.addWorkdays(C.today(), 2, C.holidaySet(S.settings))) };
  const f = (n, l, t = 'text') => `<div><label>${l}</label><input name="${n}" type="${t}" value="${esc(b[n] ?? '')}"></div>`;
  const s = (n, l, list) => `<div><label>${l}</label><select name="${n}">${opts(list, b[n], true)}</select></div>`;
  const r0 = S.rests.find(r => r.rid === b.rid);
  openModal(`<h3>${isNew ? '🚨 บันทึกปัญหา & Followup' : 'แก้ไขปัญหา'}</h3>${isNew ? '<p class="small muted">บันทึกแล้วจะแจ้งเข้า Google Chat ทันที และเตือนซ้ำทุก 2 วันจนกว่าจะติ๊ก ✓ เสร็จ ในตาราง</p>' : ''}${restList()}
    <div id="bf"><div class="fg">
    ${f('log_date', 'วันที่', 'date')}<div style="grid-column:span 2"><label>ชื่อร้าน *</label><input id="b_r" list="restlist" value="${esc(r0 ? r0.name : '')}" placeholder="พิมพ์ชื่อร้าน"></div>
    <div><label>ผู้ดูแล</label><select name="employee" ${isMgr() ? '' : 'disabled'}>${memberOpts(b.employee)}</select></div>${s('category', 'ประเภทปัญหา *', L.ISSUE)}${s('party', 'ปัญหามาจากใคร', L.PARTY)}
    ${f('fu_due', 'ต้องตามภายในวันที่', 'date')}${f('evidence', 'ลิงก์หลักฐาน (ถ้ามี)', 'url')}</div>
    <label>รายละเอียดปัญหา *</label><textarea name="description" placeholder="เช่น ร้านไม่รับสาย 3 ครั้ง, รอ IT แก้ปุ่ม, เครื่องปริ้นเสีย · 📋 ก็อปรูปมาแล้วกด Cmd+V วางในช่องนี้ได้เลย">${esc(b.description ?? '')}</textarea></div>
    <div class="bimgs" id="bimgs"></div><p class="small muted" style="margin:4px 0 0">📋 วางรูปได้เลย: ก็อปรูป / แคปหน้าจอ (Cmd+Ctrl+Shift+4) แล้วคลิกช่องรายละเอียด กด <b>Cmd+V</b> · หรือ <label class="lnk" style="display:inline;cursor:pointer;color:var(--accT,#2563eb);text-decoration:underline">เลือกรูปจากเครื่อง<input type="file" id="bimgf" accept="image/*" multiple style="display:none"></label></p>
    <div class="actions">${!isNew && (isMgr() || (S.me && S.me.is_manager)) ? '<button class="btn r s" id="del" style="margin-right:auto">🗑️ ลบปัญหานี้</button>' : ''}<button class="btn" id="cx">ยกเลิก</button><button class="btn p" id="sv">บันทึก</button></div>`);
  $('#cx').onclick = closeModal;
  /* pasted / chosen images -> storage "blocker-images", paths kept in blockers.images */
  const imgs = Array.isArray(b.images) ? [...b.images] : []; let upN = 0;
  const drawImgs = async () => { const box = $('#bimgs'); if (!box) return; if (!imgs.length && !upN) { box.innerHTML = ''; return; }
    const urls = await blkImgUrls(imgs);
    box.innerHTML = imgs.map((p, i) => `<div class="bimg"><a href="${esc(urls[p] || '#')}" target="_blank" rel="noopener"><img src="${esc(urls[p] || '')}" alt=""></a><button type="button" data-bimgx="${i}" title="เอารูปนี้ออก">×</button></div>`).join('') + (upN ? `<div class="bimg up">กำลังอัปโหลด ${upN}…</div>` : '');
    box.querySelectorAll('[data-bimgx]').forEach(x => x.onclick = () => { imgs.splice(+x.dataset.bimgx, 1); drawImgs(); }); };
  const addFiles = async files => { for (const f of files) { if (!/^image\//.test(f.type)) continue; if (f.size > 10 * 1024 * 1024) { toast('รูปใหญ่เกิน 10 MB', true); continue; }
      upN++; drawImgs(); const ext = (f.type.split('/')[1] || 'png').replace('jpeg', 'jpg'); const path = `${new Date().toISOString().slice(0, 7)}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await sb.storage.from('blocker-images').upload(path, f, { contentType: f.type }); upN--;
      if (error) toast('อัปโหลดรูปไม่สำเร็จ: ' + error.message, true); else imgs.push(path); drawImgs(); } };
  const ta = document.querySelector('#bf textarea[name="description"]');
  if (ta) ta.addEventListener('paste', e => { const files = [...(e.clipboardData?.items || [])].filter(it => it.kind === 'file' && /^image\//.test(it.type)).map(it => it.getAsFile()).filter(Boolean);
    if (files.length) { e.preventDefault(); addFiles(files); toast('กำลังแนบรูป ' + files.length + ' รูป…'); } });
  if ($('#bimgf')) $('#bimgf').onchange = e => { addFiles([...e.target.files]); e.target.value = ''; };
  drawImgs();
  if ($('#del')) $('#del').onclick = async () => { if (confirm('ลบรายการนี้?')) { closeModal(); await save(sb.from('blockers').delete().eq('id', b.id), 'ลบแล้ว'); } };
  $('#sv').onclick = async () => {
    const d = formData($('#bf')); if (!isMgr()) d.employee = b.employee || S.me.code;
    const name = $('#b_r').value.trim();
    if (!name || !d.category || !d.description) return toast('กรุณาใส่ชื่อร้าน ประเภทปัญหา และรายละเอียด', true);
    if (!d.log_date) d.log_date = C.iso(C.today());
    $('#sv').disabled = true; const r = await ensureRest(name); if (!r) { $('#sv').disabled = false; return; } d.rid = r.rid;
    if (upN) { $('#sv').disabled = false; return toast('รอรูปอัปโหลดให้เสร็จก่อนนะ', true); }
    d.images = imgs;
    if (isNew) { d.status = 'Open'; d.review = 'Pending'; }
    closeModal();
    await save(isNew ? sb.from('blockers').insert(d) : sb.from('blockers').update(d).eq('id', b.id), isNew ? 'บันทึกแล้ว · แจ้ง Google Chat แล้ว 💬' : 'บันทึกแล้ว');
  };
}

// ---------------- daily call log (บันทึกประจำวัน) ----------------
const TZS = [['Australia/Sydney', '🇦🇺 Sydney / NSW / Canberra'], ['Australia/Melbourne', '🇦🇺 Melbourne (VIC)'], ['Australia/Brisbane', '🇦🇺 Brisbane (QLD)'], ['Australia/Adelaide', '🇦🇺 Adelaide'],
  ['Australia/Perth', '🇦🇺 Perth'], ['Australia/Darwin', '🇦🇺 Darwin'], ['Australia/Hobart', '🇦🇺 Hobart'], ['Pacific/Auckland', '🇳🇿 New Zealand'], ['Europe/London', '🇬🇧 UK'], ['Asia/Bangkok', '🇹🇭 เวลาไทย']];
const tzName = tz => ({ 'Australia/Sydney': 'Sydney', 'Australia/Melbourne': 'Melbourne', 'Australia/Brisbane': 'Brisbane', 'Australia/Adelaide': 'Adelaide', 'Australia/Perth': 'Perth',
  'Australia/Darwin': 'Darwin', 'Australia/Hobart': 'Hobart', 'Pacific/Auckland': 'NZ', 'Asia/Bangkok': 'ไทย' }[tz] || tz);
const tzFlag = tz => tz === 'Asia/Bangkok' ? '🇹🇭' : tz === 'Pacific/Auckland' ? '🇳🇿' : '🇦🇺';
function tzParts(d, tz) { const o = {}; new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).forEach(p => o[p.type] = p.value); return o; }
function zonedToUtc(local, tz) { // 'YYYY-MM-DDTHH:mm' in tz -> Date
  const [d, t] = local.split('T'); const [y, m, dd] = d.split('-').map(Number); const [hh, mi] = t.split(':').map(Number);
  const want = Date.UTC(y, m - 1, dd, hh, mi); let g = want;
  for (let i = 0; i < 3; i++) { const p = tzParts(new Date(g), tz); const got = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute); g += want - got; }
  return new Date(g);
}
function utcToZonedInput(iso, tz) { const p = tzParts(new Date(iso), tz); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; }
const fmtTz = (iso, tz) => { const p = tzParts(new Date(iso), tz); return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`; };
const fmtHm = (iso, tz) => { const p = tzParts(new Date(iso), tz); return `${p.hour}:${p.minute}`; };
/* store time zone confidence (set by the 486-board sync): ❓ unknown zone · ⚠️ booking-page time in a state without daylight saving */
const tzOff = (iso, tz) => { const d = new Date(iso); const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d).reduce((o, x) => (o[x.type] = x.value, o), {});
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - d.getTime()) / 60000; };
function tzFlagOf(a) { const c = a.checklist || {}; if (!a.appt_at) return null;
  if (c.tz_unsure && !c.tz_manual) return { i: '❓', t: `ไม่แน่ใจเขตเวลาร้าน — ${c.tz_why || 'ไม่มีข้อมูล State'} · ตอนนี้แสดงเป็น ${tzName(c.tz || 'Australia/Sydney')} · โทรยืนยันเวลากับร้าน` };
  const tz = c.tz || 'Australia/Sydney';
  if (c.from_gcal && /Brisbane|Perth|Darwin/.test(tz) && tzOff(a.appt_at, 'Australia/Sydney') !== tzOff(a.appt_at, tz) + (tz.includes('Brisbane') ? 0 : tz.includes('Darwin') ? 30 : 120))
    return { i: '⚠️', t: `ร้านอยู่ ${tzName(tz)} (ไม่มี daylight saving) ช่วงนี้เวลาต่างจาก Sydney ${(tzOff(a.appt_at, 'Australia/Sydney') - tzOff(a.appt_at, tz)) / 60} ชม. · ร้านจองผ่านหน้าจอง อาจเข้าใจเวลาคลาด — ยืนยันเวลากับร้าน (${tzName(tz)} ${fmtHm(a.appt_at, tz)} = ไทย ${fmtHm(a.appt_at, 'Asia/Bangkok')} น.)` };
  return null; }
function dualTime(iso, tz) { tz = tz || 'Australia/Sydney'; return tz === 'Asia/Bangkok' ? `🇹🇭 ${fmtTz(iso, tz)}` : `${tzFlag(tz)} ${tzName(tz)} ${fmtTz(iso, tz)} → 🇹🇭 ไทย ${fmtHm(iso, 'Asia/Bangkok')} น.`; }
const RESULTS = { 'Not pickup': '📵 called - Not pickup', 'Appointment': '📅 Appointment', 'Call back': '🔁 ให้โทรกลับ', 'Left message': '💬 ฝากข้อความ / SMS', 'Declined': '🚫 ร้านปฏิเสธ', 'Other': '📝 อื่นๆ' };
function viewDaily() {
  const day = S.dailyDate; const mine = S.dailyMember || S.me.code;
  const rows = (S.calls || []).filter(c => c.call_date === day);
  const byM = code => rows.filter(c => c.member_code === code).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const team = S.members.filter(m => m.active);
  const sumRow = m => { const r = byM(m.code); const n = k => r.filter(c => c.result === k).length;
    return `<tr><td><b>${esc(m.name)}</b></td><td class="num">${r.length}</td><td class="num">${n('Appointment')}</td><td class="num">${n('Not pickup')}</td><td class="num">${n('Call back') + n('Left message')}</td><td class="num">${n('Declined')}</td>
      <td>${r.length ? (r.every(c => c.posted_at) ? badge('✓ ส่งเข้า Chat แล้ว', 'good') : `<button class="btn s t" data-post="${m.code}" ${isMgr() || m.code === S.me.code ? '' : 'disabled'}>📤 ส่งสรุปเข้า Chat</button>`) : ''}</td></tr>`; };
  const list = code => byM(code).map((c, i) => `<div class="call"><div class="cn">${i + 1}</div><div style="flex:1"><b>${esc(c.store_name)}</b> <span class="small">${RESULTS[c.result] || c.result}</span>${logT(c) ? ` <span class="small muted">· 🕒 ${logT(c)}</span>` : ''}
      ${c.appt_at ? `<div class="small">📅 ${dualTime(c.appt_at, c.tz)}</div>` : ''}${c.phone || c.contact ? `<div class="small">📞 ${esc([c.phone, c.contact].filter(Boolean).join(' - '))}</div>` : ''}${c.notes ? `<div class="small muted">${esc(c.notes)}</div>` : ''}</div>
      ${isMgr() || c.member_code === S.me.code ? `<button class="btn s" data-cedit="${c.id}">แก้ไข</button>` : ''}</div>`).join('') || '<p class="muted small">ยังไม่มีรายการ</p>';
  const host = $('#dailybox') || $('#main');
  host.innerHTML = `<div class="card"><div class="row" style="align-items:flex-end"><div><label>วันที่</label><input type="date" id="dd" value="${esc(day)}"></div>
      <div style="flex:1"><h2 style="margin:0">📞 บันทึกการโทรประจำวัน <small>ร้านที่ติดต่อวันนี้ · ลงนัดตรงนี้ได้เลย (เข้าปฏิทิน + Google Calendar อัตโนมัติ) · กดส่งสรุปเข้า Google Chat</small></h2></div>
      <button class="btn p" id="cadd">+ เพิ่มร้านที่โทร</button></div>
    <div class="tw" style="margin-top:12px"><table><thead><tr><th>พนักงาน</th><th class="num">โทรทั้งหมด</th><th class="num">ได้นัด</th><th class="num">ไม่รับสาย</th><th class="num">โทรกลับ / ฝากข้อความ</th><th class="num">ปฏิเสธ</th><th>Google Chat</th></tr></thead>
      <tbody>${team.map(sumRow).join('')}</tbody></table></div></div>
  <div class="mgrid">${team.map(m => `<div class="card"><h2>${esc(m.name)} <small>${byM(m.code).length} ร้าน</small></h2>${list(m.code)}</div>`).join('')}</div>`;
  $('#dd').onchange = e => { S.dailyDate = e.target.value; render(); };
  $('#cadd').onclick = () => callModal(null);
  document.querySelectorAll('[data-cedit]').forEach(b => b.onclick = () => callModal(S.calls.find(c => String(c.id) === b.dataset.cedit)));
  document.querySelectorAll('[data-post]').forEach(b => b.onclick = async () => {
    const code = b.dataset.post; const r = byM(code); const m = S.members.find(x => x.code === code);
    const lines = r.map(c => `• *${c.store_name}*\n${c.result === 'Appointment' && c.appt_at ? `Appointment ${dualTime(c.appt_at, c.tz).replace(/^[^ ]+ /, '')}` : (RESULTS[c.result] || c.result).replace(/^\S+ /, '')}${c.phone || c.contact ? '\n' + [c.phone, c.contact].filter(Boolean).join(' - ') : ''}${c.notes ? '\n' + c.notes : ''}`);
    const txt = `📞 *รายชื่อร้านที่ติดต่อไปวันนี้* — ${m.name} (${fd(day)})\n${lines.join('\n')}\n\nรวม ${r.length} ร้าน · ได้นัด ${r.filter(c => c.result === 'Appointment').length} · ไม่รับสาย ${r.filter(c => c.result === 'Not pickup').length}`;
    const ok = await sb.rpc('gchat_ready'); if (!ok.data) return toast('ยังไม่ได้เชื่อม Google Chat — ให้ Manager ตั้งค่าที่ 🔒 KPI ➔ 🔔 Calendar & Chat', true);
    if (!confirm('ส่งข้อความนี้เข้า Google Chat?\n\n' + txt)) return;
    const { error } = await sb.rpc('gchat_post', { p_text: txt }); if (error) return toast(error.message, true);
    await sb.from('call_log').update({ posted_at: new Date().toISOString() }).in('id', r.map(c => c.id));
    toast('ส่งเข้า Google Chat แล้ว ✅'); await loadAll(); render();
  });
}
// เบอร์ที่ขึ้นต้นด้วยรหัสประเทศ (61 AU, 64 NZ, 1 US, 44 UK, 66 TH) แต่ไม่มี + → เติม + ให้
const logT = c => c && c.created_at ? new Date(c.created_at).toLocaleTimeString('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit' }) + ' น.' : '';
function fmtPhone(v) { const t = String(v || '').trim(); if (!t || t.startsWith('+')) return t; const d = t.replace(/[\s-]/g, '');
  return /^(61|64|44|66)\d{8,10}$|^1\d{10}$/.test(d) ? '+' + t : t; }
function callModal(c) {
  const isNew = !c; c = c || { member_code: S.me.code, call_date: S.dailyDate, result: 'Not pickup', tz: S.lastTz || 'Australia/Sydney' };
  openModal(`<h3>${isNew ? '📞 เพิ่มร้านที่โทร' : 'แก้ไข · ' + esc(c.store_name)}</h3>${restList()}<div class="fg">
    <div><label>พนักงาน</label><select id="c_m" ${isMgr() ? '' : 'disabled'}>${memberOpts(c.member_code, false)}</select></div>
    <div style="grid-column:span 2"><label>ชื่อร้าน *</label><input id="c_s" list="restlist" value="${esc(c.store_name || '')}"></div>
    <div><label>วันที่โทร</label><input id="c_d" type="date" value="${esc(c.call_date)}"></div></div>
    <div class="sec">ผลการโทร</div><div class="row">${Object.entries(RESULTS).map(([k, l]) => `<label class="pick"><input type="radio" name="c_r" value="${k}" ${c.result === k ? 'checked' : ''}> ${l}</label>`).join('')}</div>
    <div id="c_ap" class="fg" style="${c.result === 'Appointment' ? '' : 'display:none'}">
      <div><label>เขตเวลาของร้าน</label><select id="c_tz">${TZS.map(t => `<option value="${t[0]}" ${t[0] === (c.tz || 'Australia/Sydney') ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></div>
      <div><label>วันเวลานัด (เวลาของร้าน) *</label><input id="c_at" type="datetime-local" value="${c.appt_at ? utcToZonedInput(c.appt_at, c.tz || 'Australia/Sydney') : ''}"></div>
      <div><label>= เวลาไทย</label><div id="c_th" class="thai">–</div></div></div>
    <div class="fg"><div><label>เบอร์โทร</label><input id="c_p" value="${esc(c.phone || '')}" placeholder="+61424932822"></div><div><label>ชื่อผู้ติดต่อ</label><input id="c_c" value="${esc(c.contact || '')}" placeholder="K.แป๋ว"></div></div>
    <label>หมายเหตุ</label><input id="c_n" value="${esc(c.notes || '')}">
    <p class="small muted">เลือก "📅 Appointment" ระบบจะสร้างนัดในปฏิทินหน้า Dashboard และส่งเข้า Google Calendar ให้อัตโนมัติ (ไม่ต้องกด Add Appointment ซ้ำ)</p>
    <div class="actions">${!isNew ? '<button class="btn r s" id="del" style="margin-right:auto">ลบ</button>' : ''}<button class="btn" id="cx">ยกเลิก</button><button class="btn p" id="sv">บันทึก</button></div>`);
  const upd = () => { const v = $('#c_at').value, tz = $('#c_tz').value; $('#c_th').textContent = v ? '🇹🇭 ' + fmtTz(zonedToUtc(v, tz).toISOString(), 'Asia/Bangkok') + ' น.' : '–'; };
  upd(); $('#c_at').oninput = upd; $('#c_tz').onchange = upd;
  document.querySelectorAll('[name="c_r"]').forEach(x => x.onchange = () => { $('#c_ap').style.display = x.value === 'Appointment' ? '' : 'none'; });
  $('#cx').onclick = closeModal;
  if ($('#del')) $('#del').onclick = async () => { if (!confirm('ลบรายการนี้?' + (c.activity_id ? ' (นัดที่สร้างไว้จะยังอยู่ในปฏิทิน ลบได้ที่หน้า Dashboard)' : ''))) return; closeModal(); await save(sb.from('call_log').delete().eq('id', c.id), 'ลบแล้ว'); };
  $('#sv').onclick = async () => {
    const rec = { member_code: $('#c_m').value, store_name: $('#c_s').value.trim(), call_date: $('#c_d').value, result: (document.querySelector('[name="c_r"]:checked') || {}).value,
      phone: fmtPhone($('#c_p').value) || null, contact: $('#c_c').value.trim() || null, notes: $('#c_n').value.trim() || null, tz: null, appt_at: null };
    if (!rec.store_name || !rec.result) return toast('กรุณาใส่ชื่อร้านและผลการโทร', true);
    if (rec.result === 'Appointment') { const v = $('#c_at').value; if (!v) return toast('กรุณาใส่วันเวลานัด', true); rec.tz = $('#c_tz').value; rec.appt_at = zonedToUtc(v, rec.tz).toISOString(); S.lastTz = rec.tz; }
    $('#sv').disabled = true;
    const r = await ensureRest(rec.store_name); if (!r) { $('#sv').disabled = false; return; } rec.rid = r.rid;
    if (rec.result === 'Appointment') {
      const ap = { kind: 'appointment', member_code: rec.member_code, rid: r.rid, store_name: r.name || rec.store_name, appt_at: rec.appt_at, act_date: rec.call_date,
        contact: [rec.phone, rec.contact].filter(Boolean).join(' - ') || null, notes: rec.notes, status: 'Scheduled', checklist: { tz: rec.tz, from_call: true } };
      const ex = c.activity_id && S.acts.find(a => a.id === c.activity_id);
      if (ex) { if (ex.appt_at !== ap.appt_at && ex.status === 'Scheduled') ap.status = 'Rescheduled'; else ap.status = ex.status; ap.checklist = Object.assign({}, ex.checklist, ap.checklist);
        const u = await sb.from('activities').update(ap).eq('id', ex.id); if (u.error) return toast(u.error.message, true); rec.activity_id = ex.id; }
      else { const ins = await sb.from('activities').insert(ap).select('id').single(); if (ins.error) return toast(ins.error.message, true); rec.activity_id = ins.data.id; }
      await sb.from('restaurants').update(feedPatch(ap, r)).eq('rid', r.rid);
    }
    closeModal();
    const res = isNew ? await sb.from('call_log').insert(rec) : await sb.from('call_log').update(Object.assign(rec, { posted_at: null })).eq('id', c.id);
    if (res.error) return toast(res.error.message, true);
    toast(rec.result === 'Appointment' ? 'บันทึกแล้ว · สร้างนัดในปฏิทินแล้ว 📅' : 'บันทึกแล้ว'); await loadAll(); render();
  };
}

// ---------------- weekly ----------------
function viewWeekly() {
  const a = asof(); const W = C.weekly(S.settings, S.rests, a); const s = W.summary;
  const st = v => badge(v, v === 'Met' ? 'good' : v === 'Missed' ? 'bad' : v === 'In progress' ? 'blue' : 'grey');
  const varc = v => `<span style="color:${v < 0 ? '#B91C1C' : '#065F46'}">${v > 0 ? '+' : ''}${v}</span>`;
  const fc = x => x instanceof Date ? fd(x) : (x || 'Not enough data yet');
  const tot = (k) => W.rows.reduce((t, r) => t + r[k], 0);
  $('#main').innerHTML = `<div class="card"><h2>Weekly KPI <small>targets are provisional project targets — Manager edits them in Settings · as of ${fd(a)}</small></h2>
  <div class="tw"><table><thead><tr><th>#</th><th>Week</th><th class="num">Working days</th>
  <th class="num">Live target</th><th class="num">Live actual</th><th class="num">Live %</th><th class="num">Cum. live T / A</th><th class="num">Live var.</th><th>Live</th></tr></thead><tbody>
  ${W.rows.map(r => `<tr><td>${r.i}</td><td>${esc(r.label)}</td><td class="num">${r.wd}</td>
    <td class="num">${r.live}</td><td class="num"><b>${r.la}</b></td><td class="num">${pct(r.lp)}</td><td class="num">${r.cl} / ${r.cla}</td><td class="num">${varc(r.lvar)}</td><td>${st(r.lst)}</td></tr>`).join('')}
  <tr style="font-weight:700"><td></td><td>Total</td><td class="num">${tot('wd')}</td><td class="num">${tot('live')}</td><td class="num">${tot('la')}</td><td></td><td></td><td></td><td></td></tr>
  </tbody></table></div></div>
  <div class="card"><h2>Project summary & forecast</h2><div class="grid">
  ${[['Project status', `<span class="badge status-${s.status.split(' ')[0]}" style="font-size:15px">${s.status}</span>`, 'vs targets pro-rated to today'], ['Remaining to Live', s.remL],
     ['Business days left', s.bdLeft, 'Mon–Fri minus holidays'], ['Effective days left', n1(s.effLeft), `scenario: ${S.settings.effDays} effective days`], 
     ['Required Live / day', n1(s.reqL), 'per effective day'], ['Current Live rate', n1(s.rateL), 'per business day'],
     ['Forecast Live done', fc(s.fcL)], ['Progress vs expected', pct(s.progL), `expected ${n1(s.expL)} Lives by today`]]
     .map(c => `<div class="kpi"><div class="l">${c[0]}</div><div class="v" style="font-size:20px">${c[1]}</div><div class="s">${c[2] || ''}</div></div>`).join('')}</div></div>`;
}

// ---------------- individual ----------------
function viewIndiv() {
  const st = S.settings, a = asof(); const months = C.periods(st).filter(p => p.month);
  const mk = S.month;
  const rows = S.members.filter(m => m.active && !m.is_manager).map(m => {
    const kr = S.kpi.find(k => k.month === mk && k.member_code === m.code) || {};
    const live = C.individual(st, m, mk, S.rests, S.blockers, kr, a);
    const res = kr.finalized && kr.snapshot ? kr.snapshot : live;
    const stg = k => { const x = res.stages[k]; return x.counted ? `${x.out} / ${n1(x.adj)}${x.relief ? `<div class="small muted">relief −${x.relief}</div>` : ''}` : (x.out ? `<span class="muted small">${x.out} support</span>` : '–'); };
    const dis = !isMgr() || kr.finalized ? 'disabled' : '';
    const sc = res.score;
    return `<tr><td><b>${esc(m.name)}</b><div class="small muted">${esc(m.role)}</div></td><td class="num">${stg('live')}</td>
      <td class="num"><b>${pct(res.achievement)}</b></td><td class="num">${pct(res.taskRate)}</td><td class="num">${pct(res.onTimeRate)}</td><td class="num">${pct(res.fuRate)}</td><td class="num">${pct(res.docRate)}</td><td class="num">${pct(res.composite)}</td>
      <td class="num">${sc === null || sc === undefined ? badge('Insufficient data', 'grey') : badge(sc, sc >= 4 ? 'good' : sc === 3 ? 'warn' : 'bad')}</td>
      <td class="inline"><input data-adj="${m.code}" value="${esc(kr.adj_pct ?? '')}" placeholder="%" ${dis}><input data-rsn="${m.code}" value="${esc(kr.adj_reason ?? '')}" placeholder="reason" style="width:130px" ${dis}></td>
      <td class="inline"><input data-ex="${m.code}" value="${esc(kr.existing_score ?? '')}" placeholder="0-100" ${dis}></td>
      <td class="num"><b>${res.combined ?? '–'}</b></td>
      <td class="small">${kr.finalized ? badge('Finalized ' + fd(kr.finalized_at), 'blue') : esc(live.state)}</td>
      <td style="white-space:nowrap">${isMgr() ? (kr.finalized ? `<button class="btn s" data-reopen="${m.code}">Reopen</button>` : `<button class="btn s p" data-skpi="${m.code}">Save</button> <button class="btn s t" data-fin="${m.code}">Finalize</button>`) : ''}</td></tr>`;
  }).join('');
  const th = st.thresholds;
  $('#main').innerHTML = `<div class="card"><div class="row"><div><label>Month</label><select id="mon">${months.map(p => `<option value="${p.month}" ${p.month === mk ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}</select></div>
    <p class="small muted" style="flex:1">Each person is measured on their own assigned targets (Team tab) — never identical Live quotas. Output = verified Lives vs the person's monthly Live target. Adjusted target = target × (1 − adjustment %) − documented external blockers.
    Score basis: <b>${esc(st.basis)}</b> · 5 ≥ ${pct(th.t5)}, 4 ≥ ${pct(th.t4)}, 3 ≥ ${pct(th.t3)}, 2 ≥ ${pct(th.t2)}, else 1. Combined = existing 7-category score × ${pct(1 - st.migWeight)} + migration score/5×100 × ${pct(st.migWeight)}.</p></div>
  <div class="tw"><table><thead><tr><th>Employee</th><th class="num">Lives / adj. target</th><th class="num">Output vs target</th><th class="num">Task completion</th><th class="num">On-time</th><th class="num">Follow-up</th><th class="num">Documentation</th><th class="num">Composite</th><th class="num">Migration score</th><th>Adjustment % / reason</th><th>Existing 7-cat score</th><th class="num">Combined</th><th>State</th><th></th></tr></thead>
  <tbody>${rows || '<tr><td colspan="14" class="muted">No scored team members — set roles in the Team tab.</td></tr>'}</tbody></table></div></div>`;
  $('#mon').onchange = e => { S.month = e.target.value; render(); };
  const rec = code => ({ month: mk, member_code: code, adj_pct: +document.querySelector(`[data-adj="${code}"]`).value || 0, adj_reason: document.querySelector(`[data-rsn="${code}"]`).value.trim() || null,
    existing_score: document.querySelector(`[data-ex="${code}"]`).value === '' ? null : +document.querySelector(`[data-ex="${code}"]`).value });
  document.querySelectorAll('[data-skpi]').forEach(b => b.onclick = async () => { const r = rec(b.dataset.skpi); if (r.adj_pct && !r.adj_reason) return toast('Add a reason for the adjustment', true); await save(sb.from('kpi_months').upsert(r, { onConflict: 'month,member_code' }), 'Saved'); });
  document.querySelectorAll('[data-fin]').forEach(b => b.onclick = async () => {
    const r = rec(b.dataset.fin); if (r.adj_pct && !r.adj_reason) return toast('Add a reason for the adjustment', true);
    if (!confirm('Finalize ' + memberName(b.dataset.fin) + ' for ' + mk + '? The scores will be frozen.')) return;
    const m = S.members.find(x => x.code === b.dataset.fin);
    const snap = C.individual(st, m, mk, S.rests, S.blockers, r, asof());
    await save(sb.from('kpi_months').upsert(Object.assign(r, { finalized: true, snapshot: snap, finalized_at: new Date().toISOString() }), { onConflict: 'month,member_code' }), 'Finalized');
  });
  document.querySelectorAll('[data-reopen]').forEach(b => b.onclick = async () => { if (confirm('Reopen? Scores will recalculate with current data and settings.')) await save(sb.from('kpi_months').update({ finalized: false, snapshot: null, finalized_at: null }).eq('month', mk).eq('member_code', b.dataset.reopen), 'Reopened'); });
}

// ---------------- settings ----------------
function viewSettings() {
  const st = S.settings; const dis = isMgr() ? '' : 'disabled';
  const f = (k, l, t = 'text', v) => `<div><label>${l}</label><input data-s="${k}" type="${t}" value="${esc(v ?? st[k] ?? '')}" ${dis}></div>`;
  $('#main').innerHTML = `${isMgr() ? '' : '<div class="note">View only — the Manager can change settings.</div>'}
  <div class="card"><h2>Project</h2><div class="fg">${f('start', 'Project start', 'date')}${f('end', 'Project end', 'date')}${f('total', 'Go-Live target (restaurants)', 'number')}
    ${f('effDays', 'Effective working days (scenario)', 'number')}${f('asof', 'As-of date override (blank = today)', 'date')}</div></div>
  <div class="card"><h2>Weekly targets <small>provisional project targets, not individual quotas</small></h2><div class="tw"><table><thead><tr><th>Label</th><th>Start</th><th>End</th><th>Live target</th></tr></thead><tbody>
    ${st.weeks.map((w, i) => `<tr><td><input data-w="${i}" data-wk="label" value="${esc(w.label)}" ${dis}></td><td><input type="date" data-w="${i}" data-wk="start" value="${w.start}" ${dis}></td><td><input type="date" data-w="${i}" data-wk="end" value="${w.end}" ${dis}></td>
    <td><input type="number" data-w="${i}" data-wk="live" value="${w.live}" ${dis}></td></tr>`).join('')}</tbody></table></div>
    <p class="small muted">Total Live target: ${st.weeks.reduce((a, w) => a + (+w.live || 0), 0)}</p></div>
  <div class="card"><h2>Holidays <small>one per line: YYYY-MM-DD name</small></h2><textarea id="hol" style="min-height:110px" ${dis}>${esc((st.holidays || []).map(h => h.date + ' ' + (h.name || '')).join('\n'))}</textarea></div>
  <div class="card"><h2>Countries</h2><div class="fg">${f('countries', 'Countries (comma separated)', 'text', (st.countries || []).join(', '))}</div>
    <p class="small muted">⚙️ การตั้งค่าคะแนน (Scoring) ย้ายไปอยู่หน้า <b>⭐ Scorecard</b> แล้ว — ประเมินสิ้นเดือนที่หน้าเดียว</p>
    ${isMgr() ? '<div class="actions"><button class="btn p" id="ssv">Save settings</button></div>' : ''}</div>`;
  if (!isMgr()) return;
  $('#ssv').onclick = async () => {
    const g = k => { const el = document.querySelector(`[data-s="${k}"]`); return el ? el.value.trim() : ''; };
    const num = k => +g(k);
    const weeks = st.weeks.map((w, i) => { const o = { build: 0 }; document.querySelectorAll(`[data-w="${i}"]`).forEach(el => o[el.dataset.wk] = ['build', 'live'].includes(el.dataset.wk) ? +el.value || 0 : el.value); return o; });
    const hol = $('#hol').value.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const d = normDate(l.split(/\s+/)[0]); return d ? { date: d, name: l.split(/\s+/).slice(1).join(' ') } : null; }).filter(Boolean);
    const data = Object.assign({}, st, { start: g('start'), end: g('end'), total: num('total'), buildTarget: 0, effDays: num('effDays'), asof: g('asof') || '', weeks, holidays: hol,
      minutes: st.minutes,
      countries: g('countries').split(',').map(x => x.trim()).filter(Boolean) });
    if (!C.parseD(data.start) || !C.parseD(data.end)) return toast('Project dates are required', true);
    await save(sb.from('settings').update({ data, updated_at: new Date().toISOString() }).eq('id', 1), 'Settings saved');
  };
}

// ---------------- team ----------------
function viewTeam() {
  const months = C.periods(S.settings).filter(p => p.month); const dis = isMgr() ? '' : 'disabled';
  $('#main').innerHTML = `${isMgr() ? '' : '<div class="note">View only — the Manager manages the team.</div>'}
  <div class="card"><h2>Team & monthly targets <small>role = primary responsibility · everyone may do Live calls · targets differ per person</small></h2>
  <div class="tw"><table><thead><tr><th>Code</th><th>Name</th><th>Role</th><th>Active</th><th>Login</th><th>Daily targets<br><span class="small muted">LIVE / นัดใหม่</span></th>${months.map(p => `<th>${esc(p.label)}<br><span class="small muted">LIVE target</span></th>`).join('')}<th></th></tr></thead><tbody>
  ${S.members.map(m => `<tr><td><b>${esc(m.code)}</b></td><td><input data-mn="${m.id}" value="${esc(m.name)}" ${dis}></td>
    <td><select data-mr="${m.id}" ${dis}>${opts(L.ROLE, m.role)}</select></td><td><select data-ma="${m.id}" ${dis}>${opts(['Yes', 'No'], m.active ? 'Yes' : 'No')}</select></td>
    <td class="small">${m.user_id ? badge('✓ ' + (m.email || ''), 'good') : (isMgr() ? `<button class="btn s" data-login="${m.id}">Create login</button>` : badge('No login', 'grey'))}${m.user_id && isMgr() && !m.is_manager ? (m.is_visitor ? ` <button class="btn s p" data-vrot="${m.id}" title="สุ่มรหัสใหม่ · รหัสเดิมใช้ไม่ได้ทันที">🎲 สร้างรหัสใหม่</button>` : ` <button class="btn s" data-reset="${esc(m.email || '')}">Reset password</button>`) : ''}</td>
    <td class="inline" style="white-space:nowrap">${['live', 'appt'].map(k => `<input type="number" min="0" data-dt="${m.id}" data-k="${k}" value="${(m.daily || {})[k] ?? 0}" style="width:52px" ${dis}>`).join(' ')}</td>
    ${months.map(p => { const t = (m.targets || {})[p.month] || {}; return `<td class="inline" style="white-space:nowrap">${['live'].map(k => `<input type="number" data-t="${m.id}" data-mo="${p.month}" data-k="${k}" value="${t[k] ?? 0}" style="width:70px" ${dis || (m.is_manager ? 'disabled' : '')}>`).join(' ')}</td>`; }).join('')}
    <td>${isMgr() ? `<button class="btn s p" data-msv="${m.id}">Save</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
  ${isMgr() ? `<div class="row" style="margin-top:12px"><div><label>New member code</label><input id="nc" placeholder="e.g. NEW1" style="width:120px"></div><div><label>Name</label><input id="nn" style="width:200px"></div>
    <div><label>Role</label><select id="nr">${opts(L.ROLE, 'Live Specialist')}</select></div><button class="btn t" id="nadd">+ Add member</button></div>` : ''}
  <p class="small muted">Create login sets an e-mail and a temporary password (min. 8 characters) for a team member — share it privately; they can sign in immediately. The Manager role is not scored.</p></div>`;
  if (!isMgr()) return;
  document.querySelectorAll('[data-msv]').forEach(b => b.onclick = async () => {
    const id = b.dataset.msv; const m = S.members.find(x => x.id === id);
    const targets = Object.assign({}, m.targets || {});
    document.querySelectorAll(`[data-t="${id}"]`).forEach(el => { const mo = el.dataset.mo; targets[mo] = targets[mo] || {}; targets[mo][el.dataset.k] = +el.value || 0; });
    const role = document.querySelector(`[data-mr="${id}"]`).value;
    if (m.user_id === curUid() && role !== 'Manager') return toast('You cannot remove your own Manager role here', true);
    const daily = {}; document.querySelectorAll(`[data-dt="${id}"]`).forEach(el => daily[el.dataset.k] = +el.value || 0);
    await save(sb.from('members').update({ name: document.querySelector(`[data-mn="${id}"]`).value.trim(), role, is_manager: role === 'Manager', is_visitor: role === 'Visitor', active: role !== 'Visitor' && document.querySelector(`[data-ma="${id}"]`).value === 'Yes', targets, daily }).eq('id', id), 'Saved');
  });
  $('#nadd').onclick = async () => {
    const code = $('#nc').value.trim().toUpperCase(), name = $('#nn').value.trim(), role = $('#nr').value;
    if (!code || !name) return toast('Code and name are required', true);
    await save(sb.from('members').insert({ code, name, role, is_manager: role === 'Manager', is_visitor: role === 'Visitor', active: role !== 'Visitor' }), 'Member added');
  };
  document.querySelectorAll('[data-login]').forEach(b => b.onclick = async () => {
    const m = S.members.find(x => x.id === b.dataset.login);
    const email = prompt('E-mail for ' + m.name + ':', m.email || ''); if (!email) return;
    const password = prompt('Temporary password (min. 8 characters) — share it privately:'); if (!password) return;
    const { data, error } = await sb.functions.invoke('admin-users', { body: { action: 'create', member_id: m.id, email, password } });
    if (error || (data && data.error)) return toast((data && data.error) || error.message, true);
    toast('Login created for ' + m.name); await loadAll(); render();
  });
  document.querySelectorAll('[data-vrot]').forEach(b => b.onclick = async () => {
    const m = S.members.find(x => x.id === b.dataset.vrot);
    if (!confirm(`สร้างรหัสใหม่ให้ ${m.name} (${m.email})?\n\n• ระบบสุ่มรหัสใหม่ให้เอง\n• รหัสเดิมใช้ไม่ได้ทันที (ทั้ง login และปลดล็อก Credentials)\n• ทุกเครื่องที่ล็อกอิน Visitor อยู่จะถูกออกจากระบบ`)) return;
    b.disabled = true; b.textContent = 'กำลังสร้าง…';
    const { data, error } = await sb.functions.invoke('admin-users', { body: { action: 'rotate_visitor', member_id: m.id } });
    b.disabled = false; b.textContent = '🎲 สร้างรหัสใหม่';
    if (error || !data || data.error || !data.password) return toast((data && data.error) || (error && error.message) || 'สร้างรหัสไม่ได้', true);
    const pw = data.password;
    openModal(`<h2>🎲 รหัสใหม่ของ ${esc(m.name)}</h2>
      <p class="small">อีเมล: <code>${esc(m.email || '')}</code></p>
      <div class="row" style="gap:8px;align-items:center;margin:10px 0"><code id="vpw" style="font-size:22px;letter-spacing:2px;padding:8px 12px;background:#F1F5F9;border-radius:8px;user-select:all">${esc(pw)}</code><button class="btn p" id="vpwc">📋 คัดลอก</button></div>
      <div class="note">⚠️ รหัสนี้แสดง<b>ครั้งเดียว</b> ปิดหน้าต่างแล้วจะดูอีกไม่ได้ (ถ้าลืมให้กดสร้างใหม่) · รหัสเดิมใช้ไม่ได้แล้ว${data.signed_out ? ` · ออกจากระบบ ${data.signed_out} เครื่อง` : ''} · ส่งให้ทีมแบบส่วนตัวเท่านั้น</div>
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="vpwx">ปิด</button></div>`);
    $('#vpwc').onclick = async () => { try { await navigator.clipboard.writeText(pw); } catch { } toast('คัดลอกรหัสแล้ว 📋'); };
    $('#vpwx').onclick = () => $('#modal').classList.add('hidden');
  });
  document.querySelectorAll('[data-reset]').forEach(b => b.onclick = async () => {
    const password = prompt('New temporary password for ' + b.dataset.reset + ' (min. 8 characters):'); if (!password) return;
    const { data, error } = await sb.functions.invoke('admin-users', { body: { action: 'reset', email: b.dataset.reset, password } });
    if (error || (data && data.error)) return toast((data && data.error) || error.message, true);
    toast('Password reset');
  });
}

// ================= STAFF WORKSPACE =================
const KIND = {
  appointment: { th: 'นัดหมาย', icon: '📅', key: 'appt' },
  scratch: { th: 'สร้างตั้งแต่ต้น', icon: '🔨', key: 'scratch' },
  it_handover: { th: 'ทำต่อจาก IT', icon: '💻', key: 'it' },
  live: { th: 'เปิด LIVE', icon: '🔴', key: 'live' },
};
const HANDOVER = ['How to confirm order / Add Time / Check Details', 'How to Pause Service (ให้ร้านลองกดเอง)', 'How to check Booking', 'How to Sold Out Menu',
  'Confirm Sound / confirm ร้านพิมพ์บิลออกแล้ว', 'แจ้งร้านแล้วว่าห้ามปิดแอป PushPrinter เด็ดขาด', 'แจ้งร้านว่าระบบใหม่เปิดใช้แล้ว ให้เปิดหน้ากล่องสีๆ ค้างไว้',
  'Send Grand opening email', 'Cloudflare DNS: ลบ A Record/CNAME เก่า + เพิ่ม A Record www ➔ 35.238.2.132 (DNS only)',
  'Landing page: Custom Domain www.(domain) + SSL สีเขียว แล้ว Save', 'Turn off GF และ Cancel Gloria Food Subscription', 'Send Dine-in QR Code to shipment process',
  'อัปเดต Operation 486 (Sub-item "New System", Service, ชื่อ, Audit/Stage = Done, MIG Status)', 'ใส่ "Admin" ในฟิลด์ Cloudflare ของ MIG ใน 486'];
// n = storage key (checks.i<n> / o<n>) — never renumber; display order below
const PRELIVE = [
  { n: 0, t: 'Conditional Fees (Min. Order, Delivery Fee, Area Fee, Surcharge)' },
  { n: 1, t: 'GST / Sales Tax (Tax in prices, rate)' },
  { n: 14, t: 'Store Address & Timezone (ตรงกับ OLD / รัฐของร้าน)' },
  { n: 15, t: 'Opening Hours & Special days / holidays (OLD Exceptions)' },
  { n: 2, t: 'Receipt & Printer Setup (Receipt / Kitchen, Auto print, Header & Footer, Logo)' },
  { n: 16, t: 'Notifications (Audio repeat 60 · E-mail reply-to = อีเมลร้าน)' },
  { n: 3, t: 'Lunch Menu Hours / Lunch Conditions' },
  { n: 17, t: 'Menu items, options & prices match OLD (Recorder เมนู 100%)' },
  { n: 22, t: 'เช็กกลุ่ม "Menu Updates - Notice": ไม่มีแจ้งอัปเดตเมนู/ราคาของร้านนี้ หลังวันที่ scan Recorder (ถ้ามี → แก้ในระบบใหม่ก่อน LIVE)', link: 'menu_notice_url', linkT: 'กลุ่ม Menu Updates - Notice', scanDate: true },
  { n: 4, t: 'SCAN MENU Functional Verification' },
  { n: 5, t: 'Order Confirmation Mode / Wait Times & Auto Statuses', opts: ['GF Auto confirm', 'GF Manual Confirm'], one: true },
  { n: 6, t: 'All Services Verification', opts: ['Pickup', 'Delivery', 'Uber', 'Table Reservation', 'Dine-in'] },
  { n: 18, t: 'Promotions / Promo codes (ตรงกับ OLD · ไม่มีก็ติ๊ก)' },
  { n: 7, custDb: true, t: 'Send Dine-in Order to CRM / Customer Data Export', opts: ['Dine-in → CRM: YES', 'Dine-in → CRM: NO', 'Customer export: YES', 'Customer export: NO'] },
  { n: 8, t: 'Payment Method Verification', opts: ['Pay at the Counter', 'Stripe'], optional: true },
  { n: 19, t: 'System Defaults (General · Tipping · Age Verification · Ordering · Checkout)' },
  { n: 9, t: 'Test Orders (3 real orders + print)', opts: ['🛍️ Pickup order', '🛵 Delivery order', '🚗 Uber order'] },
  { n: 10, t: 'Website & Landing Page (Domain, SEO, Nav links, Gallery, Contact, Footer, CSS, Facebook)', opts: ['Add button with us', 'GF Web', 'Add button with other', 'Domain with us', 'Domain not with us'] },
  { n: 11, t: 'Cloudflare DNS: add 35.238.2.132 to A Record', link: 'cloudflare_url', linkT: 'Cloudflare' }, { n: 12, t: 'Google Search Console Integration', link: 'gsc_url', linkT: 'Search Console' }, { n: 20, t: 'Create Flyers & Dine-in QR Code + เก็บใน Customer File (ต้องครบทุกช่อง)', link: 'flyer_url', linkT: 'Create Flyers', link2: 'flyer_design_url', linkT2: 'Flyers Design (Drive)', all: true, opts: ['สร้าง Flyers', 'เก็บ Flyers ใน Customer File', 'สร้าง Dine-in QR Code', 'เก็บ QR Code ใน Customer File'] }, { n: 13, t: 'Queue to LIVE (Ready to Launch)' }];
const PL_REQ = PRELIVE.filter(x => !x.optional).length;
const DAY_PLAN = [['07:00 – 08:00', 'Follow-up Non-responsive Stores', ['โทรตามคิว Priority ร้าน', 'อัปเดต Status ทันทีหลังโทร', 'ไม่รับสาย = ส่ง SMS/Email']],
  ['08:00 – 12:00', 'System Setup (16 Steps)', ['สร้างระบบร้านใหม่ตามคิว', 'ทำ Test Order เสมอ', 'ห้ามขึ้น Ready ถ้ายังไม่ Test']],
  ['12:00 – 13:00', 'Lunch Break (พักกลางวัน)', ['ไม่มีงาน / ไม่ตั้งนัด / ไม่รับสาย']],
  ['13:00 – 14:00', 'Booking Calls & Stripe Connect', ['โทรจองนัด Migration', 'พาร้านเชื่อม Stripe ในสาย', 'ถามยี่ห้อ/รุ่นเครื่องปริ้นเตอร์']],
  ['14:00 – 16:00', 'Setup Continuation & Daily Recap', ['ทำ System Setup ต่อ', 'ตรวจ Printer/IP/OS ร้านเก่า', 'สรุปรายงาน Daily Summary']]];

const content = k => ((S.content || []).find(c => c.key === k) || {}).body || '';
const dailyT = m => Object.assign({ live: 0, scratch: 0, it: 0, appt: 0 }, m.daily || {});
const isOff = d => { d = C.parseD(d); const w = d.getDay(); return w === 0 || w === 6 || C.holidaySet(S.settings).has(C.iso(d)); };
const restLabel = r => r.name;
const restList = () => `<datalist id="restlist">${S.rests.map(r => `<option value="${esc(r.name)}"></option>`).join('')}</datalist>`;
// Store names that may be used for LIVE / Pre-Live: only stores already checked by the Recorder or booked in the Calendar
const rkey = t => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function pickRests() {
  const tag = {}; const add = (rid, name, t) => { const r = (rid && S.rests.find(x => x.rid === rid)) || S.rests.find(x => rkey(x.name) === rkey(name)); if (!r) return; (tag[r.rid] = tag[r.rid] || new Set()).add(t); };
  (S.runs || []).forEach(x => add(x.rid, x.store_name, 'rec'));
  (S.acts || []).filter(a => a.kind === 'appointment').forEach(a => add(a.rid, a.store_name, 'cal'));
  const seen = new Set();
  return Object.keys(tag).map(rid => S.rests.find(r => r.rid === rid)).filter(r => r && !seen.has(rkey(r.name)) && seen.add(rkey(r.name)))
    .map(r => ({ r, rec: tag[r.rid].has('rec'), cal: tag[r.rid].has('cal') })).sort((a, b) => a.r.name.localeCompare(b.r.name));
}
/* a store must be checked with LFY Recorder before it can be recorded as LIVE */
function needRecorder(name) {
  openModal(`<h3>🧪 ตรวจร้านด้วย LFY Recorder ก่อน</h3>
    <p><b>${esc(name)}</b> ยังไม่เคยตรวจด้วย LFY Recorder จึงยังบันทึก LIVE ไม่ได้</p>
    <ol class="steps"><li>กด <b>▶️ ไปตรวจด้วย Recorder</b> — ระบบเปิด LFY Recorder พร้อมชื่อร้าน และพาไปหน้า LIVE Process Flow</li>
      <li>ตรวจให้เสร็จ ผลจะขึ้นเองในกล่อง ✅ Pre-Live System Check</li><li>จากนั้นกด 🔴 Record LIVE แล้วเลือกร้านนี้ได้</li></ol>
    <div class="actions"><button class="btn" id="cx">ปิด</button><button class="btn p" id="gorec">▶️ ไปตรวจด้วย Recorder</button></div>`);
  $('#cx').onclick = closeModal;
  $('#gorec').onclick = () => { closeModal(); window.open('http://localhost:3210/?shop=' + encodeURIComponent(name), '_blank', 'noopener');
    goFlow(name); };
}
function storePick(id, cur, recOnly) {
  const L = pickRests().filter(x => !recOnly || x.rec); const cr = cur ? findRest(cur) : null;
  if (recOnly && cur && !L.some(x => rkey(x.r.name) === rkey(cur))) cur = '';
  if (cur && !L.some(x => x.r === cr || rkey(x.r.name) === rkey(cur))) L.unshift({ r: cr || { name: cur }, rec: false, cal: false, old: true });
  return `<select id="${id}" class="storepick"><option value="">— เลือกร้าน —</option>${L.map(x => `<option value="${esc(x.r.name)}" ${cur && rkey(x.r.name) === rkey(cur) ? 'selected' : ''}>${esc(x.r.name)}${x.cal ? ' · 📅 Calendar' : ''}${x.rec ? ' · 🧪 Recorder' : ''}</option>`).join('')}</select>
    <div class="small muted" style="margin-top:3px">${recOnly ? `เลือกได้เฉพาะร้านที่ตรวจด้วย LFY Recorder แล้ว${L.length ? '' : ' — ยังไม่มีร้าน ให้ตรวจด้วย Recorder ก่อน'}` : `เลือกได้เฉพาะร้านที่มีนัดใน Calendar หรือตรวจด้วย Recorder แล้ว${L.length ? '' : ' — ยังไม่มีร้าน ให้ลงนัดก่อน'}`}</div>`;
}
function findRest(v) {
  v = (v || '').trim(); if (!v) return null; const lv = v.toLowerCase();
  return S.rests.find(r => (r.name || '').trim().toLowerCase() === lv) || S.rests.find(r => r.rid.toLowerCase() === lv) || null;
}
async function ensureRest(name) {
  const r = findRest(name); if (r) return r;
  const { data, error } = await sb.rpc('ensure_restaurant', { p_name: name });
  if (error) { toast(error.message, true); return null; }
  return { rid: data, name, booking: 'Not Booked' };
}
function countActs(filter) {
  const o = { live: 0, appt: 0, noshow: 0 };
  (S.acts || []).filter(filter).forEach(a => { if (a.kind === 'live') o.live++; else if (a.kind === 'appointment') o.appt++; });
  return o;
}
const meOnly = () => !isMgr();
const ST = {
  'Scheduled': { th: 'นัดแล้ว', icon: '📅', cls: 'blue' }, 'Rescheduled': { th: 'เลื่อนนัด', icon: '🔁', cls: 'warn' },
  'No-show': { th: 'No-show', icon: '❌', cls: 'bad' }, 'Problem': { th: 'ติดปัญหา', icon: '⚠️', cls: 'warn' },
  'LIVE Completed': { th: 'LIVE แล้ว', icon: '✅', cls: 'good' }, 'Cancelled': { th: 'ยกเลิก', icon: '🚫', cls: 'grey' } };
const stBadge = s => badge((ST[s] || ST.Scheduled).icon + ' ' + (ST[s] || ST.Scheduled).th, (ST[s] || ST.Scheduled).cls);
const apptDay = a => a.appt_at ? C.iso(new Date(a.appt_at)) : a.act_date;
const hhmm = s => s ? new Date(s).toTimeString().slice(0, 5) : '';
/* Food Amigo uses the same checklist keys (KPI logic unchanged); only the wording differs */
const FA_STEP_T = { chk_install: 'ร้านดาวน์โหลดแอป Order Inbox + Login ด้วยอีเมลร้าน + รหัส', setup_app: 'แนะนำหน้ารับออเดอร์ (Prepare now / Future / Completed) + เปิดเสียง Volume',
  chk_printer: 'เชื่อมเครื่องปริ้น (Printer settings › Connect a printer) + Test print + เปิด Print new orders automatically', chk_test: 'Test order จากเว็บไซต์: ร้านกดรับ (− / + 10 min › Confirm)',
  chk_booking: 'สอน Order control / Busy mode + ตั้งเมนูหมด (Sold out) + Order history' };
const FA_PLAY = 'https://play.google.com/store/apps/details?id=com.ordersportalgeneric.oms&hl=en', FA_IOS = 'https://apps.apple.com/at/app/order-inbox-orders/id6813492152?l=en-GB&platform=ipad';
const platOf = c => (c || {}).platform === 'FA' ? 'FA' : 'CW';
const LIVE_CHK = ['chk_install', 'chk_printer', 'chk_test', 'chk_booking'];
const LIVE_STEPS = [{ k: 'chk_install', t: 'ร้านดาวน์โหลด PushPrinter Nitro + Login ด้วย pairing code' }, { k: 'setup_app', t: 'ตั้ง Light mode / ขนาดตัวหนังสือ / เสียง', opt: true },
  { k: 'chk_printer', t: 'Add printer (Bluetooth / Wi-Fi) + Test print + Save printer', na: true }, { k: 'chk_test', t: 'Test order: ร้านกดรับได้ + สอนปุ่ม − / + เวลา' },
  { k: 'chk_booking', t: 'Test booking + แนะนำ Pause service & Order history', na: true }];

// --- feed into the restaurant record (this is what the KPI reads) ---
function feedPatch(a, r) {
  const p = {};
  if (a.kind === 'appointment') {
    const ad = a.appt_at ? C.iso(new Date(a.appt_at)) : null;
    p.booking = { 'Scheduled': 'Booked', 'Rescheduled': 'Rescheduled', 'No-show': 'No-show', 'Cancelled': 'Cancelled by Customer', 'LIVE Completed': 'Attended', 'Problem': r.booking === 'Not Booked' || !r.booking ? 'Booked' : r.booking }[a.status] || 'Booked';
    p.booked_on = r.booked_on || a.act_date; if (ad) p.appt_date = ad;
    if (!r.live_agent) p.live_agent = a.member_code;
    p.blocker = (a.status === 'Problem' || a.status === 'No-show') ? ([a.issue_category, a.issue_detail].filter(Boolean).join(' — ') || (a.status === 'No-show' ? 'No-show' : 'Problem')) : null;
    if (a.status === 'Problem' && r.mig_status !== 'Live Completed') p.mig_status = 'On Hold';
  } else if (a.kind === 'live') {
    const c = a.checklist || {};
    Object.assign(p, { live_agent: a.member_code, actual_live: a.followup_done_at ? C.iso(new Date(a.followup_done_at)) : a.act_date, chk_install: c.chk_install, chk_printer: c.chk_printer, chk_test: c.chk_test, chk_booking: c.chk_booking });
    const pending = a.followup && !a.followup_done_at;
    p.mig_status = LIVE_CHK.every(k => c[k] === 'Yes' || c[k] === 'N/A') && c.m486 !== 'Queue' && !pending ? 'Live Completed' : 'Live In Progress';
    p.blocker = pending ? a.followup : null;
    p.booking = 'Attended';
  }
  return p;
}
// No-show / problem → Blocker & No-show log (used by the KPI for fair targets)
/* appointment outcome: which ones show the problem fields, and which must fill them (No-show = optional) */
const NS_CALLS = [['owner', '📞 Called Owner'], ['shop', '☎️ Called shop number'], ['m15', '⏱️ Called again in the next 15 min'], ['m30', '⏱️ Called again in the next 30 min']];
const ISS_SHOW = ['Rescheduled', 'No-show', 'Problem', 'Cancelled'], ISS_REQ = ['Rescheduled', 'Problem', 'Cancelled'];
async function syncBlocker(a, rid) {
  const bid = (a.checklist || {}).blocker_id;
  const need = a.status === 'No-show' || a.status === 'Problem';
  if (!need) { if (bid) await sb.from('blockers').update({ status: 'Resolved', res_date: C.iso(C.today()) }).eq('id', bid); return bid || null; }
  const rec = { log_date: a.appt_at ? C.iso(new Date(a.appt_at)) : a.act_date, rid, employee: S.me.code || a.member_code,
    category: a.status === 'No-show' ? 'No-show' : (a.issue_category || 'Other'), party: a.status === 'No-show' ? 'Customer' : null,
    description: [a.status === 'No-show' ? 'No-show at appointment ' + fmtDT(a.appt_at) : null, a.issue_detail].filter(Boolean).join(' · ') || a.status, status: 'Open',
    fu_due: C.iso(C.addWorkdays(C.today(), 1, C.holidaySet(S.settings))) };
  if (bid) { delete rec.fu_due; delete rec.party; delete rec.employee; const u = await sb.from('blockers').update(rec).eq('id', bid); return u.error ? null : bid; }
  const ins = await sb.from('blockers').insert(rec).select('id').single();
  return ins.error ? null : ins.data.id;
}

const AF_KEYS = ['howto', 'mail', 'fl1', 'fl5', 'fl2', 'fl3', 'fl4', 'os1', 'os2', 'os3', 'os4'];
let AFCHK = {};
const afc = (id, key, label, fk) => { const F = AFCHK.flow || {}; const on = AFCHK[key] !== undefined ? !!AFCHK[key] : !!F[fk];
  return `<div class="ls afl"><label class="ci" style="flex:1"><input type="checkbox" id="${id}" data-af="${key}" ${on ? 'checked' : ''}> <span>${label}</span></label>${afTools(fk)}</div>`; };
/* tools next to each after-call item: open the right page / copy the right text, then come back and tick */
const toolA = (u, t) => u ? `<a class="btn s" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>` : '';
const toolC = (k, t) => content(k) ? `<button class="btn s" type="button" data-cpk="${k}">${t}</button>` : '';
const RESPOND = () => content('respond_url') || 'https://app.respond.io/';
const OLDIMG = { d1: 'img/old_services.jpg', d2: 'img/old_partner.jpg', d3: 'img/old_notif.jpg', d4: 'img/old_alert.jpg' };
function afTools(k, inFlow) {
  const fl = toolA(content('flyers_folder_url'), '📁 Keeping Flyers'), qr = toolA(content('qr_folder_url'), '📁 Keeping QR Code');
  const old = d => inFlow ? '' : toolA(OLDIMG[d], '📷 ดูรูปวิธีทำ');
  const m = {
    a1: toolA(RESPOND(), '💬 เปิด respond.io') + toolC('howto_msg', '📋 Copy ข้อความ How-to') + toolA(content('howto_url'), '▶️ วิดีโอ How-to'),
    a2: inFlow ? '' : toolA('https://mail.google.com/mail/u/0/#inbox?compose=new', '✉️ เปิด Gmail (Compose)') + toolA('img/gmail_layout.jpg', '📷 วิธีเลือก Layout') + toolA('img/gmail_edit.jpg', '📷 แก้ Username / Password'),
    e1: inFlow ? '' : toolA(content('flyer_url'), '🎨 Create Flyers') + toolA(content('qr_web_url'), '🔳 QR Code for Website') + fl,
    e5: inFlow ? '' : toolA(content('flyer_url'), '🎨 Create Flyers (Dine-in QR)') + qr,
    e2: inFlow ? '' : toolA(RESPOND(), '💬 เปิด respond.io') + toolC('flyer_chat', '📋 Copy ข้อความแชต'),
    e3: inFlow ? '' : `<input data-fd placeholder="โดเมน เช่น www.shop.com.au" value="${esc(S.flyDom || '')}" style="flex:1;min-width:170px;max-width:260px"><input data-fp placeholder="% ส่วนลด" value="${esc(S.flyPct || '')}" style="width:90px"><button class="btn s" type="button" data-flypost>📋 Copy ข้อความโพสต์</button>`,
    e4: toolA(content('customer_file_url'), '📁 Customer File') + (inFlow ? '' : fl + qr),
    d1: old('d1'), d2: old('d2'), d3: old('d3'), d4: old('d4') };
  const h = m[k] || ''; return h ? `<div class="aftools">${h}</div>` : '';
}
/* old backend (PartnerNet) links: once, next to the E heading */
const oldLinks = () => [['pnet_au_url', '🇦🇺 AU'], ['pnet_uk_url', '🇬🇧 UK'], ['pnet_us_url', '🇺🇸 USA']].map(([k, t]) => content(k) ? ` <a class="small" href="${esc(content(k))}" target="_blank" rel="noopener">${t}</a>` : '').join(' ·');
document.addEventListener('click', e => {
  const c = e.target.closest && e.target.closest('[data-cpk]');
  if (c) { navigator.clipboard.writeText(content(c.dataset.cpk)).then(() => toast('คัดลอกข้อความแล้ว — ไปวางแล้วกลับมาติ๊ก ✓')); return; }
  const f = e.target.closest && e.target.closest('[data-flypost]');
  if (f) { const w = f.closest('.aftools'); S.flyDom = (w.querySelector('[data-fd]').value || '').trim(); S.flyPct = (w.querySelector('[data-fp]').value || '').trim().replace('%', '');
    navigator.clipboard.writeText(flyerPost()).then(() => toast('คัดลอกข้อความโพสต์แล้ว')); }
});
function activityModal(kind, a, pre) {
  const isNew = !a;
  a = a || Object.assign({ kind, member_code: S.me.code, act_date: C.iso(C.today()), status: kind === 'live' ? 'LIVE Completed' : 'Scheduled', checklist: {} }, pre || {});
  kind = a.kind;
  const chk = a.checklist || {};
  AFCHK = chk;
  const ckSel = (k, l) => `<div><label>${l} *</label><select data-ck="${k}">${opts(['Yes', 'N/A', 'No'], chk[k], true)}</select></div>`;
  const isAp = kind === 'appointment';
  const title = isAp ? (isNew ? '📅 ลงนัดหมายร้านค้า (Appointment)' : '📅 นัดหมาย · ' + esc(a.store_name)) : '🔴 บันทึกเปิด LIVE ร้านค้า (Record Store LIVE)';
  openModal(`<h3>${title}</h3>${isAp ? '' : menuUpdateBanner() + liveExtras()}${!isNew && isAp ? `<div style="margin-bottom:8px">${stBadge(a.status)} <span class="small muted">ลงนัดเมื่อ ${fd(a.act_date)} โดย ${esc(memberName(a.member_code))}</span></div>` : ''}${!isNew && isAp && ['Scheduled', 'Rescheduled'].includes(a.status) ? `<div class="qswitch">🔁 <b>สลับคิว LIVE</b> <span class="small muted">ตอนนี้: ${a.live_agent ? esc(memberName(a.live_agent)) : '—'}${(a.checklist || {}).la_manual ? ' (เลือกเอง)' : ' (ตามคิว)'}</span>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${S.members.filter(m => m.active !== false && !m.is_team).map(m => `<button class="btn s ${m.code === a.live_agent ? 'p' : ''}" data-qsw="${esc(m.code)}">${esc(memberName(m.code))}</button>`).join('')}
      ${(a.checklist || {}).la_manual ? '<button class="btn s" data-qsw="">🔄 กลับไปตามคิว</button>' : ''}</div>
      <div class="small muted" style="margin-top:4px">กดแล้วบันทึกทันที · นัดถัดไปจะเรียงคิวใหม่ให้สมดุลเอง</div></div>` : ''}${restList()}
  <div class="fg">
    <div><label>${isAp ? 'ผู้ทำนัด / ผู้ดูแลนัด' : 'ผู้เปิด LIVE'} *</label><select id="a_m" ${meOnly() ? 'disabled' : ''}>${memberOpts(a.member_code, false)}</select></div>
    <div style="grid-column:span 2"><label>ชื่อร้าน *</label>${isAp ? `<input id="a_r" list="restlist" value="${esc(a.store_name || '')}" placeholder="พิมพ์ชื่อร้าน (ร้านใหม่ระบบเพิ่มให้เอง)">` : storePick('a_r', a.store_name, true)}${isAp ? '' : '<div id="a_notice" style="margin-top:6px"></div>'}<div id="a_sysrow">${sysRow(a.store_name)}</div></div>
    ${isAp ? `<div><label>🔴 คนเปิด LIVE (คิวอัตโนมัติ)</label><select id="a_la"><option value="">🔄 อัตโนมัติ (ตามคิว)${!isNew && a.live_agent && !(a.checklist || {}).la_manual ? ' — ตอนนี้: ' + esc(memberName(a.live_agent)) : ''}</option>${S.members.filter(m => m.active !== false && !m.is_team).map(m => `<option value="${esc(m.code)}" ${(a.checklist || {}).la_manual && m.code === a.live_agent ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></div>` : ''}
    ${isAp ? `<div><label>เขตเวลาของร้าน</label><select id="a_tz">${TZS.map(t => `<option value="${t[0]}" ${t[0] === (chk.tz || S.lastTz || 'Australia/Sydney') ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></div>
      <div><label>วันเวลานัด (เวลาของร้าน) *</label><input id="a_at" type="datetime-local" value="${esc(a.appt_at ? utcToZonedInput(a.appt_at, chk.tz || S.lastTz || 'Australia/Sydney') : '')}"></div>
      <div><label>= เวลาไทย</label><div id="a_th" class="thai">–</div></div>
      ${!isNew && (tzFlagOf(a) || chk.tz_src) ? `<div class="full tznote ${tzFlagOf(a) ? 'warn' : ''}">${tzFlagOf(a) ? `${tzFlagOf(a).i} ${esc(tzFlagOf(a).t)}` : `📍 เขตเวลาร้านจาก ${esc(chk.tz_src)}`}${chk.tz_manual ? ' · ตั้งเองแล้ว' : ''}</div>` : ''}
      <div><label>ผู้ติดต่อ / เบอร์โทร</label><input id="a_c" value="${esc(a.contact || '')}" placeholder="เช่น Khun Somchai 0412 345 678"></div>`
    : `<div><label>วันที่เปิด LIVE *</label><input id="a_d" type="date" value="${esc(a.act_date)}"></div>`}
  </div>
  ${isAp && !isNew ? `<div class="sec">ผลของนัดนี้</div>
    <div class="row">${['Scheduled', 'Rescheduled', 'No-show', 'Problem', 'Cancelled'].map(s => `<label class="pick"><input type="radio" name="a_s" value="${s}" ${a.status === s ? 'checked' : ''}> ${ST[s].icon} ${ST[s].th}</label>`).join('')}
      ${a.status === 'LIVE Completed' ? `<label class="pick"><input type="radio" name="a_s" value="LIVE Completed" checked> ✅ LIVE แล้ว</label>` : ''}</div>
    <div id="iss" class="fg" style="${ISS_SHOW.includes(a.status) ? '' : 'display:none'}">
      <div><label>ปัญหาที่ทำให้ LIVE ไม่ได้ <span class="req issreq" style="${ISS_REQ.includes(a.status) ? '' : 'display:none'}">*</span></label><select id="a_ic">${opts(L.ISSUE, a.issue_category || (a.status === 'No-show' ? 'No-show' : ''), true)}</select></div>
      <div style="grid-column:span 2"><label>รายละเอียดปัญหา / สิ่งที่ต้องทำต่อ <span class="req issreq" style="${ISS_REQ.includes(a.status) ? '' : 'display:none'}">*</span></label><input id="a_id" value="${esc(a.issue_detail || (a.status === 'No-show' ? 'Not pickup' : ''))}" placeholder="เช่น ร้านยังไม่ส่งเมนู, เครื่องปริ้นเตอร์เสีย, ลูกค้าขอเลื่อน"></div></div>
    <div id="nschk" class="subbox" style="${a.status === 'No-show' ? '' : 'display:none'}"><div class="small"><b>❌ No-show: ติ๊กให้ครบก่อนบันทึก</b> <span class="req">*</span></div>
      ${NS_CALLS.map(([k, t]) => `<label class="ci"><input type="checkbox" data-ns="${k}" ${((a.checklist || {}).ns || {})[k] ? 'checked' : ''}> <span>${t}</span></label>`).join('')}</div>
    <p class="small muted">No-show / ติดปัญหา จะถูกบันทึกลง "ปัญหา & Followup" ให้อัตโนมัติ (ใช้ปรับเป้า KPI ให้ยุติธรรม) · ถ้าเลื่อนนัด ให้เปลี่ยนวันเวลานัดด้านบนแล้วเลือก "เลื่อนนัด"</p>` : ''}
  ${!isAp ? `<div class="sec">ระบบที่ร้านใช้ *</div><div class="platpick">
      <label class="plat cw"><input type="radio" name="a_plat" value="CW" ${chk.platform === 'CW' || (!isNew && !chk.platform) ? 'checked' : ''}><span><b>☁️ CloudWaitress</b><small>PushPrinter Nitro · Pairing code</small></span></label>
      <label class="plat fa"><input type="radio" name="a_plat" value="FA" ${chk.platform === 'FA' ? 'checked' : ''}><span><b>🍽️ Food Amigo</b><small>แอป Order Inbox · Restaurant portal</small></span></label></div>
    <div id="fa_info" class="fainfo" style="${chk.platform === 'FA' ? '' : 'display:none'}"><b>🍽️ สิ่งที่ต้องทำใน Food Amigo</b>
      <ol><li>ร้านดาวน์โหลดแอป <b>Order Inbox</b> แล้ว Login ด้วย Username + Password จาก Order settings › Staff credentials · MIG เข้า Orders Portal ได้เลยจากไอคอน <b>Launch orders portal</b> ในแถบซ้ายของ Restaurant portal (login ให้อัตโนมัติ)</li>
        <li>เชื่อมเครื่องปริ้น › Test print › เปิด Print new orders automatically</li>
        <li>ส่ง Test order จากเว็บไซต์ (Preview › Pay on site) › ร้านกด Confirm order</li>
        <li>สอน Order control / Busy mode / Sold out · ร้านใช้ FIRST: เปิด Toggle FIRST ที่ Order Methods › Delivery › Delivery mode</li>
        <li>เว็บไซต์ Food Amigo: Open editor › ปุ่ม Order Online › <b>Publish Website changes</b></li></ol>
      <div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="btn s" data-cpy="${FA_PLAY}">📋 ลิงก์แอป Android</button><button type="button" class="btn s" data-cpy="${FA_IOS}">📋 ลิงก์แอป iPhone/iPad</button>
        <button type="button" class="btn s p" id="fa_go">📘 เปิดขั้นตอนเต็ม (Food Amigo › LIVE Process)</button></div></div>
    <div id="plgate" class="small muted" style="${chk.platform || !isNew ? 'display:none' : ''};margin:8px 0">👆 เลือกระบบก่อน แล้วรายการที่ต้องทำจะขึ้นด้านล่าง</div>
    <div id="plbody" style="${chk.platform || !isNew ? '' : 'display:none'}">` : ''}
  ${!isAp ? '<div id="a_pl"></div>' : ''}${!isAp ? `${quickCard(true)}<div class="sec">ระหว่างโทร (ต้องเป็น ✓ หรือ N/A ครบ ถึงจะนับเป็น LIVE ใน KPI)</div>
    <div class="cl">${LIVE_STEPS.map(x => `<div class="ls"><span><span data-lsk="${x.k}">${esc(platOf(chk) === 'FA' && FA_STEP_T[x.k] || x.t)}</span>${x.opt ? ' <span class="small muted">(ไม่บังคับ)</span>' : ' <span class="req">*</span>'}</span>
      <span class="seg">${(x.opt ? ['Yes', 'No'] : x.na ? ['Yes', 'N/A', 'No'] : ['Yes', 'No']).map(v => `<label><input type="radio" name="ck_${x.k}" data-ck="${x.k}" value="${v}" ${chk[x.k] === v ? 'checked' : ''}><b>${v === 'Yes' ? '✓' : v === 'No' ? '✗' : 'N/A'}</b></label>`).join('')}</span></div>`).join('')}</div>
    <div class="sec">หลังวางสาย</div>
    <div class="cl">
      <div class="afh">A · ส่ง How-to ให้ร้าน</div>
      ${afc('af_howto', 'howto', 'ส่ง How-to จาก respond.io แล้ว', 'a1')}${afc('af_mail', 'mail', 'ส่งอีเมล Grand Opening (Gmail Layout) แก้ Username / Password เป็นของร้านแล้ว', 'a2')}
      <div class="afh">B · Create & Send Flyers ${content('flyer_url') ? `<a class="small" href="${esc(content('flyer_url'))}" target="_blank" rel="noopener">🎨 เปิด Create Flyers</a>` : ''}${content('flyers_folder_url') ? ` · <a class="small" href="${esc(content('flyers_folder_url'))}" target="_blank" rel="noopener">📁 Keeping Flyers</a>` : ''}${content('qr_web_url') ? ` · <a class="small" href="${esc(content('qr_web_url'))}" target="_blank" rel="noopener">🔳 QR Code for Website</a>` : ''}</div>
      ${afc('af_fl1', 'fl1', 'สร้างใบปลิวแล้ว', 'e1')}<div id="af_drv_fl" class="afdrv">${drvBox(a.store_name, a.rid, 'flyer')}</div>${afc('af_fl5', 'fl5', 'สร้าง Dine-in QR Code แล้ว', 'e5')}<div id="af_drv_qr" class="afdrv">${drvBox(a.store_name, a.rid, 'qr', chk.fl5_na)}</div>${afc('af_fl2', 'fl2', 'ส่งใบปลิว + ข้อความให้ร้านทาง respond.io แล้ว', 'e2')}${afc('af_fl3', 'fl3', 'เตรียมข้อความโพสต์ (โดเมน + % ส่วนลด) แล้ว', 'e3')}${afc('af_fl4', 'fl4', 'เก็บใบปลิว + QR Code ใน Customer File ของร้านแล้ว', 'e4')}
      <div class="afh">C · เว็บไซต์ร้าน</div>
      <div class="ls"><span>เว็บไซต์ร้านเป็นแบบไหน? *</span><span class="seg"><label><input type="radio" name="af_site" value="${platOf(chk)}" id="af_site1" ${chk.site === 'CW' || chk.site === 'FA' ? 'checked' : ''}><b id="af_site1l">${platOf(chk) === 'FA' ? '🌐 เว็บ Food Amigo' : '🌐 CW'}</b></label><label><input type="radio" name="af_site" value="IT" ${chk.site === 'IT' ? 'checked' : ''}><b>🛠️ Template โดย IT</b></label><label><input type="radio" name="af_site" value="BTN" ${chk.site === 'BTN' ? 'checked' : ''}><b>🔘 Add button to other provider web</b></label><label><input type="radio" name="af_site" value="AREC" ${chk.site === 'AREC' ? 'checked' : ''}><b>📨 Send A record to shop's to update web</b></label></span></div>
      <div id="af_cw" class="subbox" style="${chk.site === 'CW' || chk.site === 'FA' ? '' : 'display:none'}">
        <label class="ci"><input type="checkbox" id="af_ton" ${chk.ton ? 'checked' : ''}> <span id="af_tonl">${platOf(chk) === 'FA' ? 'แก้เว็บ Food Amigo + กด <b>Publish Website changes</b> แล้ว (ถ้าร้านมีโดเมน: เชื่อมโดเมนผ่าน Cloudflare DNS ตามคลิป How to Connect Domain)' : 'แจ้ง <b>คุณต้น</b> ให้ LIVE website แล้ว (Cloudflare DNS → 35.238.2.132 · Custom domain + SSL · Search Console)'}</span></label>
        <div class="row">${content('cloudflare_url') ? `<a class="btn s" href="${esc(content('cloudflare_url'))}" target="_blank" rel="noopener">☁️ Cloudflare</a>` : ''}${content('gsc_url') ? `<a class="btn s" href="${esc(content('gsc_url'))}" target="_blank" rel="noopener">🔎 Search Console</a>` : ''}</div>
        <label class="ci"><input type="checkbox" id="af_now" ${chk.told_now ? 'checked' : ''}> <span>บอกร้านแล้วว่า <b>ใช้ระบบใหม่ได้ทันที</b></span></label></div>
      <div id="af_it" class="subbox" style="${chk.site === 'IT' ? '' : 'display:none'}">
        <label class="ci"><input type="checkbox" id="af_24" ${chk.told_24h ? 'checked' : ''}> <span>บอกร้านแล้วว่า <b>พร้อมใช้พรุ่งนี้ (ภายใน 24 ชม.)</b></span></label>
        <label class="ci"><input type="checkbox" id="af_mit" ${chk.monday_it ? 'checked' : ''}> <span>แจ้งใน <b>Monday IT board</b> ให้อัปเดตปุ่ม Online Order & Table Reservation แล้ว</span></label>
        ${content('monday_it') ? `<a class="btn s" href="${esc(content('monday_it'))}" target="_blank" rel="noopener">🔗 เปิด Monday IT board</a>` : ''}</div>
      <div id="af_btn" class="subbox" style="${chk.site === 'BTN' ? '' : 'display:none'}">
        <label class="ci"><input type="checkbox" id="af_btnd" ${chk.btn_done ? 'checked' : ''}> <span>เพิ่มปุ่ม <b>Order Online / Table Reservation</b> (ลิงก์ระบบใหม่) บนเว็บของผู้ให้บริการอื่นแล้ว</span></label>
        <label class="ci"><input type="checkbox" id="af_btnt" ${chk.btn_told ? 'checked' : ''}> <span>บอกร้านแล้วว่าปุ่มบนเว็บพาไประบบใหม่แล้ว</span></label></div>
      <div id="af_arec" class="subbox" style="${chk.site === 'AREC' ? '' : 'display:none'}">
        <label class="ci"><input type="checkbox" id="af_arecs" ${chk.arec_sent ? 'checked' : ''}> <span>ส่ง <b>A record (35.238.2.132)</b> ให้ร้าน / คนดูแลเว็บของร้าน อัปเดตเว็บแล้ว</span></label>
        <label class="ci"><input type="checkbox" id="af_arect" ${chk.arec_told ? 'checked' : ''}> <span>บอกร้านแล้วว่า <b>เว็บใช้ได้หลังร้านอัปเดต A record</b> (DNS อาจใช้เวลาถึง 24 ชม.)</span></label>
        <div class="row"><button class="btn s" type="button" data-cpy="Please update your website's DNS: set the A record of your domain (and www) to 35.238.2.132. After the change, the website may take up to 24 hours to show the new ordering system.">📋 คัดลอกข้อความ A record</button></div></div>
      <div class="afh">D · 486 Monday <span class="small muted" style="font-weight:400">อัปเดตอัตโนมัติ</span></div>
      <label class="ci"><input type="checkbox" id="af_q" ${chk.m486 === 'Queue' ? 'checked' : ''}> <span>⏳ ยังมีเรื่องต้องตามต่อ (Back to queue to go live) <span class="small muted">— ติ๊กเฉพาะเมื่อร้านยังใช้ระบบใหม่ไม่ได้ครบ · ถ้าไม่ติ๊ก ตอนกดบันทึก ระบบเปลี่ยน 486 Monday เป็น <b>MIG Complete</b> ให้เอง</span></span></label>
      <div id="af_fu" style="${chk.m486 === 'Queue' ? '' : 'display:none'}"><div class="afpend"><b class="small">☑️ เรื่องที่ยังไม่เสร็จ (ข้อที่ยังไม่ได้ติ๊กข้างบน) — ติ๊กอันที่ต้องตามต่อ</b><div id="af_pend"></div></div><label>ต้องตามเรื่องอะไรต่อ? * <span class="small muted">(ระบบจะแจ้งเตือนเข้า Google Chat และขึ้นใน Dashboard จนกว่าจะเสร็จ)</span></label>
        <textarea id="af_fut" placeholder="เช่น รอ IT อัปเดตปุ่ม Online order, ร้านยังไม่เชื่อม Stripe, รอเครื่องปริ้นใหม่">${esc(String(a.followup || '').split('\n').filter(l => !/^⬜/.test(l)).join('\n'))}</textarea></div>
      <div class="afh">E · ปิดระบบร้านเก่า (Gloria Food / PartnerNet) <span class="small" style="font-weight:400">🔗 หลังบ้านเก่า:${oldLinks()}</span></div>
      ${afc('af_os1', 'os1', 'ปิดทุก service: Pickup · Delivery · Table reservation · On premise · Scheduled orders', 'd1')}${afc('af_os2', 'os2', 'PartnerNet: กด Cancel ที่ Sales Optimized Website และ Online Payments', 'd2')}
      ${afc('af_os3', 'os3', 'Notifications: ปิด toggle ทั้งหมดของอีเมลร้าน', 'd3')}${afc('af_os4', 'os4', 'Alert call: ลบเบอร์โทรออก', 'd4')}
      <div class="small muted" id="af_cnt"></div>
    </div></div>` : ''}
  <label>หมายเหตุ</label><textarea id="a_n">${esc(a.notes || '')}</textarea>
  ${isAp ? `<div class="sec">💬 ข้อความแจ้งร้าน (Before appointment) <span class="small muted">วัน-เวลาดึงจากช่องนัดด้านบน (เวลาของร้าน)</span></div>
    <div class="row" style="gap:6px;align-items:center"><input id="a_wl" placeholder="ลิงก์เว็บใหม่ของร้าน" value="${esc(chk.weblink || '')}" style="flex:1">
      <button type="button" class="btn s p" data-awc="both">📋 Copy ไทย + English</button><button type="button" class="btn s" data-awc="th">ไทย</button><button type="button" class="btn s" data-awc="en">English</button></div>` : ''}
  <div class="actions">${!isNew ? '<button class="btn r s" id="del" style="margin-right:auto">ลบ</button>' : ''}
    ${isAp && !isNew && a.status !== 'LIVE Completed' ? '<button class="btn" id="ns">❌ No-show</button><button class="btn r" id="golive">🔴 บันทึก LIVE ร้านนี้</button>' : ''}
    <button class="btn" id="cx">ยกเลิก</button><button class="btn p" id="sv">บันทึก</button></div>`);
  document.querySelectorAll('[data-awc]').forEach(b => b.onclick = async () => {
    const v = ($('#a_at') || {}).value || ''; let date = '', time = '';
    if (v) { const d = new Date(v); date = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
    const prev = S.word; S.word = { date, time, link: ($('#a_wl').value || '').trim() }; const x = WORDING[0], l = b.dataset.awc;
    const t = wordFill(l === 'th' ? x.th : l === 'en' ? x.en : x.th + '\n\n——————\n\n' + x.en); S.word = prev;
    if (!v) toast('ยังไม่ได้ใส่วันเวลานัด — ข้อความจะเป็น ........', true);
    try { await navigator.clipboard.writeText(t); if (v) toast('คัดลอกข้อความแล้ว — วางในแชทได้เลย'); } catch (e) { toast('คัดลอกไม่ได้', true); } });
  const hvc = () => { const e = $('#hv_c'); if (e) e.textContent = `${document.querySelectorAll('[data-hv]:checked').length} / ${HANDOVER.length} เรียบร้อย`; };
  hvc(); document.querySelectorAll('[data-hv]').forEach(x => x.onchange = hvc);
  const afn = () => { const e = $('#af_cnt'); if (!e) return; const all = document.querySelectorAll('[data-af]'); e.textContent = `หลังวางสาย A–E: ติ๊กแล้ว ${[...all].filter(x => x.checked).length} / ${all.length}`; };
  afn(); document.querySelectorAll('[data-af]').forEach(x => x.addEventListener('change', afn));
  if ($('#a_tz')) { const u = () => { const v = $('#a_at').value; $('#a_th').textContent = v ? '🇹🇭 ' + fmtTz(zonedToUtc(v, $('#a_tz').value).toISOString(), 'Asia/Bangkok') + ' น.' : '–'; }; u(); $('#a_at').oninput = u; $('#a_tz').onchange = u; }
  const TON_T = { CW: 'แจ้ง <b>คุณต้น</b> ให้ LIVE website แล้ว (Cloudflare DNS → 35.238.2.132 · Custom domain + SSL · Search Console)', FA: 'แก้เว็บ Food Amigo + กด <b>Publish Website changes</b> แล้ว (ถ้าร้านมีโดเมน: เชื่อมโดเมนผ่าน Cloudflare DNS ตามคลิป How to Connect Domain)' };
  document.querySelectorAll('[name="a_plat"]').forEach(x => x.onchange = () => { const pf = x.value;
    $('#fa_info').style.display = pf === 'FA' ? '' : 'none'; $('#plgate').style.display = 'none'; $('#plbody').style.display = '';
    LIVE_STEPS.forEach(st => { const el = document.querySelector(`[data-lsk="${st.k}"]`); if (el) el.textContent = pf === 'FA' && FA_STEP_T[st.k] || st.t; });
    if (S.updPl && $('#a_pl')) S.updPl();
    if ($('#af_site1')) { $('#af_site1').value = pf; $('#af_site1l').textContent = pf === 'FA' ? '🌐 เว็บ Food Amigo' : '🌐 CW'; $('#af_tonl').innerHTML = TON_T[pf]; } });
  if ($('#fa_go')) $('#fa_go').onclick = () => { closeModal(); S.amg = Object.assign(S.amg || {}, { page: 'live' }); S.tab = 'amigo'; render(); window.scrollTo(0, 0); };
  document.querySelectorAll('[name="af_site"]').forEach(x => x.onchange = () => { [['af_cw', x.value === 'FA' ? 'FA' : 'CW'], ['af_it', 'IT'], ['af_btn', 'BTN'], ['af_arec', 'AREC']].forEach(([id, v]) => { if ($('#' + id)) $('#' + id).style.display = x.value === v ? '' : 'none'; }); });
  document.querySelectorAll('[data-cpy]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.cpy); toast('คัดลอกแล้ว'); } catch (e) { toast('คัดลอกไม่ได้', true); } });
  const PEND_OFF = new Set(); const PEND0 = new Set(chk.pending || []);
  const pendList = () => { const L = []; const lab = el => ((el.closest('label') || {}).innerText || '').replace(/\s+/g, ' ').replace(/\s*\*\s*$/, '').replace(/🤖.*$/, '').trim();
    document.querySelectorAll('[data-lpi]').forEach(x => { if (!x.checked) L.push('Pre-Live: ' + lab(x).replace(/^\d+\.\s*/, '')); });
    document.querySelectorAll('[data-af]').forEach(x => { if (!x.checked && x.dataset.af !== 'fl5' || x.dataset.af === 'fl5' && !x.checked && !FL5NA) L.push(lab(x)); });
    return L.filter(Boolean); };
  const drawPend = () => { const e = $('#af_pend'); if (!e) return; const L = pendList();
    e.innerHTML = L.length ? L.map((t, i) => `<label class="ci small"><input type="checkbox" data-pend="${i}" ${PEND_OFF.has(t) ? '' : 'checked'}> <span>${esc(t)}</span></label>`).join('') : '<div class="small" style="color:#047857;font-weight:700">✅ ข้างบนติ๊กครบแล้ว</div><div class="small muted" style="margin:2px 0 6px">ถ้าทำเสร็จแล้ว ไม่มีเรื่องต้องตามต่อ ให้กดปุ่มนี้ (เอาติ๊ก Back to queue ออก) แล้วกดบันทึก · ถ้ายังมีเรื่องนอกรายการ (เช่น รอ IT) ให้พิมพ์ในช่องด้านล่าง</div><button type="button" class="btn s p" id="af_done">✅ เสร็จแล้ว — ไม่ต้อง queue · เปลี่ยนเป็น MIG Complete</button>';
    e.querySelectorAll('[data-pend]').forEach(x => x.onchange = () => { const t = L[+x.dataset.pend]; if (x.checked) PEND_OFF.delete(t); else PEND_OFF.add(t); });
    const dn = e.querySelector('#af_done'); if (dn) dn.onclick = () => { const q = $('#af_q'); if (q) { q.checked = false; $('#af_fu').style.display = 'none'; } toast('เอาติ๊ก Back to queue ออกแล้ว · กดบันทึกเพื่อปิดเรื่อง ✅'); }; };
  S.pendSel = () => pendList().filter(t => !PEND_OFF.has(t));
  if (chk.pending && chk.pending.length) { /* keep what was un-ticked last time */ setTimeout(() => { pendList().forEach(t => { if (!PEND0.has(t)) PEND_OFF.add(t); }); drawPend(); }, 0); }
  document.querySelectorAll('[data-af],[data-lpi]').forEach(x => x.addEventListener('change', drawPend));
  let FL5NA = !!chk.fl5_na;
  const drvRedraw = () => { const n = ($('#a_r') || {}).value || a.store_name; if ($('#af_drv_fl')) $('#af_drv_fl').innerHTML = drvBox(n, null, 'flyer'); if ($('#af_drv_qr')) $('#af_drv_qr').innerHTML = drvBox(n, null, 'qr', FL5NA); bindNa(); };
  const bindNa = () => document.querySelectorAll('[data-fl5na]').forEach(b => b.onclick = () => { FL5NA = !FL5NA; if (FL5NA && $('#af_fl5')) $('#af_fl5').checked = false; drvRedraw(); afn(); drawPend(); });
  bindNa(); if ($('#a_r')) $('#a_r').addEventListener('change', drvRedraw);
  S.fl5na = () => FL5NA;
  if ($('#af_q')) $('#af_q').onchange = () => { $('#af_fu').style.display = $('#af_q').checked ? '' : 'none'; drawPend(); };
  if ($('#af_q') && $('#af_q').checked) drawPend();
  document.querySelectorAll('[name="a_s"]').forEach(x => x.onchange = () => {
    const v = x.value; $('#iss').style.display = ISS_SHOW.includes(v) ? '' : 'none';
    document.querySelectorAll('.issreq').forEach(e => e.style.display = ISS_REQ.includes(v) ? '' : 'none');
    if ($('#nschk')) $('#nschk').style.display = v === 'No-show' ? '' : 'none';
    if (v === 'No-show' && $('#a_id') && !$('#a_id').value.trim()) $('#a_id').value = 'Not pickup';
    if (v === 'No-show' && !$('#a_ic').value) $('#a_ic').value = 'No-show';
  });
  $('#cx').onclick = closeModal;
  if ($('#ns')) $('#ns').onclick = () => { const r = document.querySelector('[name="a_s"][value="No-show"]'); r.checked = true; r.onchange(); $('#a_id').focus(); };
  document.querySelectorAll('[data-qsw]').forEach(b => b.onclick = async () => { const who = b.dataset.qsw; const ck = Object.assign({}, a.checklist || {});
    if (who) ck.la_manual = true; else delete ck.la_manual;
    const { error } = await sb.from('activities').update({ live_agent: who || null, checklist: ck }).eq('id', a.id);
    if (error) return toast(error.message, true);
    closeModal(); toast(who ? `🔁 ${memberName(who)} เปิด LIVE ร้านนี้ · คิวถัดไปเรียงใหม่แล้ว` : '🔄 กลับไปตามคิวแล้ว'); await loadAll(); const y = window.scrollY; render(); window.scrollTo(0, y); });
  if ($('#a_pl') && $('#a_r')) { const updPl = S.updPl = () => { const nm = $('#a_r').value; const pr = nm ? plRecFor(nm) : null;
      const cdbMiss = nm && S.custdbAt && !custDbFind(nm).length;
      $('#a_pl').innerHTML = (cdbMiss ? `<div class="mubanner">⚠️ <b>ยังไม่มีไฟล์ Customer Database ของร้านนี้</b> ในโฟลเดอร์ Customer Database (Migration) — อย่าลืม export (ดูข้อ 14)</div>` : '') + livePlSection(nm, (document.querySelector('[name="a_plat"]:checked') || {}).value) + (nm ? `<label style="margin-top:8px">📝 Inspection Notes (หมายเหตุ) <span class="small muted">บันทึกเองเมื่อพิมพ์เสร็จ</span></label><textarea id="a_plnote" style="width:100%;min-height:54px" placeholder="เช่น ร้านขอเปลี่ยนราคา 2 เมนู รอยืนยัน">${esc((pr && pr.notes) || '')}</textarea>` : '');
      bindPlBox($('#a_pl'), () => $('#a_r').value, $('#a_plnote'));
      document.querySelectorAll('#modal-box [data-lvgo]').forEach(b => b.classList.toggle('on', rkey(b.dataset.lvgo) === rkey(nm))); };
    { const md = $('#modal-box'); bindWording(md);
      md.querySelectorAll('[data-lvgo]').forEach(b => b.onclick = () => { const sel = $('#a_r'), nm = b.dataset.lvgo;
        let o = [...sel.options].find(x => rkey(x.value) === rkey(nm)); if (!o) { o = new Option(nm, nm); sel.add(o); }
        sel.value = o.value; sel.dispatchEvent(new Event('change')); const pl = $('#a_pl'); if (pl) pl.scrollIntoView({ block: 'start', behavior: 'smooth' }); }); }
    $('#a_r').addEventListener('change', updPl); updPl(); }
  if ($('#a_notice') && $('#a_r')) { const upd = () => { const nm = $('#a_r').value; const run = nm ? (S.runs || []).find(x => rkey(x.store_name) === rkey(nm)) : null;
      const r = nm ? S.rests.find(x => rkey(x.name) === rkey(nm)) : null; $('#a_notice').innerHTML = nm ? noticeBox(nm, r && r.rid, run && run.created_at) : ''; };
    $('#a_r').addEventListener('change', upd); upd(); }
  if ($('#golive')) $('#golive').onclick = async () => { closeModal();
    const recd = pickRests().filter(x => x.rec);
    // same store under a slightly different name ("Thai Topia" vs "Thai Topia Street Food Kitchen") counts as checked
    const hit = recd.find(x => rkey(x.r.name) === rkey(a.store_name)) || recd.find(x => nameMatch(x.r.name, a.store_name) || nameMatch(a.store_name, x.r.name));
    if (!hit) return needRecorder(a.store_name);
    const done = (S.acts || []).find(l => l.kind === 'live' && l.status === 'LIVE Completed' && sameStore(l, { rid: hit.r.rid, store_name: hit.r.name }));
    if (done && !confirm(`"${hit.r.name}" บันทึก LIVE ไปแล้วเมื่อ ${done.act_date} — ต้องการบันทึก LIVE ซ้ำอีกครั้งไหม?`)) return toast(`ร้านนี้ LIVE แล้วเมื่อ ${done.act_date} — ดูป้ายเขียวในปฏิทินวันนั้น`);
    if (rkey(hit.r.name) !== rkey(a.store_name)) toast(`ใช้ผลตรวจ Recorder ของ "${hit.r.name}" (ชื่อใกล้เคียงกัน)`);
    activityModal('live', null, { store_name: hit.r.name, rid: hit.r.rid, member_code: a.live_agent || S.me.code, checklist: { from_appt: a.id } }); };
  if ($('#del')) $('#del').onclick = async () => {
    if (!confirm('ลบรายการนี้?' + (isAp ? ' (นัดใน Google Calendar จะถูกลบด้วย)' : ''))) return;
    closeModal(); await save(sb.from('activities').delete().eq('id', a.id), 'ลบแล้ว');
  };
  $('#sv').onclick = async () => {
    const name = $('#a_r').value.trim();
    const rec = { kind, member_code: $('#a_m').value, store_name: name, notes: $('#a_n').value.trim() || null, checklist: Object.assign({}, chk) };
    if (!name) return toast(isAp ? 'กรุณาใส่ชื่อร้าน' : 'กรุณาเลือกร้านจากรายการ', true);
    if (isAp) {
      const v = $('#a_at').value; if (!v) return toast('กรุณาใส่วันเวลานัด', true);
      if ($('#a_la')) { const la = $('#a_la').value || null;
        if (la && la !== a.live_agent) { rec.live_agent = la; rec.checklist.la_manual = true; }   // picked by hand -> keeps this slot
        else if (!la) { delete rec.checklist.la_manual; if (!isNew) rec.live_agent = null; } }  // back to the automatic queue
      if (!isNew && $('#a_tz').value !== (chk.tz || 'Australia/Sydney')) { rec.checklist.tz_manual = true; rec.checklist.tz_unsure = false; }
      rec.checklist.tz = $('#a_tz').value; S.lastTz = rec.checklist.tz; rec.appt_at = zonedToUtc(v, rec.checklist.tz).toISOString(); rec.contact = $('#a_c').value.trim() || null; if ($('#a_wl')) rec.checklist.weblink = $('#a_wl').value.trim() || undefined; rec.act_date = a.act_date;
      const sEl = document.querySelector('[name="a_s"]:checked'); rec.status = sEl ? sEl.value : 'Scheduled';
      if (!isNew && a.appt_at && rec.appt_at !== a.appt_at && rec.status === 'Scheduled') rec.status = 'Rescheduled';
      rec.issue_category = ISS_SHOW.includes(rec.status) && $('#a_ic') ? $('#a_ic').value || null : null;
      rec.issue_detail = ISS_SHOW.includes(rec.status) && $('#a_id') ? $('#a_id').value.trim() || null : null;
      if (rec.status === 'No-show') { const ns = {}; document.querySelectorAll('[data-ns]').forEach(x => ns[x.dataset.ns] = x.checked); rec.checklist.ns = ns;
        if (NS_CALLS.some(([k]) => !ns[k])) { if ($('#nschk')) $('#nschk').scrollIntoView({ block: 'center' }); return toast('No-show: ติ๊กให้ครบทั้ง 4 ข้อก่อน (โทรเจ้าของ · โทรเบอร์ร้าน · โทรซ้ำใน 15 นาที · ใน 30 นาที)', true); } }
      if (ISS_REQ.includes(rec.status) && (!rec.issue_category || !rec.issue_detail)) {
        if ($('#iss')) { $('#iss').style.display = ''; document.querySelectorAll('.issreq').forEach(e => e.style.display = ''); (!rec.issue_category ? $('#a_ic') : $('#a_id')).focus(); }
        return toast(`${ST[rec.status].th}: กรุณาเลือกปัญหา และพิมพ์รายละเอียด / สิ่งที่ต้องทำต่อ`, true); }
    } else {
      rec.act_date = $('#a_d').value; rec.status = 'LIVE Completed'; if (!rec.act_date) return toast('กรุณาใส่วันที่', true);
      const plat = (document.querySelector('[name="a_plat"]:checked') || {}).value;
      if (!plat) return toast('กรุณาเลือกระบบ: CloudWaitress หรือ Food Amigo', true);
      rec.checklist.platform = plat;
      LIVE_STEPS.forEach(x => rec.checklist[x.k] = (document.querySelector(`[name="ck_${x.k}"]:checked`) || {}).value || null);
      if (LIVE_CHK.some(k => !rec.checklist[k])) return toast('กรุณาเลือก ✓ / N/A / ✗ ให้ครบทุกข้อที่มี *', true);
      const g = id => !!($('#' + id) && $('#' + id).checked);
      AF_KEYS.forEach(k => { const el = document.querySelector(`[data-af="${k}"]`); if (el) rec.checklist[k] = el.checked; });
      Object.assign(rec.checklist, { howto: g('af_howto'), ton: g('af_ton'), told_now: g('af_now'), told_24h: g('af_24'), monday_it: g('af_mit'), btn_done: g('af_btnd'), btn_told: g('af_btnt'), arec_sent: g('af_arecs'), arec_told: g('af_arect'),
        site: (document.querySelector('[name="af_site"]:checked') || {}).value || null, m486: $('#af_q') && $('#af_q').checked ? 'Queue' : 'Completed' });
      if (!rec.checklist.site) return toast('กรุณาเลือกประเภทเว็บไซต์ (CW / Food Amigo / Template โดย IT / Add button / A record)', true);
      rec.checklist.fl5_na = !!(S.fl5na && S.fl5na());
      if (rec.checklist.m486 === 'Queue' && S.pendSel && !S.pendSel().length && confirm('ติ๊กครบทุกข้อแล้ว ✅\n\nปิดเรื่องที่ต้องตาม (Back to queue) แล้วเปลี่ยน 486 Monday เป็น MIG Complete เลยไหม?\n\nOK = เสร็จแล้ว ปิดเรื่อง · Cancel = ยังมีเรื่องต้องตามต่อ')) { rec.checklist.m486 = 'Completed'; if ($('#af_q')) $('#af_q').checked = false; }
      { const pend = rec.checklist.m486 === 'Queue' && S.pendSel ? S.pendSel() : []; rec.checklist.pending = pend;
        const note = $('#af_fut').value.trim(); rec.followup = rec.checklist.m486 === 'Queue' ? ([pend.length ? '⬜ ' + pend.join(' · ⬜ ') : '', note].filter(Boolean).join('\n') || null) : null;
        if (rec.checklist.m486 === 'Queue') $('#af_fut').dataset.note = note; }
      if (rec.checklist.m486 === 'Queue' && !rec.followup) return toast('กรุณาติ๊กเรื่องที่ยังไม่เสร็จ หรือใส่ว่าต้องตามเรื่องอะไรต่อ', true);
      rec.followup_done_at = rec.checklist.m486 === 'Completed' && a.followup && !a.followup_done_at ? new Date().toISOString() : (rec.followup ? null : (a.followup_done_at || null));
      if (rec.checklist.m486 === 'Completed' && a.followup && !rec.followup) rec.followup = a.followup;
      { const miss = [...document.querySelectorAll('[data-lpi]')].filter(x => !x.checked && !PRELIVE.find(p => p.n === +x.dataset.lpi).optional).length;
        if (miss && !confirm(`Pre-Live System Check ยังไม่ครบ ${miss} ข้อ — บันทึก LIVE ต่อเลยไหม?`)) return; }
      if (LIVE_CHK.some(k => rec.checklist[k] === 'No') && !confirm('มีข้อที่เป็น ✗ — ร้านนี้จะยังไม่นับเป็น LIVE ใน KPI จนกว่าจะแก้เป็น ✓ / N/A บันทึกต่อไหม?')) return;
    }
    $('#sv').disabled = true;
    const r = await ensureRest(name); if (!r) { $('#sv').disabled = false; return; }
    rec.rid = r.rid;
    if (isAp) { const bid = await syncBlocker(Object.assign({}, a, rec), r.rid); if (bid) rec.checklist.blocker_id = bid; }
    const plSnap = kind === 'live' && document.querySelector('#a_pl .plbox') ? { all: [...document.querySelectorAll('#a_pl [data-lpi]')].map(x => +x.dataset.lpi), i: [...document.querySelectorAll('[data-lpi]')].filter(x => x.checked).map(x => +x.dataset.lpi),
      o: [...document.querySelectorAll('[data-lpo]:checked')].map(x => [+x.dataset.lpo, x.value]) } : null;
    closeModal();
    const res = isNew ? await sb.from('activities').insert(rec) : await sb.from('activities').update(rec).eq('id', a.id);
    if (res.error) return toast(res.error.message, true);
    const p = feedPatch(rec, r); if (Object.keys(p).length) await sb.from('restaurants').update(p).eq('rid', r.rid);
    if (plSnap) await livePlSave(r.name, r.rid, rec, plSnap);
    if (kind === 'live') { // close the appointment this LIVE came from (or the latest open one for this store)
      const ap = (S.acts || []).filter(x => x.kind === 'appointment' && sameStore(x, { rid: r.rid, store_name: r.name }) && x.status !== 'LIVE Completed' && x.status !== 'Cancelled')
        .sort((x, y) => (y.appt_at || '').localeCompare(x.appt_at || ''));
      const target = ap.find(x => x.id === chk.from_appt) || ap[0];
      if (target) { await sb.from('activities').update({ status: 'LIVE Completed' }).eq('id', target.id); const bid = (target.checklist || {}).blocker_id; if (bid) await sb.from('blockers').update({ status: 'Resolved', res_date: rec.act_date }).eq('id', bid); }
    }
    toast(isAp ? (isNew ? 'ลงนัดแล้ว' : 'อัปเดตนัดแล้ว') : rec.followup && !rec.followup_done_at ? 'บันทึกแล้ว · ⏳ Back to queue to go live — แจ้ง Google Chat ให้แล้ว' : 'บันทึก LIVE แล้ว ✅');
    await loadAll(); render();
  };
}
function toLocalDT(isoStr) { const d = new Date(isoStr); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }
const fmtDT = s => { if (!s) return ''; const d = new Date(s); return fd(d) + ' ' + d.toTimeString().slice(0, 5); };

// --- Dashboard & Calendar ---
function viewHome() {
  const td = C.iso(C.today()); const day = S.selDate || td;
  const team = S.members.filter(m => m.active);
  const tgt = team.reduce((o, m) => { const t = dailyT(m); o.live += +t.live || 0; o.appt += +t.appt || 0; return o; }, { live: 0, appt: 0 });
  const G = S.settings.goal || null; if (G && G.dayMin) tgt.live = G.dayMin;
  const appts = (S.acts || []).filter(a => a.kind === 'appointment');
  const lives = (S.acts || []).filter(a => a.kind === 'live');
  /* one store LIVE more than once (or LIVE + old green appointment): the calendar shows only the latest green entry */
  const greenOld = (() => { const G = [...appts.filter(a => a.status === 'LIVE Completed'), ...lives.filter(a => a.status === 'LIVE Completed')]
      .map(a => ({ a, k: (a.kind === 'appointment' ? apptDay(a) : a.act_date || '') + (a.kind === 'appointment' ? '1' + (a.appt_at || '') : '0') }))
      .sort((x, y) => y.k.localeCompare(x.k));
    const keep = [], old = new Set();
    G.forEach(g => { if (keep.some(k => sameStore(k.a, g.a))) old.add(g.a.id); else keep.push(g); });
    return old; })();
  const cnt = { live: lives.filter(a => a.act_date === td).length, appt: appts.filter(a => a.act_date === td).length };
  const todayAp = appts.filter(a => apptDay(a) === td);
  const big = (l, v, t, cls, sub) => { const r = t ? v / t : 0; return `<div class="kpi ${cls}"><div class="l">${l}</div><div class="v">${v}${t ? ` <span class="small muted">/ ${t} ร้าน (${pct(Math.min(r, 9))})</span>` : ''}</div>${t ? `<div class="bar"><i style="width:${Math.min(1, r) * 100}%"></i></div>` : `<div class="s">${sub || ''}</div>`}</div>`; };
  const mcard = m => { const t = dailyT(m);
    const lv = lives.filter(a => a.act_date === td && a.member_code === m.code).length, ap = appts.filter(a => a.act_date === td && a.member_code === m.code).length;
    const mine = todayAp.filter(a => a.member_code === m.code);
    const line = (l, c, k, rng) => `<div class="ml"><span>${l}${k ? ` (Target: ${k}${rng || ''})` : ''}</span><b>${c}${k ? ' / ' + k : ''}</b></div><div class="bar thin"><i style="width:${k ? Math.min(1, c / k) * 100 : (c ? 100 : 0)}%"></i></div>`;
    const done = t.live > 0 && lv >= t.live;
    return `<div class="card mc"><div class="row" style="align-items:center"><div style="flex:1"><h2 style="margin:0">${esc(m.name)}${m.is_manager ? ' ⭐' : ''}</h2><div class="small muted">${esc(m.role)}</div></div>${badge(done ? 'Target Met 🎉' : 'In Progress', done ? 'good' : 'blue')}</div>
      ${line('🔴 LIVE วันนี้', lv, t.live, G && G.perStaffMin && !m.is_manager ? ` · ${G.perStaffMin}–${G.perStaffMax}` : '')}${line('📅 ลงนัดวันนี้', ap, t.appt)}
      <div class="ml"><span>🗓️ นัดของวันนี้</span><b>${mine.length}${mine.filter(a => a.status === 'No-show').length ? ` · ❌ ${mine.filter(a => a.status === 'No-show').length}` : ''}</b></div></div>`; };
  const [cy, cm] = (S.calMonth || td.slice(0, 7)).split('-').map(Number);
  const first = new Date(cy, cm - 1, 1), days = new Date(cy, cm, 0).getDate();
  let cells = ''; const CELL = {}, HAS = {};
  for (let dn = 1; dn <= days; dn++) {
    const ds = C.iso(new Date(cy, cm - 1, dn)); const off = isOff(ds); const hol = (S.settings.holidays || []).find(h => h.date === ds);
    const dAp = appts.filter(a => apptDay(a) === ds).sort((x, y) => (x.appt_at || '').localeCompare(y.appt_at || ''));
    const dLvA = lives.filter(a => a.act_date === ds), dLv = dLvA.length;
    // LIVE records of the day that are not already shown as a green appointment that day
    const dLvX = dLvA.filter(l => !greenOld.has(l.id) && !dAp.some(a => a.status === 'LIVE Completed' && sameStore(a, l)));
    const show = S.calF === 'noshow' ? dAp.some(a => a.status === 'No-show') : S.calF === 'problem' ? dAp.some(a => a.status === 'Problem') : S.calF === 'open' ? dAp.some(a => a.status === 'Scheduled' || a.status === 'Rescheduled') : true;
    HAS[dn] = !!(dAp.length || dLvA.length);
    CELL[dn] = `<div class="cd ${off ? 'off' : ''} ${ds === td ? 'today' : ''} ${ds === day ? 'sel' : ''} ${show ? '' : 'dim'}" data-day="${ds}"><div class="dn">${dn}${off ? ` <span class="small muted">☕ ${esc(hol ? (hol.name || 'วันหยุด') : '')}</span>` : ''}</div>
      ${(S.dayoff || []).filter(o => o.d === ds).map(o => `<div class="small dayoff">🏖 ${esc(memberName(o.member_code).split(/[\s(]/)[0])} off</div>`).join('')}
      ${dLv ? `<div class="cl2"><b>🔴 LIVE ${dLv}${!off && tgt.live ? '/' + tgt.live : ''}</b></div>` : (!off && tgt.live ? `<div class="cl2 muted">🔴 0/${tgt.live}</div>` : '')}
      ${dAp.slice(0, 4).map(a => { const old = greenOld.has(a.id); const st = ST[a.status] || ST.Scheduled;
        const tf = (a.status === 'Scheduled' || a.status === 'Rescheduled') ? tzFlagOf(a) : null;
        return `<button class="ev ev-${old ? 'blue' : st.cls}" data-act="${a.id}" title="${esc(a.store_name)}${old ? ' · LIVE ครั้งล่าสุดอยู่วันอื่น' : ''}${tf ? ' · ' + esc(tf.t) : ''}">${old ? '📅' : st.icon} ${hhmm(a.appt_at)}${tf ? `<span class="tzq">${tf.i}</span>` : ''} ${laTag(a)}${sysTag(a.store_name)}${esc(a.store_name)}</button>`; }).join('')}
      ${dAp.length > 4 ? `<div class="small muted cdmore">+${dAp.length - 4} นัด</div>` : ''}
      ${dLvX.slice(0, 4).map(l => `<button class="ev ev-good" data-act="${l.id}" title="LIVE แล้ว · ${esc(l.store_name)}">✅ LIVE <span class="latag">${esc(memberName(l.member_code).split(/[\s(]/)[0])}</span> ${sysTag(l.store_name)}${esc(l.store_name)}</button>`).join('')}
      ${dLvX.length > 4 ? `<div class="small muted cdmore">+${dLvX.length - 4} LIVE</div>` : ''}
      <div class="cdm">${dAp.length ? `<span class="cdmn">${dAp.length}<small>นัด</small></span>` : ''}${dLv ? `<span class="cdml">🔴${dLv}</span>` : ''}${dAp.some(a => a.status === 'No-show' || a.status === 'Problem') ? '<span class="cdmx">!</span>' : ''}</div></div>`;
  }  { const dow = dn => new Date(cy, cm - 1, dn).getDay(); const wk = []; let row = null;
    for (let dn = 1; dn <= days; dn++) { const w = dow(dn); if (!row || w === 0) { row = { d: {} }; wk.push(row); } row.d[w] = dn; }
    wk.forEach(r => { let h = ''; for (let w = 1; w <= 5; w++) h += r.d[w] ? CELL[r.d[w]] : '<div class="cd empty"></div>';
      const box = (w, side) => r.d[w] && HAS[r.d[w]] ? `<div class="cdwe ${side}"><div class="wel">${w === 6 ? 'เสาร์' : 'อาทิตย์'}</div>${CELL[r.d[w]]}</div>` : '';
      cells += `<div class="calrow">${box(0, 'l')}${h}${box(6, 'r')}</div>`; }); }

  const dayAp = appts.filter(a => apptDay(a) === day).sort((x, y) => (x.appt_at || '').localeCompare(y.appt_at || ''));
  const dayLv = lives.filter(a => a.act_date === day);
  const apRow = a => `<tr class="clk" data-act="${a.id}"><td><b>🇹🇭 ${hhmm(a.appt_at)}</b>${(a.checklist || {}).tz && a.checklist.tz !== 'Asia/Bangkok' ? `<div class="small muted">${tzFlag(a.checklist.tz)} ${tzName(a.checklist.tz)} ${fmtHm(a.appt_at, a.checklist.tz)}</div>` : ''}</td><td>${laTag(a)}<b>${esc(a.store_name)}</b>${a.contact ? `<div class="small muted">${esc(a.contact)}</div>` : ''}</td><td>${esc(memberName(a.member_code))}</td>
    <td>${stBadge(a.status)}</td><td class="small">${a.status === 'No-show' || a.status === 'Problem' ? esc([a.issue_category, a.issue_detail].filter(Boolean).join(' — ')) : ''}${a.notes ? `<div class="muted">${esc(a.notes)}</div>` : ''}</td><td><button class="btn s">เปิด</button></td></tr>`;
  const lvRow = a => `<tr class="clk" data-act="${a.id}"><td>🔴</td><td><b>${esc(a.store_name)}</b></td><td>${esc(memberName(a.member_code))}</td><td>${liveTxt(a)}</td><td class="small">${esc(a.notes || '')}</td><td><button class="btn s">เปิด</button></td></tr>`;
  const fus = lives.filter(a => a.followup && !a.followup_done_at).sort((x, y) => x.act_date.localeCompare(y.act_date));
  const fuCard = fus.length ? `<div class="card fucard"><h2>⏳ ต้องตามงานต่อหลัง LIVE <small>${fus.length} ร้าน · 486 Monday = Back to queue to go live · แจ้ง Google Chat ทุกเช้า 07:30 จนกว่าจะกดเสร็จ</small></h2>
    <div class="tw"><table><thead><tr><th>ร้าน</th><th>ต้องตามเรื่อง</th><th>โดย</th><th>LIVE เมื่อ</th><th></th></tr></thead><tbody>
    ${fus.map(a => { const dd = Math.round((C.today() - C.parseD(a.act_date)) / C.DAY); return `<tr><td><b>${esc(a.store_name)}</b> <span class="small">${siteTag((a.checklist || {}).site)}</span></td><td>${esc(a.followup)}</td><td>${esc(memberName(a.member_code))}</td>
      <td class="small">${fd(a.act_date)}${dd > 0 ? ` · <b style="color:${dd >= 2 ? 'var(--badT)' : 'var(--warnT)'}">${dd} วัน</b>` : ''}</td>
      <td style="white-space:nowrap">${isMgr() || a.member_code === S.me.code ? `<button class="btn s t" data-fudone="${a.id}">✅ ตามเสร็จแล้ว</button> ` : ''}<button class="btn s" data-act="${a.id}">แก้ไข</button></td></tr>`; }).join('')}</tbody></table></div></div>` : '';
  $('#main').innerHTML = `${goalCard()}<div id="starbox">${starCard()}</div>${annCard()}${fuCard}
  <div class="card"><div class="row" style="align-items:flex-start"><div style="flex:1"><div class="small muted" style="font-weight:700;letter-spacing:.05em">DAILY TARGET PERFORMANCE · REAL-TIME</div>
    <h2 style="font-size:20px;margin:4px 0">${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} <small>(${new Date().toLocaleDateString('th-TH', { dateStyle: 'full' })})</small></h2></div>
      <div class="callbtn"><div class="row" style="justify-content:flex-end;gap:6px"><button class="btn p" id="hcall">📞 บันทึกการโทรประจำวัน</button><button class="btn" data-new="appointment">+ Add Appointment</button><button class="btn r" data-new="live">🔴 Record LIVE</button></div><div class="small muted">บันทึกร้านที่โทรติดต่อวันนี้ (ไม่รับสาย / ได้นัด / โทรกลับ)<br>ดูสรุปและส่งเข้า Chat ได้ที่ Team Performance</div></div></div>
    ${isOff(td) ? '<div class="note">วันนี้เป็นวันหยุด — ไม่มีเป้าหมายงาน</div>' : ''}
    <div class="grid">${big('🔴 Team LIVE วันนี้' + (G ? ` (เป้า ${G.dayMin}–${G.dayMax})` : ''), cnt.live, tgt.live, 'k-live')}${big('📅 ลงนัดใหม่วันนี้', cnt.appt, tgt.appt, '')}
      ${big('🗓️ นัดของวันนี้', todayAp.length, 0, '', `รอ ${todayAp.filter(a => a.status === 'Scheduled' || a.status === 'Rescheduled').length} · LIVE ${todayAp.filter(a => a.status === 'LIVE Completed').length}`)}
      ${big('❌ No-show / ⚠️ ติดปัญหา วันนี้', todayAp.filter(a => a.status === 'No-show' || a.status === 'Problem').length, 0, '', `No-show ${todayAp.filter(a => a.status === 'No-show').length} · ปัญหา ${todayAp.filter(a => a.status === 'Problem').length}`)}</div></div>
  <div class="mgrid">${team.map(mcard).join('')}</div>
  ${weekCallsCard()}
  <div class="card calcard"><div class="row calhead" style="align-items:center"><h2 style="flex:1;margin:0">ปฏิทินนัดหมาย & LIVE <small>กดชื่อร้านเพื่อเปิดนัด · กดช่องวันเพื่อดูรายการ</small></h2>
    <select id="calf" style="width:auto">${[['', 'ทั้งหมด'], ['open', '📅 ยังรออยู่'], ['noshow', '❌ มี No-show'], ['problem', '⚠️ มีปัญหา']].map(o => `<option value="${o[0]}" ${o[0] === (S.calF || '') ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>
    <span class="calnav"><button class="btn s" id="cp">◀</button><b>${first.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })}</b><button class="btn s" id="cn">▶</button><button class="btn s" id="ct">วันนี้</button></span></div>
    <div class="cal5"><div class="calrow calhd">${['จ', 'อ', 'พ', 'พฤ', 'ศ'].map(x => `<div class="ch">${x}</div>`).join('')}</div>${cells}</div><div class="small muted" style="margin-top:6px">อาทิตย์ขึ้นเป็นกล่องทางซ้าย · เสาร์ขึ้นเป็นกล่องทางขวา ของสัปดาห์นั้น เฉพาะวันที่มีนัดหรือ LIVE</div></div>
  <div class="card" id="daycard"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">${fd(day)} <small>นัด ${dayAp.length} · LIVE ${dayLv.length}</small></h2></div>
    <div class="daym">${dayAp.map(a => `<button class="dmc st-${(ST[a.status] || ST.Scheduled).cls}" data-act="${a.id}"><div class="dmt"><b>🇹🇭 ${hhmm(a.appt_at)}</b>${(a.checklist || {}).tz && a.checklist.tz !== 'Asia/Bangkok' ? ` <span class="small muted">${tzFlag(a.checklist.tz)} ${fmtHm(a.appt_at, a.checklist.tz)}</span>` : ''}<span style="flex:1"></span>${stBadge(a.status)}</div>
      <div class="dms">${laTag(a)}${esc(a.store_name)}</div><div class="small muted">👤 ${esc(memberName(a.member_code))}${a.live_agent ? ' · 🔴 LIVE โดย ' + esc(memberName(a.live_agent)) : ''}${a.contact ? ' · ' + esc(a.contact) : ''}</div>${a.status === 'No-show' || a.status === 'Problem' ? `<div class="small" style="color:var(--badT)">${esc([a.issue_category, a.issue_detail].filter(Boolean).join(' — '))}</div>` : ''}</button>`).join('') || '<div class="muted small" style="padding:8px 0">ไม่มีนัดในวันนี้</div>'}
      ${dayLv.map(a => `<button class="dmc st-live" data-act="${a.id}"><div class="dmt"><b>🔴 LIVE</b><span style="flex:1"></span><span class="small">${liveTxt(a)}</span></div><div class="dms">${esc(a.store_name)}</div><div class="small muted">👤 ${esc(memberName(a.member_code))}</div></button>`).join('')}</div>
    <div class="tw dayt" style="margin-top:10px"><table><thead><tr><th>เวลา (ไทย)</th><th>ร้าน</th><th>ผู้ดูแล</th><th>สถานะ</th><th>ปัญหา / หมายเหตุ</th><th></th></tr></thead><tbody>
    ${dayAp.map(apRow).join('') || '<tr><td colspan="6" class="muted">ไม่มีนัดในวันนี้</td></tr>'}</tbody></table></div>
    ${dayLv.length ? `<div class="sec dayt">LIVE ที่บันทึกวันนี้</div><div class="tw dayt"><table><tbody>${dayLv.map(lvRow).join('')}</tbody></table></div>` : ''}</div>
  ${recLog()}
  ${sheetCard()}
  ${recorderCard(true)}
  <div class="card"><h2>📝 Active Blockers Pad <small>โน้ตปัญหาติดตาม — ทุกคนแก้ได้</small></h2>
    <textarea id="pad" placeholder="คลิกเพื่อบันทึก blockers หรือ follow-up ประจำวัน...">${esc(content('pad'))}</textarea>
    <div class="actions" style="margin-top:6px"><button class="btn s p" id="padsv">Save note</button></div></div>`;
  $('#padsv').onclick = () => save(sb.from('content').update({ body: $('#pad').value, updated_at: new Date().toISOString() }).eq('key', 'pad'), 'บันทึกโน้ตแล้ว');
  $('#calf').onchange = e => { S.calF = e.target.value; render(); };
  const shift = n => { const d = new Date(cy, cm - 1 + n, 1); S.calMonth = C.iso(d).slice(0, 7); render(); };
  $('#cp').onclick = () => shift(-1); $('#cn').onclick = () => shift(1); $('#ct').onclick = () => { S.calMonth = null; S.selDate = null; render(); };
  document.querySelectorAll('[data-day]').forEach(b => b.onclick = e => { if (e.target.closest('[data-act]')) return; S.selDate = b.dataset.day; const y = window.scrollY; render(); window.scrollTo(0, y);
    if (window.matchMedia('(max-width:700px)').matches) { const dc = $('#daycard'); if (dc) dc.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  bindActButtons(); bindRecorder(); bindSheet(); bindRecLog(); bindAnn(); loadStar(); if ($('#wcf')) $('#wcf').onchange = e => { S.wcF = e.target.value; render(); };
  $('#hcall').onclick = () => { S.dailyDate = C.iso(C.today()); callModal(null); };
  document.querySelectorAll('[data-fudone]').forEach(b => b.onclick = async () => {
    const a = S.acts.find(x => String(x.id) === b.dataset.fudone); if (!confirm(`ตามงานร้าน ${a.store_name} เสร็จแล้ว และอัปเดต 486 Monday เป็น Completed แล้ว?`)) return;
    const rec = { followup_done_at: new Date().toISOString(), checklist: Object.assign({}, a.checklist, { m486: 'Completed' }) };
    const u = await sb.from('activities').update(rec).eq('id', a.id); if (u.error) return toast(u.error.message, true);
    const r = S.rests.find(x => x.rid === a.rid); if (r) await sb.from('restaurants').update(feedPatch(Object.assign({}, a, rec), r)).eq('rid', r.rid);
    toast('เรียบร้อย ✅ แจ้ง Google Chat แล้ว'); await loadAll(); render();
  });
}
function embeds() { try { const v = JSON.parse(content('dash_embeds') || '[]'); if (v.length) return v; } catch { }
  return content('dash_sheet') ? [{ t: '📊 ชีตงาน Migration', u: content('dash_sheet') }] : []; }
function gAcct() { let v = null; try { v = localStorage.getItem('l4u_gacct'); } catch { } return v || (S.session && S.session.user.email) || ''; }
function embedSrc(u, mode, jump) {
  const m = (u || '').match(/docs\.google\.com\/(spreadsheets|document|presentation)\/d\/([A-Za-z0-9_-]+)/); if (!m) return null;
  const [, kind, id] = m; const gid = ((u || '').match(/[#&?]gid=(\d+)/) || [])[1];
  const au = gAcct() ? '&authuser=' + encodeURIComponent(gAcct()) : '';
  if (kind === 'spreadsheets') return mode === 'view' ? `https://docs.google.com/spreadsheets/d/${id}/htmlview?rm=minimal${au}${gid ? '&gid=' + gid : ''}` : `https://docs.google.com/spreadsheets/d/${id}/edit?rm=minimal${au}${jump ? '&_=' + jump.t : ''}${gid || jump ? '#gid=' + (gid || 0) : ''}${jump ? '&range=' + jump.r : ''}`;
  if (kind === 'document') return mode === 'view' ? `https://docs.google.com/document/d/${id}/preview?${au.slice(1)}` : `https://docs.google.com/document/d/${id}/edit?rm=minimal${au}`;
  return `https://docs.google.com/presentation/d/${id}/${mode === 'view' ? 'embed?' + au.slice(1) : 'edit?rm=minimal' + au}`;
}
function gLoginUrl(u) { return 'https://accounts.google.com/AccountChooser?Email=' + encodeURIComponent(gAcct()) + '&continue=' + encodeURIComponent(u || 'https://docs.google.com/'); }
/* 🚀 big direct links on the Dashboard (instead of an embedded sheet) — URLs come from the Tools page links */
function quickCard(small) {
  const L = toolsList(), find = re => (L.find(x => re.test(x.n || '')) || {}).u;
  const B = [['💳', 'Drop Stripe', 'ใส่ลิงก์ Stripe ของร้าน', find(/stripe link/i), '#635BFF'],
    ['📋', 'Monday.com · 486 Operation Tracker', 'Migration Master Data', find(/486/), '#FF3D57'],
    ['🔘', 'Add Button by IT', 'ขอ IT เพิ่มปุ่ม', find(/add button/i), '#00A884']].filter(b => b[3]);
  if (!B.length) return '';
  return `<div class="${small ? 'qlinks sm' : 'card qlinks'}">${B.map(([i, t, d, u, c]) => `<a class="qlink" href="${esc(u)}" target="_blank" rel="noopener" style="--qc:${c}"><span class="qi">${i}</span><span><b>${esc(t)}</b><small>${esc(d)} ↗</small></span></a>`).join('')}</div>`;
}
function sheetCard() {
  const list = embeds(); if (!list.length && !isMgr()) return '';
  S.emb = S.emb || {};
  return quickCard() + list.map((e, i) => { const st = S.emb[i] || {}; const mode = st.mode || 'view'; const open = st.open !== false;
    if (!isDefaultsEmbed(e) && /spreadsheets\/d\//.test(e.u || '')) return ''; // sheets → big direct-link buttons (quickCard)
    if (isDefaultsEmbed(e)) { const ds = embedSrc(e.u, 'view'); return defaultsCard(dctx(), e, Object.assign({}, st, { i, iframe: ds ? `<div class="sheetwrap"><div class="docfit"><iframe class="sheetframe" src="${esc(ds)}" loading="eager"></iframe></div><div class="sheetgut">⇕</div></div>` : '<p class="muted">ไม่มีลิงก์ Google Doc</p>' })); }
    const src = embedSrc(e.u, mode, mode === 'edit' ? st.jump : null); const isSh = /spreadsheets\/d\//.test(e.u || '');
    return `<div class="card sheetcard"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">${esc(e.t)} <small>แก้ไขตรงนี้ได้เลย · อัปเดต real-time กับ Google${isSh ? ' · 🔍 หาร้าน: โหมด 👁️ ดูอย่างเดียว → คลิกที่ว่างนอกชีต → กด ⌘ Cmd + F' : ''}</small></h2>
      ${src ? `<span class="seg"><label><input type="radio" name="em${i}" data-em="${i}" value="edit" ${mode === 'edit' ? 'checked' : ''}><b>✏️ แก้ไข</b></label><label><input type="radio" name="em${i}" data-em="${i}" value="view" ${mode === 'view' ? 'checked' : ''}><b>👁️ ดูอย่างเดียว</b></label></span>
      <button class="btn s" data-ebig="${i}">${st.big ? '↙️ ย่อ' : '↗️ ขยาย'}</button><a class="btn s" href="${esc(e.u)}" target="_blank" rel="noopener">เปิดในแท็บใหม่</a>` : ''}
      <button class="btn s" data-etg="${i}">${open ? 'ซ่อน' : 'แสดง'}</button></div>
      ${open ? (src ? `<div class="sheetwrap ${st.big ? 'big' : ''}"><iframe class="sheetframe ${st.big ? 'big' : ''}" src="${esc(src)}" loading="eager" allow="clipboard-read; clipboard-write"></iframe><div class="sheetgut" title="เลื่อนหน้า Dashboard ตรงนี้">⇕</div></div>` : '<p class="muted">ลิงก์นี้ไม่ใช่ Google Sheets / Docs</p>') : ''}</div>`; }).join('')
    + `<div class="card gacct"><div class="row" style="align-items:center;gap:8px"><span>🔑 เปิดเอกสารด้วยบัญชี Google: <b>${esc(gAcct() || '—')}</b></span>
      <button class="btn s" id="gchg">เปลี่ยนบัญชี</button><a class="btn s p" id="glogin" href="${esc(gLoginUrl(list[0] && list[0].u))}" target="_blank" rel="noopener">ล็อกอิน Google (ครั้งแรก)</a><button class="btn s" id="grel">🔄 โหลดเอกสารใหม่</button>
      ${isMgr() ? '<span style="flex:1"></span><button class="btn s" id="emanage">⚙️ จัดการเอกสารบน Dashboard</button>' : ''}</div>
      <p class="small muted" style="margin:6px 0 0">ขึ้น "You need access" = เบราว์เซอร์ใช้บัญชี Google อื่นอยู่ → กด <b>ล็อกอิน Google (ครั้งแรก)</b> เลือก/ล็อกอินบัญชีด้านบนในแท็บใหม่ แล้วกลับมากด <b>🔄 โหลดเอกสารใหม่</b> · ทำครั้งเดียว เบราว์เซอร์จำไว้</p></div>`;
}
const isDefaultsEmbed = e => /default/i.test(e.t || '') && /document\/d\//.test(e.u || '') || e.native === 'defaults';
function dctx() { return { esc, toast, openModal, closeModal, content, isMgr, render, loadAll, sb: () => sb, me: () => (S.me && (S.me.code || S.me.name)) || '' }; }
// 🔍 ค้นหาร้านในชีต: อ่านข้อมูลชีตผ่าน Google (JSONP ใช้การล็อกอิน Google เดียวกับที่เปิดชีต) แล้วกระโดดไปแถวนั้น
const SHD = {};
function gvizLoad(u) {
  return new Promise((res, rej) => {
    const m = (u || '').match(/spreadsheets\/d\/([A-Za-z0-9_-]+)/); if (!m) return rej(new Error('bad'));
    const gid = ((u.match(/[#&?]gid=(\d+)/) || [])[1]) || '0';
    const cb = '__gv' + Date.now() + Math.floor(Math.random() * 1e4); const sc = document.createElement('script');
    const done = () => { clearTimeout(t); try { delete window[cb]; } catch { window[cb] = undefined; } sc.remove(); };
    const t = setTimeout(() => { done(); rej(new Error('timeout')); }, 9000);
    window[cb] = d => { done(); if (!d || d.status === 'error' || !d.table) return rej(new Error('noaccess')); res(d.table); };
    sc.onerror = () => { done(); rej(new Error('load')); };
    const au = gAcct() ? '&authuser=' + encodeURIComponent(gAcct()) : '';
    sc.src = `https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:json;responseHandler:${cb}&headers=1&gid=${gid}${au}`;
    document.head.appendChild(sc);
  });
}
const sfNorm = v => String(v == null ? '' : v).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');
const colL = n => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
function sfData(i) {
  const e = embeds()[i]; if (!e) return Promise.reject(new Error('bad'));
  if (!SHD[e.u] || SHD[e.u].err) SHD[e.u] = { p: gvizLoad(e.u).then(tb => {
    const cols = (tb.cols || []).map((c, k) => c.label || colL(k));
    const rows = (tb.rows || []).map((r, k) => ({ n: k + 2, v: (r.c || []).map(c => c ? (c.f != null ? c.f : c.v) : '') })).filter(r => r.v.some(x => String(x || '').trim()));
    SHD[e.u].d = { cols, rows }; return SHD[e.u].d; }).catch(er => { SHD[e.u].err = er; throw er; }) };
  return SHD[e.u].p;
}
function sfJump(i, row, ncol) {
  S.emb[i] = Object.assign({}, S.emb[i], { mode: 'edit', jump: { r: `A${row}:${colL(Math.max(0, (ncol || 5) - 1))}${row}`, t: Date.now() } });
  const y = window.scrollY; render(); window.scrollTo(0, y);
  toast(`ไปที่แถว ${row} แล้ว (แถวถูกเลือกเป็นกรอบสีฟ้าในชีต)`);
}
function sfShow(i) {
  const box = document.getElementById('sfres' + i); const q = sfNorm((S.emb[i] || {}).q); if (!box) return;
  if (!q) { box.innerHTML = ''; return; }
  box.innerHTML = '<span class="muted small">⏳ กำลังอ่านชีต…</span>';
  sfData(i).then(d => {
    if (sfNorm((S.emb[i] || {}).q) !== q) return;
    const hits = d.rows.filter(r => r.v.some(x => sfNorm(x).includes(q)));
    const nameCol = Math.max(0, d.cols.findIndex(c => /shop|store|ร้าน|name/i.test(c)));
    const show = hits.slice(0, 8);
    box.innerHTML = hits.length ? `<div class="small muted">เจอ ${hits.length} แถว${hits.length > 8 ? ' (แสดง 8 แถวแรก พิมพ์เพิ่มให้แคบลง)' : ''} · กดเพื่อไปที่แถวนั้นในชีต · กด Enter = แถวแรก</div>` + show.map(r => {
      const nm = r.v[nameCol] || r.v.find(x => String(x || '').trim()) || '';
      const extra = r.v.map((x, k) => k !== nameCol && String(x || '').trim() && !/^https?:/i.test(String(x)) ? `<span class="sfc"><i>${esc(d.cols[k] || '')}</i> ${esc(String(x).slice(0, 40))}</span>` : '').join('');
      return `<button class="sfhit" data-sfj="${i}" data-row="${r.n}" data-nc="${d.cols.length}"><b>แถว ${r.n}</b> ${esc(nm)} ${extra}</button>`; }).join('')
      : `<span class="muted small">ไม่เจอ "${esc((S.emb[i] || {}).q)}" ในชีตนี้</span>`;
    box.querySelectorAll('[data-sfj]').forEach(b => b.onclick = () => sfJump(+b.dataset.sfj, +b.dataset.row, +b.dataset.nc));
  }).catch(() => {
    box.innerHTML = `<span class="small">💡 ช่องนี้ยังอ่านชีตไม่ได้ (ชีตเป็นแบบส่วนตัว) · วิธีที่ง่ายสุดตอนนี้: ${(S.emb[i] || {}).mode === 'edit' ? `กด <button class="btn s" data-sfview="${i}">👁️ ดูอย่างเดียว</button> แล้ว` : ''}<b>คลิกที่ว่างนอกชีต</b> (เช่น ตรงหัวข้อชีตงาน) แล้วกด <b>⌘ Cmd + F</b> พิมพ์ชื่อร้าน · เบราว์เซอร์จะไฮไลต์และเลื่อนไปที่ร้านในชีตให้เอง</span>`;
    const b = box.querySelector('[data-sfview]'); if (b) b.onclick = () => { S.emb[i] = Object.assign({}, S.emb[i], { mode: 'view', jump: null }); render(); };
  });
}
function bindSheet() {
  document.querySelectorAll('[data-sf]').forEach(x => { const i = +x.dataset.sf; let tm;
    x.onfocus = () => { sfData(i).catch(() => { }); };
    x.oninput = () => { S.emb[i] = Object.assign({}, S.emb[i], { q: x.value }); clearTimeout(tm); tm = setTimeout(() => sfShow(i), 200); };
    x.onkeydown = ev => { if (ev.key === 'Enter') { const b = document.querySelector(`#sfres${i} [data-sfj]`); if (b) b.click(); } if (ev.key === 'Escape') { x.value = ''; x.oninput(); } };
    if ((S.emb[i] || {}).q) sfShow(i); });
  bindDefaults(dctx(), m => { const i = embeds().findIndex(isDefaultsEmbed); S.emb[i] = Object.assign({}, S.emb[i], { mode: m }); const y = window.scrollY; render(); window.scrollTo(0, y); });
  document.querySelectorAll('.sheetframe').forEach(f => {
    f.onmouseenter = () => document.documentElement.classList.add('noscroll');
    f.onmouseleave = () => document.documentElement.classList.remove('noscroll');
  });
  document.documentElement.classList.remove('noscroll');
  document.querySelectorAll('[data-em]').forEach(x => x.onchange = () => { const i = x.dataset.em; S.emb[i] = Object.assign({}, S.emb[i], { mode: x.value, jump: null }); render(); });
  document.querySelectorAll('[data-ebig]').forEach(x => x.onclick = () => { const i = x.dataset.ebig; S.emb[i] = Object.assign({}, S.emb[i], { big: !(S.emb[i] || {}).big }); render(); });
  document.querySelectorAll('[data-etg]').forEach(x => x.onclick = () => { const i = x.dataset.etg; const o = (S.emb[i] || {}).open !== false; S.emb[i] = Object.assign({}, S.emb[i], { open: !o }); render(); });
  if ($('#gchg')) $('#gchg').onclick = () => { const v = prompt('บัญชี Google ที่มีสิทธิ์เปิดเอกสาร (อีเมล):', gAcct()); if (v === null) return; try { localStorage.setItem('l4u_gacct', v.trim()); } catch { } render(); };
  if ($('#grel')) $('#grel').onclick = () => document.querySelectorAll('.sheetframe').forEach(f => { f.src = f.src; });
  if ($('#emanage')) $('#emanage').onclick = () => {
    const rows = embeds();
    const draw = () => `<h3>เอกสารที่แสดงบน Dashboard</h3><p class="small muted">Google Sheets / Docs / Slides · เรียงจากบนลงล่าง</p>
      ${rows.map((e, i) => `<div class="fg" style="grid-template-columns:1fr 2fr auto;align-items:end"><div><label>ชื่อ</label><input data-et="${i}" value="${esc(e.t)}"></div><div><label>ลิงก์</label><input data-eu="${i}" value="${esc(e.u)}"></div><button class="btn s r" data-edel="${i}">ลบ</button></div>`).join('')}
      <div class="actions" style="justify-content:space-between"><button class="btn" id="eadd">+ เพิ่มเอกสาร</button><span><button class="btn" id="cx">ยกเลิก</button> <button class="btn p" id="sv">Save</button></span></div>`;
    const sync = () => document.querySelectorAll('[data-et]').forEach(x => { const i = +x.dataset.et; rows[i] = { t: x.value.trim(), u: document.querySelector(`[data-eu="${i}"]`).value.trim() }; });
    const bind = () => {
      $('#cx').onclick = closeModal;
      $('#eadd').onclick = () => { sync(); rows.push({ t: '📄 เอกสารใหม่', u: '' }); openModal(draw()); bind(); };
      document.querySelectorAll('[data-edel]').forEach(b => b.onclick = () => { sync(); rows.splice(+b.dataset.edel, 1); openModal(draw()); bind(); });
      $('#sv').onclick = async () => { sync(); const v = rows.filter(r => r.u); closeModal();
        const { error } = await sb.from('content').upsert({ key: 'dash_embeds', body: JSON.stringify(v) }); if (error) return toast(error.message, true); S.emb = {}; toast('บันทึกแล้ว'); await loadAll(); render(); };
    };
    openModal(draw()); bind();
  };
}
const pdfOf = r => (S.reports || []).find(x => x.run_key && x.run_key === r.run_key);
async function openReport(id) {
  const r = (S.reports || []).find(x => String(x.id) === String(id)); if (!r) return; const w = window.open('', '_blank');
  const { data, error } = await sb.storage.from('audit-reports').createSignedUrl(r.file_path, 600);
  if (error) { if (w) w.close(); return toast(error.message, true); } if (w) w.location = data.signedUrl; else location.href = data.signedUrl;
}
const recheckUrl = r => { const sm = r.summary || {}; const q = new URLSearchParams({ recheck: '1', shop: r.store_name || '' }); if (sm.newUrl) q.set('new', sm.newUrl); if (sm.oldUrl) q.set('old', sm.oldUrl); if (r.mode) q.set('mode', r.mode); return 'http://localhost:3210/?' + q.toString(); };
const recheckBtn = r => `<button class="btn s t" data-recheck="${r.id}" title="เปิด LFY Recorder ด้วยร้านและลิงก์เดิม แล้วเริ่มตรวจเองใน 5 วินาที">🔁 Recheck (ลิงก์เดิม)</button>`;
function bindRecheck() { document.querySelectorAll('[data-recheck]').forEach(b => b.onclick = e => { e.stopPropagation(); const r = (S.runs || []).find(x => String(x.id) === b.dataset.recheck); if (!r) return;
  window.open(recheckUrl(r), '_blank', 'noopener'); toast('เปิด LFY Recorder แล้ว · จะเริ่มตรวจเองใน 5 วินาที (ต้อง login NEW ตามปกติ) · ตรวจเสร็จผลใหม่จะขึ้นที่นี่เอง'); }); }
/* backend check: say only what to change (e.g. "ปิด Confirm"), not the whole list */
const ckVal = v => String(v == null ? '' : v).replace(/\s*\(\+\s*Check@gmail\.com\)/i, '').replace(/^\s*(default|standard)\s*:\s*/i, '').trim();
const ckList = v => ckVal(v).split(/\s*,\s*/).map(x => x.trim()).filter(Boolean);
function ckDiff(c) {
  const o = ckVal(c.old), n = ckVal(c.new); if (!o && !n) return null;
  const isNum = x => /^-?\d+(\.\d+)?$/.test(x);
  if (isNum(o) && isNum(n)) return { kind: 'num', o, n };
  const ol = ckList(c.old), nl = ckList(c.new);
  if ((ol.length > 1 || nl.length > 1) && ol.length && nl.length) {
    const lo = x => x.toLowerCase(); const off = nl.filter(x => !ol.map(lo).includes(lo(x))), on = ol.filter(x => !nl.map(lo).includes(lo(x)));
    if (off.length || on.length) return { kind: 'list', off, on };
  }
  return null;
}
function ckAct(c) {
  const d = ckDiff(c);
  if (d && d.kind === 'list') return [d.off.length ? `ปิด <b>${d.off.map(esc).join(', ')}</b>` : '', d.on.length ? `เปิด <b>${d.on.map(esc).join(', ')}</b>` : ''].filter(Boolean).join(' · ');
  if (d && d.kind === 'num') return `เปลี่ยน ${esc(d.n)} → <b>${esc(d.o)}</b>`;
  return esc(c.action);
}
function ckNew(c) {
  const d = ckDiff(c);
  if (d && d.kind === 'list' && d.off.length) return ckList(c.new).map(x => d.off.some(y => y.toLowerCase() === x.toLowerCase()) ? `<b style="color:var(--badT,#b91c1c);text-decoration:line-through">${esc(x)}</b>` : esc(x)).join(', ');
  return esc(c.new);
}
const hideCheck = c => /check@gmail/i.test(c.field || '') || /receipt logo/i.test((c.field || '') + ' ' + (c.area || ''));
/* menu issues: grouped (same problem in many items = one card), lists as chips, Thai titles */
const MI_T = [[/extra prefix/i, 'ต้องเติม "Extra" หน้าชื่อตัวเลือก (กลุ่มไม่บังคับ / Extra — เครื่องปริ้นไม่พิมพ์ชื่อกลุ่ม)', 'pair'], [/option missing|missing from new|option presence/i, 'ตัวเลือกที่ NEW ยังไม่มี → ต้องเพิ่ม', 'add'], [/extra option/i, 'ตัวเลือกที่ NEW มีเกิน → ต้องลบ', 'del'],
  [/option spelling/i, 'ชื่อตัวเลือกสะกดไม่ตรง', 'pair'], [/option price/i, 'ราคาตัวเลือกไม่ตรง', 'pair'], [/modifier group|group name/i, 'กลุ่มตัวเลือก', 'group'],
  [/^price|item price/i, 'ราคาเมนู', 'ov'], [/label/i, 'ป้ายเมนู (Label)', 'ov'], [/description/i, 'คำอธิบายเมนู', 'ov'], [/menu order|order/i, 'ลำดับเมนู', 'ov'],
  [/menu name|missing in new|name/i, 'ชื่อเมนู', 'ov'], [/required|min|max|quantity/i, 'จำนวนที่ต้องเลือก (Required / Min / Max)', 'ov']];
function miList(v) {
  if (Array.isArray(v)) return v.map(x => String(x || '').trim().replace(/^MISSING:\s*/i, '').replace(/^"(.*)"$/, '$1')).filter(x => x && !/^not in old$/i.test(x));
  let t = String(v || '').trim(); if (!t || /^(none|missing|\[blank\]|—|-)$/i.test(t)) return [];
  if (/^(not in old\s*)+$/i.test(t)) return [];
  if (/"[^"]+"/.test(t)) return (t.match(/"[^"]+"/g) || []).map(x => x.slice(1, -1));
  if (/MISSING:\s/.test(t)) return t.split(/\s*MISSING:\s*/).map(x => x.trim()).filter(Boolean);
  if (/[+-]\d+\.\d{2}/.test(t)) return t.split(/(?<=[+-]\d+\.\d{2})\s+/).map(x => x.trim()).filter(Boolean);
  return [t];
}
const miChips = (l, k) => l.map(x => `<span class="mchip ${k || ''}">${esc(x)}</span>`).join('');
function miDetail(d) {
  const t = MI_T.find(x => x[0].test(d.f || '')) || [null, d.f || 'อื่นๆ', 'ov'];
  const o = miList(d.o), n = miList(d.n), act = (Array.isArray(d.a) ? d.a : [d.a]).filter(Boolean).join(' · ');
  let body = '';
  if (t[2] === 'add') body = miChips(o.length ? o : n, 'add');
  else if (t[2] === 'del') body = miChips(n, 'del');
  else if (t[2] === 'pair') { const m = Math.max(o.length, n.length); body = `<table class="mpair"><thead><tr><th>ต้องเป็น</th><th></th><th>NEW ตอนนี้</th></tr></thead><tbody>${Array.from({ length: m }, (_, i) => `<tr><td><b>${esc(o[i] || '')}</b></td><td>→</td><td>${esc(n[i] || '')}</td></tr>`).join('')}</tbody></table>`; }
  else if (t[2] === 'group') {
    const os = String(Array.isArray(d.o) ? d.o.join(' ') : d.o || ''), ns = String(Array.isArray(d.n) ? d.n.join(' ') : d.n || '');
    const gm = os.match(/^(.*?)\s*Options?:\s*(.*)$/i);
    if (gm && /^missing$/i.test(ns.trim())) body = `<div>NEW ยังไม่มีกลุ่ม <b>"${esc(gm[1])}"</b> — ต้องเพิ่มพร้อมตัวเลือก:</div>${miChips(gm[2].split(/,\s*/).filter(Boolean), 'add')}`;
    else if (/^none$/i.test(os.trim())) body = `<div>NEW มีกลุ่ม <b>"${esc(ns)}"</b> แต่ OLD ไม่มี — ต้องลบออก</div>`;
    else { const sets = S._miSets || [], lo = x => String(x || '').trim().toLowerCase();
      const st = sets.find(x => lo(x.n) === lo(os)) || sets.find(x => lo(x.n).startsWith(lo(ns)) && (x.o || []).length) || null;
      return `<div class="mdet"><div class="mdt">"Name" ของกลุ่มตัวเลือกไม่เหมือนกัน (OLD ≠ NEW) <span class="small muted">— ชื่อหัวข้อที่ลูกค้าเห็นตอนกดเลือกเมนู</span></div>
        <table class="mpair"><thead><tr><th>ต้องเป็น (OLD)</th><th></th><th>NEW ตอนนี้</th></tr></thead><tbody><tr><td><b>${esc(os)}</b></td><td>→</td><td>${esc(ns)}</td></tr></tbody></table>
        <div class="mact">ต้องทำ: NEW admin › Menus › Option Sets › <b>${esc(st ? st.n : os)}</b> › กด ✏️ Edit › ช่อง <b>Display Name</b> เปลี่ยนเป็น <b>"${esc(os)}"</b> › Save
        <div class="small muted">แก้ครั้งเดียว ทุกเมนูในการ์ดนี้เปลี่ยนตาม${st ? '' : ' · หา Option Set ที่มีตัวเลือกชุดนี้'} · ถ้าทีมตกลงใช้ชื่อสั้นใน NEW โดยตั้งใจ ข้ามข้อนี้ได้</div></div></div>`; }
  } else body = `<div class="mov"><span>OLD: <b>${esc(o.join(', ') || '—')}</b></span><span>NEW: <b>${esc(n.join(', ') || '—')}</b></span></div>`;
  return `<div class="mdet"><div class="mdt">${esc(t[1])}</div>${body}${act && !['add', 'del', 'pair'].includes(t[2]) && t[2] !== 'group' ? `<div class="mact">ต้องทำ: ${esc(act)}</div>` : ''}</div>`;
}
/* rule: in an optional / Extra choice group NEW names options "Extra X" (printer does not print the group name) -> OLD "X" = NEW "Extra X" is correct */
function miExtraRule(mi) {
  const isX = (o, n) => String(n || '').trim().toLowerCase() === ('extra ' + String(o || '').trim()).toLowerCase();
  return mi.map(x => { let ds = (x.d || []).map(d => {
      if (/option spelling/i.test(d.f || '')) { const o = miList(d.o), n = miList(d.n); const keep = o.map((v, i) => [v, n[i]]).filter(([v, w]) => w && !isX(v, w)); if (keep.length === o.length) return d; return keep.length ? { ...d, o: keep.map(k => k[0]), n: keep.map(k => k[1] || '') } : null; }
      return d; }).filter(Boolean);
    const mi_ = ds.find(d => /option missing in new/i.test(d.f || '')), ex_ = ds.find(d => /extra option in new/i.test(d.f || ''));
    if (mi_ && ex_) { const ml = miList(mi_.o), el = miList(ex_.n); const used = new Set(); const km = ml.filter(m => { const i = el.findIndex((e, j) => !used.has(j) && isX(m, e)); if (i >= 0) { used.add(i); return false; } return true; });
      if (used.size) { ds = ds.map(d => d === mi_ ? (km.length ? { ...d, o: km, n: km } : null) : d === ex_ ? (el.filter((_, j) => !used.has(j)).length ? { ...d, n: el.filter((_, j) => !used.has(j)), o: [] } : null) : d).filter(Boolean); } }
    return { ...x, d: ds }; }).filter(x => x.d.length || MI_ST[x.st]);
}
const MI_ST = { MISSING_IN_NEW: ['ไม่มีใน NEW', 'bad'], EXTRA_IN_NEW: ['มีใน NEW แต่ OLD ไม่มี', 'warn'] };
function menuIssuesHtml(r) {
  const n = r.items_need_fixing; let mi = (r.summary && Array.isArray(r.summary.menuIssues)) ? r.summary.menuIssues : null;
  if (!n && !(mi && mi.length)) return '';
  if (!mi) return `<p class="small">🍽️ เมนู: ต้องแก้ ${n} รายการ — รายละเอียดอยู่ใน Compare Report (PDF) · ผลตรวจจาก Recorder V18.49 ขึ้นไปจะแสดงรายการที่นี่</p>`;
  const sent = mi.length; mi = miExtraRule(mi); const okByRule = sent - mi.length;
  const tot = Math.max(0, (r.summary.menuIssuesTotal || sent) - okByRule);
  /* V18.53: the SAME fix shared by several items (same choices) = one "gang" card; what is left is shown per item */
  const dsig = d => JSON.stringify([d.f, miList(d.o), miList(d.n)]);
  const share = {}; mi.forEach(x => (x.d || []).forEach(d => { const k = dsig(d); (share[k] = share[k] || { d, items: [], cats: new Set() }); if (!share[k].items.includes(x.item)) { share[k].items.push(x.item); share[k].cats.add(x.cat || ''); } }));
  /* gangs: identical item lists merge into one card with several fixes */
  const gangs = {}; Object.values(share).filter(g => g.items.length > 1).forEach(g => { const k = g.items.join('\u0001'); (gangs[k] = gangs[k] || { items: g.items, cats: g.cats, ds: [] }).ds.push(g.d); });
  const gangList = Object.values(gangs).sort((a, b) => b.items.length - a.items.length);
  const own = mi.map(x => ({ x, ds: (x.d || []).filter(d => share[dsig(d)].items.length === 1) })).filter(o => o.ds.length || MI_ST[o.x.st]);
  const sets = Array.isArray(r.summary.optionSets) ? r.summary.optionSets : []; S._miSets = sets;
  const setFor = ds => { const names = new Set(); ds.forEach(d => [...miList(d.n), ...miList(d.o)].forEach(x => names.add(String(x).replace(/\s*[+-]\d+(\.\d+)?$/, '').trim().toLowerCase())));
    let best = null, bs = 0; sets.forEach(st => { const hit = (st.o || []).filter(o => names.has(String(o).toLowerCase())).length; if (hit > bs) { bs = hit; best = st; } }); return bs >= 2 ? best : null; };
  const setLine = st => st ? `<div class="mset">🧩 Option Set ใน NEW: <b>${esc(st.n)}</b> · ${st.r === true ? 'บังคับเลือก (Required)' : st.r === false ? 'ไม่บังคับ' : ''}${st.i && st.i.length ? ` · ใช้กับ ${st.i.length} เมนู` : ''}<div class="small muted">แก้ที่ Menus › Option Sets › ${esc(st.n)} › Edit ครั้งเดียว ทุกเมนูที่ใช้ชุดนี้จะเปลี่ยนตาม</div></div>` : '';
  const gangCard = g => `<div class="mcard gang"><div class="mhead">🔗 <b>แก้ทีเดียว ${g.items.length} เมนู</b> <span class="small muted">· ใช้ตัวเลือกชุดเดียวกัน · ${esc([...g.cats].filter(Boolean).join(', '))}</span></div>${setLine(setFor(g.ds))}
      <div class="mitems">${g.items.map(i => `<span class="mchip item">${esc(i)}</span>`).join('')}</div>${g.ds.map(miDetail).join('')}</div>`;
  const ownCard = o => { const st = MI_ST[o.x.st];
    return `<div class="mcard"><div class="mhead">${o.x.st === 'EXTRA_IN_NEW' ? '❓' : '❌'} <b>${esc(o.x.item)}</b>${st ? ' ' + badge(st[0], st[1]) : ''}<span class="small muted"> · ${esc(o.x.cat || '')}</span></div>${o.ds.map(miDetail).join('')}</div>`; };
  return `<div class="sec" style="margin-top:10px">🍽️ เมนูที่ต้องแก้ (${tot} เมนู${tot > mi.length ? `, แสดง ${mi.length}` : ''}${okByRule ? ` · อีก ${okByRule} เมนูถูกแล้วตามกฎ Extra` : ''})</div>
    ${gangList.length ? `<div class="small" style="margin:6px 0 2px;font-weight:700">🔗 แก้เป็นกลุ่ม — เมนูที่ใช้ตัวเลือกชุดเดียวกัน แก้ครั้งเดียวได้ทั้งแก๊ง (${gangList.length})</div><div class="migrid">${gangList.map(gangCard).join('')}</div>` : ''}
    ${own.length ? `<div class="small" style="margin:12px 0 2px;font-weight:700">แก้รายเมนู (${own.length})</div><div class="migrid">${own.map(ownCard).join('')}</div>` : ''}`;
}

/* ---------- shareable page for ONE Recorder result: #run=<id> ---------- */
const runLink = r => location.origin + location.pathname + '#run=' + r.id;
const runLinkBtn = r => `<button class="btn s" data-runlink="${r.id}" title="คัดลอกลิงก์หน้านี้ ส่งให้ทีมเปิดดูสิ่งที่ต้องแก้">🔗 คัดลอกลิงก์ส่งทีม</button>`;
function bindRunLink() { document.querySelectorAll('[data-runlink]').forEach(b => b.onclick = async e => { e.stopPropagation(); const r = (S.runs || []).find(x => String(x.id) === b.dataset.runlink) || { id: b.dataset.runlink };
  const t = runLink(r); try { await navigator.clipboard.writeText(t); toast('คัดลอกลิงก์แล้ว — วางส่งทีมได้เลย: ' + t); } catch { prompt('คัดลอกลิงก์นี้', t); } }); }
const runChatBtn = r => `<button class="btn s t" data-runchat="${r.id}" title="ส่งผลตรวจร้านนี้ + โน้ต เข้า Google Chat ของทีม">💬 Send to chat</button>`;
function bindRunChat() { document.querySelectorAll('[data-runchat]').forEach(b => b.onclick = e => { e.stopPropagation();
  const r = (S.runs || []).find(x => String(x.id) === b.dataset.runchat); if (!r) return;
  const bad = (r.checks || []).filter(c => (c.status === 'FAIL' || c.status === 'REVIEW') && !hideCheck(c)).length;
  const pct = v => v === null || v === undefined ? '–' : v + '%';
  const head = `🧪 *ผลตรวจร้าน ${r.store_name}* (${fmtDT(r.created_at)})\nเมนู ${pct(r.menu_percent)} · หลังบ้าน ${pct(r.backend_percent)} · รวม ${pct(r.overall_percent)}\nต้องแก้: เมนู ${r.items_need_fixing || 0} · หลังบ้าน ${bad} จุด`;
  openModal(`<h2>💬 Send to chat</h2><p class="small muted">ส่งเข้า Google Chat ของทีม พร้อมลิงก์หน้าผลตรวจ</p>
    <label>โน้ตถึงทีม (ไม่ใส่ก็ได้)</label><textarea id="rcnote" rows="3" placeholder="เช่น Kphat please edit this shop before go live on upcoming appointment"></textarea>
    <div class="row" style="gap:6px;margin:6px 0;flex-wrap:wrap">${['Kphat please edit this shop before go live on upcoming appointment', 'Kton please edit this shop before go live on upcoming appointment', 'Please recheck after editing'].map(t => `<button class="btn s" data-rcq="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <label>ตัวอย่างข้อความ</label><pre class="msg" id="rcprev" style="white-space:pre-wrap"></pre>
    <div class="actions"><button class="btn" id="cx">ยกเลิก</button> <button class="btn p" id="rcsend">💬 ส่งเข้าแชท</button></div>`);
  const build = () => { const n = ($('#rcnote').value || '').trim(); return `${head}${n ? `\n📝 ${S.me.name}: ${n}` : `\nส่งโดย ${S.me.name}`}\n🔗 ${runLink(r)}`; };
  const upd = () => { $('#rcprev').textContent = build(); }; upd();
  $('#rcnote').oninput = upd; document.querySelectorAll('[data-rcq]').forEach(q => q.onclick = () => { $('#rcnote').value = q.dataset.rcq; upd(); });
  $('#cx').onclick = closeModal;
  $('#rcsend').onclick = async () => { $('#rcsend').disabled = true; const { error } = await sb.rpc('gchat_post', { p_text: build() });
    if (error) { $('#rcsend').disabled = false; return toast('ส่งไม่สำเร็จ: ' + error.message, true); } closeModal(); toast('ส่งเข้า Google Chat แล้ว'); };
}); }
function backendIssuesHtml(r) {
  const bad = (r.checks || []).filter(c => (c.status === 'FAIL' || c.status === 'REVIEW') && !hideCheck(c));
  if (!bad.length) return '<p class="small" style="color:var(--goodT)">✅ หลังบ้านตรงทุกจุดที่ตรวจ</p>';
  const groups = {}; bad.forEach(c => { (groups[c.area || 'อื่นๆ'] = groups[c.area || 'อื่นๆ'] || []).push(c); });
  return Object.entries(groups).map(([g, l]) => `<div class="sec" style="margin-top:6px">${esc(g)} (${l.length})</div><table class="small issues"><thead><tr><th></th><th>รายการ</th><th>OLD / ต้องเป็น</th><th>NEW ตอนนี้</th><th>ต้องทำ</th></tr></thead><tbody>
    ${l.slice(0, 80).map(c => `<tr><td>${c.status === 'FAIL' ? '❌' : '❓'}</td><td><b>${esc(c.field)}</b></td><td>${esc(String(c.old || '').replace(/\s*\(\+\s*Check@gmail\.com\)/i, ''))}</td><td>${ckNew(c)}</td><td>${ckAct(c)}</td></tr>`).join('')}</tbody></table>`).join('');
}
function viewRun() {
  const r = (S.runs || []).find(x => x.id === S.runId);
  if (!r) {
    $('#main').innerHTML = `<div class="card"><h2>ผลตรวจ #${esc(S.runId)}</h2><p class="muted">กำลังโหลด…</p></div>`;
    if (!S.__runFetch) { S.__runFetch = true; sb.from('recorder_runs').select('*').eq('id', S.runId).maybeSingle().then(({ data }) => { S.__runFetch = false; if (data) { S.runs = [data, ...(S.runs || []).filter(x => x.id !== data.id)]; render(); } else $('#main').innerHTML = '<div class="card"><h2>ไม่พบผลตรวจนี้</h2><p class="muted">ลิงก์อาจผิด หรือผลตรวจถูกลบไปแล้ว</p></div>'; }); }
    return;
  }
  const pct = v => v === null || v === undefined ? '–' : v + '%';
  const bad = (r.checks || []).filter(c => (c.status === 'FAIL' || c.status === 'REVIEW') && !hideCheck(c));
  $('#main').innerHTML = `<div class="card">
    <div class="row" style="align-items:center;flex-wrap:wrap;gap:8px"><h2 style="flex:1;margin:0">🧪 ผลตรวจ: ${esc(r.store_name)} <small>${fmtDT(r.created_at)} · ${esc(r.mode || '')} · ${esc(r.version || '')}${r.operator ? ' · ' + esc(opName(r.operator)) : ''}</small></h2>
      ${runChatBtn(r)}${runLinkBtn(r)}${recheckBtn(r)}${pdfOf(r) ? `<button class="btn s p" data-dl="${pdfOf(r).id}">📄 PDF</button>` : ''}<button class="btn s" data-rlpl="${esc(r.store_name)}">✅ เปิด Pre-Live Check ของร้านนี้</button><button class="btn s" data-tab="home">← หน้าแรก</button></div>
    <div class="grid g3" style="margin-top:10px">${[['เมนู (OLD vs NEW)', r.menu_percent, r.items_need_fixing ? `ต้องแก้ ${r.items_need_fixing} เมนู` : ''], ['หลังบ้าน (Backend)', r.backend_percent, `${bad.length} จุดต้องดู`], ['รวม (Overall)', r.overall_percent, '']].map(x => `<div class="kpi"><div class="l">${x[0]}</div><div class="v">${pct(x[1])}</div><div class="s">${esc(x[2])}</div></div>`).join('')}</div>
    ${r.summary && r.summary.newUrl ? `<p class="small muted" style="margin:8px 0 0">NEW: <a href="${esc(r.summary.newUrl)}" target="_blank" rel="noopener">${esc(r.summary.newUrl)}</a>${r.summary.oldUrl ? ` · OLD: <a href="${esc(r.summary.oldUrl)}" target="_blank" rel="noopener">${esc(r.summary.oldUrl)}</a>` : ''}</p>` : ''}
    <h3 style="margin:16px 0 4px">🛠️ หลังบ้าน</h3>${backendIssuesHtml(r)}
    <h3 style="margin:18px 0 4px">🍽️ เมนู</h3>${menuIssuesHtml(r) || '<p class="small" style="color:var(--goodT)">✅ เมนูตรงทั้งหมด</p>'}</div>`;
  document.querySelectorAll('#main [data-tab]').forEach(b => b.onclick = () => { history.replaceState(null, '', location.pathname + location.search); S.tab = b.dataset.tab; render(); });
  bindRunLink(); bindRecheck(); bindRunChat();
  document.querySelectorAll('#main [data-dl]').forEach(b => b.onclick = () => openReport(b.dataset.dl));
  document.querySelectorAll('#main [data-cpy]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.cpy); toast('คัดลอกแล้ว — วางในช่องค้นหาของกลุ่ม'); } catch (e) { toast('คัดลอกไม่ได้', true); } });
  document.querySelectorAll('#main [data-rlpl]').forEach(b => b.onclick = () => { history.replaceState(null, '', location.pathname + location.search); goFlow(b.dataset.rlpl); });
}
window.addEventListener('hashchange', () => { if (/^#(run|blk|tab)=/.test(location.hash) && S.me) render(); });
function recLog() {
  const runs = S.runs || []; const q = (S.rlQ || '').toLowerCase();
  /* show only the latest run per store (runs are already newest-first) so the same store isn't listed many times */
  const seenStore = new Set();
  const list = runs.filter(r => !q || r.store_name.toLowerCase().includes(q))
    .filter(r => { const k = rkey(r.store_name); if (seenStore.has(k)) return false; seenStore.add(k); return true; })
    .slice(0, q ? 300 : 10);
  const pctB = v => v === null || v === undefined ? '<span class="muted">–</span>' : `<b style="color:${v >= 100 ? 'var(--goodT)' : v >= 90 ? 'var(--warnT)' : 'var(--badT)'}">${v}%</b>`;
  const row = r => { const bad = (r.checks || []).filter(c => (c.status === 'FAIL' || c.status === 'REVIEW') && !hideCheck(c)); const open = S.rlOpen === r.id;
    const fails = bad.filter(c => c.status === 'FAIL').length; const reviews = bad.length - fails;   /* FAIL = ต้องแก้จริง · REVIEW = แค่ให้คนตรวจเอง (ไม่ลดคะแนน) */
    const resBadge = (fails || r.items_need_fixing) ? badge('ต้องแก้', 'bad') : reviews ? badge('ตรวจเอง ' + reviews, 'warn') : badge('✓ ผ่าน', 'good');
    const groups = {}; bad.forEach(c => { (groups[c.area || 'อื่นๆ'] = groups[c.area || 'อื่นๆ'] || []).push(c); });
    return `<tr class="clk" data-rl="${r.id}"><td class="small">${fmtDT(r.created_at)}</td><td><b>${esc(r.store_name)}</b></td><td class="small">${esc(r.mode || '')}</td><td class="small"><b>${esc(opName(r.operator))}</b>${recVerTag(r.version, r.created_at)}</td>
      <td class="num">${pctB(r.menu_percent)}${r.items_need_fixing ? `<div class="small">ต้องแก้ ${r.items_need_fixing}</div>` : ''}</td><td class="num">${pctB(r.backend_percent)}${bad.length ? `<div class="small">${bad.length} จุด</div>` : ''}</td><td class="num">${pctB(r.overall_percent)}</td>
      <td>${resBadge}${pdfOf(r) ? ' <span title="มี PDF">📄</span>' : ''}</td><td class="small">${open ? '▲' : '▼'}</td></tr>
      ${open ? `<tr><td colspan="9" style="background:#F8FAFC">${bad.length ? Object.entries(groups).map(([g, l]) => `<div class="sec" style="margin-top:6px">${esc(g)} (${l.length})</div><table class="small issues"><thead><tr><th></th><th>รายการ</th><th>OLD / ต้องเป็น</th><th>NEW ตอนนี้</th><th>ต้องทำ</th></tr></thead><tbody>
        ${l.slice(0, 80).map(c => `<tr><td>${c.status === 'FAIL' ? '❌' : '❓'}</td><td><b>${esc(c.field)}</b></td><td>${esc(String(c.old || '').replace(/\s*\(\+\s*Check@gmail\.com\)/i, ''))}</td><td>${ckNew(c)}</td><td>${ckAct(c)}</td></tr>`).join('')}</tbody></table>`).join('')
        : '<p class="small" style="color:var(--goodT)">✅ หลังบ้านตรงทุกจุดที่ตรวจ</p>'}${menuIssuesHtml(r)}
        <div class="row" style="margin-top:6px">${runChatBtn(r)}${runLinkBtn(r)}${recheckBtn(r)}${pdfOf(r) ? `<button class="btn s p" data-dl="${pdfOf(r).id}">📄 เปิด Compare Report (PDF)</button>` : ''}<button class="btn s" data-rlpl="${esc(r.store_name)}">✅ เปิด Pre-Live Check ของร้านนี้</button>${content('mig_drive') ? `<a class="btn s" href="${esc(content('mig_drive'))}" target="_blank" rel="noopener">📁 วิดีโอใน MIG Audit Check</a>` : ''}</div></td></tr>` : ''}`; };
  return `<div class="card"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">🧪 Log การตรวจเช็ค (LFY Recorder) <small>คะแนน + สิ่งที่ต้องแก้ ส่งมาเองทุกครั้งที่ตรวจเสร็จ (PDF ส่งมาด้วยตั้งแต่ V18.29)</small></h2>
      <input id="rlq" placeholder="ค้นหาชื่อร้าน" value="${esc(S.rlQ || '')}" style="width:220px"></div>
    <div class="tw" style="margin-top:10px"><table><thead><tr><th>วันที่</th><th>ร้าน</th><th>โหมด</th><th>โดย</th><th class="num">เมนู</th><th class="num">หลังบ้าน</th><th class="num">รวม</th><th>ผล</th><th></th></tr></thead><tbody>
    ${list.map(row).join('') || '<tr><td colspan="9" class="muted">ยังไม่มีผลตรวจ — ใช้ LFY Recorder V18.29 แล้วผลและ PDF จะขึ้นที่นี่เอง</td></tr>'}</tbody></table></div>
    <div class="small muted" style="margin-top:6px">${q ? `พบ ${list.length} ร้าน (รันล่าสุดต่อร้าน)` : `แสดง ${list.length} ร้านล่าสุด (รันล่าสุดของแต่ละร้าน)${runs.length > 10 ? ` · พิมพ์ชื่อร้านในช่องค้นหาเพื่อหาร้านอื่น` : ''}`}</div></div>`;
}
function bindRecLog() {
  document.querySelectorAll('#main [data-dl]').forEach(b => b.onclick = e => { e.stopPropagation(); openReport(b.dataset.dl); });
  bindRecheck(); bindRunLink(); bindRunChat();
  document.querySelectorAll('[data-rl]').forEach(t => t.onclick = () => { const id = +t.dataset.rl; S.rlOpen = S.rlOpen === id ? null : id; const y = window.scrollY; render(); window.scrollTo(0, y); });
  document.querySelectorAll('[data-rlpl]').forEach(b => b.onclick = e => { e.stopPropagation(); goFlow(b.dataset.rlpl); });
  if ($('#rlq')) $('#rlq').oninput = e => { S.rlQ = e.target.value; const p = e.target.selectionStart; render(); const el = $('#rlq'); el.focus(); el.setSelectionRange(p, p); };
  if ($('#rlall')) $('#rlall').onclick = () => { S.rlAll = true; render(); };
}
/* 📢 Daily announcements / update log (Manager posts, everyone reads) */
/* 📞 This week's call log (Mon–Sun) on the home page */
function weekCallsCard() {
  const t = C.today(), wd = (t.getDay() + 6) % 7, ws = C.iso(new Date(t.getFullYear(), t.getMonth(), t.getDate() - wd)), we = C.iso(new Date(t.getFullYear(), t.getMonth(), t.getDate() - wd + 6));
  const f = S.wcF || '';
  const all = (S.calls || []).filter(c => c.call_date >= ws && c.call_date <= we);
  const list = all.filter(c => !f || c.member_code === f).sort((a, b) => (b.call_date || '').localeCompare(a.call_date || '') || (b.created_at || '').localeCompare(a.created_at || ''));
  const cnt = k => list.filter(c => c.result === k).length;
  const who = [...new Set(all.map(c => c.member_code))];
  return `<div class="card"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">📞 บันทึกการโทร สัปดาห์นี้ <small>${fd(ws)} – ${fd(we)} · ${list.length} สาย · ได้นัด ${cnt('Appointment')} · ไม่รับสาย ${cnt('Not pickup')} · โทรกลับ ${cnt('Call back')}</small></h2>
    <select id="wcf" style="width:auto"><option value="">ทุกคน</option>${who.map(c => `<option value="${esc(c)}" ${c === f ? 'selected' : ''}>${esc(memberName(c))}</option>`).join('')}</select></div>
    <div class="tw" style="margin-top:10px;max-height:360px"><table><thead><tr><th>วันที่</th><th>เวลาที่ลง</th><th>โดย</th><th>ร้าน</th><th>ผล</th><th>ผู้ติดต่อ / เบอร์</th><th>หมายเหตุ</th></tr></thead><tbody>
    ${list.map(c => `<tr><td class="small" style="white-space:nowrap">${fd(c.call_date)}</td><td class="small" style="white-space:nowrap">${logT(c)}</td><td>${esc(memberName(c.member_code))}</td><td><b>${esc(c.store_name || '')}</b></td>
      <td>${esc(RESULTS[c.result] || c.result || '')}${c.result === 'Appointment' && c.appt_at ? `<div class="small muted">${esc(dualTime(c.appt_at, c.tz))}</div>` : ''}</td>
      <td class="small">${esc([c.contact, c.phone].filter(Boolean).join(' · '))}</td><td class="small">${esc(c.notes || '')}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">สัปดาห์นี้ยังไม่มีบันทึกการโทร — กด 📞 บันทึกการโทรประจำวัน ด้านบน</td></tr>'}</tbody></table></div></div>`;
}
function annList() { try { const v = JSON.parse(content('announcements') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function annAcks() { try { const v = JSON.parse(content('ann_acks') || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
function annCard() {
  const L = annList().slice().sort((a, b) => (b.d || '').localeCompare(a.d || '') || (b.id || 0) - (a.id || 0));
  const td = C.iso(C.today()), AK = annAcks();
  const team = S.members.filter(m => m.active && !m.is_team);
  const hm = t => { const m = String(t || '').match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)/); return m ? `${fd(m[1] + '-' + m[2] + '-' + m[3])} ${m[4]}` : ''; };
  const row = a => {
    const acks = AK[String(a.id)] || []; const need = team.filter(m => m.name !== a.by);
    const done = need.filter(m => acks.some(k => k.code === m.code)), wait = need.filter(m => !acks.some(k => k.code === m.code));
    const cls = !need.length || !wait.length ? 'ann-all' : done.length ? 'ann-some' : 'ann-none';
    const mine = S.me && need.some(m => m.code === S.me.code) && !acks.some(k => k.code === S.me.code);
    return `<div class="annrow ${cls}"><div class="annd">${fd(a.d)}${a.d === td ? ' <span class="badge b-ok">วันนี้</span>' : ''}</div><div class="annb"><b class="annt" data-annopen="1">${esc(a.t)}<span class="annmore"> ›</span></b>${a.b ? `<div class="annx">${esc(a.b)}</div>` : ''}${Array.isArray(a.img) && a.img.length ? `<div class="bimgs annimgs" data-annimg="${esc(JSON.stringify(a.img))}"></div>` : ''}<div class="small muted">โดย ${esc(a.by || '')}</div>
      <div class="annack small">${acks.length ? `✅ รับทราบแล้ว: ${acks.map(k => `<b>${esc(k.name)}</b> <span class="muted">(${hm(k.at)})</span>`).join(' · ')}` : '<span class="annwait">ยังไม่มีใครรับทราบ</span>'}${wait.length ? ` <span class="annwait">· รอ: ${wait.map(m => esc(m.name)).join(', ')}</span>` : ''}</div></div>
      <div class="annact"><button class="btn s" data-anncp="${a.id}" title="คัดลอกหัวข้อ + รายละเอียด">📋 คัดลอก</button>${mine ? `<button class="btn s t" data-annack="${a.id}">👍 รับทราบ</button>` : ''}${isMgr() ? `<button class="btn s" data-anned="${a.id}">แก้ไข</button><button class="btn s" data-anndel="${a.id}">ลบ</button>` : ''}</div></div>`;
  };
  return `<div class="card"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">📢 ประกาศ & อัปเดต <small>${L.length} รายการ · ใหม่สุดอยู่บน · กด 👍 รับทราบ · <span class="annkey ann-none">ยังไม่มีใครกด</span> <span class="annkey ann-some">กดบางคน</span> <span class="annkey ann-all">ครบแล้ว</span></small></h2>${isMgr() ? '<button class="btn s p" id="annnew">+ ประกาศใหม่</button>' : ''}</div>
    <div class="annbox">${isMgr() ? '<div id="secbox"></div>' : ''}${L.map(row).join('') || '<div class="muted small" style="padding:10px">ยังไม่มีประกาศ</div>'}</div></div>`;
}
/* 🔐 security alerts — Manager only, shown on top of Announcements (filled after the page renders) */
async function secBox(force) {
  const box = $('#secbox'); if (!box || !isMgr()) return;
  if (force || !S.secL || Date.now() - (S.secAt || 0) > 60000) { const { data } = await sb.rpc('sec_alerts_list'); S.secL = data || []; S.secAt = Date.now(); }
  const b2 = $('#secbox'); if (!b2) return;
  const L = S.secL.filter(a => !a.ack_at || Date.now() - new Date(a.ack_at) < 7 * C.DAY);
  const tm = t => new Date(t).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  b2.innerHTML = L.map(a => `<div class="annrow ${a.ack_at ? 'ann-all' : 'ann-none'} secrow"><div class="annd">${tm(a.at)}<div><span class="badge" style="background:#7F1D1D;color:#fff">🔐 ความปลอดภัย</span></div></div>
    <div class="annb"><b>${esc(a.title || '')}</b>${a.detail ? `<div class="annx">${esc(a.detail)}</div>` : ''}<div class="small muted">ระบบตรวจพบอัตโนมัติ · เห็นเฉพาะ Manager · ถ้าเป็นคนในทีมเองกดรับทราบได้เลย ถ้าไม่ใช่ ให้เปลี่ยนรหัสผ่าน / ปิดบัญชีนั้นใน Team & Logins</div>
      <div class="annack small">${a.ack_at ? `✅ รับทราบแล้ว: <b>${esc(a.ack_by || '')}</b> <span class="muted">(${tm(a.ack_at)})</span>` : '<span class="annwait">ยังไม่ได้รับทราบ</span>'}</div></div>
    <div class="annact">${a.ack_at ? '' : `<button class="btn s t" data-secack="${a.id}">👍 รับทราบ</button>`}</div></div>`).join('');
  b2.querySelectorAll('[data-secack]').forEach(b => b.onclick = async () => { const { error } = await sb.rpc('sec_alert_ack', { p_id: +b.dataset.secack }); if (error) return toast(error.message, true); toast('รับทราบแล้ว 👍'); secBox(true); });
}
/* 🏆 Hall of Fame — every week's Star (saved each Friday 16:00) + all-time ranking, on Team Performance */
async function loadHof() {
  const box = $('#hof'); if (!box) return;
  if (!S.hof || Date.now() - (S.hofAt || 0) > 60000) {
    try { const { data, error } = await sb.from('star_history').select('*').order('week_start', { ascending: false });
      S.hof = error ? [] : (data || []); } catch { S.hof = []; } S.hofAt = Date.now();
  }
  if (!S.star || Date.now() - (S.starAt || 0) > 60000) { const r = await sb.rpc('weekly_star'); if (!r.error && r.data) { S.star = r.data; S.starAt = Date.now(); } }
  const b2 = $('#hof'); if (!b2) return; b2.innerHTML = rulesCard() + hofCard(); if (S.scrollHof) { S.scrollHof = false; b2.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}
function rulesCard() {
  const R = [['🎉', 'LIVE 1 ร้าน', 5], ['📅', 'ลงนัดใหม่ 1 นัด', 2], ['🙋', 'ร้านมาตามนัด (show)', 2], ['🧾', 'Pre-Live Checklist ครบ 1 ร้าน', 2], ['✅', 'แก้ปัญหา & Followup เสร็จ 1 เรื่อง', 1], ['📞', 'โทร 1 สาย (ทุกผล)', 0.2]];
  const j = S.star && S.star.rows ? S.star : null; const rows = j ? j.rows : [];
  const pts = (r, k, w) => (+r[k] || 0) * w;
  const sb_ = rows.map((r, i) => { const m = S.members.find(x => x.code === r.code) || { name: r.name };
    const parts = [['🎉', 'live', 5], ['📅', 'booked', 2], ['🙋', 'appt_show', 2], ['🧾', 'prelive', 2], ['✅', 'solved', 1], ['📞', 'calls', 0.2]].filter(([, k]) => +r[k] > 0).map(([e, k, w]) => `${e} ${r[k]} = ${+pts(r, k, w).toFixed(1)}`).join(' · ');
    return `<tr${j.star && j.star.code === r.code ? ' class="starrow"' : ''}><td>${i === 0 ? '🏆' : i + 1}</td><td><b>${esc(m.name)}</b></td><td class="num"><b>${(+r.score).toFixed(1)}</b></td><td class="small">${parts || '<span class="muted">ยังไม่มีคะแนน</span>'}</td></tr>`; }).join('');
  return `<div class="card rulecard"><h2>📏 กติกา Star of the week <small>นับจันทร์–อาทิตย์ · ประกาศทุกศุกร์ 16:00 · ไม่มีคะแนนติดลบ</small></h2>
    <div class="rulegrid"><div><table class="rtab"><thead><tr><th>งาน</th><th class="num">คะแนน</th></tr></thead><tbody>${R.map(([e, t, v]) => `<tr><td>${e} ${t}</td><td class="num"><b>+${v}</b></td></tr>`).join('')}</tbody></table>
      <ul class="small muted" style="margin:8px 0 0;padding-left:18px"><li>นัด 1 นัด: ร้านมา = 4 คะแนน · No-show = 2 คะแนน (ไม่หัก)</li><li>คะแนนเท่ากัน → LIVE มากกว่าชนะ → นัดใหม่มากกว่าชนะ</li><li>ต้องได้คะแนน <b>มากกว่า</b> Star ปัจจุบันถึงจะแซงได้ · Manager ไม่ร่วมแข่ง</li></ul></div>
      <div><div class="small" style="font-weight:700;margin-bottom:6px">📊 คะแนนสัปดาห์นี้ ${j ? `(${fd(j.week_start)} – ${fd(j.week_end)})` : ''}</div>
        ${rows.length ? `<table class="rtab"><thead><tr><th></th><th>ชื่อ</th><th class="num">คะแนน</th><th>ที่มา</th></tr></thead><tbody>${sb_}</tbody></table>` : '<p class="muted small">ยังไม่มีข้อมูล</p>'}</div></div></div>`;
}
function hofCard() {
  const H = S.hof || [];
  const pic = (code, name, big) => { const m = S.members.find(x => x.code === code) || { name };
    const ini = (m.name || name || '?').replace(/\(.*\)/, '').trim().slice(0, 1).toUpperCase();
    return m.photo_url ? `<img class="hofpic${big ? ' big' : ''}" src="${esc(m.photo_url)}" alt="">` : `<div class="hofpic hofini${big ? ' big' : ''}">${esc(ini)}</div>`; };
  const cnt = {}; H.forEach(h => { cnt[h.code] = cnt[h.code] || { code: h.code, name: (S.members.find(x => x.code === h.code) || {}).name || h.name, n: 0, last: h.week_start }; cnt[h.code].n++; });
  const rank = Object.values(cnt).sort((a, b) => b.n - a.n || (b.last || '').localeCompare(a.last || ''));
  const medal = ['🥇', '🥈', '🥉'];
  const top = rank[0];
  const lead = top ? `<div class="hoftop">${pic(top.code, top.name, true)}<div><div class="small muted">👑 ALL-TIME STAR</div><div class="hofname">${esc(top.name)}</div><div>🏆 เป็น Star <b>${top.n}</b> สัปดาห์ จากทั้งหมด ${H.length} สัปดาห์</div></div></div>` : '';
  const board = rank.map((r, i) => `<div class="hofrow">${medal[i] || `<span class="hofn">${i + 1}</span>`} ${pic(r.code, r.name)}<b>${esc(r.name)}</b><span class="hofbar"><i style="width:${Math.round(100 * r.n / (top ? top.n : 1))}%"></i></span><span class="hofc">🏆×${r.n}</span></div>`).join('');
  const hist = H.map(h => `<tr><td class="small" style="white-space:nowrap">${fd(h.week_start)} – ${fd(h.week_end)}</td><td><span class="hofwho">${pic(h.code, h.name)}<b>${esc((S.members.find(x => x.code === h.code) || {}).name || h.name)}</b></span></td><td class="small">${(h.reasons || '').split('\n').filter(Boolean).map(esc).join('<br>')}</td></tr>`).join('');
  return `<div class="card hofcard"><h2>🏆 Hall of Fame <small>Star of the week ทุกสัปดาห์ · บันทึกอัตโนมัติทุกศุกร์ 16:00</small></h2>
    ${H.length ? `<div class="hofgrid"><div>${lead}<div class="hofboard">${board}</div></div>
      <div class="tw" style="max-height:340px"><table><thead><tr><th>สัปดาห์</th><th>Star</th><th>ผลงานที่ชื่นชม</th></tr></thead><tbody>${hist}</tbody></table></div></div>`
      : '<p class="muted small" style="margin:8px 0 0">ยังไม่มีประวัติ — Star สัปดาห์นี้จะถูกบันทึกเป็นสัปดาห์แรกในวันศุกร์ 16:00</p>'}</div>`;
}
/* 🏆 Star of the week (calculated in the database; posted to Google Chat every Friday 16:00) */
function starCard() {
  const j0 = S.star; if (!j0) return '';
  const j = j0.star ? j0 : (j0.prev || j0), s = j.star, last = !j0.star && !!j0.prev;
  const wk = `${fd(j.week_start)} – ${fd(j.week_end)}`;
  const head = `<div class="row" style="align-items:center"><h2 style="flex:1;margin:0">🏆 Star of the week <small>${last ? 'สัปดาห์ที่แล้ว · ' : ''}${wk} · ส่งเข้า Google Chat ทุกศุกร์ 16:00 · <a href="#" id="tohof">ดู Hall of Fame →</a></small></h2>${isMgr() && s && !last ? '<button class="btn s p" id="starpost">📣 ส่งชื่นชมเข้าแชทตอนนี้</button>' : ''}</div>`;
  if (!s) return `<div class="card starcard">${head}<div class="muted small" style="margin-top:8px;text-align:center">ยังไม่มีผลงานที่บันทึก — จะขึ้นชื่อ Star อัตโนมัติเมื่อมี LIVE / นัด / Pre-Live</div></div>`;
  const m = S.members.find(x => x.code === s.code) || { name: s.name, role: '' };
  const ini = (m.name || '?').replace(/\(.*\)/, '').trim().slice(0, 1).toUpperCase();
  const pic = m.photo_url ? `<img class="starpic" src="${esc(m.photo_url)}" alt="">` : `<div class="starpic starini">${esc(ini)}</div>`;
  const reasons = (j.text || '').split('\n').filter(l => l.startsWith('- ')).map(l => `<li>${esc(l.slice(2))}</li>`).join('');
  return `<div class="card starcard">${head}<div class="starhero">${pic}<div class="starbody"><div class="starname">👏 ขอชื่นชม <b>${esc(m.name)}</b> <span class="small muted">${esc(m.role || '')}</span></div><ul>${reasons}</ul></div></div></div>`;
}
async function loadStar() {
  if (S.starAt && Date.now() - S.starAt < 60000) return bindStar();
  const { data, error } = await sb.rpc('weekly_star'); if (error || !data) return;
  S.star = data; S.starAt = Date.now(); const box = $('#starbox'); if (box) { box.innerHTML = starCard(); bindStar(); }
}
function bindStar() {
  if ($('#tohof')) $('#tohof').onclick = e => { e.preventDefault(); S.tab = 'perf'; S.scrollHof = true; render(); };
  if ($('#starpost')) $('#starpost').onclick = async () => { if (!confirm('ส่งข้อความชื่นชม Star of the week เข้า Google Chat ตอนนี้?')) return;
    const { error } = await sb.rpc('weekly_star_post'); toast(error ? error.message : 'ส่งเข้า Google Chat แล้ว 🏆', !!error); };
}
function annModal(a) {
  a = a || { d: C.iso(C.today()), t: '', b: '' };
  openModal(`<h2>${a.id ? 'แก้ไขประกาศ' : '📢 ประกาศใหม่'}</h2><label>วันที่</label><input id="and" type="date" value="${esc(a.d)}">
    <label>หัวข้อ</label><input id="ant" value="${esc(a.t)}" placeholder="เช่น Recorder V18.41 — Final Proof ซ้าย-ขวา">
    <label>รายละเอียด (ไม่ใส่ก็ได้)</label><textarea id="anb" rows="5" placeholder="อัปเดตอะไร / ทีมต้องทำอะไร · 📋 ก็อปรูปแล้วกด Cmd+V วางในช่องนี้ได้เลย">${esc(a.b || '')}</textarea>
    <div class="bimgs" id="animgs"></div><p class="small muted" style="margin:4px 0 0">📋 วางรูปได้: ก็อปรูป / แคปหน้าจอ (Cmd+Ctrl+Shift+4) แล้วคลิกช่องรายละเอียด กด <b>Cmd+V</b> · หรือ <label style="display:inline;cursor:pointer;color:var(--accT,#2563eb);text-decoration:underline">เลือกรูปจากเครื่อง<input type="file" id="animgf" accept="image/*" multiple style="display:none"></label></p>
    <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="anchat" checked style="width:auto"> ส่งเข้าแชทกลุ่ม Google Chat ด้วย</label>
    <div class="actions"><button class="btn" id="ancx">ยกเลิก</button><button class="btn p" id="ansv">บันทึก</button></div>`);
  $('#ancx').onclick = closeModal;
  /* pasted / chosen images -> storage "blocker-images" (folder ann/), paths kept in the announcement */
  const imgs = Array.isArray(a.img) ? [...a.img] : []; let upN = 0;
  const drawImgs = async () => { const box = $('#animgs'); if (!box) return; if (!imgs.length && !upN) { box.innerHTML = ''; return; }
    const urls = await blkImgUrls(imgs);
    box.innerHTML = imgs.map((p, i) => `<div class="bimg"><a href="${esc(urls[p] || '#')}" target="_blank" rel="noopener"><img src="${esc(urls[p] || '')}" alt=""></a><button type="button" data-animgx="${i}" title="เอารูปนี้ออก">×</button></div>`).join('') + (upN ? `<div class="bimg up">กำลังอัปโหลด ${upN}…</div>` : '');
    box.querySelectorAll('[data-animgx]').forEach(x => x.onclick = () => { imgs.splice(+x.dataset.animgx, 1); drawImgs(); }); };
  const addFiles = async files => { for (const f of files) { if (!/^image\//.test(f.type)) continue; if (f.size > 10 * 1024 * 1024) { toast('รูปใหญ่เกิน 10 MB', true); continue; }
      upN++; drawImgs(); const ext = (f.type.split('/')[1] || 'png').replace('jpeg', 'jpg'); const path = `ann/${new Date().toISOString().slice(0, 7)}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await sb.storage.from('blocker-images').upload(path, f, { contentType: f.type }); upN--;
      if (error) toast('อัปโหลดรูปไม่สำเร็จ: ' + error.message, true); else imgs.push(path); drawImgs(); } };
  $('#anb').addEventListener('paste', e => { const files = [...(e.clipboardData?.items || [])].filter(it => it.kind === 'file' && /^image\//.test(it.type)).map(it => it.getAsFile()).filter(Boolean);
    if (files.length) { e.preventDefault(); addFiles(files); toast('กำลังแนบรูป ' + files.length + ' รูป…'); } });
  $('#animgf').onchange = e => { addFiles([...e.target.files]); e.target.value = ''; };
  drawImgs();
  $('#ansv').onclick = async () => {
    const t = $('#ant').value.trim(); if (!t) return toast('ใส่หัวข้อก่อน', true);
    if (upN) return toast('รอรูปอัปโหลดให้เสร็จก่อนนะ', true);
    const L = annList(); const rec = { id: a.id || Date.now(), d: $('#and').value || C.iso(C.today()), t, b: $('#anb').value.trim(), by: a.by || S.me.name }; if (a.blk) rec.blk = a.blk; if (imgs.length) rec.img = imgs;
    const i = L.findIndex(x => x.id === a.id); if (i >= 0) L[i] = rec; else L.push(rec);
    const chat = $('#anchat').checked;
    closeModal(); const ok = await save(sb.from('content').upsert({ key: 'announcements', body: JSON.stringify(L), updated_at: new Date().toISOString() }, { onConflict: 'key' }), 'บันทึกประกาศแล้ว');
    if (ok && chat) {
      const txt = `${a.id ? '✏️ *แก้ไขประกาศ*' : '📢 *ประกาศใหม่*'} (${fd(rec.d)})\n*${rec.t}*${rec.b ? '\n' + rec.b : ''}\n— ${rec.by}${imgs.length ? `\n📷 มีรูปประกอบ ${imgs.length} รูป — ดูที่ Dashboard` : ''}\nดูใน Dashboard: ${location.origin}/`;
      const r = await sb.rpc('gchat_post', { p_text: txt }); toast(r.error ? 'บันทึกแล้ว แต่ส่ง Google Chat ไม่สำเร็จ: ' + r.error.message : 'บันทึกแล้ว + ส่งเข้า Google Chat แล้ว', !!r.error);
    }
  };
}
function bindAnn() {
  document.querySelectorAll('[data-annimg]').forEach(async box => { let L = []; try { L = JSON.parse(box.dataset.annimg); } catch { } if (!L.length) return;
    const urls = await blkImgUrls(L); box.innerHTML = L.map(p => urls[p] ? `<div class="bimg"><a href="${esc(urls[p])}" target="_blank" rel="noopener" title="เปิดรูปขนาดเต็ม"><img src="${esc(urls[p])}" alt=""></a></div>` : '').join(''); });
  document.querySelectorAll('[data-annopen]').forEach(t => t.onclick = () => { if (window.matchMedia('(max-width:700px)').matches) t.closest('.annrow').classList.toggle('open'); });
  document.querySelectorAll('[data-anncp]').forEach(b => b.onclick = async () => {
    const a = annList().find(x => String(x.id) === b.dataset.anncp); if (!a) return;
    const txt = a.t + (a.b ? '\n' + a.b : '');
    try { await navigator.clipboard.writeText(txt); }
    catch { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    toast('คัดลอกแล้ว 📋 วางที่ไหนก็ได้ด้วย ⌘ Cmd + V'); });
  document.querySelectorAll('[data-annack]').forEach(b => b.onclick = async () => { b.disabled = true; const id = b.dataset.annack;
    const ok = await save(sb.rpc('ann_ack', { p_id: id, p_code: S.me.code, p_name: S.me.name }), 'รับทราบแล้ว 👍'); if (!ok) return;
    const a = annList().find(x => String(x.id) === id), acks = annAcks()[id] || []; if (!a) return;
    const need = S.members.filter(m => m.active && !m.is_team && m.name !== a.by);
  });
  if ($('#annnew')) $('#annnew').onclick = () => annModal(null);
  document.querySelectorAll('[data-anned]').forEach(b => b.onclick = () => annModal(annList().find(x => String(x.id) === b.dataset.anned)));
  secBox();
  document.querySelectorAll('[data-anndel]').forEach(b => b.onclick = async () => { const L = annList(); const a = L.find(x => String(x.id) === b.dataset.anndel); if (!a || !confirm(`ลบประกาศ "${a.t}"?`)) return;
    await save(sb.from('content').upsert({ key: 'announcements', body: JSON.stringify(L.filter(x => x !== a)), updated_at: new Date().toISOString() }, { onConflict: 'key' }), 'ลบแล้ว'); });
}
function goalCard() {
  const st = S.settings, G = st.goal; if (!G) return '';
  const hol = C.holidaySet(st), today = C.today(), start = C.parseD(st.start), end = C.parseD(st.end);
  const lds = S.rests.map(C.liveDate).filter(Boolean);
  const n = (a, b) => lds.filter(d => d >= a && d <= b).length;
  const total = +st.total || 300, done = n(start, end);
  const [ms, me] = C.monthRange(C.monthKey(today < start ? start : today > end ? end : today));
  const wk = (st.weeks || []).find(w => today >= C.parseD(w.start) && today <= new Date(C.parseD(w.end).getTime() + 2 * C.DAY)) || (today < start ? st.weeks[0] : null);
  const wkDone = wk ? n(C.parseD(wk.start), new Date(C.parseD(wk.end).getTime() + 2 * C.DAY)) : 0;
  const tdDone = n(today, today);
  const left = Math.max(0, total - done);
  const daysLeft = today > end ? 0 : C.workdays(today < start ? start : today, end, hol);
  const pace = daysLeft ? left / daysLeft : null;
  const box = (l, v, t, sub, cls) => { const r = t ? Math.min(1, v / t) : 0; return `<div class="kpi ${cls || ''}"><div class="l">${l}</div><div class="v">${v} <span class="small muted">/ ${t}</span></div><div class="bar"><i style="width:${r * 100}%"></i></div><div class="s">${sub}</div></div>`; };
  return `<div class="card goal"><div class="wfhpol" title="Reminder"><span class="wfhic">⏰</span><b>WFH POLICY</b><span>Reply within<br><em>30 minutes</em><br>when asked</span></div><div class="row" style="align-items:center"><div style="flex:1"><div class="small" style="font-weight:700;letter-spacing:.06em;color:#99F6E4">GOAL · REVISED PLAN</div>
      <h2 style="margin:2px 0 0;color:#fff;font-size:19px">🎯 ${total} Go-Live ใน 2 เดือน <small style="color:#CBD5E1">${fd(start)} – ${fd(end)} · ทีม ${G.staff} คน + Manager · คนละ ${G.perStaffMin}–${G.perStaffMax} ร้าน/วัน</small></h2></div>
      <div class="small" style="color:#E2E8F0;text-align:right">${today < start ? `เริ่ม ${fd(start)} · อีก ${C.workdays(today, new Date(start.getTime() - C.DAY), hol)} วันทำการ` : pace !== null ? `ต้องได้เฉลี่ย <b style="font-size:16px;color:#fff">${n1(pace)}</b> ร้าน/วัน<br>อีก ${daysLeft} วันทำการ · เหลือ ${left} ร้าน` : 'จบโปรเจกต์แล้ว'}</div></div>
    <div class="grid" style="margin-top:12px">
      ${box('ทั้งโปรเจกต์', done, total, pct(done / total) + ' ของเป้า', 'k-live')}
      ${(() => { const a = ms < start ? start : ms, b = me > end ? end : me, all = C.workdays(start, end, hol) || 1, wdM = a <= b ? C.workdays(a, b, hol) : 0, mt = Math.round(total * wdM / all);
        return box('เดือนนี้ (' + ms.toLocaleDateString('th-TH', { month: 'short' }) + ')', n(ms, me), mt, `เป้า ${mt} · ${wdM} วันทำการในช่วงโปรเจกต์`); })()}
      ${box('สัปดาห์นี้' + (wk ? ' (' + esc(wk.label) + ')' : ''), wkDone, wk ? wk.live : G.weekMin, `ปกติ ${G.weekMin}–${G.weekMax} / สัปดาห์${wk && wk.live < G.weekMin ? ' · สัปดาห์นี้วันทำการน้อย' : ''}`)}
      ${box('วันนี้ (ทั้งทีม)', tdDone, G.dayMin, `เป้า ${G.dayMin}–${G.dayMax} / วัน${isOff(today) ? ' · วันหยุด' : ''}`)}</div>
    <p class="small" style="color:#CBD5E1;margin:8px 0 0">นับเฉพาะ LIVE ที่เช็กครบ 4 ข้อ (Yes / N/A) · เป้าสัปดาห์ตามวันทำการจริง (หักวันหยุด Christmas, Boxing Day, New Year, Australia Day)</p></div>`;
}
/* messages from the "Menu Updates - Notice" chat about this store (read by the Google Apps Script) */
/* Pre-Live system check merged into Record LIVE: same prelive record, ticked in one place.
   Items done elsewhere in this form are ticked automatically on save: 10 Website (C), 11 Cloudflare (C · CW), 20 Flyers (B), 13 Queue to LIVE. */
const PL_IN_LIVE_SKIP = [10, 11, 20, 13];
const plRecFor = name => { const k = rkey(name || ''); return (S.prelive || []).filter(p => rkey(p.store_name) === k).sort((a, b) => String(b.updated_at || b.created_at || '').localeCompare(String(a.updated_at || a.created_at || '')))[0] || null; };
/* V19.12: say plainly what the Recorder did — passed / fixed / not done (+ what to do) */
function recTag(a) {
  const nv = String(a.new || ''); const act = String(a.action || '').replace(/^[^›]*›\s*/, '');
  if (a.status === 'PASS') return /fixed by LFY Recorder/.test(nv) ? ' <span class="small" style="color:#047857;font-weight:700">🤖 ✅ Recorder แก้ให้แล้ว</span>' : ' <span class="small" style="color:#047857">🤖 ✅ Recorder ผ่าน</span>';
  if (a.status === 'FAIL') return (/did not stick/.test(nv) ? ' <span class="small" style="color:#B91C1C;font-weight:700">🤖 ❌ Recorder แก้แล้วแต่ไม่ติด — ต้องทำเอง</span>' : ' <span class="small" style="color:#B91C1C;font-weight:700">🤖 ❌ ยังไม่ได้ทำ</span>') + (act ? ` <span class="small" style="color:#1D4ED8">👉 ${esc(act)}</span>` : '');
  return ' <span class="small" style="color:#B45309">🤖 Recorder: ต้องดู</span>';
}
/* why the Recorder says "ต้องดู": list the fields it found wrong (NEW value → what it should be) */
function recWhy(a) {
  if (!a || a.status === 'PASS') return '';
  const L = (a.issues || []).filter(z => z && (z.field || z.action));
  if (!L.length) return a.percent != null ? `<div class="recwhy small">🤖 เมนูตรงกัน ${a.percent}%${a.itemsNeedFixing ? ' · ต้องแก้ ' + a.itemsNeedFixing + ' รายการ (ดูใน Compare Report)' : ''}</div>` : '';
  const ok = a.n != null && a.fail != null ? ` · ผ่าน ${Math.max(0, a.n - a.fail - (a.review || 0))}/${a.n} จุด` : '';
  const row = z => `<li><b>${esc(String(z.field || '').replace(/\s*\(.*?\)\s*$/, ''))}</b>${z.area ? ` <span class="muted">(${esc(String(z.area).replace(/^Default ›\s*/, ''))})</span>` : ''}: ตอนนี้ <code>${esc(String(z.new ?? ''))}</code> → ควรเป็น <code>${esc(String(z.old ?? '').replace(/^(Default|DEFAULT|REQUIRED):\s*/, ''))}</code>${z.status === 'REVIEW' ? ' <span class="muted">(ให้คนดู)</span>' : ''}</li>`;
  return `<details class="recwhy"><summary class="small">🤖 ดูว่า Recorder เจออะไร — ${L.length} จุด${ok}</summary><ul class="small">${L.slice(0, 12).map(row).join('')}${L.length > 12 ? `<li class="muted">… อีก ${L.length - 12} จุด ดูใน Compare Report</li>` : ''}</ul></details>`;
}
/* CW-only Pre-Live items (Recorder checks of CloudWaitress settings): hidden when the store is on Food Amigo */
const PL_FA_SKIP = [2, 16, 5, 19];
/* Food Amigo-only checks (Restaurant portal › Order settings) — stored as checks.i30… on the same Pre-Live record */
const PL_FA_ADD = [
  { n: 30, t: 'Missed orders: ใส่อีเมลร้านใน Missed order emails แล้วกด Save' },
  { n: 31, t: 'Tips: เปิด Allow tips · Pre-selected tip rate = 0% (ร้าน USA = 5%)' },
  { n: 32, t: 'Staff credentials: สร้าง Username (อีเมลร้าน) + Password แล้ว Save' },
  { n: 33, t: 'Receipt: เปิด 3 อัน: Hide modifier group names · Show restaurant details · Show discount names แล้ว Save' },
  { n: 34, t: 'Table ordering: เปิด Table ordering visible + Table ordering และเพิ่มโต๊ะครบ' },
  { n: 35, t: 'Terminal: เปิด Keep alerting when the screen is locked + Hide revenue and tips in the orders portal (ขึ้น Successfully updated)' },
  { n: 36, t: 'Table Reservation (ถ้าระบบเก่าเปิดไว้): Reservations › Settings › กด Activate ใต้ชื่อร้าน จนขึ้น Reservations active (เปิดแค่ Display ไม่ได้แปลว่าใช้ได้) · Automatically Confirm Reservations = OFF · Receive Reservations in Orders Portal = ON › Save' },
  { n: 37, t: 'Order Methods: เปิด Live orders · ASAP orders · Scheduled orders · Pickup ทั้งหมด' },
  { n: 38, t: 'เว็บไซต์ › Theme › Navigation Bar: ต้องมีปุ่ม Online Ordering (Online Ordering Button เปิด)' },
  { n: 39, t: 'เว็บไซต์ (ร้าน Migrate): Open editor › หน้า Home › ลบ Modal "Promo Code" (VIP MEMBERS) ให้หมดทุกอัน แล้ว Publish · ร้านใหม่ไม่ต้องลบ ติ๊กได้เลย' },
  { n: 40, t: 'Delivery zones: ร้านส่งเอง = ครบตามระบบเก่า (Recorder › Copy zones from OLD) · ชื่อ / ค่าส่ง / ขั้นต่ำตรง · ร้านใช้ FIRST = เหลือโซนเดียว External delivery (ลบโซนเดิมทั้งหมด)' }];
/* where to check the shared items in Food Amigo (compare with the old system) */
const PL_FA_NOTE = { 0: 'Food Amigo: Order settings › Fees · ตามระบบเก่า', 18: 'Food Amigo: Marketing › Promo codes · ตามระบบเก่า', 8: 'Food Amigo: Order settings › Payment methods · ตามระบบเก่า',
  15: 'Food Amigo: Opening hours › Schedule Exceptions · การปิดร้านพิเศษดูจากระบบเก่า (Close Availability)' };
function livePlSection(name, plat) {
  if (!name) return '';
  const p = plRecFor(name); const ck = (p && p.checks) || {}; const isFaRun = x => /food\s*amigo/i.test(x.mode || '');
  const run = (S.runs || []).find(x => rkey(x.store_name) === rkey(name) && (plat === 'FA') === isFaRun(x));
  const rp = run && ((S.reports || []).find(x => x.run_key && x.run_key === run.run_key) || (S.reports || []).find(x => rkey(x.store_name) === rkey(name)));
  const items = PRELIVE.filter(x => !PL_IN_LIVE_SKIP.includes(x.n) && !(plat === 'FA' && PL_FA_SKIP.includes(x.n))).concat(plat === 'FA' ? PL_FA_ADD : []);
  const req = items.filter(x => !x.optional), done = req.filter(x => ck['i' + x.n]).length;
  return `<details class="plbox" ${done < req.length ? 'open' : ''}><summary><b>✅ Pre-Live System Check</b> <span class="small">${done} / ${req.length} ข้อ${done >= req.length ? ' · ครบแล้ว' : ''}</span>
      ${plat === 'FA' ? (run ? `<span class="small muted">· 🍽️ Recorder (Check Food Amigo) ${fmtDT(run.created_at)} · ผ่าน ${run.backend_percent ?? '–'}%</span>` : '<span class="small" style="color:#B91C1C">· ยังไม่มีผล Recorder โหมด Check Food Amigo — NEW</span>') : run ? `<span class="small muted">· 🧪 Recorder ${fmtDT(run.created_at)} · เมนู ${run.menu_percent ?? '–'}% · หลังบ้าน ${run.backend_percent ?? '–'}%</span>` : '<span class="small" style="color:#B91C1C">· ยังไม่มีผล Recorder</span>'}</summary>
    ${plat === 'FA' ? `<div class="fabk"><b>🔎 เปิดตรวจ backend 2 ฝั่ง</b> <span class="small muted">login ด้วย username / password ของทีม แล้วเลือกร้าน</span><div class="small" style="margin-top:4px">🤖 ตรวจอัตโนมัติ: เปิด LFY Recorder (V18.73 ขึ้นไป) › Run mode <b>Check Food Amigo — NEW</b> › login + เลือกร้าน แล้วระบบติ๊กข้อที่ผ่านให้เอง (อ่านอย่างเดียว ไม่กด Save)</div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">
      <a class="btn s p" href="https://restaurant.orders-portal.com/" target="_blank" rel="noopener">🍽️ ใหม่: Food Amigo (Restaurant portal)</a>${[['pnet_au_url', '🇦🇺'], ['pnet_uk_url', '🇬🇧'], ['pnet_us_url', '🇺🇸']].map(([k, f]) => content(k) ? `<a class="btn s" href="${esc(content(k))}" target="_blank" rel="noopener">${f} เก่า: Gloria Food (PartnerNet)</a>` : '').join('')}</div></div>` : rp ? `<div style="margin:6px 0"><button class="btn s" type="button" data-dl="${rp.id}">📄 Compare Report (PDF)</button></div>` : ''}
    <div class="small muted" style="margin:4px 0 6px">${plat === 'FA' ? 'ข้อที่ Recorder (โหมด Check Food Amigo — NEW) ตรวจผ่านติ๊กให้แล้ว · ข้อที่ต้องเทียบระบบเก่า ติ๊กเองหลังตรวจ ·' : 'ข้อที่ Recorder ตรวจผ่านติ๊กให้แล้ว ·'} ติ๊กที่นี่ที่เดียว บันทึกพร้อม LIVE (เว็บไซต์ · Cloudflare · Flyers · Queue to LIVE ติ๊กจากส่วน B / C ด้านล่างให้เอง)</div>
    <div class="cl">${items.map((x, i) => `<div class="ci2"><label class="ci"><input type="checkbox" data-lpi="${x.n}" ${ck['i' + x.n] ? 'checked' : ''}> <span><b>${i + 1}.</b> ${esc(x.t)}${plat === 'FA' && PL_FA_NOTE[x.n] ? ` <span class="small" style="color:#B91C1C">· ${esc(PL_FA_NOTE[x.n])}</span>` : ''}${x.optional ? '' : ' <span class="req">*</span>'}${ck.auto && ck.auto['i' + x.n] ? recTag(ck.auto['i' + x.n]) : ''}</span></label>${recWhy(ck.auto && ck.auto['i' + x.n])}
      ${x.link && content(x.link) ? `<div style="margin:2px 0 0 24px"><a class="btn s" href="${esc(content(x.link))}" target="_blank" rel="noopener">🔗 เปิด ${esc(x.linkT)}</a></div>` : ''}
      ${x.opts ? `<div class="chips">${x.opts.map(o => `<label class="chip"><input type="${x.one ? 'radio' : 'checkbox'}" name="lpo${x.n}" data-lpo="${x.n}" value="${esc(o)}" ${(ck['o' + x.n] || []).includes(o) ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</div>` : ''}
      ${x.scanDate ? `<div style="margin:4px 0 0 24px">${noticeBox(name, (S.rests.find(r => rkey(r.name) === rkey(name)) || {}).rid, run && run.created_at)}</div>` : ''}
      ${x.custDb && name ? `<div style="margin:4px 0 0 24px" data-cdwrap="${esc(name)}">${custDbBox(name)}</div>` : ''}</div>`).join('')}</div></details>`;
}
/* LIVE Process Flow: list of stores with Pre-Live progress (was "Saved Pre-Live Audits") */
function plListRows(attr, selName) {
  const list = plStores().slice().sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
  const req = PRELIVE.filter(i => !i.optional && !PL_IN_LIVE_SKIP.includes(i.n));
  return { n: list.length, html: `<div class="flsvlist">${list.map(p => { const ck = p.checks || {}; const d = req.filter(i => ck['i' + i.n]).length, v = req.length ? d / req.length : 0;
      const run = (S.runs || []).find(x => rkey(x.store_name) === rkey(p.store_name)); const sel = rkey(p.store_name) === rkey(selName || '');
      return `<button type="button" class="sv flsv ${sel ? 'on' : ''}" ${attr}="${esc(p.store_name)}"><div class="pc ${v >= 1 ? 'ok' : ''}">${pct(Math.min(1, v))}</div><div style="flex:1;text-align:left"><b>${esc(p.store_name)}</b>${p.rid ? ` <span class="small muted">${esc(p.rid)}</span>` : ''}
        <div class="small muted">${d}/${req.length} ข้อ${p.inspector ? ' · ' + esc(memberName(p.inspector)) : ''}${run ? ' · 🧪 Recorder ' + fmtDT(run.created_at) : ''}${p.updated_at ? ' · แก้ล่าสุด ' + fmtDT(p.updated_at) : ''}</div></div></button>`; }).join('') || '<p class="small muted">ยังไม่มี</p>'}</div>` };
}
/* LIVE Process Flow: list of stores with Pre-Live progress (was "Saved Pre-Live Audits") */
function flowSaved() {
  const L = plListRows('data-flgo', S.flowStore);
  return `<details class="card flsaved" ${S.flSavedOpen ? 'open' : ''}><summary><b>📋 ร้านที่ทำ Pre-Live Check แล้ว</b> <small class="muted">${L.n} ร้าน · กดชื่อร้านเพื่อเลือก</small></summary>${L.html}</details>`;
}
/* Record LIVE: wording templates + Pre-Live store list (folded) */
function liveExtras() {
  const L = plListRows('data-lvgo', '');
  return `<details class="lvx"><summary><b>💬 ข้อความส่งร้าน (Wording Template)</b> <span class="small muted">Before appointment · Dine-in QR Code</span></summary>${wordingCard()}</details>
    <details class="lvx flsaved"><summary><b>📋 ร้านที่ทำ Pre-Live Check แล้ว</b> <span class="small muted">${L.n} ร้าน · กดชื่อร้านเพื่อเลือก</span></summary>${L.html}</details>`;
}
/* LIVE Process Flow: ticks in the Pre-Live box save straight to the store's record */
let flPlTimer = 0;
function bindFlowPl() {
  const sv = document.querySelector('.flsaved'); if (sv) sv.ontoggle = () => { S.flSavedOpen = sv.open; };
  document.querySelectorAll('[data-flgo]').forEach(b => b.onclick = () => goFlow(b.dataset.flgo));
  bindPlBox($('#flpl'), () => (flowRec() || {}).store_name, $('#flnote'));
}
/* Pre-Live System Check box (LIVE Process Flow + Record LIVE): every tick / note saves straight to the store's Pre-Live record */
let plNoteTimer = 0;
async function plRecEnsure(name) {
  if (!name) return null; let p = plRecFor(name); if (p) return p;
  if (!findRest(name)) { toast('เลือกร้านจากรายการก่อน', true); return null; }
  if (!await ensurePl(name)) return null; return plRecFor(name);
}
function bindCustDb(box) {
  box.querySelectorAll('[data-cdfu]').forEach(b => b.onclick = async () => {
    const name = b.dataset.cdfu; const r = findRest(name); if (!r) return toast('ไม่พบร้านนี้ใน Tracker', true);
    b.disabled = true; const d = new Date(); d.setDate(d.getDate() + 2);
    const rec = { log_date: C.iso(C.today()), rid: r.rid, employee: S.me.code, category: 'Customer Data Export', party: 'Employee',
      description: 'ยังไม่มีไฟล์ Customer Database export ของร้านใน Drive (Customer Database (Migration)) — export แล้วอัปโหลด ระบบจะปิดให้เองเมื่อไฟล์ขึ้น', fu_due: C.iso(d), status: 'Open', review: 'Pending' };
    const { data, error } = await sb.from('blockers').insert(rec).select().single();
    if (error) { b.disabled = false; return toast('บันทึกไม่ได้: ' + error.message, true); }
    S.blockers.unshift(data); const w = b.closest('[data-cdwrap]'); if (w) { w.innerHTML = custDbBox(name); bindCustDb(w); }
    toast('📌 ย้ายไปไว้ที่ ปัญหา & Followup แล้ว — ตามภายใน ' + fd(rec.fu_due));
  });
}
function bindPlBox(box, getName, nt) {
  if (!box) return; bindCustDb(box);
  box.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => openReport(b.dataset.dl));
  box.querySelectorAll('[data-cpy]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.cpy); toast('คัดลอกแล้ว'); } catch (e) { } });
  if (nt) nt.onchange = async () => { const p = await plRecEnsure(getName()); if (!p) return; const v = nt.value.trim() || null;
    const { error } = await sb.from('prelive').update({ notes: v, updated_at: new Date().toISOString() }).eq('id', p.id); if (error) return toast('บันทึกไม่ได้: ' + error.message, true); p.notes = v; toast('บันทึกหมายเหตุแล้ว'); };
  box.querySelectorAll('[data-lpi],[data-lpo]').forEach(x => x.onchange = () => { clearTimeout(flPlTimer); flPlTimer = setTimeout(async () => {
    const p = await plRecEnsure(getName()); if (!p) return; const checks = Object.assign({}, p.checks || {}); delete checks.draft;
    const on = [...box.querySelectorAll('[data-lpi]')].filter(c => c.checked).map(c => +c.dataset.lpi);
    [...box.querySelectorAll('[data-lpi]')].map(c => +c.dataset.lpi).forEach(n => { if (on.includes(n)) checks['i' + n] = true; else delete checks['i' + n]; });
    const os = {}; box.querySelectorAll('[data-lpo]:checked').forEach(c => (os['o' + c.dataset.lpo] = os['o' + c.dataset.lpo] || []).push(c.value));
    PRELIVE.filter(i => i.opts && !PL_IN_LIVE_SKIP.includes(i.n)).forEach(i => { if (os['o' + i.n]) checks['o' + i.n] = os['o' + i.n]; else delete checks['o' + i.n]; });
    const done = PRELIVE.filter(i => !i.optional && checks['i' + i.n]).length;
    const upd = { checks, done, updated_at: new Date().toISOString() }; if (!p.inspector) upd.inspector = S.me.code;
    const { error } = await sb.from('prelive').update(upd).eq('id', p.id);
    if (error) return toast('บันทึกไม่ได้: ' + error.message, true);
    Object.assign(p, upd);
    // all system checks ticked -> store is Ready to Live, close any "Pre-Live Incomplete" follow-up
    const boxReq = PRELIVE.filter(i => !i.optional && !PL_IN_LIVE_SKIP.includes(i.n));
    const r = p.rid ? S.rests.find(x => x.rid === p.rid) : findRest(p.store_name);
    if (r && boxReq.every(i => checks['i' + i.n])) {
      const openB = S.blockers.filter(b => b.rid === r.rid && b.category === 'Pre-Live Incomplete' && b.status !== 'Resolved');
      if (!r.mig_status || ['Not Ready', 'On Hold'].includes(r.mig_status)) { await sb.from('restaurants').update({ mig_status: 'Ready to Live', blocker: null }).eq('rid', r.rid); r.mig_status = 'Ready to Live'; }
      for (const b of openB) { await sb.from('blockers').update({ status: 'Resolved', res_date: C.iso(C.today()), fu_done: b.fu_done || C.iso(C.today()) }).eq('id', b.id); b.status = 'Resolved'; }
      toast(`✅ Pre-Live ครบ · ${r.name} = Ready to Live` + (openB.length ? ' · ปิด follow-up ให้แล้ว' : ''));
    } const sm = box.querySelector('summary .small'); if (sm) sm.textContent = `${PRELIVE.filter(i => !i.optional && !PL_IN_LIVE_SKIP.includes(i.n) && checks['i' + i.n]).length} / ${PRELIVE.filter(i => !i.optional && !PL_IN_LIVE_SKIP.includes(i.n)).length} ข้อ · บันทึกแล้ว`;
  }, 500); });
}
async function livePlSave(name, rid, rec, snap) {
  const p = plRecFor(name); const checks = Object.assign({}, (p && p.checks) || {}); delete checks.draft;
  (snap.all || PRELIVE.filter(x => !PL_IN_LIVE_SKIP.includes(x.n)).map(x => x.n)).forEach(n => { if (snap.i.includes(n)) checks['i' + n] = true; else delete checks['i' + n]; });
  const os = {}; snap.o.forEach(([n, v]) => (os['o' + n] = os['o' + n] || []).push(v));
  PRELIVE.filter(x => x.opts && !PL_IN_LIVE_SKIP.includes(x.n)).forEach(x => { if (os['o' + x.n]) checks['o' + x.n] = os['o' + x.n]; else delete checks['o' + x.n]; });
  const c = rec.checklist || {};
  checks.i13 = true;                                                     // going LIVE now
  if (c.site) checks.i10 = true;                                         // C · website type chosen
  if (c.site !== 'CW' || c.ton) checks.i11 = true;                       // Cloudflare: CW needs the DNS step
  if (c.fl1 && c.fl5 && c.fl4) { checks.i20 = true; checks.o20 = ['สร้าง Flyers', 'เก็บ Flyers ใน Customer File', 'สร้าง Dine-in QR Code', 'เก็บ QR Code ใน Customer File']; }
  const row = { store_name: name, rid, checks, done: PRELIVE.filter(x => !x.optional && checks['i' + x.n]).length, updated_at: new Date().toISOString() };
  const res = p ? await sb.from('prelive').update(row).eq('id', p.id) : await sb.from('prelive').insert(Object.assign({ inspector: rec.member_code || S.me.code, notes: '✅ ติ๊กจาก Record LIVE' }, row));
  if (res.error) toast('บันทึก Pre-Live ไม่ได้: ' + res.error.message, true);
}
/* Record LIVE: stores checked by LFY Recorder that got a "Menu Updates - Notice" message AFTER their latest scan */
function menuUpdateBanner() {
  const L = pickRests().filter(x => x.rec).map(x => { const run = (S.runs || []).find(r => rkey(r.store_name) === rkey(x.r.name)); if (!run) return null;
    const after = storeNotices(x.r.name, x.r.rid).filter(n => n.sent_at > run.created_at); return after.length ? { name: x.r.name, run, after } : null; }).filter(Boolean);
  if (!L.length) return '';
  return `<div class="mubanner"><b>⚠️ มีแจ้งอัปเดตเมนูหลัง scan Recorder — ${L.length} ร้าน</b><div class="small">ต้องแก้เมนู/ข้อมูลในระบบใหม่ก่อน LIVE (และ scan Recorder ใหม่ถ้าแก้เยอะ)</div>
    ${L.map(x => `<div class="mur"><b>${esc(x.name)}</b> <span class="small">· scan ล่าสุด ${fmtDT(x.run.created_at)}</span>${x.after.slice(0, 3).map(n => `<div class="small">📣 ${fmtDT(n.sent_at)}${n.sender ? ' · ' + esc(n.sender) : ''}: ${esc(String(n.body || '').replace(/\s+/g, ' ').slice(0, 160))}</div>`).join('')}</div>`).join('')}</div>`;
}
function storeNotices(name, rid) { const k = rkey(name || ''); return (S.notices || []).filter(n => (rid && n.rid === rid) || (k && n.store_name && rkey(n.store_name) === k)); }
/* Customer Database export: is the store's file in Drive "Customer Database (Migration)"? (list synced by Aom's Apps Script) */
const FZ_STOP = new Set(['thai', 'restaurant', 'restaurants', 'cuisine', 'kitchen', 'cafe', 'the', 'and', 'bar', 'takeaway', 'takeaways', 'food', 'house', 'eatery', 'customer', 'costumer', 'data', 'database', 'export', 'migrate', 'migration', 'of', 'at', 'on', 'by', 'shop', 'nz', 'au', 'csv']);
const fzLev = (a, b) => { if (a === b) return 0; const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9; let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; };
const fzToks = s => String(s || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
/* store name vs Drive file name: ignores spaces / _ / capitals / symbols, allows 1 typo per word and words stuck together */
function nameMatch(store, fileName) {
  const k = String(store || '').toLowerCase().replace(/[^a-z0-9]/g, ''), fk = String(fileName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (k.length >= 4 && fk.includes(k)) return true;
  const st = fzToks(store).filter(t => !FZ_STOP.has(t) && t.length >= 3 && !/^\d+$/.test(t));
  const ft = fzToks(fileName);
  if (st.length && st.every(t => ft.some(f => f === t || (t.length >= 4 && f.includes(t)) || (t.length >= 5 && fzLev(t, f) <= 1)) || (t.length >= 4 && fk.includes(t)))) return true;
  // reverse: the file's own name part ("Bangkok_Bay_Thai customer database") is all inside the store name ("Bangkok Bay Thai in Watsons Bay")
  const raw = ft.slice(/^\d+$/.test(ft[0] || '') ? 1 : 0); const cut = raw.findIndex(t => /^\d+$/.test(t)); const core = (cut < 0 ? raw : raw.slice(0, cut)).filter(t => !FZ_STOP.has(t) && t.length >= 3);
  const sk = fzToks(store);
  return core.length >= 2 && core.every(t => sk.some(s => s === t || (t.length >= 5 && fzLev(t, s) <= 1)));
}
function custDbFind(name, rid) {
  const r = rid ? S.rests.find(x => x.rid === rid) : findRest(name);
  const names = [...new Set([name || '', r ? r.name : ''].map(n => String(n).replace(/\([^)]*\)?/g, ' ').replace(/\s+/g, ' ').trim()).filter(n => n.length >= 3))];
  return (S.custdb || []).filter(f => (f.kind || 'custdb') === 'custdb' && names.some(n => nameMatch(n, f.name)));
}
/* Drive check for Flyers / Dine-in QR (same Drive scan as Customer Database, every 15 min) */
function drvFind(name, rid, kind) {
  const r = rid ? S.rests.find(x => x.rid === rid) : findRest(name);
  const names = [...new Set([name || '', r ? r.name : ''].map(n => String(n).replace(/\([^)]*\)?/g, ' ').replace(/\s+/g, ' ').trim()).filter(n => n.length >= 3))];
  return (S.custdb || []).filter(f => f.kind === kind && names.some(n => nameMatch(n, kind === 'qr' ? (f.folder || f.name) : f.name) || nameMatch(n, f.name)));
}
function dineOf(name) { const p = plRecFor(name); const a = p && p.checks && p.checks.auto && p.checks.auto.i34; const t = String((a && a.new) || '');
  if (/OLD On premise OFF/i.test(t)) return 'no'; if (/OLD On premise ON|OLD dine-in orders \d/i.test(t)) return 'yes'; return null; }
function drvBox(name, rid, kind, na) {
  if (!name) return ''; const at = S.custdbAt ? ` <span class="small muted">· เช็ก Drive ${fmtDT(S.custdbAt)}</span>` : '';
  const L = drvFind(name, rid, kind); const what = kind === 'qr' ? 'Dine-in QR Code' : 'ใบปลิว (Flyers)';
  let h = L.length ? `<span class="small" style="color:#166534">✅ มี${what}ใน Drive แล้ว:</span> ${L.slice(0, 2).map(f => `<a class="small" href="${esc(f.url || '#')}" target="_blank" rel="noopener">${esc(kind === 'qr' ? (f.folder || f.name) : f.name)}</a>`).join(' · ')}`
    : `<span class="small" style="color:#B91C1C">❌ ยังไม่เจอ${what}ของร้านนี้ใน Drive</span>`;
  if (kind === 'qr') { const d = dineOf(name);
    h += `<div class="small" style="margin-top:3px">${d === 'no' ? '🍽️ ระบบเก่า: <b>ไม่มี Dine-in</b> (On premise OFF) → <b>ไม่ต้องสร้าง QR</b>' : d === 'yes' ? '🍽️ ระบบเก่า: <b>มี Dine-in</b> (On premise ON) → <b>ต้องสร้าง QR</b>' : '🍽️ ยังไม่รู้ว่าระบบเก่ามี Dine-in ไหม — รัน Recorder (Check Food Amigo) V19.13 ขึ้นไป'}
      <button type="button" class="btn s ${na ? 'p' : ''}" data-fl5na="1" style="margin-left:6px">${na ? '🚫 No need ✓ (กดเพื่อยกเลิก)' : '🚫 No need'}</button></div>`; }
  return `<div class="cdbox ${L.length || (kind === 'qr' && na) ? 'ok' : 'bad'}" style="margin:2px 0 8px 28px">${h}${at}</div>`;
}
function custDbBox(name, rid) {
  const r = rid ? S.rests.find(x => x.rid === rid) : findRest(name); rid = r ? r.rid : rid;
  const url = content('custdb_url');
  const open = `${url ? `<a class="btn s" href="${esc(url)}" target="_blank" rel="noopener">📂 เปิดโฟลเดอร์ Customer Database</a>` : ''}`;
  if (!S.custdbAt) return `<div class="cdbox"><span class="small muted">⏳ ยังไม่ได้เชื่อม Drive — ตั้งค่า Apps Script ก่อน ระบบถึงจะเช็กไฟล์ให้ได้</span> ${open}</div>`;
  const L = custDbFind(name, rid); const at = `<span class="small muted"> · เช็ก Drive ล่าสุด ${fmtDT(S.custdbAt)}</span>`;
  if (L.length) return `<div class="cdbox ok"><span class="small" style="color:#166534">✅ มีไฟล์ Customer Database ใน Drive แล้ว:</span> ${L.slice(0, 3).map(f => `<a class="small" href="${esc(f.url || '#')}" target="_blank" rel="noopener">${esc(f.name)}</a>${f.folder && f.folder !== 'Customer Database (Migration)' ? ` <span class="small muted">(ในโฟลเดอร์ ${esc(f.folder)})</span>` : ''}`).join(' · ')}${at}</div>`;
  const fu = rid && S.blockers.find(b => b.rid === rid && b.category === 'Customer Data Export' && b.status !== 'Resolved');
  return `<div class="cdbox bad"><b class="small">⚠️ ยังไม่มีไฟล์ Customer Database ของร้านนี้ในโฟลเดอร์ Customer Database (Migration) — ต้อง export แล้วอัปโหลด</b>${at}
    <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">${open}${fu ? `<span class="badge warn">📌 อยู่ใน ปัญหา & Followup แล้ว${fu.fu_due ? ' · ตามภายใน ' + fd(fu.fu_due) : ''}</span>` : `<button type="button" class="btn s" data-cdfu="${esc(name)}">⏰ Follow up later</button>`}</div>
    <div class="small muted" style="margin-top:4px">ชื่อไฟล์ต้องมีชื่อร้าน "${esc(r ? r.name : name)}" อยู่ด้วย (เว้นวรรค / ตัวพิมพ์ใหญ่-เล็ก / _ ต่างกันได้ · สะกดผิดได้คำละ 1 ตัว) · พอไฟล์ขึ้นใน Drive ระบบปิด follow-up ให้เอง</div></div>`;
}
function noticeBox(name, rid, scanAt) {
  const L = storeNotices(name, rid); if (!L.length) return S.notices && S.notices.length ? `<div class="small" style="color:#166534">✅ ไม่พบข้อความเรื่องร้านนี้ในกลุ่ม Menu Updates - Notice (150 วันล่าสุด)</div>` : '';
  const after = scanAt ? L.filter(n => n.sent_at > scanAt) : [];
  return `<div class="noticebox ${after.length ? 'bad' : ''}">${after.length ? `<b>⚠️ มีแจ้งอัปเดตเมนู ${after.length} ข้อความ หลัง scan Recorder — ต้องแก้ในระบบใหม่ก่อน LIVE</b>` : `<b>✅ ไม่มีแจ้งหลัง scan</b> <span class="small muted">(ข้อความเก่าก่อน scan ${L.length} ข้อความ)</span>`}
    ${L.slice(0, 6).map(n => `<div class="nmsg ${scanAt && n.sent_at > scanAt ? 'aft' : ''}"><span class="small muted">${fmtDT(n.sent_at)}${n.sender ? ' · ' + esc(n.sender) : ''}${scanAt && n.sent_at > scanAt ? ' · <b>หลัง scan</b>' : ''}</span><div>${esc(n.body || '').replace(/\n/g, '<br>')}</div></div>`).join('')}</div>`;
}
const siteTag = v => ({ FA: '🍽️ เว็บ Food Amigo', CW: '🌐 CW', IT: '🛠️ IT', BTN: '🔘 ปุ่มบนเว็บอื่น', AREC: '📨 A record' })[v] || '🌐 CW';
function liveTxt(a) { const c = a.checklist || {}; const ok = LIVE_CHK.every(k => c[k] === 'Yes' || c[k] === 'N/A');
  const pend = a.followup && !a.followup_done_at;
  return (ok ? badge('Checks ✓', 'good') : badge('Checks ไม่ครบ', 'warn')) + ' ' + (pend ? badge('⏳ Back to queue to go live', 'warn') : c.m486 ? badge('486 ✓', 'good') : '') + (c.site ? ` <span class="small">${siteTag(c.site)}</span>` : '') + (pend ? `<div class="small" style="color:var(--warnT)">ต้องตาม: ${esc(a.followup)}</div>` : ''); }
function bindActButtons() {
  document.querySelectorAll('[data-act]').forEach(b => b.onclick = e => { e.stopPropagation(); activityModal(null, S.acts.find(a => String(a.id) === b.dataset.act)); });
  document.querySelectorAll('#main [data-new]').forEach(b => b.onclick = () => activityModal(b.dataset.new));
}

// --- LFY Recorder (runs locally on each Mac; links live here) ---
/* which Recorder version made the check (from V18.72; older packs all reported "V18.33") */
const OPNAME = { risarkrs: 'Aom', phattarawadee: 'Phat', txoxn: 'Ton' };
function opName(o) { o = String(o || '').trim(); return OPNAME[o.toLowerCase()] || o; }
function recVerTag(v, at) {
  v = String(v || '');
  const n = x => { const m = String(x).match(/V(\d+)\.(\d+)/); return m ? +m[1] * 1000 + +m[2] : 0; };
  if (!v || v === 'V18.33') return `<div class="small muted" title="ตรวจด้วย Recorder ที่เก่ากว่า V18.72 (ยังไม่บอกเวอร์ชัน)">${v ? 'ก่อน V18.72' : ''}</div>`;
  /* outdated only if a newer Team Pack was already released BEFORE this check ran */
  const t = at ? new Date(at).getTime() : Date.now();
  const newer = (S.recRel || []).filter(x => n(x.version) > n(v) && new Date(x.released_at).getTime() <= t).sort((a, b) => n(b.version) - n(a.version))[0];
  if (newer) return `<div class="small" style="color:var(--badT)" title="ตอนตรวจมี ${esc(newer.version)} ออกแล้ว (${esc(fmtDT(newer.released_at))})">${esc(v)} · ⚠️ ตอนนั้นมี ${esc(newer.version)} แล้ว</div>`;
  return `<div class="small muted" title="ตรวจด้วย Recorder ${esc(v)} (เป็นเวอร์ชันล่าสุดตอนตรวจ)">${esc(v)}</div>`;
}
function recFile() { try { return JSON.parse(content('recorder_file') || 'null'); } catch { return null; } }
function recorderCard(compact) {
  const f = recFile(); const drive = content('mig_drive'); const ext = content('recorder_url');
  const open = S.recHelp ?? !compact;
  return `<div class="card rec"><div class="row" style="align-items:center"><div style="flex:1"><h2 style="margin:0">🧪 LFY Recorder <small>ตรวจเมนู + หลังบ้าน OLD vs NEW · Final Proof video</small></h2>
      <div class="small muted">${f ? `เวอร์ชันล่าสุด: <b>${esc(f.version || f.name)}</b> · อัปโหลด ${fmtDT(f.at)}` : 'ยังไม่มีไฟล์ติดตั้งในระบบ'}</div></div>
    <button class="btn s" id="rh">${open ? 'ซ่อนวิธีใช้' : 'วิธีติดตั้ง / ใช้งาน'}</button></div>
    <div class="row" style="margin-top:10px">
      ${f ? `<button class="btn p" id="rdl">⬇️ Download Team Pack ${esc(f.version || '')}</button>` : (ext ? `<a class="btn p" href="${esc(ext)}" target="_blank" rel="noopener">⬇️ Download Team Pack</a>` : '')}
      <a class="btn t" href="http://localhost:3210/" target="_blank" rel="noopener">▶️ เปิด LFY Recorder</a>
      ${drive ? `<a class="btn" href="${esc(drive)}" target="_blank" rel="noopener">📁 MIG Audit Check (ผลตรวจ / วิดีโอ)</a>` : ''}
      ${isMgr() ? `<label class="btn s" style="margin:0;cursor:pointer">⬆️ Upload new version (.zip)<input type="file" id="rup" accept=".zip" style="display:none"></label>` : ''}</div>
    ${open ? `<div class="two" style="margin-top:12px"><div><div class="sec" style="margin-top:0">ติดตั้งครั้งแรก (ครั้งเดียวต่อ Mac)</div><ol class="small steps">
      <li>กด <b>⬇️ Download Team Pack</b> ไฟล์ .zip จะไปอยู่ที่โฟลเดอร์ Downloads</li>
      <li>ดับเบิลคลิกไฟล์ .zip เพื่อแตกไฟล์</li>
      <li>ในโฟลเดอร์ที่แตกออกมา ดับเบิลคลิก <b>BOOTSTRAP-FIRST-RUN.command</b></li>
      <li>ถ้า Mac เตือนเรื่องความปลอดภัย: คลิกขวาที่ไฟล์ ➔ <b>Open</b> ➔ <b>Open</b></li>
      <li>รอจนขึ้น <b>SETUP COMPLETE</b> (ต้องต่อเน็ต ใช้เวลาไม่กี่นาที) เบราว์เซอร์จะเปิด localhost:3210 ให้เอง</li>
      <li>รันครั้งแรกเสร็จ Google อาจขอให้ล็อกอิน ใช้บัญชี Local For You ที่เข้าโฟลเดอร์ MIG Audit Check ได้ (ครั้งเดียว)</li></ol>
      <p class="small muted">มีเวอร์ชันใหม่: ดาวน์โหลดแล้วทำข้อ 2–5 ซ้ำ ทับของเดิมได้เลย</p></div>
      <div><div class="sec" style="margin-top:0">ใช้งานทุกวัน</div><ol class="small steps">
      <li>กด <b>▶️ เปิด LFY Recorder</b> (ต้องติดตั้งบน Mac เครื่องนั้นก่อน)</li>
      <li>ใส่ชื่อร้าน · เลือกโหมด · ลิงก์ร้าน NEW · ลิงก์เมนู OLD แล้วกด <b>START</b></li>
      <li>ล็อกอินหลังบ้าน / เลือกร้านในหน้าต่างที่เปิดขึ้นถ้าระบบขอ</li>
      <li>โหมด <b>Final Proof</b> อัปโหลดผลเข้า <b>MIG Audit Check</b> ให้อัตโนมัติ</li>
      <li>ตรวจเสร็จ คะแนน + Compare Report (PDF) ขึ้นในแท็บ <b>Audit Reports</b> และ Log การตรวจเช็คบน Dashboard เอง ไม่ต้องอัปโหลด</li></ol>
      <p class="small muted">ถ้าเปิด localhost:3210 ไม่ขึ้น: ดับเบิลคลิก RESTART-LFY-SERVICE.command ในโฟลเดอร์ที่แตกไว้</p></div></div>
    ${recHowto()}` : ''}</div>`;
}
/* วิดีโอสอนใช้ Team Pack (ตัดจากรอบตรวจจริง 41 นาที เหลือ ~5 นาที) */
const REC_VID = 'recorder/howto.mp4';
const REC_CH = [[4, 'ติดตั้งครั้งแรก + Mac ไม่ให้เปิดไฟล์', 'info'], [37, 'เปิด LFY Recorder + เตรียมลิงก์ NEW / OLD', 'info'], [85, 'ใส่ข้อมูล → กด START', 'man'],
  [102, 'ตรวจเมนู OLD ซ้าย | NEW ขวา', 'auto'], [136, 'เปิดเฉพาะเมนูที่ต้องแก้ (ซ้าย-ขวา)', 'auto'], [168, 'ล็อกอินหลังบ้าน OLD', 'man'], [212, 'เลือกร้าน → CONTINUE', 'man'],
  [242, 'อ่านหลังบ้าน OLD', 'auto'], [254, 'ล็อกอินหลังบ้าน NEW', 'man'], [280, 'ตรวจหลังบ้าน NEW + Default Settings', 'auto'], [307, 'เสร็จ → ผลขึ้น Migration Tracker', 'auto']];
const REC_FIX = [
  ['Mac บอกเปิด BOOTSTRAP ไม่ได้ / Apple could not verify', 'System Settings › Privacy & Security › เลื่อนลง กด <b>Open Anyway</b> แล้วดับเบิลคลิกไฟล์อีกครั้ง'],
  ['เปิด localhost:3210 ไม่ขึ้น', 'ดับเบิลคลิก <b>RESTART-LFY-SERVICE.command</b> ในโฟลเดอร์ Team Pack แล้วกดปุ่มเขียวอีกครั้ง'],
  ['กด STOP แล้วปุ่ม START สีเทา กดไม่ได้', 'กด STOP แดงอีก 1 ครั้ง หรือรอ 15 วินาที ปุ่ม START จะกลับมา'],
  ['กดผิด / ค้าง / อยากเริ่มใหม่', 'กดปุ่มแดง <b>STOP LFY AUDIT</b> ที่มุมหน้าต่าง แล้วกด START ใหม่ได้เลย ไม่มีอะไรเสีย'],
  ['หลังบ้าน OLD ขึ้น You have been logged out', 'กด <b>OK</b> แล้วล็อกอินใหม่ในหน้าต่างเดิม'],
  ['ร้านเปิดเป็นแท็บใหม่', 'ปกติ — ระบบตามไปเอง กด <b>CONTINUE OLD BACKEND AUDIT</b> ในกล่องมุมขวา'],
  ['ไม่มีสิทธิ์เข้าหลังบ้าน OLD', 'กด <b>SKIP OLD BACKEND</b> ระบบไปต่อหลังบ้าน NEW และยังให้คะแนนเมนู'],
  ['รายงานขึ้น NEW menu could not be checked / Now not available', 'ร้านปิดอยู่ตอนตรวจ — รันใหม่ตอนร้านเปิด (ดูเวลาเปิดในหน้าร้าน แล้วลบ 3–4 ชม. เป็นเวลาไทย)'],
  ['Google ขอให้ล็อกอินตอนอัปโหลด', 'ล็อกอินบัญชี Local For You ที่เข้า MIG Audit Check ได้ (ครั้งแรกครั้งเดียว)'],
  ['ระหว่างระบบทำเอง (ป้ายเขียวในวิดีโอ)', 'อย่าคลิกในหน้าต่าง Recorder / อย่าปิดหน้าต่าง / ไม่ต้องขยายจอ — ปล่อยไว้ไปทำอย่างอื่นได้']];
function recHowto() {
  const mm = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  const tag = k => k === 'man' ? '<span class="badge b-bad">ต้องทำเอง</span>' : k === 'auto' ? '<span class="badge b-good">อัตโนมัติ</span>' : '<span class="badge">เริ่มต้น</span>';
  return `<div class="recvid"><div class="sec">🎬 วิดีโอสอนใช้ — ตั้งแต่ติดตั้งจนตรวจเสร็จ (ตัดจากรอบจริง 41 นาที เหลือ 5 นาที)</div>
    <div class="recvgrid"><div><video id="recv" controls playsinline preload="metadata" style="width:100%;border-radius:10px;background:#0f172a"></video>
      <div class="small muted" style="margin-top:4px">🔊 มีเสียงบรรยายภาษาอังกฤษ · ป้ายแดงในวิดีโอ = ต้องทำเอง · ป้ายเขียว = ระบบทำเอง ปล่อยไว้ได้</div></div>
    <div><div class="small" style="font-weight:700;margin-bottom:4px">กดข้ามไปตอนที่ต้องการ</div>${REC_CH.map(c => `<button class="recch" data-rcs="${c[0]}"><span class="small muted">${mm(c[0])}</span> ${tag(c[2])} ${esc(c[1])}</button>`).join('')}</div></div>
    <details class="recfix"><summary>🛠️ ติดปัญหา / กดผิด — แก้ยังไง (${REC_FIX.length} เรื่อง)</summary><table class="t"><tbody>${REC_FIX.map(f => `<tr><td style="width:38%"><b>${esc(f[0])}</b></td><td>${f[1]}</td></tr>`).join('')}</tbody></table></details></div>`;
}
function bindRecorder() {
  if ($('#recv')) { amigoUrls([REC_VID]).then(u => { const v = $('#recv'); if (v && u[REC_VID]) v.src = u[REC_VID]; });
    document.querySelectorAll('[data-rcs]').forEach(b => b.onclick = () => { const v = $('#recv'); if (!v) return; v.currentTime = +b.dataset.rcs; v.play().catch(() => { }); }); }
  if ($('#rh')) $('#rh').onclick = () => { const f = $('#rh').textContent.includes('ซ่อน'); S.recHelp = !f; render(); };
  if ($('#rdl')) $('#rdl').onclick = async () => {
    const f = recFile(); const { data, error } = await sb.storage.from('tools').createSignedUrl(f.path, 300, { download: f.name });
    if (error) return toast(error.message, true); location.href = data.signedUrl;
  };
  if ($('#rup')) $('#rup').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    const version = (file.name.match(/V\d+(?:\.\d+)+/i) || [''])[0].toUpperCase();
    const path = `lfy-recorder/${Date.now()}-${file.name.replace(/[^A-Za-z0-9._-]/g, '_')}`;
    toast('กำลังอัปโหลด…');
    const up = await sb.storage.from('tools').upload(path, file, { contentType: 'application/zip' });
    if (up.error) return toast(up.error.message, true);
    const old = recFile();
    await save(sb.from('content').update({ body: JSON.stringify({ path, name: file.name, version, at: new Date().toISOString() }), updated_at: new Date().toISOString() }).eq('key', 'recorder_file'), 'อัปโหลดเวอร์ชัน ' + (version || file.name) + ' แล้ว');
    if (old && old.path) sb.storage.from('tools').remove([old.path]);
  };
}

// --- Pre-Live Checklist ---
/* 💬 Wording templates to send the shop (from the Wording Template Google Doc) */
const WORDING = [
  { k: 'before', t: '📅 Before appointment (ส่งเว็บใหม่ให้ร้านดูก่อนนัด)', d: 'ใส่วันที่ / เวลานัด / ลิงก์เว็บใหม่ แล้วกด Copy',
    th: 'สวัสดีค่ะ 😊 เรามีนัดกันวันที่ {date} เวลา {time} นะคะ\n\nระหว่างนี้ทางร้านสามารถตรวจสอบ Website ใหม่ จากลิ้งค์ด้านล่าง ได้เลยค่ะ\n{link}\n\nหากมีจุดไหนต้องการแก้ไข สามารถแจ้งมาได้เลย หรือทำลิสต์ไว้แจ้งพร้อมกันตอนทีมโทรไปแนะนำระบบตามเวลานัดได้เช่นกันค่ะ 💙',
    en: 'Hi 😊 We have an appointment scheduled for {date} at {time}.\n\nIn the meantime, you can review your new website using the link below.\n{link}\n\nIf there’s anything you’d like us to update, feel free to let us know. You can also make a list and go through the changes together with our team when we call you at the scheduled time. 💙' },
  { k: 'qr', t: '🔲 Dine-in QR Code (แจ้งร้านก่อนส่ง QR Code)', d: 'ส่งตอนจัดส่ง Dine-in QR Code ล่วงหน้า',
    th: 'สวัสดีค่ะ 😊\n\nทางเรากำลังจะมีการอัปเกรดระบบสั่งอาหารออนไลน์เป็นเวอร์ชันใหม่นะคะ ซึ่งจะมีการปรับเปลี่ยนหน้าตาและรูปแบบการใช้งานของระบบรับออเดอร์ให้สะดวกมากยิ่งขึ้นค่ะ\n\nโดยทางเราจะมีการจัดส่ง Dine-in QR Code สำหรับระบบใหม่ไปให้ทางร้านล่วงหน้านะคะ หากทางร้านได้รับแล้ว สามารถเก็บ QR Code ไว้เพื่อรอใช้งานกับระบบใหม่ได้เลยค่ะ\n\nสำหรับการอัปเกรดระบบ ทางเราจะค่อย ๆ ดำเนินการให้แต่ละร้านตามแผนที่กำหนดไว้นะคะ เมื่อถึงกำหนดอัปเกรดของทางร้าน ทีมงานจะติดต่อเข้าไปแจ้งรายละเอียดและแนะนำการใช้งานอีกครั้งค่ะ\n\nขอบคุณมากค่ะ 🙏',
    en: 'Hello! 😊\n\nWe would like to let you know that we will be upgrading our online ordering system to a new version, featuring a refreshed interface and improvements to the order management system to make it easier and more convenient to use.\n\nWe will also be sending you a new Dine-in QR Code in advance. Once received, please kindly keep it for use with the new system after the upgrade is completed.\n\nThe system upgrades will be carried out gradually according to our planned schedule. When your restaurant is scheduled for the upgrade, our team will get in touch with you to provide further details and guidance.\n\nThank you for your understanding and cooperation! 😊' }];
function wordFill(x) { const w = S.word || {}; return x.replace('{date}', w.date || '........').replace('{time}', w.time || '........').replace('{link}', w.link || ''); }
function wordingCard() {
  const w = S.word || {};
  return `<div class="card wordcard"><h2>💬 ข้อความส่งร้าน (Wording Template) <small>กด Copy แล้ววางในแชท respond.io · ไทย + อังกฤษ</small></h2>
    <div class="wordgrid">${WORDING.map(x => `<div class="wordbox"><b>${x.t}</b><div class="small muted">${x.d}</div>
      ${x.k === 'before' ? `<div class="row" style="gap:6px;margin:6px 0"><input id="wd_date" placeholder="วันที่ เช่น 3 Dec" value="${esc(w.date || '')}" style="flex:1"><input id="wd_time" placeholder="เวลา เช่น 10:00 AM" value="${esc(w.time || '')}" style="flex:1"><input id="wd_link" placeholder="ลิงก์เว็บใหม่" value="${esc(w.link || '')}" style="flex:2"></div>` : ''}
      <div class="row" style="gap:6px;margin:6px 0"><button class="btn s p" data-wcp="${x.k}" data-wl="both">📋 Copy ไทย + English</button><button class="btn s" data-wcp="${x.k}" data-wl="th">ไทย</button><button class="btn s" data-wcp="${x.k}" data-wl="en">English</button></div>
      <details class="small"><summary>ดูข้อความ</summary><pre class="msg" id="wp_${x.k}">${esc(wordFill(x.th + '\n\n' + x.en))}</pre></details></div>`).join('')}</div></div>`;
}
function bindWording(root = document) {
  ['date', 'time', 'link'].forEach(k => { const el = root.querySelector('#wd_' + k); if (el) el.oninput = () => { S.word = Object.assign({}, S.word, { [k]: el.value.trim() }); const x = WORDING[0]; const p = root.querySelector('#wp_before'); if (p) p.textContent = wordFill(x.th + '\n\n' + x.en); }; });
  root.querySelectorAll('[data-wcp]').forEach(b => b.onclick = async () => { const x = WORDING.find(y => y.k === b.dataset.wcp), l = b.dataset.wl;
    const t = wordFill(l === 'th' ? x.th : l === 'en' ? x.en : x.th + '\n\n——————\n\n' + x.en);
    try { await navigator.clipboard.writeText(t); toast('คัดลอกข้อความแล้ว — วางในแชทได้เลย'); } catch (e) { toast('คัดลอกไม่ได้', true); } });
}
function viewPrelive() {
  const cur = S.pl || { checks: {}, inspector: S.me.code };
  const ck = cur.checks || {};
  const done = PRELIVE.filter(x => ck['i' + x.n]).length;
  const reqDone = PRELIVE.filter(x => !x.optional && ck['i' + x.n]).length;
  const r0 = S.rests.find(r => r.rid === cur.rid);
  const auto = ck.auto || {};
  const run = cur.store_name ? (S.runs || []).find(x => x.store_name.trim().toLowerCase() === cur.store_name.trim().toLowerCase()) : null;
  const autoBadge = i => { const a = auto['i' + i]; if (!a) return '';
    const head = a.status === 'PASS' ? `<span class="auto ok">🤖 Recorder: ผ่าน${a.n ? ' (' + a.n + ' จุด)' : ''}${a.percent !== undefined ? ' · ' + a.percent + '%' : ''}</span>`
      : a.status === 'FAIL' ? `<span class="auto bad">🤖 Recorder: ต้องแก้ ${a.fail || a.itemsNeedFixing || ''} จุด${a.percent !== undefined ? ' · เมนูถูก ' + a.percent + '%' : ''}</span>` : `<span class="auto rev">🤖 Recorder: ต้องเช็กซ้ำ ${a.review || ''} จุด</span>`;
    const list = (a.issues || []).filter(x => !hideCheck(x)).slice(0, 12).map(x => `<li>${x.status === 'FAIL' ? '❌' : '❓'} <b>${esc(x.field || x.area)}</b> <span class="muted">${esc(x.area)}</span>${x.old || x.new ? `<br><span class="small">OLD / ต้องเป็น: <b>${esc(x.old || '–')}</b> → NEW: <b>${esc(x.new || '–')}</b></span>` : ''}${x.action ? `<br><span class="small" style="color:var(--blueT)">👉 ${esc(x.action)}</span>` : ''}</li>`).join('');
    return `<div class="autobox">${head}${list ? `<details><summary class="small">ดูรายละเอียด</summary><ul class="small">${list}</ul></details>` : ''}</div>`; };
  const runPanel = run ? (() => { const bad = (run.checks || []).filter(c => (c.status === 'FAIL' || c.status === 'REVIEW') && !hideCheck(c));
    const groups = {}; bad.forEach(c => { (groups[c.area || 'อื่นๆ'] = groups[c.area || 'อื่นๆ'] || []).push(c); });
    return `<div class="runpanel"><div class="row" style="align-items:center"><b style="flex:1">🤖 ผลจาก LFY Recorder ${esc(run.version || '')}</b><span class="small muted">${fmtDT(run.created_at)} · ${esc(run.mode || '')}${run.operator ? ' · ' + esc(opName(run.operator)) : ''}</span></div>
      <div class="grid g3" style="margin-top:8px">${[['เมนู (OLD vs NEW)', run.menu_percent, run.items_need_fixing !== null && run.items_need_fixing !== undefined ? `ต้องแก้ ${run.items_need_fixing} รายการ` : (run.menu_status || '')],
        ['หลังบ้าน (Backend)', run.backend_percent, `${bad.length} จุดต้องดู`], ['รวม (Overall)', run.overall_percent, '']].map(x => `<div class="kpi"><div class="l">${x[0]}</div><div class="v">${x[1] === null || x[1] === undefined ? '–' : x[1] + '%'}</div><div class="s">${esc(x[2])}</div></div>`).join('')}</div>
      ${bad.length ? `<details open style="margin-top:8px"><summary><b>รายการที่ Recorder พบว่าไม่ตรง / ต้องแก้ (${bad.length})</b> — OLD มีอะไร / NEW เป็นอะไร</summary>
        ${Object.entries(groups).map(([g, list]) => `<div class="sec">${esc(g)}</div><table class="small"><thead><tr><th></th><th>รายการ</th><th>OLD / ค่าที่ต้องเป็น</th><th>NEW ตอนนี้</th><th>ต้องทำ</th></tr></thead><tbody>
          ${list.slice(0, 60).map(c => `<tr><td>${c.status === 'FAIL' ? '❌' : '❓'}</td><td><b>${esc(c.field)}</b></td><td>${esc(String(c.old || '').replace(/\s*\(\+\s*Check@gmail\.com\)/i, ''))}</td><td>${ckNew(c)}</td><td>${ckAct(c)}</td></tr>`).join('')}</tbody></table>`).join('')}</details>` : '<p class="small" style="color:var(--goodT)">✅ หลังบ้านตรงตามมาตรฐานทุกจุดที่ Recorder ตรวจ</p>'}${menuIssuesHtml(run) ? `<details open style="margin-top:8px"><summary><b>🍽️ เมนูที่ต้องแก้ (${(run.summary && run.summary.menuIssuesTotal) || run.items_need_fixing || 0})</b></summary>${menuIssuesHtml(run)}</details>` : ''}
      ${ck.old_system && (ck.old_system.o6 || ck.old_system.o8 || ck.old_system.o10) ? `<p class="small" style="margin:8px 0 0">🏚️ <b>ระบบเก่า (OLD) มี:</b> ${(ck.old_system.o6 || []).map(x => `<span class="badge b-blue">${esc(x)}</span>`).join(' ')} ${(ck.old_system.o8 || []).map(x => `<span class="badge b-grey">💳 ${esc(x)}</span>`).join(' ')} ${(ck.old_system.o10 || []).map(x => `<span class="badge b-warn">🌐 ${esc(x)}${x === 'GF Web' ? ' → คุณต้น LIVE เว็บ' : ''}</span>`).join(' ')} <span class="muted">— เลือกไว้ให้ในข้อ All Services และ Payment แล้ว</span></p>` : ''}
      <p class="small muted" style="margin:6px 0 0">ข้อที่ Recorder ตรวจแล้วผ่านจะติ๊กให้อัตโนมัติ ข้อที่ไม่ผ่านจะไม่ติ๊ก — แก้ใน NEW แล้วรัน Recorder ใหม่ หรือติ๊กเองได้</p><div class="row runbtns" style="gap:6px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px dashed #BFDBFE">${(() => { const rp = (S.reports || []).find(x => x.run_key && x.run_key === run.run_key) || (S.reports || []).find(x => (x.store_name || '').trim().toLowerCase() === (run.store_name || '').trim().toLowerCase());
      return rp ? `<button class="btn s" data-dl="${rp.id}" title="เปิด Compare Report (PDF) ของการตรวจครั้งนี้">📄 Compare Report (PDF)</button>&nbsp;` : ''; })()}${runChatBtn(run)}&nbsp;${runLinkBtn(run)}&nbsp;${recheckBtn(run)}</div></div>`; })() : '';
  $('#main').innerHTML = `${restList()}${wordingCard()}<div class="two">
  <div class="card"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">Pre-Live System Checklist <small>ตรวจความพร้อมก่อน LIVE · ${PRELIVE.length} ข้อ</small></h2>
    <button class="btn t" id="pl_rec" title="เปิด LFY Recorder ในเครื่องนี้ พร้อมใส่ชื่อร้านให้">🧪 ตรวจด้วย LFY Recorder</button><button class="btn s" id="pl_ref" title="ดึงผลตรวจล่าสุด">🔄 ดึงผลล่าสุด</button><button class="btn s" id="pl_pdf" title="ดู Compare Report (PDF) ของทุกร้าน">📄 Compare Report (PDF)</button></div>
    <p class="small muted" style="margin:4px 0 10px">ใส่ชื่อร้านก่อน แล้วกด 🧪 · Recorder ตรวจเสร็จ ผลจะติ๊กข้อที่ผ่านให้เองในหน้านี้ (ต้องติดตั้ง LFY Recorder บน Mac เครื่องนี้แล้ว)</p>
    <div class="fg"><div style="grid-column:span 2"><label>ชื่อร้าน *</label>${storePick('pl_r', r0 ? r0.name : cur.store_name || '')}</div>
      <div><label>Inspector (ผู้ตรวจ) *</label><select id="pl_i">${memberOpts(cur.inspector, false)}</select></div></div>
    ${runPanel}
    <label>Inspection Notes (หมายเหตุ)</label><textarea id="pl_n">${esc(cur.notes || '')}</textarea>
    <div class="row" style="align-items:center;margin:10px 0"><div style="flex:1"><div class="small muted">Progress: ${reqDone} / ${PL_REQ} ข้อบังคับ (${pct(reqDone / PL_REQ)})</div><div class="bar"><i style="width:${reqDone / PL_REQ * 100}%"></i></div></div>
      <button class="btn s" id="pl_new">New / Reset</button><button class="btn s" id="pl_cp">Copy summary</button><button class="btn" id="pl_draft" title="บันทึกที่ติ๊กไว้ตอนนี้ แล้วกลับมาทำต่อได้ ยังไม่ส่ง follow-up">⏸ บันทึกไว้ก่อน (ทำต่อทีหลัง)</button><button class="btn p" id="pl_sv">✅ Save Audit Record</button></div>
    <div class="cl">${PRELIVE.map((x, i) => `<div class="ci2"><label class="ci"><input type="checkbox" data-pi="${x.n}" ${ck['i' + x.n] ? 'checked' : ''} ${x.all ? 'disabled title="ติ๊กครบทุกช่องย่อยแล้วจะติ๊กให้เอง"' : ''}> <span><b>${i + 1}.</b> ${esc(x.t)}${x.optional ? '' : ' <span class="req">*</span>'}</span></label>
      ${(x.link && content(x.link)) || (x.link2 && content(x.link2)) ? `<div style="margin:4px 0 0 24px">${x.link && content(x.link) ? `<a class="btn s" href="${esc(content(x.link))}" target="_blank" rel="noopener">🔗 เปิด ${esc(x.linkT)}</a> ` : ''}${x.link2 && content(x.link2) ? `<a class="btn s" href="${esc(content(x.link2))}" target="_blank" rel="noopener">📁 เปิด ${esc(x.linkT2)}</a>` : ''}</div>` : ''}
      ${x.opts ? `<div class="chips">${x.opts.map(o => `<label class="chip"><input type="${x.one ? 'radio' : 'checkbox'}" name="po${x.n}" data-po="${x.n}" value="${esc(o)}" ${(ck['o' + x.n] || []).includes(o) ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</div>` : ''}${x.scanDate ? `<div style="margin:4px 0 0 24px">${noticeBox(cur.store_name, r0 && r0.rid, run && run.created_at)}</div>` : ''}${x.scanDate ? `<div class="small" style="margin:4px 0 0 24px;color:#9A3412">${run ? `🧪 Recorder scan ล่าสุดของร้านนี้: <b>${fmtDT(run.created_at)}</b> — ค้นชื่อร้านในกลุ่ม ถ้ามีข้อความ<b>หลังเวลานี้</b> ต้องแก้เมนู/ข้อมูลในระบบใหม่ก่อน` : 'ยังไม่มีผล Recorder ของร้านนี้ — scan ก่อน แล้วเช็กข้อความที่แจ้งหลังวันที่ scan'}${cur.store_name ? ` <button class="btn s" type="button" data-cpy="${esc(cur.store_name)}">📋 คัดลอกชื่อร้านไปค้นหา</button>` : ''}</div>` : ''}${autoBadge(x.n)}</div>`).join('')}</div>
    <p class="small muted">เมื่อติ๊กข้อบังคับครบ และร้านอยู่ใน Tracker ระบบจะเปลี่ยน Migration Status ของร้านเป็น "Ready to Live" ให้อัตโนมัติ</p></div>
  <div class="card"><h2>Saved Pre-Live Audits <small>${(S.prelive || []).length} รายการ</small></h2>
    ${(S.prelive || []).map(p => { const v = p.done / PL_REQ; return `<div class="sv"><div class="pc ${v >= 1 ? 'ok' : ''}">${pct(Math.min(1, v))}</div><div style="flex:1"><b>${esc(p.store_name)}</b>${p.rid ? ` <span class="small muted">${esc(p.rid)}</span>` : ''}
      <div class="small muted">${v >= 1 ? '✓ Completed' : (p.checks || {}).draft ? `⏸ บันทึกไว้ ทำต่อได้ · ${p.done}/${PL_REQ}` : `⏳ Checked ${p.done}/${PL_REQ}`} · ${p.inspector ? 'Inspector: ' + esc(memberName(p.inspector)) : '🤖 LFY Recorder'} · ${fmtDT(p.updated_at)}${(p.checks || {}).auto_run ? ' · <span class="auto ok" style="padding:0 6px">🤖 Recorder</span>' : ''}</div></div><button class="btn s" data-pl="${p.id}">Edit</button></div>`; }).join('') || '<p class="muted">ยังไม่มีรายการ</p>'}</div></div>`;
  const collect = () => {
    const checks = {}; ['auto', 'auto_run', 'auto_at', 'old_system', 'flow', 'draft'].forEach(k => { if (ck[k] !== undefined) checks[k] = ck[k]; });
    document.querySelectorAll('[data-pi]').forEach(x => { if (x.checked) checks['i' + x.dataset.pi] = true; });
    document.querySelectorAll('[data-po]:checked').forEach(x => { const k = 'o' + x.dataset.po; (checks[k] = checks[k] || []).push(x.value); });
    PRELIVE.filter(x => x.all).forEach(x => { const got = checks['o' + x.n] || []; if (x.opts.every(o => got.includes(o))) checks['i' + x.n] = true; else delete checks['i' + x.n]; });
    const rv = $('#pl_r').value.trim(); const r = findRest(rv);
    return { id: cur.id, rid: r ? r.rid : null, store_name: r ? r.name : rv, inspector: $('#pl_i').value, notes: $('#pl_n').value.trim() || null, checks, done: PRELIVE.filter(x => !x.optional && checks['i' + x.n]).length, _r: r };
  };
  document.querySelectorAll('[data-pi],[data-po]').forEach(x => x.onchange = () => { const c = collect(); delete c._r; S.pl = c; render(); });
  $('#pl_new').onclick = () => { S.pl = null; render(); };
  bindWording();
  bindRecheck(); bindRunLink(); bindRunChat();
  document.querySelectorAll('#main [data-dl]').forEach(b => b.onclick = () => openReport(b.dataset.dl));
  $('#pl_pdf').onclick = () => { S.tab = 'audit'; render(); window.scrollTo(0, 0); };
  $('#pl_rec').onclick = () => { const n = $('#pl_r').value.trim(); if (!n) { toast('ใส่ชื่อร้านก่อน (ชื่อเดียวกับที่จะใส่ใน Recorder)', true); $('#pl_r').focus(); return; }
    const c = collect(); delete c._r; S.pl = c; window.open('http://localhost:3210/?shop=' + encodeURIComponent(n), '_blank', 'noopener');
    toast('เปิด LFY Recorder แล้ว · ตรวจเสร็จผลจะขึ้นที่นี่เอง'); };
  $('#pl_ref').onclick = async () => { const n = ($('#pl_r').value || '').trim().toLowerCase(); await loadAll(); const p = n && (S.prelive || []).find(x => x.store_name.trim().toLowerCase() === n); if (p) S.pl = Object.assign({}, p); render(); toast(p ? 'อัปเดตผลล่าสุดแล้ว' : 'โหลดข้อมูลใหม่แล้ว'); };
  $('#pl_cp').onclick = () => { const c = collect(); const t = `Pre-Live Audit: ${c.store_name}\nInspector: ${memberName(c.inspector)}\n` + PRELIVE.map((x, i) => `${c.checks['i' + x.n] ? '✅' : '⬜'} ${i + 1}. ${x.t}${c.checks['o' + x.n] ? ' — ' + c.checks['o' + x.n].join(', ') : ''}`).join('\n') + (c.notes ? `\nNotes: ${c.notes}` : '');
    navigator.clipboard.writeText(t).then(() => toast('คัดลอกแล้ว'), () => toast('คัดลอกไม่ได้', true)); };
  $('#pl_draft').onclick = async () => {
    const c = collect(); delete c._r;
    if (!c.store_name) return toast('กรุณาเลือกร้าน', true);
    const r = await ensureRest(c.store_name); if (!r) return; c.rid = r.rid; c.store_name = r.name;
    const id = c.id; delete c.id; c.updated_at = new Date().toISOString(); c.checks.draft = true;
    const res = id ? await sb.from('prelive').update(c).eq('id', id).select().single() : await sb.from('prelive').insert(c).select().single();
    if (res.error) return toast(res.error.message, true);
    S.pl = Object.assign({}, res.data); toast(`⏸ บันทึกไว้แล้ว (${c.done}/${PL_REQ}) · กลับมาทำต่อได้ที่ Saved Pre-Live Audits → Edit`); await loadAll(); S.pl = Object.assign({}, (S.prelive || []).find(p => p.id === res.data.id) || res.data); render();
  };
  $('#pl_sv').onclick = async () => {
    const c = collect(); delete c._r; delete c.checks.draft;
    if (!c.store_name) return toast('กรุณาใส่ชื่อร้าน', true);
    const r = await ensureRest(c.store_name); if (!r) return; c.rid = r.rid; c.store_name = r.name;
    const id = c.id; delete c.id; c.updated_at = new Date().toISOString();
    const res = id ? await sb.from('prelive').update(c).eq('id', id) : await sb.from('prelive').insert(c);
    if (res.error) return toast(res.error.message, true);
    const miss = PRELIVE.filter(x => !x.optional && !c.checks['i' + x.n]);
    const openB = S.blockers.filter(b => b.rid === r.rid && b.category === 'Pre-Live Incomplete' && b.status !== 'Resolved');
    let msg;
    if (!miss.length) {
      if (!r.mig_status || ['Not Ready', 'On Hold'].includes(r.mig_status)) await sb.from('restaurants').update({ mig_status: 'Ready to Live', blocker: null }).eq('rid', r.rid);
      for (const b of openB) await sb.from('blockers').update({ status: 'Resolved', res_date: C.iso(C.today()), fu_done: b.fu_done || C.iso(C.today()) }).eq('id', b.id);
      msg = `✅ Pre-Live ครบ · ${r.name} = Ready to Live (รอคิว LIVE Process)` + (openB.length ? ' · ปิด follow-up ให้แล้ว' : '');
    } else {
      const txt = 'Pre-Live ยังไม่ครบ ' + miss.length + ' ข้อ: ' + miss.map(x => (PRELIVE.indexOf(x) + 1) + '. ' + x.t.replace(/\s*\(.*$/, '')).join(' · ');
      const due = C.iso(C.addWorkdays(C.today(), 2, C.holidaySet(S.settings)));
      if (openB.length) await sb.from('blockers').update({ description: txt, employee: c.inspector || openB[0].employee }).eq('id', openB[0].id);
      else await sb.from('blockers').insert({ log_date: C.iso(C.today()), rid: r.rid, employee: c.inspector || S.me.code, category: 'Pre-Live Incomplete', party: 'Employee', description: txt, fu_due: due, status: 'Open', review: 'Pending' });
      await sb.from('restaurants').update({ mig_status: 'Not Ready', blocker: txt.slice(0, 300) }).eq('rid', r.rid);
      msg = `⚠️ ยังไม่ครบ ${miss.length} ข้อ → ส่งไป "ปัญหา & Followup" (follow-up) และแจ้ง Google Chat แล้ว`;
    }
    S.pl = null; toast(msg); await loadAll(); render();
  };
  document.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { S.pl = Object.assign({}, S.prelive.find(p => String(p.id) === b.dataset.pl)); render(); window.scrollTo(0, 0); });
}

// ================= LIVE PROCESS FLOW (visual) =================
const P = (body, bar) => `<div class="ph"><div class="ph-notch"></div>${bar ? `<div class="ph-bar">${bar}</div>` : ''}<div class="ph-body">${body}</div></div>`;
const MOCK = {
  call: P(`<div class="mk-call"><div class="mk-av">🏪</div><b>Restaurant</b><div class="small muted">กำลังโทร… 00:42</div>
    <div class="mk-bubble">"สวัสดีค่ะ จาก Local For You โทรตามนัดเพื่อเปิดระบบรับออเดอร์ใหม่ค่ะ"</div>
    <div class="mk-row"><span class="mk-ci">🔇</span><span class="mk-ci">🔊</span><span class="mk-ci r">📞</span></div></div>`),
  store: P(`<div class="mk-store"><div class="mk-app"><img class="mk-appicon" src="img/app-icon.png" alt=""><div><b>PushPrinter Nitro</b><div class="small muted">Local For You</div><div class="small">★★★★★</div></div></div>
    <div class="mk-btn g">Install</div><div class="mk-shots"><i></i><i></i><i></i></div><div class="small muted">ค้นหา "PushPrinter" ใน Play Store / App Store</div></div>`, 'Play Store'),
  pair: P(`<div class="mk-c"><img class="mk-appicon big" src="img/app-icon.png" alt=""><b>Login</b><div class="small muted">Enter pairing code</div>
    <div class="mk-code"><i>4</i><i>8</i><i>2</i><i>9</i><i>1</i><i>6</i></div><div class="mk-btn">Connect</div>
    <div class="small muted">📞 MIG อ่าน code ให้ร้านฟังในสาย</div></div>`, 'PushPrinter Nitro'),
  theme: P(`<div class="mk-list"><div class="mk-h">Settings › Appearance</div><div class="mk-li">Theme<span class="mk-seg"><b>☀️ Light</b><i>🌙 Dark</i></span></div>
    <div class="mk-li">Text size<span class="mk-slider"><i></i></span></div><div class="mk-li muted">Language<span>English</span></div>
    <div class="mk-tip">💡 บอกร้าน: ปรับขนาดตัวหนังสือให้อ่านง่ายได้</div></div>`, 'Settings'),
  audio: P(`<div class="mk-list"><div class="mk-h">Settings › Audio</div>${['Bell', 'Chime ✓', 'Alarm', 'Classic'].map((x, i) => `<div class="mk-li">🔔 ${x}<span class="mk-radio ${i === 1 ? 'on' : ''}"></span></div>`).join('')}
    <div class="mk-tip">💻 ระหว่างนี้ MIG เปิดเว็บร้าน เตรียมส่ง Test order</div></div>`, 'Settings'),
  addp: P(`<div class="mk-list"><div class="mk-h">More › Printers › Add printer</div><div class="mk-li"><b>Template:</b><span>Receipt (LFY)</span></div>
    <div class="mk-two"><div class="mk-opt on">🔵<br>Bluetooth</div><div class="mk-opt">📶<br>Wi-Fi / LAN</div></div>
    <div class="mk-tip">เลือกตามที่ระบบเดิม (Gloria Food) เชื่อมไว้</div></div>`, 'Add printer'),
  scan: P(`<div class="mk-list"><div class="mk-h">Printers found</div><div class="mk-li on">🖨️ EPSON TM-m30<span class="mk-radio on"></span></div><div class="mk-li">🖨️ Star TSP143<span class="mk-radio"></span></div>
    <div class="mk-two"><div class="mk-btn o">🧾 Test</div><div class="mk-btn g">💾 Save printer</div></div><div class="mk-paper">TEST PRINT ✓</div></div>`, 'Add printer'),
  order: P(`<div class="mk-order"><div class="mk-h">New order <span class="mk-badge">TEST</span></div><div class="small">#1001 · Pickup · 2 items</div><div class="small muted">1× Pad Thai · 1× Spring Rolls</div>
    <div class="mk-time"><span>−</span><b>20 min</b><span>+</span></div><div class="mk-btn g">Accept</div><div class="mk-tip">สอนร้าน: กด − / + เพื่อปรับเวลาก่อนรับออเดอร์</div></div>`, 'Orders'),
  booking: P(`<div class="mk-order"><div class="mk-h">New booking <span class="mk-badge">TEST</span></div><div class="small">👥 4 people · Fri 7:00 PM</div><div class="mk-btn g">Confirm</div>
    <div class="mk-two"><div class="mk-opt">⏸️<br>Pause service</div><div class="mk-opt">🧾<br>Order history</div></div><div class="mk-tip">ออเดอร์ที่ Completed แล้ว จะไปอยู่ใน Order history</div></div>`, 'Orders'),
  done: P(`<div class="mk-c"><div class="mk-big">🎉</div><b>LIVE แล้ว!</b><div class="small muted">หน้ารับออเดอร์เปิดค้าง · เครื่องพิมพ์พร้อม</div><div class="mk-btn g">จบสาย</div></div>`),
};
const REAL = { pair: ['img/pair.jpg'], theme: ['img/theme.jpg'], audio: ['img/audio.jpg'], addp: ['img/addp.jpg'], order: ['img/order.jpg', 'img/order2.jpg'], booking: ['img/booking.jpg'], done: ['img/done.jpg'] };
const FLOW = [
  { k: 'call', t: 'ติดต่อร้าน', d: ['โทรหาร้านตามเวลานัด แนะนำตัวและบอกว่าจะเปิดระบบรับออเดอร์ใหม่ด้วยกันในสาย'] },
  { k: 'store', t: 'ให้ร้านดาวน์โหลด PushPrinter Nitro', d: ['ให้ร้านเปิด Play Store / App Store ค้นหา "PushPrinter" แล้วกด Install'], link: 'pushprinter_url', linkT: 'ลิงก์ Play Store' },
  { k: 'pair', t: 'Login ด้วย Pairing Code', d: ['เปิดแอปจะเห็น 2 ปุ่ม ให้ร้านกด "Login by Pairing Code" (ปุ่มล่าง ไม่ใช่ Login by QR)', 'MIG อ่าน code ให้ร้านฟังในสาย ร้านพิมพ์ใส่แล้วกดเข้าสู่ระบบ'] },
  { k: 'theme', t: 'More › Settings › Appearance', d: ['Theme: เลือก "Light"', 'บอกร้านว่าปรับขนาดตัวหนังสือได้ที่ Text size (General / Order headers / Timer / Items) กด Reset เพื่อกลับค่าเดิม'] },
  { k: 'audio', t: 'Settings › Audio', d: ['ให้ร้านลองเลือกเสียงที่ต้องการ กดปุ่ม "Test Order" / "Test Booking" ด้านล่างเพื่อฟังเสียง', 'Voice: เปิด Read out new orders / bookings ได้ ถ้าร้านอยากให้อ่านออกเสียง', '💻 ระหว่างนี้ MIG เปิดเว็บร้าน เตรียมส่ง Test order'] },
  { k: 'addp', t: 'กลับ › More › Printers › ＋', d: ['ร้านตั้งเสียงเสร็จ ให้กดลูกศรกลับ แล้วกด More อีกครั้ง › Printers', 'กด ＋ (มุมขวาบน) เพื่อ Add printer › เลือก printer ตาม template ที่เราสร้างไว้ (เช่น Receipt ESCPOS Image / Kitchen ESCPOS Text)', 'เลือก Bluetooth หรือ Network IP / WiFi ตามที่ระบบ Gloria Food เชื่อมไว้'] },
  { k: 'scan', t: 'เลือกเครื่องปริ้น › Test › Save', d: ['ร้านเลือกเครื่องปริ้นที่ scan แล้วปรากฏ', 'กด Test ให้กระดาษออก แล้วกด Save printer', 'เครื่องที่ Save แล้วจะขึ้นในรายการ Printers'] },
  { k: 'order', t: 'ส่ง Test order', d: ['ให้ร้านออกมาหน้า Orders · MIG ส่ง Test order เข้าไป จะขึ้นหน้า "Order review" สีส้ม', 'สอนร้าน: กด − / + บนปุ่มเขียวเพื่อปรับเวลา แล้วกด "ACCEPT (15) mins – Tap to confirm"', 'ปุ่ม DECLINE ใช้ปฏิเสธออเดอร์ (ระบบจะถามยืนยัน Yes / No) · ปุ่ม PRINT สั่งพิมพ์ซ้ำ'] },
  { k: 'booking', t: 'ส่ง Test booking + Pause service', d: ['ส่ง Test booking ให้ร้านกดรับในแท็บ Bookings', 'แนะนำ Pause Services (ปุ่ม ⏸ มุมขวาบน): เลือก Service · Duration (20 / 30 / 60 นาที / Rest of the Day) · Reason แล้วกด Confirm', 'แนะนำ Order history: ออเดอร์ที่ completed แล้วจะไปอยู่ที่นั่น'] },
  { k: 'done', t: 'จบสาย', d: ['หน้า Orders เปิดค้างไว้ และต้องขึ้น 🟢 "Connected to push server"', 'แถบล่าง: Orders · Bookings · More', 'เครื่องพิมพ์พร้อมขายจริง ✅'] },
];
function tonTasks() {
  const cf = content('cloudflare_url'), gsc = content('gsc_url');
  return `<div class="ton"><div class="spt">🧑‍💻 สิ่งที่คุณต้นต้องทำเพื่อ LIVE web</div><ol>
    <li><b>Cloudflare DNS:</b> ลบ A Record เก่าที่ไม่ใช่ <code>35.238.2.132</code> และ CNAME เก่าออกให้หมด → เพิ่ม A Record <code>www.(domain)</code> → IPv4 <code>35.238.2.132</code> (ตั้งเป็น <b>DNS only</b>) <button class="btn s" data-cp="35.238.2.132">📋 Copy IP</button></li>
    <li><b>Landing page ระบบใหม่:</b> เลือก Custom Domain ใส่ <code>www.(domain)</code> → กด SSL certificate จนขึ้นสีเขียว (Your domain is live) → Save</li>
    <li><b>Google Search Console:</b> เพิ่ม / ตรวจโดเมนร้าน และส่ง sitemap</li></ol>
    <div class="row">${cf ? `<a class="btn s" href="${esc(cf)}" target="_blank" rel="noopener">☁️ Cloudflare</a>` : ''}${gsc ? `<a class="btn s" href="${esc(gsc)}" target="_blank" rel="noopener">🔎 Google Search Console</a>` : ''}</div></div>`;
}
function plStores() { // latest pre-live record per store
  const m = new Map(); (S.prelive || []).forEach(p => { const k = (p.store_name || '').trim().toLowerCase(); if (k && !m.has(k)) m.set(k, p); });
  return [...m.values()].sort((a, b) => a.store_name.localeCompare(b.store_name));
}
// Website rule from Pre-Live item 17 (o10): external site/domain -> follow-up must be done before LIVE can be recorded
const webOpts = p => ((p && p.checks) || {}).o10 || [];
const webExternal = p => { const o = webOpts(p); return o.includes('Add button with other') || o.includes('Domain not with us'); };
const webFu = p => { const r = S.rests.find(x => (x.name || '').trim().toLowerCase() === p.store_name.trim().toLowerCase()) || {};
  return S.blockers.filter(b => b.category === 'Website Button (External)' && (b.rid ? b.rid === r.rid : true) && (b.rid || (b.description || '').includes(p.store_name))); };
function webGate(p) {
  const o = webOpts(p), it = content('monday_it'); const out = [];
  if (webExternal(p)) {
    const fu = webFu(p), open = fu.find(b => b.status !== 'Resolved'), done = fu.find(b => b.status === 'Resolved');
    out.push(`<div class="webgate red">🔴 <b>เว็บ / โดเมนไม่ได้อยู่กับเรา</b> (${esc(o.filter(x => /other|not with us/i.test(x)).join(', '))}) — ต้องให้ร้าน / เจ้าของเว็บติดปุ่ม Online Order & Table Reservation ให้ ·
      ${open ? `<b>มี follow-up ค้างอยู่</b> — ติ๊ก ✓ ที่ "ปัญหา & Followup" เมื่อติดปุ่มเสร็จ แล้วกลับมาบันทึก LIVE ได้ <a href="#" data-gofu="1">ไปที่ follow-up</a>`
        : done ? '✅ follow-up ติดปุ่มเสร็จแล้ว บันทึก LIVE ได้' : 'กด ✅ LIVE สำเร็จ ระบบจะส่ง follow-up ให้ก่อน (ยังบันทึก LIVE ไม่ได้จนกว่าจะติ๊ก ✓ ที่ follow-up)'}</div>`);
  }
  if (o.includes('Add button with us')) out.push(`<div class="webgate yel">🟡 <b>Add button with us</b> — แจ้งร้านเสมอว่า <b>ใช้งานได้วันถัดไป / ภายใน 24 ชม.</b> และแจ้งใน Monday IT board ให้อัปเดตปุ่ม ${it ? `<a class="btn s" href="${esc(it)}" target="_blank" rel="noopener" onclick="window.open(this.href,'itboard','width=1200,height=850');return false;">🔗 เปิด IT board</a>` : ''}</div>`);
  if (o.includes('GF Web') || o.includes('Domain with us')) out.push(`<div class="webgate blu">🔵 <b>${esc(o.filter(x => /GF Web|Domain with us/.test(x)).join(' / '))}</b> — ผ่านได้ แต่ต้อง <b>แจ้งคุณต้นอัปเดตเว็บ</b> (Cloudflare DNS 35.238.2.132 + Custom Domain + SSL)</div>`);
  if (!o.length) out.push('<div class="small muted" style="margin-top:6px">ยังไม่ได้เลือกประเภทเว็บใน Pre-Live ข้อ Website — เลือกก่อนจะได้รู้ว่าต้องทำอะไรต่อ</div>');
  return out.join('');
}
function flowStorePick() {
  const list = flowStoreList(); const sel = S.flowStore || '';
  const p = flowRec();
  const isLiveDone = n => (S.acts || []).some(a => a.kind === 'live' && a.store_name.trim().toLowerCase() === n.trim().toLowerCase());
  return `<div class="ac" id="fpick"><div class="an">F</div><div><b>บันทึกผล LIVE</b> ${flowProg()} <span class="small muted">เลือกได้เฉพาะร้านที่ตรวจด้วย LFY Recorder แล้ว</span>
    ${list.length ? `<div class="row" style="margin-top:8px;align-items:center"><select id="fsel" style="min-width:260px;flex:1;max-width:420px"><option value="">— เลือกชื่อร้าน —</option>
      ${list.map(x => `<option value="${esc(x.name)}" ${rkey(x.name) === rkey(sel) ? 'selected' : ''}>${esc(x.name)}${!x.p ? '' : x.p.done >= PL_REQ ? ' ✓ Pre-Live ครบ' : ` (Pre-Live ${x.p.done}/${PL_REQ})`}${isLiveDone(x.name) ? ' · 🔴 LIVE แล้ว' : ''}</option>`).join('')}</select>
      </div>
      ${p ? webGate(p) : ''}
      ${p ? `<div class="row" style="margin-top:10px"><button class="btn ok big" id="fok">✅ LIVE สำเร็จ</button><button class="btn r big" id="fno">❌ ไม่สำเร็จ / ติดปัญหา</button></div>
        <p class="small muted" style="margin:6px 0 0">✅ สำเร็จ → กรอกฟอร์ม Record LIVE แล้วระบบแจ้งกลุ่ม Google Chat ว่า LIVE สำเร็จ · ❌ ไม่สำเร็จ → ใส่ว่าติดอะไร ระบบส่งไปที่ "ปัญหา & Followup" แจ้ง Google Chat และเตือนทุก 2 วันจนกว่าจะแก้เสร็จ</p>` : ''}
      ${p ? `<div class="small" style="margin-top:6px">${p.done >= PL_REQ ? badge('✓ Pre-Live Checklist ครบ ' + PL_REQ + ' ข้อ', 'good') : badge(`⚠️ Pre-Live ยังไม่ครบ (${p.done}/${PL_REQ})`, 'warn') + ' <a href="#flpl">ไปเช็กต่อ</a>'} · ตรวจโดย ${esc(memberName(p.inspector))} · ${fmtDT(p.updated_at)}${isLiveDone(p.store_name) ? ' · ' + badge('ร้านนี้บันทึก LIVE ไปแล้ว', 'blue') : ''}</div>` : ''}`
    : `<p class="small muted" style="margin:6px 0">ยังไม่มีร้านที่ตรวจด้วย LFY Recorder — ตรวจร้านด้วย Recorder ก่อน แล้วชื่อร้านจะขึ้นที่นี่</p>`}</div></div>`;
}
function bindFlowPick() {
  bindFlowPl(); bindWording();
  if ($('#fsel')) $('#fsel').onchange = async e => { const y = window.scrollY; await pickFlowStore(e.target.value); render(); window.scrollTo(0, y); };
  document.querySelectorAll('[data-gofu]').forEach(a => a.onclick = e => { e.preventDefault(); S.tab = 'blockers'; render(); window.scrollTo(0, 0); });
  if ($('#fok')) $('#fok').onclick = async () => {
    const p = flowRec(); if (!p) return;
    if (webExternal(p)) {
      const fu = webFu(p);
      if (fu.some(b => b.status !== 'Resolved')) return toast('ยังบันทึก LIVE ไม่ได้ — ต้องติ๊ก ✓ follow-up "ติดปุ่มเว็บ" ที่หน้า ปัญหา & Followup ก่อน', true);
      if (!fu.length) {
        if (!confirm(`เว็บ / โดเมนของ ${p.store_name} ไม่ได้อยู่กับเรา\nระบบจะส่ง follow-up ให้ร้าน / เจ้าของเว็บติดปุ่ม Online Order & Table Reservation\nบันทึก LIVE ได้หลังติ๊ก ✓ ที่ follow-up นี้ — ส่งเลยไหม?`)) return;
        const r = await ensureRest(p.store_name); if (!r) return;
        const ins = await sb.from('blockers').insert({ log_date: C.iso(C.today()), rid: r.rid, employee: S.me.code, category: 'Website Button (External)', party: 'Customer',
          description: `${p.store_name}: เว็บ / โดเมนไม่ได้อยู่กับเรา (${webOpts(p).join(', ')}) — ให้ร้าน / เจ้าของเว็บติดปุ่ม Online Order & Table Reservation (ลิงก์ใหม่) แล้วติ๊ก ✓ เพื่อกลับไปบันทึก LIVE`,
          fu_due: C.iso(C.addWorkdays(C.today(), 2, C.holidaySet(S.settings))), status: 'Open', review: 'Pending' });
        if (ins.error) return toast(ins.error.message, true);
        toast('ส่ง follow-up ติดปุ่มเว็บแล้ว · แจ้ง Google Chat แล้ว 💬'); await loadAll(); render(); return;
      }
    }
    if (webOpts(p).some(x => x === 'GF Web' || x === 'Domain with us')) toast('อย่าลืม: แจ้งคุณต้นอัปเดตเว็บ (Cloudflare + Custom Domain)');
    if (p.done < PL_REQ && !confirm(`Pre-Live Checklist ของร้านนี้ยังไม่ครบ (${p.done}/${PL_REQ}) จะบันทึก LIVE ต่อไหม?`)) return;
    const miss = FLOW_KEYS().filter(k => !fT(k)); if (miss.length && !confirm(`ยังไม่ได้ติ๊ก ${miss.length} ข้อในขั้นตอน (1–10, A–E) จะบันทึก LIVE ต่อไหม?`)) return;
    activityModal('live', null, { store_name: p.store_name, rid: p.rid, member_code: S.me.code, checklist: { flow: Object.assign({}, fTicks()), flow_done: FLOW_KEYS().length - miss.length, flow_total: FLOW_KEYS().length, from_prelive: p.id, m486: 'Completed', chk_install: 'Yes', chk_printer: 'Yes', chk_test: 'Yes', chk_booking: 'Yes', setup_app: 'Yes' } });
    const inp = $('#a_r'); if (inp) { inp.disabled = true; inp.classList.add('locked'); }
  };
  if ($('#fno')) $('#fno').onclick = () => {
    const p = flowRec(); if (!p) return;
    openModal(`<h3>❌ LIVE ไม่สำเร็จ · ${esc(p.store_name)}</h3><p class="small muted">ระบบจะบันทึกไว้ที่ "ปัญหา & Followup" แจ้งกลุ่ม Google Chat ทันที และเตือนทุก 2 วันจนกว่าจะติ๊ก ✓ เสร็จ</p>
      <div class="fg"><div><label>ติดปัญหาเรื่องอะไร *</label><select id="nf_c">${opts(L.ISSUE, '', true)}</select></div><div><label>ปัญหามาจากใคร</label><select id="nf_p">${opts(L.PARTY, 'Customer', true)}</select></div>
        <div><label>ต้องตามภายในวันที่</label><input id="nf_d" type="date" value="${C.iso(C.addWorkdays(C.today(), 2, C.holidaySet(S.settings)))}"></div></div>
      <label>ต้อง follow-up อะไรต่อ <span class="muted">(ไม่บังคับ ถ้าไม่ใส่จะใช้ชื่อปัญหาแทน)</span></label><textarea id="nf_t" class="lightph" placeholder="ตัวอย่าง: ร้านไม่มีเครื่องปริ้น รอซื้อใหม่ / ขอนัดใหม่พรุ่งนี้ 10:00"></textarea>
      <div class="actions"><button class="btn" id="cx">ยกเลิก</button><button class="btn r" id="sv">ส่งไป Follow-up</button></div>`);
    $('#cx').onclick = closeModal;
    $('#sv').onclick = async () => {
      const cat = $('#nf_c').value; if (!cat) return toast('กรุณาเลือกว่าติดปัญหาเรื่องอะไร', true); const txt = $('#nf_t').value.trim() || cat;
      $('#sv').disabled = true; const r = await ensureRest(p.store_name); if (!r) { $('#sv').disabled = false; return; }
      const ins = await sb.from('blockers').insert({ log_date: C.iso(C.today()), rid: r.rid, employee: S.me.code, category: cat, party: $('#nf_p').value || null,
        description: 'LIVE ไม่สำเร็จ: ' + txt, fu_due: $('#nf_d').value || null, status: 'Open', review: 'Pending' });
      if (ins.error) { $('#sv').disabled = false; return toast(ins.error.message, true); }
      await sb.from('restaurants').update({ mig_status: 'On Hold', blocker: txt, next_fu: $('#nf_d').value || null }).eq('rid', r.rid);
      closeModal(); toast('ส่งไป Follow-up แล้ว · แจ้ง Google Chat แล้ว 💬'); await loadAll(); render();
    };
  };
}
// ---- per-store tick boxes for steps 1–10 and A–D (saved on the store's Pre-Live record) ----
const OLD_SYS = [
  { k: 'd1', t: 'Setup › Services & opening hours', d: 'ปิดทุก service ของระบบเก่า: Pickup · Delivery · Table reservation · On premise · Scheduled orders', img: 'img/old_services.jpg' },
  { k: 'd2', t: 'PartnerNet › รายชื่อร้าน › กดเปิดร้าน', d: 'กด <b>Cancel</b> ทั้ง 2 อันที่ <b>Sales Optimized Website</b> และ <b>Online Payments</b>', img: 'img/old_partner.jpg' },
  { k: 'd3', t: 'Other (•••) › General › Notifications', d: 'ที่อีเมลร้าน ปิด toggle <b>ทั้งหมด</b> ให้เป็นสีเทา (ไม่ต้องให้ระบบเก่าส่งอีเมลหาร้านอีก)', img: 'img/old_notif.jpg' },
  { k: 'd4', t: 'Setup › Taking orders › Alert call', d: 'ลบ <b>เบอร์โทร</b> ออกจากช่อง Phone number แล้วกด Next / Save (ระบบเก่าจะได้ไม่โทรหาร้าน)', img: 'img/old_alert.jpg' }];
const FLOW_KEYS = () => [...FLOW.map(s => s.k), 'a1', 'a2', 'b1', 'b2', 'c1', ...OLD_SYS.map(x => x.k), 'e1', 'e5', 'e2', 'e3', 'e4'];
const flowRec = () => S.flowStore ? plStores().find(x => rkey(x.store_name) === rkey(S.flowStore)) : null;
/* stores to pick in LIVE Process Flow: checked by LFY Recorder or already have a Pre-Live record */
function flowStoreList() {
  const m = new Map(); plStores().forEach(p => m.set(rkey(p.store_name), { name: p.store_name, p }));
  pickRests().filter(x => x.rec).forEach(x => { const k = rkey(x.r.name); if (!m.has(k)) m.set(k, { name: x.r.name, p: null }); });
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
}
/* make sure the store has a Pre-Live record (ticks are saved on it) */
async function ensurePl(name) {
  if (!name || plStores().some(x => rkey(x.store_name) === rkey(name))) return true;
  const r = findRest(name);
  const res = await sb.from('prelive').insert({ store_name: r ? r.name : name, rid: r ? r.rid : null, inspector: S.me.code, checks: {}, done: 0, updated_at: new Date().toISOString() }).select().single();
  if (res.error) { toast('สร้างรายการ Pre-Live ไม่ได้: ' + res.error.message, true); return false; }
  S.prelive = [res.data, ...(S.prelive || [])]; return true;
}
async function pickFlowStore(name) {
  const r = name && findRest(name); S.flowStore = r ? r.name : name; S.fTk = null;
  if (name) await ensurePl(S.flowStore);
}
async function goFlow(name) {
  await pickFlowStore(name); S.tab = 'flow'; render();
  setTimeout(() => { const el = $('#flpl'); if (el) el.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0); }, 450);
}
const fTicks = () => { const p = flowRec(); return (S.fTk && S.fTk.store === S.flowStore) ? S.fTk.v : ((p && p.checks && p.checks.flow) || {}); };
const fT = k => !!fTicks()[k];
function tk(k, label, mini) { if (S.noTk) return ''; const on = !!flowRec(); return `<label class="tk ${mini ? 'mini' : ''} ${fT(k) ? 'on' : ''}" ${on ? '' : 'title="เลือกร้านที่กำลัง LIVE ด้านบนก่อน"'}><input type="checkbox" data-tk="${k}" ${fT(k) ? 'checked' : ''} ${on ? '' : 'disabled'}><span>${label}</span></label>`; }
function flowProg() { if (!flowRec()) return ''; const all = FLOW_KEYS(), n = all.filter(fT).length; return badge(`ติ๊กแล้ว ${n}/${all.length}`, n === all.length ? 'good' : 'warn'); }
function flowTop() {
  const list = flowStoreList(); const sel = S.flowStore || '';
  return `<div class="flowtop"><span>🏪 กำลัง LIVE ร้าน:</span><select id="fsel2"><option value="">— เลือกชื่อร้าน (ที่ตรวจ Recorder แล้ว) —</option>${list.map(x => `<option value="${esc(x.name)}" ${rkey(x.name) === rkey(sel) ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
    ${flowRec() ? `<span id="fprog">${flowProg()}</span><button class="btn s" id="tkall">✓ ติ๊กทั้งหมด</button>` : '<span class="small" style="color:#CBD5E1">เลือกร้านก่อน แล้วติ๊กแต่ละขั้นได้ ระบบเก็บไว้กับร้านนั้น</span>'}</div>`;
}
const flyerPost = () => content('flyer_post').replace('{domain}', S.flyDom || '-----------domain name-----------').replace('{discount}', S.flyPct || '____');
function webHint() {
  const p = flowRec(); const w = ((p && p.checks && p.checks.old_system) || {}).o10 || [];
  if (!p) return '';
  if (w.includes('GF Web')) return badge('🤖 Recorder: เว็บเดิมเป็น Gloria Food (Sales Optimized Website) → แจ้งคุณต้น LIVE เว็บ', 'warn');
  if (w.includes('Add button with other')) return badge('🤖 Recorder: เว็บของเจ้าอื่น มีปุ่ม GF → แจ้ง Monday IT / เจ้าของเว็บเปลี่ยนปุ่ม', 'blue');
  return '<span class="small muted">(Recorder V18.30 จะบอกให้เองว่าเว็บเดิมเป็นแบบไหน)</span>';
}
function afterA() {
  return `      <div class="ac"><div class="an">A</div><div><b>ส่ง How-to ให้ร้าน</b><div class="tks">${tk('a1', 'ส่ง How-to จาก <b>response.io</b> ที่เกี่ยวข้องกับร้านแล้ว')}${afTools('a1', true)}</div>
        <div class="gmailbox"><div><div class="spt">✉️ ส่งอีเมล "New System Grand Opening" ผ่าน Gmail Layout <a class="btn s" href="https://mail.google.com/mail/u/0/#inbox?compose=new" target="_blank" rel="noopener">✉️ เปิด Gmail (Compose)</a></div><ol>
          <li>เปิด Gmail กด <b>Compose</b> ใส่อีเมลร้านที่ <b>Recipients</b> และใส่ <b>Subject</b></li>
          <li>กดปุ่ม <b>Layouts</b> (ไอคอนกรอบสี่เหลี่ยม แถบล่างข้างปุ่มปฏิทิน) → แท็บ <b>My layouts</b> → เลือก <b>New System Grand Opening</b> → กด <b>Edit layout</b></li>
          <li>แก้ข้อมูลล็อกอินหลังบ้านให้เป็นของร้านนี้: <b>Username</b> = อีเมลร้าน · <b>Password</b> = รหัสของร้าน (ช่องที่ไฮไลต์เหลืองในรูป)</li>
          <li>เช็กชื่อผู้ส่งท้ายอีเมล (Best regards, ชื่อเรา) → กด <b>Insert</b> → <b>Send</b></li></ol>
          ${tk('a2', 'ส่งอีเมล Grand Opening แล้ว (แก้ Username / Password เป็นของร้านนี้แล้ว)')}</div>
          <div class="gmailpics"><img src="img/gmail_layout.jpg" class="real" data-zoom="img/gmail_layout.jpg" alt="Gmail Layouts"><img src="img/gmail_edit.jpg" class="real" data-zoom="img/gmail_edit.jpg" alt="Edit layout"></div></div>
        <details class="small" style="margin-top:8px"><summary>ข้อความสำเร็จรูป (ใช้เมื่อส่งทางแชต / ไม่ได้ใช้ Gmail)</summary>
        <div class="row" style="margin-top:6px"><button class="btn p s" id="cpmsg">📋 Copy ข้อความแจ้งร้าน</button>${isMgr() ? '<button class="btn s" id="edmsg">แก้ไขข้อความ</button>' : ''}</div>
        <pre class="msg">${esc(content('howto_msg'))}</pre></details></div></div>`;
}
function afterD() {
  return `      <div class="ac"><div class="an">D</div><div><b>อัปเดต 486 Monday</b> ${content('monday_486') ? `<a class="btn s" href="${esc(content('monday_486'))}" target="_blank" rel="noopener">🔗 เปิด 486 board</a>` : ''}
        <div class="split"><div class="sp ok"><div class="spt">✅ เรียบร้อยทุกอย่าง</div><ul><li>เปลี่ยน Status เป็น <b>Completed</b></li></ul><div class="webex"><div class="small muted">ตัวอย่าง 486: กลุ่ม MIG Complete</div><img src="img/ex_486_complete.jpg" alt="ตัวอย่าง 486: กลุ่ม MIG Complete" data-zoom="img/ex_486_complete.jpg" class="real"></div></div>
          <div class="sp q"><div class="spt">⏳ ยังไม่เรียบร้อย</div><ul><li>คงสถานะ <b>Back to queue to go live</b></li><li>ตอนกด Record LIVE ให้ใส่ <b>"ต้องตามเรื่องอะไร"</b></li><li>ระบบแจ้งเตือนเข้า <b>Google Chat</b> ให้เอง และขึ้นในกล่อง "ต้องตามงานต่อ" หน้า Dashboard จนกว่าจะกดเสร็จ</li></ul><div class="webex"><div class="small muted">ตัวอย่าง 486: กลุ่ม MIG QUEUE to LIVE</div><img src="img/ex_486_queue.jpg" alt="ตัวอย่าง 486: กลุ่ม MIG QUEUE to LIVE" data-zoom="img/ex_486_queue.jpg" class="real"></div></div></div>
        <div class="tks">${tk('c1', 'อัปเดต 486 Monday แล้ว (Completed หรือ Back to queue to go live)')}</div></div></div>`;
}
function afterIT() {
  const it = content('monday_it');
  return `<div class="sp it"><div class="spt">🛠️ เว็บ Template สร้างโดย IT</div><ul><li>บอกร้าน: <b>พร้อมใช้พรุ่งนี้ (ภายใน 24 ชม.)</b></li><li>แจ้งใน Monday IT board ให้อัปเดตปุ่ม <b>Online Order</b> และ <b>Table Reservation</b></li></ul>
            <div class="ton"><div class="spt">📝 ขั้นตอนแจ้ง IT ใน Monday</div><ol>
              <li>เปิด <b>Monday IT board</b> → หา<b>การ์ด Project</b> ที่เป็นชื่อร้านนี้</li>
              <li>เปิดการ์ด Project → กด <b>Create sub item</b></li>
              <li>เขียน request ข้างใน: ให้เปลี่ยนปุ่ม <b>Online Order</b> และ <b>Table Reservation</b> เป็นลิงก์ระบบใหม่ (แนบลิงก์ร้านไปด้วย)</li>
              <li><b>Project owner</b> = ใส่ชื่อ / หน้าเราเอง</li>
              <li><b>Due date</b> = ใส่วันและเวลาที่ต้องการให้เสร็จ</li></ol>
              <div class="row">${it ? `<a class="btn s" href="${esc(it)}" target="_blank" rel="noopener">🔗 Monday IT board</a>` : ''}<button class="btn s" data-cp="Please update the Online Order and Table Reservation buttons on this restaurant's website to the new ordering system links.">📋 Copy ข้อความ request</button></div></div><div class="webex"><div class="small muted">ตัวอย่างหน้าตาเว็บ Template โดย IT</div><img src="img/web_it_example.jpg" alt="ตัวอย่างเว็บ Template โดย IT" data-zoom="img/web_it_example.jpg" class="real"></div>`;
}
function flyerBlock() {
  const u = content('flyer_url');
  return `<div class="ac" id="flyers"><div class="an">B</div><div><b>Create & Send Flyers</b> <span class="small muted">ทำใบปลิวใหม่ให้ตรงกับระบบสั่งอาหารใหม่ แล้วส่งให้ร้าน</span>
    <div class="flygrid">
      <div class="flyc"><div class="spt">1️⃣ สร้างใบปลิว + Dine-in QR Code</div><p class="small" style="margin:4px 0 8px">เปิดเครื่องมือสร้าง Flyers ใส่ข้อมูลร้าน / โดเมน / ส่วนลด แล้วดาวน์โหลดรูปใบปลิว</p>
        ${u ? `<a class="btn p s" href="${esc(u)}" target="_blank" rel="noopener">🎨 เปิด Create Flyers</a>` : ''}${content('flyers_folder_url') ? ` <a class="btn s" href="${esc(content('flyers_folder_url'))}" target="_blank" rel="noopener">📁 Keeping Flyers</a>` : ''}${content('qr_folder_url') ? ` <a class="btn s" href="${esc(content('qr_folder_url'))}" target="_blank" rel="noopener">📁 Keeping QR Code</a>` : ''}${tk('e1', 'สร้างใบปลิวของร้านนี้แล้ว')}${tk('e5', 'สร้าง Dine-in QR Code ของร้านแล้ว')}</div>
      <div class="flyc"><div class="spt">2️⃣ ส่งให้ร้านทาง respond.io chat</div><p class="small" style="margin:4px 0 8px">แนบรูปใบปลิว + ส่งข้อความนี้ (ไทย + อังกฤษ)</p>
        <div class="row"><button class="btn p s" data-cpt="flyer_chat">📋 Copy ข้อความแชต</button>${isMgr() ? '<button class="btn s" data-edt="flyer_chat">แก้ไขข้อความ</button>' : ''}</div>
        <details class="small"><summary>ดูข้อความ</summary><pre class="msg">${esc(content('flyer_chat'))}</pre></details>${tk('e2', 'ส่งใบปลิว + ข้อความให้ร้านทาง respond.io แล้ว')}<div class="webex inbox"><div class="small muted">ตัวอย่างข้อความ + ใบปลิวใน respond.io</div><img src="img/ex_respond_chat.jpg" alt="ตัวอย่างข้อความ + ใบปลิวใน respond.io" data-zoom="img/ex_respond_chat.jpg" class="real"></div></div>
      <div class="flyc"><div class="spt">3️⃣ ข้อความโพสต์ Flyers (Facebook)</div>
        <div class="row" style="margin:4px 0"><input id="fly_dom" placeholder="โดเมน เช่น www.hommalibangkok.com.au" value="${esc(S.flyDom || '')}" style="flex:2;min-width:180px"><input id="fly_pct" placeholder="% ส่วนลด" value="${esc(S.flyPct || '')}" style="width:100px"></div>
        <div class="row"><button class="btn p s" id="fly_cp">📋 Copy ข้อความโพสต์</button>${isMgr() ? '<button class="btn s" data-edt="flyer_post">แก้ไขข้อความ</button>' : ''}</div>
        <pre class="msg" id="fly_prev">${esc(flyerPost())}</pre>${tk('e3', 'เตรียมข้อความโพสต์ (ใส่โดเมน + % ส่วนลด) แล้ว')}</div>
      <div class="flyc"><div class="spt">4️⃣ เก็บใน Customer File ของร้าน</div><p class="small" style="margin:4px 0 8px">อัปโหลดรูปใบปลิว + Dine-in QR Code (และข้อความโพสต์) เข้า <b>Customer File</b> ของร้านนี้ ให้ทีมหาเจอทีหลัง</p>
        ${content('customer_file_url') ? `<a class="btn s" href="${esc(content('customer_file_url'))}" target="_blank" rel="noopener">📁 เปิด Customer File</a>` : ''}${content('flyers_folder_url') ? ` <a class="btn s" href="${esc(content('flyers_folder_url'))}" target="_blank" rel="noopener">📁 Keeping Flyers</a>` : ''}${content('qr_folder_url') ? ` <a class="btn s" href="${esc(content('qr_folder_url'))}" target="_blank" rel="noopener">📁 Keeping QR Code</a>` : ''}${isMgr() ? ' <button class="btn s" id="cf_set">⚙️ ตั้งลิงก์ Customer File</button>' : ''}${tk('e4', 'เก็บใบปลิว + Dine-in QR Code ใน Customer File ของร้านแล้ว')}<div class="webex inbox"><div class="small muted">ตัวอย่าง: Customer Files › ชื่อร้าน › Dine-in by MIG</div><img src="img/ex_customer_file.jpg" alt="ตัวอย่าง: Customer Files › ชื่อร้าน › Dine-in by MIG" data-zoom="img/ex_customer_file.jpg" class="real"></div></div>
    </div><div class="exrow"><div class="exi"><div class="small muted">ตัวอย่างใบปลิว (ข้อ 1)</div><img src="img/ex_flyer.jpg" alt="ตัวอย่างใบปลิว" data-zoom="img/ex_flyer.jpg" class="real"></div>
      <div class="exi"><div class="small muted">ตัวอย่าง Dine-in QR Code ติดโต๊ะ (ข้อ 1)</div><img src="img/ex_dinein_qr.jpg" alt="ตัวอย่าง Dine-in QR Code" data-zoom="img/ex_dinein_qr.jpg" class="real"></div></div></div></div>`;
}
function bindFlyers() {
  if ($('#cf_set')) $('#cf_set').onclick = async () => { const v = prompt('ลิงก์โฟลเดอร์ Customer File (Google Drive):', content('customer_file_url')); if (v === null) return;
    await save(sb.from('content').upsert({ key: 'customer_file_url', body: v.trim() }, { onConflict: 'key' }), 'บันทึกลิงก์แล้ว'); };
  const upd = () => { S.flyDom = $('#fly_dom').value.trim(); S.flyPct = $('#fly_pct').value.trim().replace('%', ''); $('#fly_prev').textContent = flyerPost(); };
  if ($('#fly_dom')) { $('#fly_dom').oninput = upd; $('#fly_pct').oninput = upd; }
  if ($('#fly_cp')) $('#fly_cp').onclick = () => { upd(); navigator.clipboard.writeText(flyerPost()).then(() => toast('คัดลอกข้อความโพสต์แล้ว')); };
  document.querySelectorAll('[data-cpt]').forEach(b => b.onclick = () => navigator.clipboard.writeText(content(b.dataset.cpt)).then(() => toast('คัดลอกข้อความแล้ว')));
  document.querySelectorAll('[data-edt]').forEach(b => b.onclick = () => { const k = b.dataset.edt;
    openModal(`<h3>แก้ไขข้อความ</h3>${k === 'flyer_post' ? '<p class="small muted">ใช้ {domain} และ {discount} เป็นช่องที่ระบบเติมให้</p>' : ''}<textarea id="hm" style="min-height:380px">${esc(content(k))}</textarea><div class="actions"><button class="btn" id="cx">ยกเลิก</button><button class="btn p" id="sv">Save</button></div>`);
    $('#cx').onclick = closeModal; $('#sv').onclick = async () => { const v = $('#hm').value; closeModal(); await save(sb.from('content').update({ body: v }).eq('key', k), 'บันทึกข้อความแล้ว'); }; });
}
function oldSysBlock() {
  return `<div class="ac" id="oldsys"><div class="an">E</div><div><b>ปิดระบบร้านเก่า (Gloria Food / PartnerNet)</b> <span class="small">🔗 หลังบ้านเก่า:${oldLinks()}</span> <span class="small muted">ทำหลัง LIVE สำเร็จ ให้ร้านไม่ได้รับออเดอร์จากระบบเก่าซ้ำ</span>
    <div class="oldgrid">${OLD_SYS.map((x, i) => `<div class="oldst"><div><div class="small muted">D${i + 1}</div><b>${esc(x.t)}</b><p class="small" style="margin:4px 0 8px">${x.d}</p>${afTools(x.k, true)}${tk(x.k, 'ทำแล้ว')}</div>
      <img src="${x.img}" alt="${esc(x.t)}" data-zoom="${x.img}" class="real"></div>`).join('')}</div></div></div>`;
}
let tkTimer;
function bindTicks() {
  const pick = async e => { const y = window.scrollY; await pickFlowStore(e.target.value); render(); window.scrollTo(0, y); };
  if ($('#fsel2')) $('#fsel2').onchange = pick;
  const saveTicks = () => { clearTimeout(tkTimer); const p = flowRec(); if (!p) return; const v = Object.assign({}, fTicks());
    tkTimer = setTimeout(async () => { const ck = Object.assign({}, p.checks || {}, { flow: v }); const { error } = await sb.from('prelive').update({ checks: ck }).eq('id', p.id); if (error) toast(error.message, true); else p.checks = ck; }, 600); };
  const apply = () => { document.querySelectorAll('[data-tk]').forEach(c => { c.checked = fT(c.dataset.tk); c.closest('.tk').classList.toggle('on', c.checked); });
    FLOW.forEach((s, i) => { const el = $('#st' + i); if (el) { el.classList.toggle('tkd', fT(s.k)); el.querySelector('.fnum').textContent = fT(s.k) ? '✓' : i + 1; } });
    if ($('#fprog')) $('#fprog').innerHTML = flowProg(); const h = document.querySelector('#fpick .badge'); if (h) h.outerHTML = flowProg(); };
  document.querySelectorAll('[data-tk]').forEach(c => c.onchange = () => { const v = Object.assign({}, fTicks()); v[c.dataset.tk] = c.checked; S.fTk = { store: S.flowStore, v }; apply(); saveTicks(); });
  if ($('#tkall')) $('#tkall').onclick = () => { const v = {}; FLOW_KEYS().forEach(k => v[k] = true); S.fTk = { store: S.flowStore, v }; apply(); saveTicks(); };
}
function flowImgs() { try { return JSON.parse(content('flow_images') || '{}'); } catch { return {}; } }
function flowVideoCard(fv, url) {
  const ch = fv.chapters || []; const mm = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const firstA = (ch.find(c => c[1] === 'a') || [0])[0];
  const list = (kind) => ch.filter(c => c[1] === kind).map(c => `<button class="fvch" data-fvt="${c[0]}"><b>${mm(c[0])}</b> ${esc(c[2])}</button>`).join('');
  return `<div class="card fvcard"><div class="row" style="align-items:center;gap:8px"><h3 style="margin:0;flex:1">🎬 ดูวิดีโอตัวอย่าง: สร้างร้าน + ตรวจด้วย Recorder <small class="muted">${esc(fv.title || '')}</small></h3>
    <span class="fvtag m">🛠 MANUAL BUILD 0:00–${mm(firstA)}</span><span class="fvtag a">🤖 AUDIT ${mm(firstA)}–จบ</span></div>
    <div class="fvwrap"><video id="fvvid" controls preload="metadata" playsinline src="${url}"></video>
    <div class="fvlist"><div class="fvh m">🛠 Manual build — สร้างร้านเอง</div>${list('m')}<div class="fvh a">🤖 Audit — LFY Recorder ตรวจ + แก้</div>${list('a')}</div></div>
    <div class="small muted">กดหัวข้อทางขวาเพื่อข้ามไปช่วงนั้น · ข้อมูลลูกค้าในหน้า Stripe / รายการออเดอร์ถูกเบลอแล้ว · สำหรับทีมภายในเท่านั้น</div></div>`;
}
async function viewFlow() {
  const imgs = flowImgs(); const paths = Object.values(imgs).filter(Boolean);
  let urls = {};
  if (paths.length) { const { data } = await sb.storage.from('tools').createSignedUrls(paths, 3600); (data || []).forEach(x => { if (x.signedUrl) urls[x.path] = x.signedUrl; }); }
  const it = content('monday_it');
  let fv = null; try { fv = JSON.parse(content('live_flow_video') || 'null'); } catch { fv = null; }
  let fvUrl = '';
  if (fv && fv.path) { const { data } = await sb.storage.from('tools').createSignedUrl(fv.path, 3600 * 6); fvUrl = (data && data.signedUrl) || ''; }
  $('#main').innerHTML = `${wordingCard()}${fvUrl ? flowVideoCard(fv, fvUrl) : ''}<div class="card flowhead"><div class="row" style="align-items:center"><div style="flex:1"><div class="small" style="font-weight:700;letter-spacing:.06em;color:#FCA5A5">ON-CALL CLIENT ONBOARDING</div>
      <h2 style="margin:2px 0;color:#fff;font-size:20px"><img src="img/app-icon.png" alt="" style="width:30px;height:30px;vertical-align:middle;margin-right:6px">LIVE PROJECT FLOW <small style="color:#CBD5E1">ขั้นตอนพาร้านเปิดระบบขณะอยู่ในสาย</small></h2>
      <div style="color:#E2E8F0">🚀 เป้าหมายจบสาย: <b>หน้ารับออเดอร์เปิดค้าง + เครื่องปริ้น Test print สำเร็จ + รับ Test order ได้</b></div></div>
      <button class="btn r" data-new="live">🔴 Record LIVE</button></div>
    <div class="fsteps"><a href="#flpl" class="fchip a">✅ Pre-Live Check</a>${FLOW.map((s, i) => `<a href="#st${i}" class="fchip">${i + 1}. ${esc(s.t)}</a>`).join('')}<a href="#after" class="fchip a">A. How-to</a><a href="#flyers" class="fchip a">B. Flyers</a><a href="#after" class="fchip a">C–D เว็บ / 486</a><a href="#oldsys" class="fchip a">E. ปิดระบบร้านเก่า</a><a href="#fpick" class="fchip a">F. บันทึก LIVE</a><a href="#feedback" class="fchip a">G. Feedback & Tools</a></div>
    ${flowTop()}</div>
  ${quickCard()}
  ${flowSaved()}
  ${flowRec() ? `<div class="card" id="flpl">${livePlSection(flowRec().store_name)}
    <label style="margin-top:10px">📝 Inspection Notes (หมายเหตุ) <span class="small muted">บันทึกเองเมื่อพิมพ์เสร็จ</span></label><textarea id="flnote" placeholder="เช่น ร้านขอเปลี่ยนราคา 2 เมนู รอยืนยัน">${esc(flowRec().notes || '')}</textarea></div>` : ''}
  <div class="flowpairs">${[0, 2, 4, 6, 8].map(st => { const pair = FLOW.slice(st, st + 2);
    const pic = (s) => { const p = imgs[s.k]; const up = p && urls[p]; const list = up ? [up] : (REAL[s.k] || []); return { list, up }; };
    return `<div class="card fpair"><div class="fsubs">${pair.map((s, x) => { const i = st + x; const { list, up } = pic(s); const u = list[0];
      return `<div class="fsub ${fT(s.k) ? 'tkd' : ''}" id="st${i}"><div class="fnum">${fT(s.k) ? '✓' : i + 1}</div><div class="fbody">
        <div class="fhead"><h3>${esc(s.t)}</h3>${tk(s.k, 'ทำแล้ว', true)}</div><ul>${s.d.map(y => `<li>${esc(y)}</li>`).join('')}</ul>
        ${s.link && content(s.link) ? `<a class="btn s" href="${esc(content(s.link))}" target="_blank" rel="noopener">🔗 ${esc(s.linkT)}</a> <button class="btn s" data-cp="${esc(content(s.link))}">📋 Copy ลิงก์ส่งให้ร้าน</button>` : ''}
        ${isMgr() ? `<div style="margin-top:6px"><label class="btn s" style="margin:0;cursor:pointer">📷 ${u ? 'เปลี่ยนรูป' : 'ใส่รูปจริง'} (${i + 1})<input type="file" accept="image/*" data-img="${s.k}" style="display:none"></label>${up ? ` <button class="btn s" data-imgdel="${s.k}">ใช้รูปเดิม</button>` : ''}</div>` : ''}</div></div>`; }).join('')}</div>
      <div class="fpics">${pair.map((s, x) => { const { list } = pic(s); return `<div class="fpic"><div class="fpicn">${st + x + 1}</div>${list.length ? list.map((y, j) => `<img src="${esc(y)}" alt="${esc(s.t)}" class="real ${j ? 'extra' : ''}" data-zoom="${esc(y)}">`).join('') : MOCK[s.k]}</div>`; }).join('')}</div></div>`; }).join('')}</div>
  <div class="card" id="after"><h2>📨 หลังวางสาย (MIG ต้องทำทุกร้าน)</h2>
    <div class="after">
      ${afterA()}
      ${flyerBlock()}
      <div class="ac"><div class="an">C</div><div><b>เว็บไซต์ร้านเป็นแบบไหน?</b> ${webHint()}
        <div class="split"><div class="sp cw"><div class="spt">🌐 เว็บ CW</div><ul><li>แจ้ง <b>คุณต้น</b> ทุกครั้งเพื่อ LIVE website</li><li>บอกร้าน: <b>ใช้ระบบใหม่ได้ทันที</b></li></ul>${tonTasks()}<div class="webex"><div class="small muted">ตัวอย่างหน้าตาเว็บ CW</div><img src="img/web_cw_example.jpg" alt="ตัวอย่างเว็บ CW" data-zoom="img/web_cw_example.jpg" class="real"></div></div>
          ${afterIT()}</div></div>
        <div class="tks">${tk('b1', 'แจ้งคุณต้น (เว็บ CW) หรือแจ้ง Monday IT board (เว็บ IT) แล้ว')}${tk('b2', 'บอกร้านแล้วว่าใช้ระบบใหม่ได้เมื่อไหร่ (ทันที / ภายใน 24 ชม.)')}</div></div></div>
      ${afterD()}
      ${oldSysBlock()}
      ${flowStorePick()}
    </div></div>`;
  bindActButtons(); bindFlowPick(); bindTicks(); bindFlyers();
  const fw = document.createElement('div'); fw.className = 'card fbwrap'; fw.id = 'feedback';
  fw.innerHTML = '<div class="row" style="align-items:center;gap:12px"><div class="an">G</div><div><b style="font-size:16px">Feedback & Tools</b> <span class="small muted">ข้อเสนอแนะจากร้าน (Online Order) และเครื่องมือที่ทีมอยากได้ — เจอระหว่าง LIVE ก็บันทึกที่นี่</span></div></div><div id="fbbox"></div>';
  $('#after').after(fw); viewFeedback();
  if (S.scrollFb) { S.scrollFb = false; fw.scrollIntoView(); }
  $('#cpmsg').onclick = () => navigator.clipboard.writeText(content('howto_msg')).then(() => toast('คัดลอกข้อความแล้ว — วางในอีเมล / แชตส่งร้านได้เลย'));
  if ($('#edmsg')) $('#edmsg').onclick = () => { openModal(`<h3>ข้อความแจ้งร้านหลัง LIVE</h3><textarea id="hm" style="min-height:420px">${esc(content('howto_msg'))}</textarea><div class="actions"><button class="btn" id="cx">ยกเลิก</button><button class="btn p" id="sv">Save</button></div>`);
    $('#cx').onclick = closeModal; $('#sv').onclick = async () => { const v = $('#hm').value; closeModal(); await save(sb.from('content').update({ body: v }).eq('key', 'howto_msg'), 'บันทึกข้อความแล้ว'); }; };
  document.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => navigator.clipboard.writeText(b.dataset.cp).then(() => toast('คัดลอกลิงก์แล้ว')));
  document.querySelectorAll('[data-zoom]').forEach(im => im.onclick = () => openModal(`<img src="${esc(im.dataset.zoom)}" style="width:100%;border-radius:10px"><div class="actions"><button class="btn" onclick="document.getElementById('modal').click()">ปิด</button></div>`));
  document.querySelectorAll('[data-img]').forEach(inp => inp.onchange = async e => {
    const f = e.target.files[0]; if (!f) return; const k = inp.dataset.img;
    const path = `flow/${k}-${Date.now()}.${(f.name.split('.').pop() || 'png').toLowerCase()}`;
    const up = await sb.storage.from('tools').upload(path, f, { contentType: f.type || 'image/png' }); if (up.error) return toast(up.error.message, true);
    const m = flowImgs(); const old = m[k]; m[k] = path;
    await save(sb.from('content').update({ body: JSON.stringify(m) }).eq('key', 'flow_images'), 'ใส่รูปแล้ว');
    if (old) sb.storage.from('tools').remove([old]);
  });
  document.querySelectorAll('[data-imgdel]').forEach(b => b.onclick = async () => {
    const m = flowImgs(); const old = m[b.dataset.imgdel]; delete m[b.dataset.imgdel];
    await save(sb.from('content').update({ body: JSON.stringify(m) }).eq('key', 'flow_images'), 'กลับไปใช้ภาพตัวอย่าง'); if (old) sb.storage.from('tools').remove([old]);
  });
}

// --- Team Performance ---
function viewPerf() {
  /* Team Performance = team overview + Weekly KPI + Individual KPI (per person) in one place */
  const sub = S.perfSub || 'team';
  if (sub === 'weekly') viewWeekly(); else if (sub === 'indiv') viewIndiv(); else viewPerfTeam();
  const bar = `<div class="card perfsub"><div class="row" style="gap:6px">${[['team', '👥 ภาพรวมทีม'], ['weekly', '📅 Weekly KPI'], ['indiv', '👤 Individual KPI (แยกคน)']].map(([k, t]) => `<button class="btn s ${sub === k ? 'p' : ''}" data-psub="${k}">${t}</button>`).join('')}</div></div>`;
  $('#main').insertAdjacentHTML('afterbegin', bar);
  document.querySelectorAll('[data-psub]').forEach(b => b.onclick = () => { S.perfSub = b.dataset.psub; render(); });
}
function viewPerfTeam() {
  /* period: day / week (Mon–Sun) / month / all — with ‹ › to move back and forward */
  const P = S.perfP = S.perfP || { mode: 'month', at: C.iso(C.today()) };
  const at = C.parseD(P.at) || C.today(); const D = (y, m, d) => new Date(y, m, d);
  let a = null, b = null, label = 'ทั้งหมด (All time)';
  if (P.mode === 'day') { a = b = D(at.getFullYear(), at.getMonth(), at.getDate()); label = at.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  if (P.mode === 'week') { const dow = (at.getDay() + 6) % 7; a = D(at.getFullYear(), at.getMonth(), at.getDate() - dow); b = D(a.getFullYear(), a.getMonth(), a.getDate() + 6);
    label = `${a.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${b.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`; }
  if (P.mode === 'month') { a = D(at.getFullYear(), at.getMonth(), 1); b = D(at.getFullYear(), at.getMonth() + 1, 0); label = at.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }); }
  const A = a && C.iso(a), B = b && C.iso(b);
  const inP = d => !A || (!!d && String(d).slice(0, 10) >= A && String(d).slice(0, 10) <= B);
  S.perfRange = { A, B, label };
  const isNow = !A || (C.iso(C.today()) >= A && C.iso(C.today()) <= B);
  const nowWord = { day: 'วันนี้', week: 'สัปดาห์นี้', month: 'เดือนนี้' }[P.mode];
  $('#main').innerHTML = `<div class="card perfbar"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><h2 style="flex:1;margin:0;min-width:220px">Team Performance <small>จากนัดหมายและ LIVE ที่บันทึก</small></h2>
    <div class="seg">${[['day', 'วัน'], ['week', 'สัปดาห์'], ['month', 'เดือน'], ['all', 'ทั้งหมด']].map(([k, t]) => `<button class="btn s ${P.mode === k ? 'p' : ''}" data-pm="${k}">${t}</button>`).join('')}</div>
    ${A ? `<div class="row" style="gap:4px;align-items:center"><button class="btn s" data-pstep="-1" title="ก่อนหน้า">‹</button><b style="min-width:150px;text-align:center">${esc(label)}${isNow ? ` <span class="small muted">(${nowWord})</span>` : ''}</b><button class="btn s" data-pstep="1" title="ถัดไป">›</button>
      ${isNow ? '' : `<button class="btn s" data-pstep="0">${nowWord}</button>`}<input type="${P.mode === 'month' ? 'month' : 'date'}" id="pat" value="${P.mode === 'month' ? P.at.slice(0, 7) : P.at}" style="width:auto" title="เลือกวันที่"></div>` : ''}</div></div>
  <div class="mgrid">${S.members.filter(m => m.active).map(m => { const t = dailyT(m);
    const ap = (S.acts || []).filter(a => a.kind === 'appointment' && a.member_code === m.code && inP(apptDay(a)));
    const lv = (S.acts || []).filter(a => a.kind === 'live' && a.member_code === m.code && inP(a.act_date)).length;
    const n = s => ap.filter(a => a.status === s).length;
    const done = ap.filter(a => a.status !== 'Scheduled' && a.status !== 'Rescheduled' && a.status !== 'Cancelled').length;
    const pl = (S.prelive || []).filter(p => p.inspector === m.code && inP(p.updated_at));
    /* 🤝 covered: LIVE jobs done on a day another LIVE-queue member was on day off */
    const qm = S.members.filter(x => x.active && !x.is_manager && !x.is_team && x.code !== m.code).map(x => x.code);
    const offD = new Set((S.dayoff || []).filter(o => qm.includes(o.member_code)).map(o => String(o.d).slice(0, 10)));
    const today = C.iso(C.today());
    const jobs = (S.acts || []).filter(a => a.kind === 'appointment' && a.live_agent === m.code && a.status !== 'Cancelled' && a.status !== 'Scheduled' && a.status !== 'Rescheduled').map(a => String(apptDay(a) || '').slice(0, 10))
      .concat((S.acts || []).filter(a => a.kind === 'live' && a.member_code === m.code && !(a.checklist && a.checklist.from_appt)).map(a => String(a.act_date || '').slice(0, 10)))
      .filter(d => d && d <= today && inP(d));
    const cov = jobs.filter(d => offD.has(d)).length;
    const k = (l, v, s) => `<div class="kpi"><div class="l">${l}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
    return `<div class="card"><h2>${esc(m.name)}${m.is_manager ? ' ⭐' : ''} <small>${esc(m.role)} · Daily: LIVE ${t.live} • นัด ${t.appt}</small></h2><div class="grid g3">
      ${k('🔴 LIVE', lv, 'ร้านที่เปิดแล้ว')}${k('📅 นัดทั้งหมด', ap.length, `รอ ${n('Scheduled') + n('Rescheduled')}`)}${k('❌ No-show', n('No-show'), done ? 'อัตรา ' + pct(n('No-show') / done) : '')}
      ${k('⚠️ ติดปัญหา', n('Problem'), 'LIVE ไม่ได้')}${k('✅ Pre-Live', pl.length, `ครบ 100%: ${pl.filter(p => p.done >= PL_REQ).length}`)}${k('🤝 ดู LIVE แทนเพื่อน', cov, 'งานในวันที่เพื่อนในคิวหยุด')}</div></div>`; }).join('')}</div><div id="hof"></div>`;
  document.querySelectorAll('[data-pm]').forEach(x => x.onclick = () => { P.mode = x.dataset.pm; render(); });
  document.querySelectorAll('[data-pstep]').forEach(x => x.onclick = () => { const st = +x.dataset.pstep;
    if (!st) P.at = C.iso(C.today()); else { const t = C.parseD(P.at) || C.today();
      P.at = C.iso(P.mode === 'day' ? D(t.getFullYear(), t.getMonth(), t.getDate() + st) : P.mode === 'week' ? D(t.getFullYear(), t.getMonth(), t.getDate() + 7 * st) : D(t.getFullYear(), t.getMonth() + st, 1)); }
    render(); });
  if ($('#pat')) $('#pat').onchange = e => { const v = e.target.value; if (!v) return; P.at = v.length === 7 ? v + '-01' : v; render(); };
  loadHof();
  const box = document.createElement('div'); box.id = 'dailybox'; $('#main').appendChild(box); viewDaily();
  const hb = document.createElement('div'); hb.id = 'callhist'; $('#main').appendChild(hb); loadCallHist();
}
/* 📜 Full call log history (all time, loaded on demand) */
async function loadCallHist() {
  const hb = $('#callhist'); if (!hb) return;
  if (!S.callHist || Date.now() - (S.callHistAt || 0) > 60000) {
    hb.innerHTML = '<div class="card muted">กำลังโหลดประวัติการโทร…</div>';
    const { data, error } = await sb.from('call_log').select('*').order('call_date', { ascending: false }).order('created_at', { ascending: false }).limit(5000);
    if (error) { hb.innerHTML = `<div class="card">${esc(error.message)}</div>`; return; }
    S.callHist = data; S.callHistAt = Date.now();
  }
  drawCallHist();
}
function drawCallHist() {
  const hb = $('#callhist'); if (!hb) return;
  const f = S.chF || {}; const q = (f.q || '').toLowerCase(); const R = S.perfRange || {}; const mo = R.A ? R.label : '';
  const list = S.callHist.filter(c => (!R.A || ((c.call_date || '') >= R.A && (c.call_date || '') <= R.B)) && (!f.who || c.member_code === f.who) && (!f.res || c.result === f.res) && (!q || (c.store_name || '').toLowerCase().includes(q)));
  const shown = S.chAll ? list : list.slice(0, 200);
  const who = [...new Set(S.callHist.map(c => c.member_code))];
  const cnt = k => list.filter(c => c.result === k).length;
  hb.innerHTML = `<div class="card"><div class="row" style="align-items:flex-end;gap:10px"><h2 style="flex:1;margin:0">📜 ประวัติการโทรทั้งหมด <small>${mo ? esc(mo) : 'All time'} (ตามช่วงเวลาที่เลือกด้านบน) · ${list.length} สาย · ได้นัด ${cnt('Appointment')} · ไม่รับสาย ${cnt('Not pickup')} · โทรกลับ ${cnt('Call back')} · ปฏิเสธ ${cnt('Declined')}</small></h2>
      <div><label>คน</label><select id="chw"><option value="">ทุกคน</option>${who.map(c => `<option value="${esc(c)}" ${c === f.who ? 'selected' : ''}>${esc(memberName(c))}</option>`).join('')}</select></div>
      <div><label>ผล</label><select id="chr"><option value="">ทั้งหมด</option>${Object.entries(RESULTS).map(([k, v]) => `<option value="${esc(k)}" ${k === f.res ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></div>
      <div><label>ค้นหาร้าน</label><input id="chq" value="${esc(f.q || '')}" placeholder="ชื่อร้าน"></div>
      <button class="btn s" id="chcsv">Export CSV</button></div>
    <div class="tw" style="margin-top:10px;max-height:520px"><table><thead><tr><th>วันที่</th><th>เวลาที่ลง</th><th>โดย</th><th>ร้าน</th><th>ผล</th><th>ผู้ติดต่อ / เบอร์</th><th>หมายเหตุ</th></tr></thead><tbody>
    ${shown.map(c => `<tr><td class="small" style="white-space:nowrap">${fd(c.call_date)}</td><td class="small" style="white-space:nowrap">${logT(c)}</td><td>${esc(memberName(c.member_code))}</td><td><b>${esc(c.store_name || '')}</b></td>
      <td>${esc(RESULTS[c.result] || c.result || '')}${c.result === 'Appointment' && c.appt_at ? `<div class="small muted">${esc(dualTime(c.appt_at, c.tz))}</div>` : ''}</td>
      <td class="small">${esc([c.contact, c.phone].filter(Boolean).join(' · '))}</td><td class="small">${esc(c.notes || '')}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">ยังไม่มีบันทึกการโทร</td></tr>'}</tbody></table></div>
    ${list.length > shown.length ? `<div class="actions"><button class="btn s" id="chall">แสดงทั้งหมด (${list.length})</button></div>` : ''}</div>`;
  const set = (k, v) => { S.chF = Object.assign({}, S.chF, { [k]: v }); drawCallHist(); };
  $('#chw').onchange = e => set('who', e.target.value); $('#chr').onchange = e => set('res', e.target.value); $('#chq').onchange = e => set('q', e.target.value);
  if ($('#chall')) $('#chall').onclick = () => { S.chAll = true; drawCallHist(); };
  $('#chcsv').onclick = () => download(`call-log-${mo || 'all'}.csv`, toCsv([['Date', 'Logged at', 'By', 'Store', 'Result', 'Appointment', 'Contact', 'Phone', 'Notes']].concat(list.map(c => [c.call_date, logT(c), memberName(c.member_code), c.store_name, RESULTS[c.result] || c.result, c.appt_at ? dualTime(c.appt_at, c.tz) : '', c.contact, c.phone, c.notes]))));
}

// --- Google Calendar (Manager) ---
function gcalScript(secret) {
  return `// L4U Migration Tracker → Google Calendar
const SECRET = '${secret}';
const MINUTES = 45;           // ความยาวนัด (นาที)
const REMIND = [30, 10];      // เตือนก่อนนัด (นาที)
const APP = 'https://l4u-migration-kpi.vercel.app/';

// กด ▶ Run ที่ฟังก์ชันนี้ครั้งแรก เพื่ออนุญาตให้เข้าปฏิทิน
function authorize() { CalendarApp.getDefaultCalendar(); Logger.log('OK - authorized'); }

function doPost(e) {
  const d = JSON.parse(e.postData.contents || '{}');
  if (d.secret !== SECRET) return out({ ok: false, error: 'bad secret' });
  const cal = CalendarApp.getDefaultCalendar();
  const props = PropertiesService.getScriptProperties();
  if (d.action === 'test') {
    const s = new Date(Date.now() + 5 * 60000);
    const ev = cal.createEvent('✅ L4U Migration Tracker เชื่อม Google Calendar แล้ว', s, new Date(s.getTime() + 15 * 60000), { description: APP });
    ev.removeAllReminders(); ev.addPopupReminder(1);
    return out({ ok: true });
  }
  const key = 'a' + d.id;
  const id = props.getProperty(key);
  let ev = null;
  if (id) { try { ev = cal.getEventById(id); } catch (err) { ev = null; } }
  if (d.action === 'delete') { if (ev) ev.deleteEvent(); props.deleteProperty(key); return out({ ok: true }); }
  const icon = { 'Scheduled': '📅', 'Rescheduled': '🔁', 'No-show': '❌', 'Problem': '⚠️', 'LIVE Completed': '✅', 'Cancelled': '🚫' }[d.status] || '📅';
  const title = icon + ' ' + d.store + ' – นัด Migration (' + d.member + ')' + (d.status === 'No-show' ? ' · NO-SHOW' : d.status === 'Problem' ? ' · ติดปัญหา' : '');
  const desc = ['ร้าน: ' + d.store, 'ผู้ดูแล: ' + d.member, 'สถานะ: ' + d.status, d.contact ? 'ติดต่อ: ' + d.contact : '',
    d.issue ? 'ปัญหา: ' + d.issue : '', d.notes ? 'หมายเหตุ: ' + d.notes : ''].filter(function (x) { return x; }).join('\\n') + '\\n\\nเปิดในระบบ: ' + APP;
  const start = new Date(d.start), end = new Date(start.getTime() + MINUTES * 60000);
  if (!ev) { ev = cal.createEvent(title, start, end, { description: desc }); props.setProperty(key, ev.getId()); }
  else { ev.setTitle(title); ev.setTime(start, end); ev.setDescription(desc); }
  ev.removeAllReminders();
  if (d.status === 'Scheduled' || d.status === 'Rescheduled') REMIND.forEach(function (m) { ev.addPopupReminder(m); });
  const color = { 'No-show': CalendarApp.EventColor.RED, 'Problem': CalendarApp.EventColor.ORANGE, 'LIVE Completed': CalendarApp.EventColor.GREEN, 'Cancelled': CalendarApp.EventColor.GRAY }[d.status];
  if (color) ev.setColor(color); else ev.setColor(CalendarApp.EventColor.BLUE);
  return out({ ok: true });
}
function doGet() { return out({ ok: true, app: 'L4U calendar bridge' }); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }`;
}
async function viewGcal() {
  $('#main').innerHTML = '<div class="card muted">กำลังโหลด…</div>';
  const { data, error } = await sb.rpc('gcal_get');
  if (error) { $('#main').innerHTML = `<div class="card">${esc(error.message)}</div>`; return; }
  const g = data || {}; const code = gcalScript(g.secret || '');
  $('#main').innerHTML = `<div class="card"><h2>📆 เชื่อมนัดหมายเข้า Google Calendar ของคุณ <small>ทุกนัดที่ทีมลง จะขึ้นในปฏิทินของคุณพร้อมเตือน 30 และ 10 นาทีก่อนนัด</small></h2>
    <div>${g.url ? badge('✓ เชื่อมแล้ว', 'good') + ` <span class="small muted">${fmtDT(g.updated_at)}</span>` : badge('ยังไม่ได้เชื่อม', 'warn')}</div>
    <ol class="steps">
      <li>เปิด <a href="https://accounts.google.com/AccountChooser?Email=${encodeURIComponent(S.session.user.email)}&continue=${encodeURIComponent('https://script.google.com/home/projects/create')}" target="_blank" rel="noopener"><b>script.google.com → New project</b></a> (เปิดด้วยบัญชี <b>${esc(S.session.user.email)}</b> ให้อัตโนมัติ — ถ้าขึ้น "You need access" อย่ากด Request access ให้กดลิงก์นี้ใหม่)</li>
      <li>ลบโค้ดเดิมในหน้าจอออกทั้งหมด แล้วกดปุ่ม <b>Copy script</b> ด้านล่าง → วางลงไป → กด 💾 Save (ตั้งชื่อโปรเจกต์ว่า L4U Calendar)</li>
      <li>ที่แถบด้านบน (ข้างปุ่ม Debug) ต้องเป็นชื่อ <b>authorize</b> แล้วกด <b>▶ Run</b> (ถ้าขึ้น doPost ให้กดลูกศร ▾ เปลี่ยนเป็น authorize — ถ้า Run doPost จะขึ้น error postData ซึ่งไม่เป็นไร) → <b>Review permissions</b> → เลือกบัญชี → <b>Advanced</b> → <b>Go to L4U Calendar (unsafe)</b> → <b>Allow</b> (เป็นโค้ดของคุณเอง ปลอดภัย)</li>
      <li>กด <b>Deploy</b> (มุมขวาบน) → <b>New deployment</b> → รูปเฟือง ⚙️ → เลือก <b>Web app</b></li>
      <li>ตั้งค่า: <b>Execute as: Me</b> และ <b>Who has access: Anyone</b> → กด <b>Deploy</b></li>
      <li>คัดลอก <b>Web app URL</b> (ขึ้นต้นด้วย https://script.google.com/macros/s/…) มาวางในช่องด้านล่าง แล้วกด <b>Save</b></li>
      <li>กด <b>ส่งนัดทดสอบ</b> — ภายใน 1 นาทีจะมีนัด "✅ L4U Migration Tracker เชื่อม Google Calendar แล้ว" ขึ้นในปฏิทิน (ลบทิ้งได้)</li></ol>
    <div class="row"><button class="btn p" id="gcp">📋 Copy script</button><button class="btn s" id="gsh">ดูโค้ด</button></div>
    <pre id="gcode" class="code" style="display:none">${esc(code)}</pre>
    <div class="row" style="margin-top:14px"><div style="flex:1;min-width:280px"><label>Web app URL</label><input id="gurl" value="${esc(g.url || '')}" placeholder="https://script.google.com/macros/s/.../exec"></div>
      <button class="btn p" id="gsv">Save</button><button class="btn t" id="gts" ${g.url ? '' : 'disabled'}>ส่งนัดทดสอบ</button>${g.url ? '<button class="btn s" id="gof">ยกเลิกการเชื่อม</button>' : ''}</div>
    <p class="small muted" data-x="1">โค้ดมีรหัสลับเฉพาะของคุณ — อย่าส่งต่อให้คนอื่น · นัดที่เปลี่ยนสถานะ (No-show / ติดปัญหา / LIVE แล้ว / เลื่อนนัด) จะอัปเดตในปฏิทินให้เอง · ลบนัดในระบบ = ลบในปฏิทินด้วย · นัดที่ลงไว้ก่อนเชื่อม จะเข้าปฏิทินเมื่อมีการแก้ไขนัดนั้น</p></div>
  <div class="card"><h2>💬 แจ้งเตือนเข้า Google Chat <small>ร้านที่ LIVE แล้วแต่ยัง Back to queue to go live / ต้องตามงานต่อ</small></h2>
    <div>${g.chat_url ? badge('✓ เชื่อมแล้ว', 'good') : badge('ยังไม่ได้เชื่อม', 'warn')}</div>
    <p class="small">ระบบจะส่งข้อความเข้า Space ใน Google Chat: (1) ทันทีที่มีคนบันทึก LIVE แบบ "Back to queue to go live" พร้อมเรื่องที่ต้องตาม (2) เมื่อกด "ตามเสร็จแล้ว" (3) สรุปร้านที่ยังค้าง ทุกวันจันทร์–ศุกร์ 07:30 น.</p>
    <ol class="steps">
      <li>เปิด <a href="https://chat.google.com/" target="_blank" rel="noopener"><b>Google Chat</b></a> แล้วเลือก Space ของทีม (หรือสร้าง Space ใหม่ เช่น "L4U Migration")</li>
      <li>คลิกชื่อ Space ด้านบน ▾ → <b>Apps & integrations</b></li>
      <li>เลือก <b>Webhooks</b> → <b>Add webhooks</b> → ตั้งชื่อ <b>L4U Migration Tracker</b> → <b>Save</b></li>
      <li>กดไอคอน ⋮ ข้าง webhook ที่สร้าง → <b>Copy link</b> (ขึ้นต้นด้วย https://chat.googleapis.com/…)</li>
      <li>วางในช่องด้านล่าง → <b>Save</b> → กด <b>ส่งข้อความทดสอบ</b></li></ol>
    <p class="small muted">ถ้าไม่เห็นเมนู Webhooks แปลว่า Admin ของ Google Workspace ปิดไว้ ต้องให้ Admin เปิดให้ก่อน</p>
    <div class="row"><div style="flex:1;min-width:280px"><label>Google Chat webhook URL</label><input id="curl" value="${esc(g.chat_url || '')}" placeholder="https://chat.googleapis.com/v1/spaces/.../messages?key=..."></div>
      <button class="btn p" id="csv">Save</button><button class="btn t" id="cts" ${g.chat_url ? '' : 'disabled'}>ส่งข้อความทดสอบ</button></div></div>`;
  $('#csv').onclick = async () => { const { error } = await sb.rpc('gchat_set_url', { p_url: $('#curl').value.trim() }); if (error) return toast(error.message, true); toast('บันทึกแล้ว'); viewGcal(); };
  $('#cts').onclick = async () => { const { error } = await sb.rpc('gchat_test'); if (error) return toast(error.message, true); toast('ส่งข้อความทดสอบแล้ว — ดูใน Google Chat'); };
  $('#gcp').onclick = () => navigator.clipboard.writeText(code).then(() => toast('คัดลอกโค้ดแล้ว — ไปวางใน script.google.com'), () => { $('#gcode').style.display = 'block'; toast('คัดลอกอัตโนมัติไม่ได้ — เลือกโค้ดด้านล่างแล้วกด Cmd+C', true); });
  $('#gsh').onclick = () => { const e = $('#gcode'); e.style.display = e.style.display === 'none' ? 'block' : 'none'; };
  $('#gsv').onclick = async () => { const { error } = await sb.rpc('gcal_set_url', { p_url: $('#gurl').value.trim() }); if (error) return toast(error.message, true); toast('บันทึกแล้ว'); viewGcal(); };
  if ($('#gof')) $('#gof').onclick = async () => { if (!confirm('ยกเลิกการส่งนัดเข้า Google Calendar?')) return; await sb.rpc('gcal_set_url', { p_url: '' }); viewGcal(); };
  if ($('#gts')) $('#gts').onclick = async () => { const { error } = await sb.rpc('gcal_test'); if (error) return toast(error.message, true); toast('ส่งนัดทดสอบแล้ว — ดูในปฏิทินภายใน 1 นาที'); };
  $('#main').insertAdjacentHTML('afterbegin', '<div id="mondaybox"></div>'); mondayCard();
}

// --- Audit Reports (PDF archive) ---
/* 🌱 Monthly anonymous Team Health Check (posted to chat every 25th; answers have no name attached) */
const HQ = [['q1', '😊', 'เดือนนี้โดยรวมรู้สึกยังไงกับงาน', 'แย่มาก', 'ดีมาก', 'ตัวเอง / สุขภาพใจ'], ['q2', '🔋', 'ระดับพลังงานตอนนี้', 'หมดแรง', 'มีไฟ'],
  ['q3', '⚖️', 'ปริมาณงานพอดีไหม', 'หนักเกินไปมาก', 'พอดี'], ['q4', '🏠', 'แยกเวลางานกับเวลาส่วนตัวได้ดี (WFH)', 'ไม่ได้เลย', 'ได้ดีมาก'],
  ['q5', '🤝', 'ทีมช่วยเหลือกันเวลามีปัญหา', 'ไม่เลย', 'มากที่สุด', 'ในทีม'], ['q6', '💬', 'กล้าพูด กล้าถาม หรือบอกว่าพลาดได้โดยไม่กลัว', 'ไม่เลย', 'มากที่สุด'],
  ['q7', '🎯', 'รู้ชัดว่าเป้าหมายและงานสำคัญของเดือนนี้คืออะไร', 'ไม่ชัดเลย', 'ชัดมาก'],
  ['q8', '🔗', 'ประสานงานกับทีมอื่น (Sales / Marketing / Support / IT) ราบรื่น ได้ข้อมูลทันเวลา', 'ไม่เลย', 'มากที่สุด', 'ระหว่างทีม']];
const HT = [['q9', '🌟', 'เดือนนี้อยากขอบคุณใคร หรือเรื่องอะไรที่ทำได้ดี'], ['q10', '🚧', 'อะไรที่ทำให้ทำงานยาก หรือติดขัดอยู่'], ['q11', '💡', 'ถ้าเปลี่ยนได้ 1 อย่างเดือนหน้า อยากเปลี่ยนอะไร'], ['q12', '💬', 'อยากบอกอะไร / คอมเม้นเพิ่มเติม']];
async function viewHealth() {
  const main = $('#main'); main.innerHTML = '<div class="card"><p class="muted">กำลังโหลด…</p></div>';
  const [{ data: st, error }, { data: g }] = await Promise.all([sb.rpc('health_status'), sb.rpc('health_goal_get')]);
  if (error || !st) { main.innerHTML = '<div class="card">โหลดไม่ได้</div>'; return; }
  const mon = p => new Date(p + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const gc = (g && g.cur) || {}, pv = g && g.prev, done = !!st.done;
  const ta = (n, v, ph, r = 2) => `<textarea name="${n}" rows="${r}" maxlength="2000" placeholder="${esc(ph)}">${esc(v || '')}</textarea>`;
  const help0 = String(gc.how || '').split('\n🙌 ช่วย: ')[1] || '';
  const scores = HQ.map(([k, e, t, lo, hi, sec]) => `${sec ? `<div class="hsec">${sec}</div>` : ''}<div class="hq"><div class="hqt">${e} ${esc(t)}</div>
      <div class="hsc">${[1, 2, 3, 4, 5].map(v => `<label><input type="radio" name="${k}" value="${v}" required><span>${v}</span></label>`).join('')}</div><div class="hlab"><span>1 = ${esc(lo)}</span><span>5 = ${esc(hi)}</span></div></div>`).join('');
  const goal = g ? `<div class="hpart">🎯 เป้าหมายส่วนตัว — ${esc(mon(g.period))}</div>
    <div class="hlock hnamed">👤 <b>ส่วนนี้ระบุชื่อ</b> — Manager เห็นเป้าหมายของแต่ละคน เพื่อช่วยสนับสนุนและติดตามด้วยกัน · ตั้งเดือนละ 1 เรื่อง แก้ได้ทั้งเดือน</div>
    ${pv ? `<div class="hq"><div class="hqt">↩️ เป้าเดือนที่แล้ว (${esc(mon(pv.period))}) ทำได้แค่ไหน</div><div class="htx">“${esc(pv.goal)}”${pv.area ? ` <span class="small muted">· ${esc(pv.area)}</span>` : ''}</div>
        <div class="hsc">${[1, 2, 3, 4, 5].map(v => `<label><input type="radio" name="pp" value="${v}" ${gc.prev_progress === v ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div>
        <div class="hlab"><span>1 = ยังไม่ได้เริ่ม</span><span>5 = ทำได้ครบ</span></div>${ta('pn', gc.prev_note, 'ได้เรียนรู้อะไร / อะไรทำให้ทำไม่ได้')}</div>` : ''}
    <div class="hq"><div class="hqt">📍 อยากพัฒนาเรื่องไหน</div><select name="area"><option value="">— เลือก —</option>${HG_AREAS.map(a => `<option ${gc.area === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></div>
    <div class="hq"><div class="hqt">🎯 จะทำอะไรให้ดีขึ้นกว่าเดิม</div>${ta('goal', gc.goal, 'เช่น เมนูที่ทำผ่าน Recorder ครั้งแรกได้ 90% ขึ้นไป')}</div>
    <div class="hq"><div class="hqt">🙌 อยากให้หัวหน้าหรือทีมช่วยอะไร (ไม่บังคับ)</div>${ta('help', help0, 'เช่น อยากได้เวลาฝึก 1 ชม./สัปดาห์')}</div>
    ${gc.updated_at ? `<div class="small muted">บันทึกเป้าหมายล่าสุด ${fd(String(gc.updated_at).slice(0, 10))}</div>` : ''}` : '';
  main.innerHTML = `<div class="card hcard"><h2>🌱 Team Health Check — ${esc(mon(st.period))} <small>ตอบเดือนละครั้ง · 2–3 นาที · ตอบแล้ว ${st.answered}/${st.team} คน</small></h2>
    <form id="hform">
    ${done ? '<div class="hthanks">💚 ขอบคุณที่ตอบแบบสอบถามแล้วสำหรับเดือนนี้ — เจอกันใหม่วันที่ 25 เดือนหน้า · เป้าหมายส่วนตัวด้านล่างยังแก้ได้</div>'
      : `<div class="hpart">📝 แบบสอบถาม</div><div class="hlock">🔒 <b>ไม่ระบุชื่อ</b> — ระบบไม่เก็บว่าใครตอบอะไร Manager (Aom) เห็นแค่ค่าเฉลี่ยของทีม และข้อความแบบสลับลำดับ</div>${scores}`}
    ${goal}
    ${done ? '' : `<div class="hpart">💬 อยากบอกอะไร / คอมเม้นเพิ่มเติม <span class="small muted" style="font-weight:400">(ไม่บังคับ · ไม่ระบุชื่อ)</span></div>
      <div class="hq">${ta('note', '', 'เขียนได้ทุกเรื่อง — เรื่องงาน เรื่องทีม ขอบคุณใคร สิ่งที่ติดขัด หรือข้อเสนอแนะ', 4)}</div>
      <div class="hq"><label class="htalk"><input type="checkbox" name="talk"><span>🙋 อยากคุยตัวต่อตัวกับหัวหน้า <span class="small muted">(ข้อนี้หัวหน้าจะเห็นชื่อ — คำตอบแบบสอบถามยังไม่ระบุชื่อ)</span></span></label></div>`}
    <button class="btn p" type="submit" style="width:100%;margin-top:8px">${done ? (gc.goal ? '💾 บันทึกการแก้ไขเป้าหมาย' : '💾 บันทึกเป้าหมาย') : '📨 ส่งคำตอบ'}</button></form></div>`;
  const f = $('#hform'); f.onsubmit = async e => { e.preventDefault(); const fdt = new FormData(f); const b = f.querySelector('button[type=submit]');
    const hasGoal = g && (fdt.get('area') || String(fdt.get('goal') || '').trim() || String(fdt.get('help') || '').trim() || fdt.get('pp') || String(fdt.get('pn') || '').trim());
    if (done && !hasGoal) return toast('ใส่เป้าหมายก่อนบันทึก', true);
    b.disabled = true;
    if (hasGoal) { const help = String(fdt.get('help') || '').trim();
      const { error: e2 } = await sb.rpc('health_goal_save', { p_area: fdt.get('area') || '', p_goal: fdt.get('goal') || '', p_how: help ? '\n🙌 ช่วย: ' + help : '', p_measure: '',
        p_prev_progress: fdt.get('pp') ? +fdt.get('pp') : null, p_prev_note: fdt.get('pn') || '' });
      if (e2) { b.disabled = false; return toast('บันทึกเป้าหมายไม่ได้: ' + e2.message, true); } }
    if (!done) { const sc = {}; HQ.forEach(([k]) => sc[k] = +fdt.get(k));
      const { error: e1 } = await sb.rpc('health_submit', { p_scores: sc, p_texts: { q12: fdt.get('note') || '' }, p_talk: !!fdt.get('talk') });
      if (e1) { b.disabled = false; return toast('ส่งแบบสอบถามไม่ได้: ' + e1.message, true); } }
    toast(done ? 'บันทึกเป้าหมายแล้ว 🎯' : 'ส่งแล้ว ขอบคุณมาก 💚'); viewHealth(); };
}
/* ⏳ Hour Bank — overtime goes in, team uses it to leave early. Every row stays (audit); Manager can cancel with a reason */
const hbHM = m => { m = Math.round(+m || 0); const neg = m < 0; m = Math.abs(m); const h = Math.floor(m / 60), mm = m % 60; return (neg ? '−' : '') + (h ? `${h} ชม.` : '') + (h && mm ? ' ' : '') + (mm || !h ? `${mm} นาที` : ''); };
const HB_ST = { pending: ['⏳ รออนุมัติ', 'hbp'], approved: ['✅', 'hba'], rejected: ['✖ ไม่อนุมัติ', 'hbr'], void: ['🚫 ยกเลิก', 'hbv'] };
const HB_TY = { OT: 'OT — ทำงานเกินเวลา', Holiday: 'วันหยุด — ประชุม/ทำงาน', Use: 'ใช้ชั่วโมง (ออกเร็ว)' };
const HB_EARN = [['🔴 LIVE เลยเวลา', 'OT'], ['🤝 ดู LIVE แทนเพื่อน', 'OT'], ['📞 โทรตามร้านเลยเวลา', 'OT'], ['👥 ประชุมนอกเวลา', 'OT'], ['🗓️ ทำงานวันหยุด', 'Holiday'], ['✏️ อื่นๆ', 'OT']];
const HB_USE = ['🏃 ออกเร็ว', '🌅 เข้าสาย', '🏥 ไปหาหมอ', '🏠 ธุระส่วนตัว'];
const HB_MIN = [15, 30, 60, 90, 120, 180, 240, 480];
async function viewHbank() {
  /* ⏳ Hour Bank — tap-tap: pick what → which day → how long → why → one button. Every row stays (audit); Manager can cancel with a reason */
  const main = $('#main'); if (!main.querySelector('.hbq')) main.innerHTML = '<div class="card"><p class="muted">กำลังโหลด…</p></div>';
  const { data: rows, error } = await sb.from('hour_bank').select('*').order('created_at', { ascending: false }).limit(1000);
  if (error) { main.innerHTML = `<div class="card">โหลดไม่ได้ ${esc(error.message)}</div>`; return; }
  const mgr = !!(S.me && S.me.is_manager), me = S.me && S.me.code;
  const people = S.members.filter(m => m.active !== false && !m.is_team);
  const bal = c => { let e = 0, u = 0, p = 0; rows.filter(r => r.member_code === c).forEach(r => { if (r.status === 'approved') { if (r.kind === 'earn') e += r.minutes; else u += r.minutes; } if (r.status === 'pending') p += r.minutes; }); return { e, u, b: e - u, p }; };
  const my = bal(me); S.hbF = S.hbF || '';
  const today = C.iso(C.today()), yday = C.iso(new Date(C.today().getTime() - C.DAY));
  const Q = S.hq = S.hq || { mode: 'earn', d: today, m: 0, why: '', note: '', who: [] };
  const pend = rows.filter(r => r.status === 'pending');
  const log = rows.filter(r => !S.hbF || r.member_code === S.hbF).slice(0, 300);
  const chip = (attr, val, on, label, dis) => `<button type="button" class="hbc${on ? ' on' : ''}" ${attr}="${esc(String(val))}" ${dis ? 'disabled' : ''}>${label}</button>`;
  const minLbl = m => m === 480 ? 'ทั้งวัน (8 ชม.)' : hbHM(m);
  const draw = () => {
    const use = Q.mode === 'use', add = Q.mode === 'add';
    const reasons = use ? HB_USE : HB_EARN.map(x => x[0]);
    const other = !use && Q.why === '✏️ อื่นๆ';
    const dOther = Q.d !== today && Q.d !== yday;
    const mOther = Q.m && !HB_MIN.includes(Q.m) || Q.mx;
    const st = () => { const ready = Q.m > 0 && (use || Q.why) && (!other || Q.note.trim()) && (!add || Q.who.length) && (!use || Q.m <= my.b);
      const sum = `${use ? '−' : '+'}${Q.m ? hbHM(Q.m) : '?'} · ${Q.d === today ? 'วันนี้' : Q.d === yday ? 'เมื่อวาน' : fd(Q.d)}${Q.why ? ' · ' + esc(Q.why.replace(/^\S+\s/, '')) : ''}${add && Q.who.length ? ' · ให้ ' + esc(Q.who.map(memberName).join(', ')) : ''}`;
      return { ready, txt: use ? `ใช้ชั่วโมง ${sum}` : add ? `เพิ่มเข้า Bank ${sum}` : mgr ? `เข้า Bank ${sum}` : `ส่งให้ออมอนุมัติ ${sum}` }; };
    const upd = () => { const x = st(), g = $('#hqgo'); g.disabled = !x.ready; g.innerHTML = x.txt; };
    const { ready, txt: btnTxt } = st();
    $('#hbq').innerHTML = `<div class="hbtabs">${chip('data-hqm', 'earn', Q.mode === 'earn', '➕ ทำงานเกินเวลา')}${chip('data-hqm', 'use', use, '🏃 ใช้ชั่วโมง')}${mgr ? chip('data-hqm', 'add', add, '👑 ให้ชั่วโมงทีม') : ''}</div>
      ${add ? `<div class="hbstep"><b>1 · ให้ใคร</b><div class="hbcs">${chip('data-hqw', '*', Q.who.length === people.length, '✔ ทุกคน')}${people.map(m => chip('data-hqw', m.code, Q.who.includes(m.code), esc(m.name))).join('')}</div></div>` : ''}
      <div class="hbstep"><b>${add ? 2 : 1} · ${use ? 'ใช้วันไหน' : 'ทำงานวันไหน'}</b><div class="hbcs">${chip('data-hqd', today, Q.d === today, 'วันนี้')}${chip('data-hqd', yday, Q.d === yday, 'เมื่อวาน')}${chip('data-hqd', '?', dOther, dOther ? '📅 ' + fd(Q.d) : '📅 วันอื่น')}
        ${dOther || Q.dx ? `<input type="date" id="hqdate" value="${Q.d}" style="width:auto">` : ''}</div></div>
      <div class="hbstep"><b>${add ? 3 : 2} · กี่ชั่วโมง</b>${use ? ` <span class="small muted">(คงเหลือ ${hbHM(my.b)})</span>` : ''}<div class="hbcs">${HB_MIN.map(m => chip('data-hqn', m, Q.m === m && !Q.mx, minLbl(m), use && m > my.b)).join('')}${chip('data-hqn', '?', mOther, '✏️ ระบุเอง')}
        ${mOther ? `<span class="hbhm"><input type="number" id="hqh" min="0" max="24" value="${Math.floor(Q.m / 60)}"><span>ชม.</span><input type="number" id="hqmm" min="0" max="59" step="5" value="${Q.m % 60}"><span>นาที</span></span>` : ''}</div></div>
      <div class="hbstep"><b>${add ? 4 : 3} · ${use ? 'ใช้ทำอะไร' : 'ทำอะไร'}</b>${use ? ' <span class="small muted">(ไม่เลือกก็ได้)</span>' : ''}<div class="hbcs">${reasons.map(r => chip('data-hqy', r, Q.why === r, esc(r))).join('')}</div>
        <input id="hqnote" value="${esc(Q.note)}" placeholder="${other ? 'พิมพ์ว่าทำอะไร (จำเป็น)' : 'รายละเอียดเพิ่ม เช่น ชื่อร้าน (ไม่บังคับ)'}" style="margin-top:6px"></div>
      <button class="btn ${use ? '' : 'p'} hbgo" id="hqgo" ${ready ? '' : 'disabled'}>${btnTxt}</button>
      <div class="small muted" style="margin-top:6px;text-align:center">${use && my.b <= 0 ? 'ยังไม่มีชั่วโมงคงเหลือ' : use ? 'กดแล้วหักทันที และแจ้งทีมใน Google Chat' : add ? 'เข้า Bank ทันที และแจ้งทีมใน Google Chat' : mgr ? 'เข้า Bank ทันที' : 'ออมกดอนุมัติแล้วชั่วโมงจะเข้า Bank'}</div>`;
    const re = () => draw();
    document.querySelectorAll('[data-hqm]').forEach(b => b.onclick = () => { Q.mode = b.dataset.hqm; Q.why = ''; Q.note = ''; Q.who = []; if (Q.mode === 'use' && Q.m > my.b) Q.m = 0; re(); });
    document.querySelectorAll('[data-hqw]').forEach(b => b.onclick = () => { const c = b.dataset.hqw;
      Q.who = c === '*' ? (Q.who.length === people.length ? [] : people.map(m => m.code)) : Q.who.includes(c) ? Q.who.filter(x => x !== c) : Q.who.concat(c); re(); });
    document.querySelectorAll('[data-hqd]').forEach(b => b.onclick = () => { if (b.dataset.hqd === '?') { Q.dx = true; re(); const i = $('#hqdate'); if (i) { i.focus(); try { i.showPicker(); } catch { } } } else { Q.d = b.dataset.hqd; Q.dx = false; re(); } });
    if ($('#hqdate')) $('#hqdate').onchange = e => { if (e.target.value) { Q.d = e.target.value; upd(); } };
    document.querySelectorAll('[data-hqn]').forEach(b => b.onclick = () => { if (b.dataset.hqn === '?') { Q.mx = true; re(); const i = $('#hqh'); if (i) i.focus(); } else { Q.m = +b.dataset.hqn; Q.mx = false; re(); } });
    const hm = () => { Q.m = (+($('#hqh').value) || 0) * 60 + (+($('#hqmm').value) || 0); upd(); };
    if ($('#hqh')) { $('#hqh').oninput = hm; $('#hqmm').oninput = hm; }
    document.querySelectorAll('[data-hqy]').forEach(b => b.onclick = () => { Q.why = Q.why === b.dataset.hqy ? '' : b.dataset.hqy; re(); });
    $('#hqnote').oninput = e => { Q.note = e.target.value; upd(); };
    $('#hqgo').onclick = async () => { const g = $('#hqgo'); g.disabled = true;
      const why = Q.why === '✏️ อื่นๆ' ? '' : Q.why.replace(/^\S+\s/, ''); const note = [why, Q.note.trim()].filter(Boolean).join(' · ');
      const type = (HB_EARN.find(x => x[0] === Q.why) || [0, 'OT'])[1]; let err, msg;
      if (use) { const { data: left, error: e2 } = await sb.rpc('hb_use', { p_date: Q.d, p_minutes: Q.m, p_note: note || 'ออกเร็ว' }); err = e2;
        if (!err) { await chat(`🏦 *Hour Bank* — ${S.me.name} ใช้ ${hbHM(Q.m)} วันที่ ${fd(Q.d)}${note ? ` · ${note}` : ''}\nคงเหลือ ${hbHM(left)}`); msg = `ใช้ ${hbHM(Q.m)} แล้ว · คงเหลือ ${hbHM(left)}`; } }
      else if (add) { const { error: e2 } = await sb.rpc('hb_add', { p_codes: Q.who, p_date: Q.d, p_minutes: Q.m, p_type: type, p_note: note }); err = e2;
        if (!err) { await chat(`🏦 *Hour Bank* — ออมเพิ่ม ${hbHM(Q.m)} (${fd(Q.d)}) ให้ ${Q.who.map(memberName).join(', ')}${note ? ` · ${note}` : ''}`); msg = `เพิ่มเข้า Bank แล้ว ${Q.who.length} คน`; } }
      else { const { error: e2 } = await sb.rpc('hb_request', { p_date: Q.d, p_minutes: Q.m, p_type: type, p_note: note }); err = e2;
        if (!err) { if (!mgr) await chat(`⏳ *Hour Bank* — ${S.me.name} แจ้งทำงานเกินเวลา ${hbHM(Q.m)} วันที่ ${fd(Q.d)} · ${note}\nรอ Manager อนุมัติ`); msg = mgr ? 'เข้า Bank แล้ว' : 'ส่งแล้ว — รอออมอนุมัติ'; } }
      if (err) { g.disabled = false; return toast(err.message, true); }
      S.hq = { mode: Q.mode, d: today, m: 0, why: '', note: '', who: [] }; toast(msg); viewHbank(); };
  };
  main.innerHTML = `<div class="card hbtop"><div><div class="small muted">⏳ Hour Bank ของฉัน · คงเหลือ</div><div class="hbbig">${hbHM(my.b)}</div>
        <div class="small muted">สะสม ${hbHM(my.e)} · ใช้ไป ${hbHM(my.u)}${my.p ? ` · <b>รอออมอนุมัติ ${hbHM(my.p)}</b>` : ''}</div></div>
      <div class="hbteam">${people.map(m => { const x = bal(m.code); return `<div class="hbp${m.code === me ? ' me' : ''}"><div class="small">${esc(m.name)}</div><b>${hbHM(x.b)}</b>${x.p ? `<div class="small muted">รอ ${hbHM(x.p)}</div>` : ''}</div>`; }).join('')}</div></div>
    ${mgr && pend.length ? `<div class="card hbpend"><h2>🔔 รอออมอนุมัติ (${pend.length})</h2>${pend.map(r => `<div class="hbpr"><div style="flex:1"><b>${esc(memberName(r.member_code))}</b> · <b>+${hbHM(r.minutes)}</b> · ${fd(r.occ_date)}<div class="small muted">${esc(r.note || '')}</div></div>
        <button class="btn s p" data-hbok="${r.id}">✅ อนุมัติ</button><button class="btn s ghost" data-hbno="${r.id}">✖</button></div>`).join('')}</div>` : ''}
    <div class="card hbq" id="hbq"></div>
    <details class="card"><summary><b>📜 ประวัติทุกรายการ</b> <span class="small muted">ลบไม่ได้ · Manager ยกเลิกได้พร้อมเหตุผล</span></summary>
      <div class="row" style="justify-content:flex-end;margin:8px 0"><select id="hbf" style="width:auto"><option value="">ทุกคน</option>${people.map(m => `<option value="${esc(m.code)}" ${S.hbF === m.code ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></div>
      ${log.length ? `<div class="tw"><table class="small"><thead><tr><th>บันทึกเมื่อ</th><th>ชื่อ</th><th>รายการ</th><th>วันที่</th><th class="num">ชม.</th><th>หมายเหตุ</th><th>สถานะ</th>${mgr ? '<th></th>' : ''}</tr></thead><tbody>
      ${log.map(r => { const [st, cls] = HB_ST[r.status]; return `<tr class="${cls}"><td>${fd(String(r.created_at).slice(0, 10))}</td><td>${esc(memberName(r.member_code))}</td><td>${esc(HB_TY[r.etype] || (r.kind === 'use' ? HB_TY.Use : ''))}</td><td>${fd(r.occ_date)}</td>
        <td class="num"><b>${r.kind === 'use' ? '−' : '+'}${hbHM(r.minutes)}</b></td><td>${esc(r.note || '')}${r.decide_note ? `<div class="muted">↳ ${esc(r.decide_note)}</div>` : ''}</td><td>${st}${r.decided_by && r.decided_by !== r.created_by ? ` <span class="muted">${esc(memberName(r.decided_by))}</span>` : ''}</td>
        ${mgr ? `<td>${r.status === 'approved' ? `<button class="btn s ghost" data-hbvoid="${r.id}">ยกเลิก</button>` : ''}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>` : '<p class="muted">ยังไม่มีรายการ</p>'}</details>`;
  const chat = async t => { try { const ok = await sb.rpc('gchat_ready'); if (ok.data) await sb.rpc('gchat_post', { p_text: t }); } catch { } };
  draw();
  if (S.hbOpen) main.querySelector('details').open = true;
  main.querySelector('details').ontoggle = e => S.hbOpen = e.target.open;
  $('#hbf').onchange = e => { S.hbF = e.target.value; viewHbank(); };
  document.querySelectorAll('[data-hbok],[data-hbno],[data-hbvoid]').forEach(b => b.onclick = async () => {
    const id = b.dataset.hbok || b.dataset.hbno || b.dataset.hbvoid; const st = b.dataset.hbok ? 'approved' : b.dataset.hbno ? 'rejected' : 'void';
    const r = rows.find(x => String(x.id) === id); let note = '';
    if (st !== 'approved') { note = prompt(st === 'void' ? 'เหตุผลที่ยกเลิกรายการนี้' : 'เหตุผลที่ไม่อนุมัติ (ไม่บังคับ)'); if (note === null) return; if (st === 'void' && !note.trim()) return toast('กรุณาใส่เหตุผล', true); }
    const { error: e2 } = await sb.rpc('hb_decide', { p_id: +id, p_status: st, p_note: note }); if (e2) return toast(e2.message, true);
    if (r && st === 'approved') await chat(`✅ *Hour Bank* — อนุมัติ ${hbHM(r.minutes)} ให้ ${memberName(r.member_code)} (${fd(r.occ_date)})`);
    toast(st === 'approved' ? 'อนุมัติแล้ว' : st === 'rejected' ? 'ไม่อนุมัติ' : 'ยกเลิกรายการแล้ว'); viewHbank(); });
}
/* 🎯 Personal goal — one per person per month (NAMED, separate from the anonymous answers) */
const HG_AREAS = ['🚀 ทำร้านให้ LIVE ได้เร็วขึ้น / มากขึ้น', '🔍 งานถูกต้องตั้งแต่ครั้งแรก (ผล Recorder)', '⭐ ดูแลร้าน / สื่อสารกับร้านให้ดีขึ้น', '✅ ตามปัญหาให้ทันเวลา',
  '📚 เรียนรู้ทักษะหรือระบบใหม่', '🤝 ทำงานร่วมกับทีม / ทีมอื่น', '🌿 สุขภาพ / แบ่งเวลางานกับชีวิต', '✏️ อื่นๆ'];
async function hGoalsMgr() {
  const box = $('#hgoals'); if (!box) return;
  const { data: L, error } = await sb.rpc('health_goals_all'); if (error) { box.innerHTML = ''; return; }
  const by = {}; (L || []).forEach(x => (by[x.period] = by[x.period] || []).push(x));
  const mon = p => new Date(p + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const prog = v => v ? `<span class="hv ${v >= 4 ? 'hgood' : v >= 3 ? 'hmid' : 'hbad'}">${v}/5</span>` : '<span class="muted">–</span>';
  const card = x => { const [how, help] = String(x.how || '').split('\n🙌 ช่วย: ');
    return `<div class="hgcard"><div class="hghead"><b>${esc(x.name)}</b> <span class="small muted">${esc(x.area || '')}</span></div>
      <div class="hgrow"><span>🎯</span><div>${esc(x.goal)}</div></div>${help ? `<div class="hgrow hghelp"><span>🙌</span><div><b>ขอให้ช่วย:</b> ${esc(help)}</div></div>` : ''}
      ${x.prev_progress || x.prev_note ? `<div class="hgrow small"><span>↩️</span><div>เป้าเดือนก่อนทำได้ ${prog(x.prev_progress)} ${x.prev_note ? '· ' + esc(x.prev_note) : ''}</div></div>` : ''}</div>`; };
  const ps = Object.keys(by).sort().reverse();
  box.innerHTML = `<div class="card"><h2>🎯 เป้าหมายส่วนตัวของทีม <small>ระบุชื่อ · แต่ละคนตั้งเองเดือนละ 1 เรื่อง</small></h2>
    ${ps.length ? ps.map((p, i) => i === 0 ? `<div class="hsec">${esc(mon(p))}</div><div class="hggrid">${by[p].map(card).join('')}</div>`
      : `<details style="margin-top:8px"><summary class="small"><b>${esc(mon(p))}</b> (${by[p].length})</summary><div class="hggrid">${by[p].map(card).join('')}</div></details>`).join('')
    : '<p class="muted">ยังไม่มีใครตั้งเป้าหมาย — ทีมตั้งได้ที่หน้า 🌱 Health Check</p>'}</div>`;
}


/* ⭐ Scorecard — one page: quantity (LIVE) + quality (Recorder first check) + customer stars + follow-up on time */
const SC_W = { live: 40, qual: 30, cust: 20, fu: 10 };
const SC_AREA = { TON: { k: 'backend_percent', t: 'หลังบ้าน / Default Settings' }, PHAT: { k: 'menu_percent', t: 'เมนู & เว็บไซต์' } };
function scPeriods() { const t = C.today(), dow = (t.getDay() + 6) % 7; const mon = new Date(t.getFullYear(), t.getMonth(), t.getDate() - dow);
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  return { tw: ['สัปดาห์นี้', mon, add(mon, 6)], lw: ['สัปดาห์ที่แล้ว', add(mon, -7), add(mon, -1)], tm: ['เดือนนี้', new Date(t.getFullYear(), t.getMonth(), 1), new Date(t.getFullYear(), t.getMonth() + 1, 0)], lm: ['เดือนที่แล้ว', new Date(t.getFullYear(), t.getMonth() - 1, 1), new Date(t.getFullYear(), t.getMonth(), 0)] }; }
function scLiveTarget(a, b) { /* per person: before go-live start 4 / week; from start = team week target / 2 */
  const start = C.parseD(S.settings.start) || new Date(2026, 11, 21); let tgt = 0;
  for (let d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) { const wd = d.getDay(); if (wd === 0 || wd === 6) continue;
    if (d < start) tgt += 2 / 5; else { const w = (S.settings.weeks || []).find(w => d >= C.parseD(w.start) && d <= C.parseD(w.end)); tgt += w ? (+w.live || 0) / 2 / Math.max(1, C.workdays(C.parseD(w.start), C.parseD(w.end), C.holidaySet(S.settings))) : 0; } }
  return Math.round(tgt); }
/* one person's Scorecard for a date range: parts = [key, title, percent|null, detail, raw] */
function scCalc(m, a, b) {
  const inP = d => { const x = C.parseD(d); return x && x >= a && x <= b; };
  /* Food Amigo checks count only for stores the team deliberately set to Food Amigo (Record LIVE › 🍽️ Food Amigo); otherwise CloudWaitress checks only */
  const faStore = new Set((S.acts || []).filter(x => x.kind === 'live' && x.checklist && x.checklist.platform === 'FA').map(x => String(x.store_name || '').trim().toLowerCase()));
  const runOk = r => { const fa = /food\s*amigo/i.test(r.mode || ''); return fa === faStore.has(String(r.store_name || '').trim().toLowerCase()); };
  const first = {}; [...(S.runs || [])].filter(runOk).sort((x, y) => String(x.created_at).localeCompare(String(y.created_at))).forEach(r => { const k = String(r.store_name || '').trim().toLowerCase(); if (k && !first[k]) first[k] = r; });
  const firsts = Object.values(first).filter(r => inP(String(r.created_at).slice(0, 10)));
  const lives = (S.acts || []).filter(a => a.kind === 'live');
    const code = String(m.code || '').toUpperCase(), area = SC_AREA[code];
    const myL = lives.filter(x => x.member_code === m.code && inP(x.act_date)); const tgt = scLiveTarget(a, b);
    const pLive = tgt ? Math.min(100, Math.round(100 * myL.length / tgt)) : null;
    const qv = area ? firsts.map(r => r[area.k]).filter(v => v != null).map(Number) : []; const qAvg = qv.length ? qv.reduce((x, y) => x + y, 0) / qv.length : null;
    const pQual = qAvg == null ? null : Math.min(100, Math.round(qAvg / 90 * 100));
    const rated = myL.filter(x => x.cust_rating); const cAvg = rated.length ? rated.reduce((x, y) => x + y.cust_rating, 0) / rated.length : null;
    const pCust = cAvg == null ? null : Math.min(100, Math.round(cAvg / 4.5 * 100));
    const bl = (S.blockers || []).filter(x => x.employee === m.code && inP(x.fu_due) && (x.status === 'Resolved' || C.parseD(x.fu_due) < C.today()));
    const ok = bl.filter(x => x.status === 'Resolved' && (!x.res_date || x.res_date <= x.fu_due)).length; const pFu = bl.length ? Math.round(100 * ok / bl.length) : null;
    const parts = [['live', '🚀 LIVE ตามเป้า', pLive, `${myL.length} / ${tgt} ร้าน`], ['qual', `🔍 คุณภาพงาน${area ? ' · ' + area.t : ''}`, pQual, qAvg == null ? 'ยังไม่มีผลตรวจ Recorder ในช่วงนี้' : `เฉลี่ย ${qAvg.toFixed(1)}% จาก ${qv.length} ร้าน (ตรวจครั้งแรก · เป้า 90%)`],
      ['cust', '⭐ ร้านพอใจ', pCust, cAvg == null ? 'ยังไม่มีคะแนนจากร้าน' : `เฉลี่ย ${cAvg.toFixed(1)} / 5 จาก ${rated.length} ร้าน (เป้า 4.5)`], ['fu', '✅ ตามปัญหาทันเวลา', pFu, bl.length ? `${ok} / ${bl.length} เรื่อง ทันกำหนด` : 'ไม่มีปัญหาที่ครบกำหนดในช่วงนี้']];
    const have = parts.filter(p => p[2] != null); const wSum = have.reduce((x, p) => x + SC_W[p[0]], 0);
    const total = wSum ? Math.round(have.reduce((x, p) => x + p[2] * SC_W[p[0]], 0) / wSum) : null;
  return { total, parts };
}
/* 🧮 where the Scorecard numbers come from — plain Thai + a worked line per person */
function scExplain(people, a, b, plabel) {
  const pc = v => v == null ? '–' : v + '%';
  const rows = people.map(m => { const { total, parts } = scCalc(m, a, b); const have = parts.filter(p => p[2] != null);
    const top = have.map(p => `${p[2]}×${SC_W[p[0]]}`).join(' + '), wSum = have.reduce((x, p) => x + SC_W[p[0]], 0);
    return `<tr><td><b>${esc(m.name)}</b></td>${parts.map(p => `<td class="num ${scColor(p[2])}"><b>${pc(p[2])}</b><div class="small muted">${esc(p[3])}</div></td>`).join('')}
      <td class="small">${have.length ? `(${top}) ÷ ${wSum}` : 'ยังไม่มีข้อมูล'}</td><td class="num"><b class="${scColor(total)}">${total ?? '–'}</b></td></tr>`; }).join('');
  return `<div class="card scx2"><h2>🧮 คะแนนมาจากไหน <small>${esc(plabel)} · ช่วงเดียวกับการ์ดด้านบน</small></h2>
    <div class="scexp">
      <div><b>🚀 LIVE ตามเป้า · ${SC_W.live} คะแนน</b><p>จำนวนร้านที่กด "บันทึก LIVE" ในช่วงนี้ ÷ เป้าของคนนั้น × 100 (ทำเกินเป้าก็ได้สูงสุด 100%)<br>เป้าต่อคน: ก่อนเริ่ม Go-Live (${fd(S.settings.start || '2026-12-21')}) = 2 ร้าน/สัปดาห์ · หลังจากนั้น = เป้าทีมของสัปดาห์นั้น (หน้า KPI Settings) ÷ 2 คน</p></div>
      <div><b>🔍 คุณภาพงาน · ${SC_W.qual} คะแนน</b><p>ใช้ผล LFY Recorder <u>ครั้งแรก</u>ของแต่ละร้าน (ก่อนแก้) · Ton ดู % หลังบ้าน, Phat ดู % เมนู<br>ค่าเฉลี่ย ÷ 90 × 100 → ได้ 90% ขึ้นไป = เต็ม 100%</p></div>
      <div><b>⭐ ร้านพอใจ · ${SC_W.cust} คะแนน</b><p>ดาวที่ออมโทรถามร้านหลัง LIVE (กดดาวด้านล่าง) เฉลี่ย ÷ 4.5 × 100 → เฉลี่ย 4.5 ดาวขึ้นไป = เต็ม</p></div>
      <div><b>✅ ตามปัญหาทันเวลา · ${SC_W.fu} คะแนน</b><p>เรื่องในหน้า "ปัญหา & Followup" ที่ครบกำหนดในช่วงนี้ ปิดได้ทันกำหนดกี่เรื่อง ÷ ทั้งหมด × 100</p></div>
    </div>
    <p class="small" style="margin:10px 0 4px"><b>คะแนนรวม (เต็ม 100)</b> = เอา % ของแต่ละเรื่อง × คะแนนของเรื่องนั้น มารวมกัน ÷ คะแนนของเรื่องที่มีข้อมูล · เรื่องไหนยังไม่มีข้อมูล ไม่นับ (ไม่ทำให้คะแนนตก)</p>
    <div class="tw"><table class="small"><thead><tr><th>ชื่อ</th>${[['live', '🚀 LIVE'], ['qual', '🔍 คุณภาพ'], ['cust', '⭐ ร้านพอใจ'], ['fu', '✅ ตามปัญหา']].map(([k, t]) => `<th class="num">${t} (${SC_W[k]})</th>`).join('')}<th>วิธีคิด</th><th class="num">รวม</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="small muted" style="margin-top:6px">🟢 90+ ดีมาก · 🟡 70–89 พอใช้ · 🔴 ต่ำกว่า 70 ต้องช่วย · เกณฑ์เป็นข้อเสนอของทีม ไม่ใช่นโยบาย HR และไม่มีคะแนนไหนนำไปลงโทษอัตโนมัติ</p></div>`;
}
/* ⚙️ Migration score 1–5 settings (used on Team Performance → Individual KPI) — moved here from KPI Settings, in plain Thai */
function scSettingsCard() {
  const st = S.settings, th = st.thresholds || {}, cw = st.compWeights || {}, ss = st.status || {};
  const P = v => Math.round((+v || 0) * 1000) / 10;
  const f = (k, v, l, hint, unit = '%') => `<div class="scsf"><label>${l}</label><div class="row" style="gap:4px;align-items:center"><input type="number" step="any" data-sc="${k}" value="${P(v)}"><span class="small">${unit}</span></div><div class="small muted">${hint}</div></div>`;
  const cwSum = ['output', 'tasks', 'ontime', 'followup', 'docs'].reduce((x, k) => x + P(cw[k]), 0);
  return `<div class="card"><h2>⚙️ ตั้งค่าคะแนน Migration 1–5 <small>คะแนนนี้ใช้ในหน้า Team Performance → 👤 Individual KPI (เดิมอยู่ที่ KPI Settings → Scoring)</small></h2>
    <div class="hsec">1 · ทำได้กี่ % ของเป้า ถึงได้คะแนนเท่าไหร่</div>
    <div class="scsg">${f('t5', th.t5, 'ได้ 5 ถ้าทำได้ ≥', 'เช่น 100 = ทำได้ครบเป้า')}${f('t4', th.t4, 'ได้ 4 ถ้า ≥', '')}${f('t3', th.t3, 'ได้ 3 ถ้า ≥', '')}${f('t2', th.t2, 'ได้ 2 ถ้า ≥', 'ต่ำกว่านี้ = 1')}</div>
    <div class="small muted">ตัวอย่างตอนนี้: เป้า 10 ร้าน ทำได้ ${Math.ceil(P(th.t4) / 10)} ร้าน = ${P(th.t4)}% → ได้ 4 · ทำได้ ${Math.ceil(P(th.t3) / 10)} ร้าน → ได้ 3</div>
    <div class="hsec">2 · "% ที่ทำได้" ดูจากอะไร</div>
    <div class="row" style="gap:8px;flex-wrap:wrap">${[['Target Achievement', '🎯 ดูแค่ LIVE เทียบเป้า'], ['Composite', '🧩 ดูหลายเรื่องรวมกัน (ตามน้ำหนักข้อ 3)']].map(([v, t]) => `<label class="hbchk"><input type="radio" name="scbasis" value="${v}" ${st.basis === v ? 'checked' : ''}> ${t}</label>`).join('')}</div>
    <div class="hsec">3 · น้ำหนักแต่ละเรื่อง (ใช้เมื่อเลือก 🧩) <span id="cwsum" class="${Math.round(cwSum) === 100 ? 'hgood' : 'hbad'}">รวม ${Math.round(cwSum)}%</span> <span class="small muted">ควรรวมได้ 100</span></div>
    <div class="scsg">${f('cw_output', cw.output, '🚀 LIVE เทียบเป้า', 'จำนวน LIVE ÷ เป้าที่ปรับแล้ว')}${f('cw_tasks', cw.tasks, '✅ ทำงานที่ครบกำหนดเสร็จ', 'งานถึงกำหนดในเดือน ทำเสร็จกี่ %')}${f('cw_ontime', cw.ontime, '⏰ เสร็จทันเวลา', 'งานที่เสร็จ เสร็จก่อนกำหนดกี่ %')}
      ${f('cw_followup', cw.followup, '📞 ตามปัญหาทัน', 'Follow-up ทันวันนัดกี่ %')}${f('cw_docs', cw.docs, '📝 บันทึกปัญหาครบ', 'ร้านติดปัญหา มีบันทึกครบกี่ %')}</div>
    <div class="hsec">4 · รวมกับการประเมิน HR 7 หมวด</div>
    <div class="scsg">${f('migWeight', st.migWeight, 'คะแนน Migration มีน้ำหนัก', `ตัวอย่าง: HR 7 หมวดได้ 80, Migration ได้ 4/5 (=80) → รวม = 80×${Math.round(100 - P(st.migWeight))}% + 80×${P(st.migWeight)}% = 80`)}</div>
    <div class="hsec">5 · สถานะโปรเจกต์บน Dashboard</div>
    <div class="scsg">${f('onTrack', ss.onTrack, '🟢 On Track ถ้าคืบหน้า ≥', 'เทียบกับที่ควรทำได้ ณ วันนี้')}${f('atRisk', ss.atRisk, '🟡 At Risk ถ้า ≥', 'ต่ำกว่านี้ = 🔴 Behind')}</div>
    <div class="actions"><button class="btn p" id="scsv">💾 บันทึกการตั้งค่าคะแนน</button></div>
    <p class="small muted">เกณฑ์เป็นข้อเสนอ ไม่ใช่นโยบาย HR · ไม่มีคะแนนไหนนำไปลงโทษอัตโนมัติ</p></div>`;
}
function bindScSettings() {
  const v = k => (+((document.querySelector(`[data-sc="${k}"]`) || {}).value) || 0) / 100;
  const sum = () => { const n = Math.round(['cw_output', 'cw_tasks', 'cw_ontime', 'cw_followup', 'cw_docs'].reduce((x, k) => x + v(k) * 100, 0)); const e = $('#cwsum'); if (e) { e.textContent = `รวม ${n}%`; e.className = n === 100 ? 'hgood' : 'hbad'; } };
  document.querySelectorAll('[data-sc^="cw_"]').forEach(i => i.oninput = sum);
  const b = $('#scsv'); if (!b) return;
  b.onclick = async () => { const st = S.settings; const basis = (document.querySelector('[name=scbasis]:checked') || {}).value || st.basis;
    if (!(v('t5') >= v('t4') && v('t4') >= v('t3') && v('t3') >= v('t2'))) return toast('เกณฑ์ต้องเรียงจากมากไปน้อย (5 ≥ 4 ≥ 3 ≥ 2)', true);
    const data = Object.assign({}, st, { thresholds: { t5: v('t5'), t4: v('t4'), t3: v('t3'), t2: v('t2') }, basis, migWeight: v('migWeight'),
      compWeights: { output: v('cw_output'), tasks: v('cw_tasks'), ontime: v('cw_ontime'), followup: v('cw_followup'), docs: v('cw_docs') }, status: { onTrack: v('onTrack'), atRisk: v('atRisk') } });
    await save(sb.from('settings').update({ data, updated_at: new Date().toISOString() }).eq('id', 1), 'บันทึกการตั้งค่าคะแนนแล้ว'); };
}
function scColor(v) { return v == null ? 'scx' : v >= 90 ? 'scg' : v >= 70 ? 'scy' : 'scr'; }
function viewScore() {
  if (!isMgr()) { $('#main').innerHTML = '<div class="card">เฉพาะ Manager</div>'; return; }
  const P = scPeriods(); S.scP = S.scP || 'tw'; const [plabel, a, b] = P[S.scP]; const inP = d => { const x = C.parseD(d); return x && x >= a && x <= b; };
  const people = S.members.filter(m => m.active && !m.is_manager && !m.is_team);
  /* first Recorder check per store = quality before corrections */
  const lives = (S.acts || []).filter(a => a.kind === 'live');
  const card = m => { const { total, parts } = scCalc(m, a, b);
    return `<div class="card sccard"><div class="schead"><div><div class="scname">${esc(m.name)}</div><div class="small muted">${esc(m.role || '')}</div></div><div class="sctot ${scColor(total)}">${total == null ? '–' : total}<small>/100</small></div></div>
      ${parts.map(([k, t, v, d]) => `<div class="scrow"><div class="sct">${t} <span class="small muted">· ${SC_W[k]} คะแนน</span></div><div class="scbar"><i class="${scColor(v)}" style="width:${v == null ? 0 : v}%"></i></div><div class="scv ${scColor(v)}">${v == null ? '–' : v + '%'}</div><div class="small muted scd">${esc(d)}</div></div>`).join('')}</div>`;
  };
  /* stars: LIVE shops (last 60 days) waiting for the customer's score — Aom calls them */
  const since = new Date(C.today().getTime() - 60 * C.DAY);
  const wait = lives.filter(x => !x.cust_rating && C.parseD(x.act_date) >= since).sort((x, y) => String(y.act_date).localeCompare(String(x.act_date)));
  const done = lives.filter(x => x.cust_rating).sort((x, y) => String(y.rated_at || '').localeCompare(String(x.rated_at || ''))).slice(0, 15);
  const star = (x, n) => `<button class="scstar${x.cust_rating >= n ? ' on' : ''}" data-scr="${x.id}" data-n="${n}" title="${n} ดาว">★</button>`;
  $('#main').innerHTML = `<div class="card"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">⭐ Scorecard <small>คะแนนเต็ม 100 · ไม่ได้ดูแค่จำนวน LIVE แต่ดูคุณภาพและความพอใจของร้านด้วย</small></h2>
      <select id="scp" style="width:auto">${Object.entries(P).map(([k, v]) => `<option value="${k}" ${S.scP === k ? 'selected' : ''}>${v[0]} (${fd(C.iso(v[1]))} – ${fd(C.iso(v[2]))})</option>`).join('')}</select>
      <button class="btn p" id="schr">📤 Export ให้ HR (Excel / PDF)</button></div>
    <div class="scsteps small"><b>ประเมินสิ้นเดือน ทำที่หน้านี้หน้าเดียว:</b> ① กดดาวให้คะแนนจากร้าน (ด้านล่าง) → ② เลือก "เดือนนี้" ดูคะแนนแต่ละคน → ③ อ่าน "คะแนนมาจากไหน" → ④ กด 📤 Export ส่ง HR (รวม Health Check + เป้าหมายส่วนตัวได้)</div>
    <p class="small muted" style="margin:6px 0 0">🟢 90+ ดีมาก · 🟡 70–89 พอใช้ · 🔴 ต่ำกว่า 70 ต้องช่วย · เรื่องไหนยังไม่มีข้อมูล ไม่นับ และคิดจากเรื่องที่มีข้อมูล · เป้า LIVE ก่อน ${fd(S.settings.start || '2026-12-21')} = ทีม 4 ร้าน/สัปดาห์ (คนละ 2)</p></div>
    <div class="scgrid">${people.map(card).join('') || '<div class="card muted">ยังไม่มีสมาชิก</div>'}</div>
    ${scExplain(people, a, b, plabel)}
    <div class="card"><h2>⭐ ให้คะแนนจากร้าน <small>ออมโทรถามร้านหลัง LIVE แล้วกดดาว 1–5 ที่นี่ · ร้าน LIVE ใน 60 วันที่ยังไม่มีคะแนน (${wait.length})</small></h2>
      ${wait.length ? `<table class="small"><thead><tr><th>วันที่ LIVE</th><th>ร้าน</th><th>ทำโดย</th><th>คะแนนจากร้าน</th><th>ร้านพูดว่า (ถ้ามี)</th></tr></thead><tbody>${wait.map(x => `<tr><td>${fd(x.act_date)}</td><td><b>${esc(x.store_name)}</b></td><td>${esc(memberName(x.member_code))}</td><td style="white-space:nowrap">${[1, 2, 3, 4, 5].map(n => star(x, n)).join('')}</td><td><input class="scnote" data-scn="${x.id}" placeholder="เช่น ชอบ ใช้ง่าย / ปริ้นช้า"></td></tr>`).join('')}</tbody></table>` : '<p class="small muted">ไม่มีร้านรอคะแนน 🎉</p>'}
      ${done.length ? `<details style="margin-top:10px"><summary class="small"><b>ให้คะแนนแล้วล่าสุด (${done.length})</b></summary><table class="small"><tbody>${done.map(x => `<tr><td>${fd(x.act_date)}</td><td><b>${esc(x.store_name)}</b></td><td>${esc(memberName(x.member_code))}</td><td style="white-space:nowrap">${[1, 2, 3, 4, 5].map(n => star(x, n)).join('')}</td><td class="muted">${esc(x.cust_note || '')}</td></tr>`).join('')}</tbody></table></details>` : ''}</div>`;
  $('#main').insertAdjacentHTML('beforeend', scSettingsCard());
  bindScSettings();
  $('#schr').onclick = () => hrExportModal();
  $('#scp').onchange = e => { S.scP = e.target.value; viewScore(); };
  document.querySelectorAll('[data-scr]').forEach(btn => btn.onclick = async () => { const id = btn.dataset.scr, n = +btn.dataset.n;
    const note = (document.querySelector(`[data-scn="${id}"]`) || {}).value; const x = (S.acts || []).find(y => String(y.id) === id); if (!x) return;
    const patch = { cust_rating: n, rated_at: new Date().toISOString(), rated_by: S.me.name }; if (note != null && note !== '') patch.cust_note = note;
    const { error } = await sb.from('activities').update(patch).eq('id', x.id); if (error) return toast(error.message, true);
    Object.assign(x, patch); toast(`บันทึก ${n} ดาว · ${x.store_name}`); viewScore(); });
}
/* 📤 HR export — Health Check (team, anonymous) + personal goals + KPI Scorecard, one section per month, Excel or PDF */
const HR_COL = { g: '#2E7D32', y: '#F2B705', r: '#D64545', x: '#94A3B8', navy: '#1E293B', acc: '#0F766E' };
const hrLoad = (src, glob) => window[glob] ? Promise.resolve(window[glob]) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(window[glob]); s.onerror = () => no(new Error('โหลดตัวช่วยไม่ได้ ลองใหม่อีกครั้ง')); document.head.appendChild(s); });
const hrMonLbl = p => new Date(p + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const hrHc = v => v == null ? HR_COL.x : v >= 4 ? HR_COL.g : v >= 3 ? HR_COL.y : HR_COL.r;
const hrKc = v => v == null ? HR_COL.x : v >= 90 ? HR_COL.g : v >= 70 ? HR_COL.y : HR_COL.r;
function hrExportModal() {
  const people = S.members.filter(m => m.active && !m.is_manager && !m.is_team);
  const t = C.today(), ym = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const X = S.hrx = S.hrx || { from: ym(new Date(t.getFullYear(), t.getMonth() - 2, 1)), to: ym(t), who: '', h: true, g: true, k: true };
  const chip = (attr, v, on, l) => `<button type="button" class="hbc${on ? ' on' : ''}" ${attr}="${esc(v)}">${l}</button>`;
  const draw = () => {
    openModal(`<h2>📤 Export ให้ HR</h2>
      <div class="hbstep"><b>1 · ช่วงเวลา</b> <span class="small muted">(แยกเป็นเดือนละหน้า/ชีต)</span><div class="row" style="gap:8px;align-items:center;margin-top:6px">ตั้งแต่ <input type="month" id="hxf" value="${X.from}" style="width:auto"> ถึง <input type="month" id="hxt" value="${X.to}" style="width:auto"></div>
        <div class="hbcs" style="margin-top:6px">${chip('data-hxp', 'tm', 0, 'เดือนนี้')}${chip('data-hxp', 'lm', 0, 'เดือนที่แล้ว')}${chip('data-hxp', '3m', 0, '3 เดือนล่าสุด')}${chip('data-hxp', '6m', 0, '6 เดือนล่าสุด')}</div></div>
      <div class="hbstep"><b>2 · ของใคร</b><div class="hbcs">${chip('data-hxw', '', !X.who, '👥 ทั้งทีม')}${people.map(m => chip('data-hxw', m.code, X.who === m.code, esc(m.name))).join('')}</div></div>
      <div class="hbstep"><b>3 · ใส่อะไรบ้าง</b><div style="display:grid;gap:4px;margin-top:4px">
        <label class="hbchk"><input type="checkbox" id="hxh" ${X.h ? 'checked' : ''}> 🌱 Health Check — ภาพรวมทีม</label>
        <label class="hbchk"><input type="checkbox" id="hxg" ${X.g ? 'checked' : ''}> 🎯 เป้าหมายส่วนตัว</label>
        <label class="hbchk"><input type="checkbox" id="hxk" ${X.k ? 'checked' : ''}> ⭐ KPI Scorecard (คะแนนเต็ม 100 + ที่มาของคะแนน)</label></div>
        <div class="small muted" style="margin-top:4px">🔒 คะแนน Health Check ไม่ระบุชื่อ จึงส่งออกเป็นภาพรวมทีมเสมอ แม้เลือกรายคน · คำขอ "อยากคุยตัวต่อตัว" ไม่ถูกส่งออก</div></div>
      <div class="row" style="gap:8px;margin-top:16px"><button class="btn p" id="hxx" style="flex:1;padding:12px">📊 ดาวน์โหลด Excel</button><button class="btn p" id="hxp" style="flex:1;padding:12px">📄 ดาวน์โหลด PDF</button><button class="btn" id="hxc">ปิด</button></div>
      <div id="hxs" class="small muted" style="margin-top:8px"></div>`);
    const rd = () => { X.from = $('#hxf').value || X.from; X.to = $('#hxt').value || X.to; X.h = $('#hxh').checked; X.g = $('#hxg').checked; X.k = $('#hxk').checked; };
    document.querySelectorAll('[data-hxw]').forEach(b => b.onclick = () => { rd(); X.who = b.dataset.hxw; draw(); });
    document.querySelectorAll('[data-hxp]').forEach(b => b.onclick = () => { rd(); const k = b.dataset.hxp, back = { tm: 0, lm: 1, '3m': 2, '6m': 5 }[k];
      X.from = ym(new Date(t.getFullYear(), t.getMonth() - back, 1)); X.to = ym(k === 'lm' ? new Date(t.getFullYear(), t.getMonth() - 1, 1) : t); draw(); });
    $('#hxc').onclick = closeModal;
    const go = async kind => { rd(); if (X.from > X.to) return toast('เดือนเริ่มต้องไม่หลังเดือนสุดท้าย', true); if (!X.h && !X.g && !X.k) return toast('เลือกอย่างน้อย 1 อย่าง', true);
      const bx = $('#hxx'), bp = $('#hxp'); bx.disabled = bp.disabled = true; $('#hxs').textContent = '⏳ กำลังสร้างไฟล์… (ไม่เกิน 1 นาที)';
      try { const D = await hrData(X); if (!D.months.length) throw new Error('ช่วงนี้ยังไม่มีข้อมูล'); await (kind === 'x' ? hrExcel(D) : hrPdf(D)); $('#hxs').textContent = '✅ ดาวน์โหลดแล้ว — ดูในโฟลเดอร์ Downloads'; }
      catch (e) { $('#hxs').textContent = '❌ ' + (e.message || e); } bx.disabled = bp.disabled = false; };
    $('#hxx').onclick = () => go('x'); $('#hxp').onclick = () => go('p');
  };
  draw();
}
async function hrData(X) {
  const people = S.members.filter(m => m.active && !m.is_manager && !m.is_team && (!X.who || m.code === X.who));
  let H = { months: [], goals: [], team: 0 };
  if (X.h || X.g) { const { data, error } = await sb.rpc('health_export', { p_from: X.from, p_to: X.to }); if (error) throw error; H = data || H; }
  const per = []; for (let d = new Date(+X.from.slice(0, 4), +X.from.slice(5) - 1, 1); ; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) { const p = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; if (p > X.to) break; per.push(p); if (per.length > 24) break; }
  const today = C.today();
  const months = per.map(p => { const a = new Date(+p.slice(0, 4), +p.slice(5) - 1, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 0);
    const hm = (H.months || []).find(m => m.period === p);
    const inM = d => { const x = C.parseD(String(d || '').slice(0, 10)); return x && x >= a && x <= b; };
    const has = (S.acts || []).some(x => (x.kind === 'live' && inM(x.act_date)) || (x.kind === 'appointment' && inM(x.appt_at))) || (S.runs || []).some(r => inM(r.created_at));
    const kpi = X.k && a <= today && has ? people.map(m => Object.assign({ name: m.name, code: m.code }, scCalc(m, a, b))) : [];
    const goals = X.g ? (H.goals || []).filter(g => g.period === p && (!X.who || g.code === X.who)) : [];
    return { p, label: hrMonLbl(p), partial: b > today, health: X.h && hm && hm.n ? hm : null, goals, kpi }; }).filter(m => m.health || m.goals.length || m.kpi.length);
  const whoName = X.who ? memberName(X.who) : 'ทั้งทีม';
  return { X, months, team: H.team, whoName, title: `Team Report · ${whoName}`, range: `${hrMonLbl(X.from)} – ${hrMonLbl(X.to)}`, made: new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) };
}
/* charts drawn off-screen → PNG (used by both Excel and PDF) */
async function hrChart(cfg, w = 900, h = 420) {
  Chart.defaults.font.family = "'IBM Plex Sans Thai','IBM Plex Sans',sans-serif";
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.style.cssText = `position:fixed;left:-9999px;top:0;width:${w}px;height:${h}px`; document.body.appendChild(cv);
  const o = cfg.options = Object.assign({ responsive: false, animation: false, devicePixelRatio: 2 }, cfg.options || {});
  o.plugins = Object.assign({ legend: { position: 'bottom', labels: { font: { family: 'IBM Plex Sans Thai', size: 13 } } } }, o.plugins || {});
  const ch = new Chart(cv, cfg); await new Promise(r => setTimeout(r, 50)); const url = cv.toDataURL('image/png'); ch.destroy(); cv.remove(); return url;
}
const hrValLbl = { id: 'vl', afterDatasetsDraw(c) { const x = c.ctx; x.save(); x.font = '600 13px IBM Plex Sans Thai'; x.fillStyle = '#1E293B';
  c.data.datasets.forEach((ds, i) => c.getDatasetMeta(i).data.forEach((el, j) => { const v = ds.data[j]; if (v == null) return; const hz = c.options.indexAxis === 'y';
    x.textAlign = hz ? 'left' : 'center'; x.textBaseline = hz ? 'middle' : 'bottom'; x.fillText(String(v) + (ds.unit || ''), hz ? el.x + 6 : el.x, hz ? el.y : el.y - 4); })); x.restore(); } };
async function hrCharts(D) {
  for (const m of D.months) {
    if (m.health) m.hImg = await hrChart({ type: 'bar', plugins: [hrValLbl], data: { labels: HQ.map(q => q[2].length > 34 ? q[2].slice(0, 33) + '…' : q[2]),
      datasets: [{ data: HQ.map(q => m.health.avg[q[0]] ?? null), backgroundColor: HQ.map(q => hrHc(m.health.avg[q[0]])), borderRadius: 6, barThickness: 22 }] },
      options: { indexAxis: 'y', plugins: { legend: { display: false }, title: { display: true, text: `Health Check ${m.label} · คะแนนเฉลี่ยทีม (1–5)`, font: { size: 16, family: 'IBM Plex Sans Thai' } } },
        scales: { x: { min: 0, max: 5.5, ticks: { stepSize: 1 } }, y: { ticks: { font: { family: 'IBM Plex Sans Thai', size: 13 } } } } } }, 900, 440);
    if (m.kpi.length) { const P = [['live', '🚀 LIVE', '#3B82F6'], ['qual', '🔍 คุณภาพ', '#8B5CF6'], ['cust', '⭐ ร้านพอใจ', '#F59E0B'], ['fu', '✅ ตามปัญหา', '#10B981']];
      m.kImg = await hrChart({ type: 'bar', plugins: [hrValLbl], data: { labels: m.kpi.map(k => k.name), datasets: P.map(([k, t, c]) => ({ label: t, data: m.kpi.map(x => (x.parts.find(p => p[0] === k) || [])[2] ?? null), backgroundColor: c, borderRadius: 4, unit: '%' }))
        .concat([{ label: '🏆 รวม /100', data: m.kpi.map(x => x.total), backgroundColor: m.kpi.map(x => hrKc(x.total)), borderRadius: 4 }]) },
        options: { plugins: { title: { display: true, text: `KPI Scorecard ${m.label}`, font: { size: 16, family: 'IBM Plex Sans Thai' } } }, scales: { y: { min: 0, max: 110, ticks: { stepSize: 20 } }, x: { ticks: { font: { family: 'IBM Plex Sans Thai', size: 14 } } } } } }, 900, 420); }
  }
  const hm = D.months.filter(m => m.health), km = D.months.filter(m => m.kpi.length);
  if (hm.length + km.length > 2) { const lab = D.months.map(m => m.label);
    const ds = []; if (hm.length) ds.push({ label: '🌱 Health Check ทีม (×20 = เต็ม 100)', data: D.months.map(m => m.health ? Math.round(HQ.reduce((x, q) => x + (+m.health.avg[q[0]] || 0), 0) / HQ.filter(q => m.health.avg[q[0]] != null).length * 20) : null), borderColor: HR_COL.acc, backgroundColor: HR_COL.acc, borderWidth: 3, tension: .3, spanGaps: true });
    const pc = ['#3B82F6', '#F59E0B', '#8B5CF6', '#EF4444']; const names = [...new Set(km.flatMap(m => m.kpi.map(k => k.name)))];
    names.forEach((n, i) => ds.push({ label: '⭐ KPI ' + n, data: D.months.map(m => { const k = m.kpi.find(x => x.name === n); return k ? k.total : null; }), borderColor: pc[i % 4], backgroundColor: pc[i % 4], borderWidth: 3, borderDash: [6, 4], tension: .3, spanGaps: true }));
    D.trend = await hrChart({ type: 'line', plugins: [hrValLbl], data: { labels: lab, datasets: ds }, options: { plugins: { title: { display: true, text: 'แนวโน้มรายเดือน', font: { size: 16, family: 'IBM Plex Sans Thai' } } }, scales: { y: { min: 0, max: 105 } } } }, 900, 400); }
}
async function hrPdf(D) {
  await hrCharts(D); await hrLoad('https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js', 'html2pdf');
  const hTot = m => { const v = HQ.map(q => m.health.avg[q[0]]).filter(x => x != null); return v.length ? (v.reduce((a, b) => +a + +b, 0) / v.length).toFixed(1) : '–'; };
  const tile = (l, v, c, s = '') => `<div class="hrt" style="border-color:${c}"><div class="hrtl">${l}</div><div class="hrtv" style="color:${c}">${v}</div><div class="hrts">${s}</div></div>`;
  const head = (t, s) => `<div class="hrh"><div><div class="hrb">LOCAL FOR YOU · HR REPORT</div><div class="hrtt">${esc(t)}</div></div><div class="hrhs">${esc(s)}</div></div>`;
  const pages = [];
  pages.push(`${head(D.title, D.range)}<div class="hrcov"><div class="hrbig">📊 ${esc(D.whoName)}</div><div>${esc(D.range)} · ${D.months.length} เดือน</div><div class="hrmut">สร้างเมื่อ ${esc(D.made)} · Restaurant Migration Tracker</div></div>
    <div class="hrtiles">${D.months.map(m => tile(m.label, m.health ? hTot(m) + ' / 5' : '–', m.health ? hrHc(+hTot(m)) : HR_COL.x, m.kpi.length ? 'KPI ' + m.kpi.map(k => `${k.name.split(/[\s(]/)[0]} ${k.total ?? '–'}`).join(' · ') : '')).join('')}</div>
    ${D.trend ? `<img class="hrimg" src="${D.trend}">` : ''}
    <div class="hrnote">🟢 ดี (Health ≥ 4 · KPI ≥ 90) · 🟡 พอใช้ (3–3.9 · 70–89) · 🔴 ต้องช่วย (&lt; 3 · &lt; 70)<br>🔒 Health Check เป็นแบบไม่ระบุชื่อ แสดงเฉพาะภาพรวมทีม · ข้อความเรียงแบบสุ่ม · คะแนน KPI เป็นข้อเสนอของทีม ไม่ใช่นโยบาย HR</div>`);
  for (const m of D.months) {
    let h = head(m.label + (m.partial ? ' (ยังไม่จบเดือน)' : ''), D.whoName);
    if (m.health) { const H = m.health;
      h += `<div class="hrsec">🌱 Health Check · ภาพรวมทีม <span>ตอบ ${H.answered || H.n}/${D.team} คน · เฉลี่ย ${hTot(m)} / 5</span></div><img class="hrimg" src="${m.hImg}">`;
      const tx = HT.map(([k, e, t]) => { const L = (H.texts || []).filter(x => x.q === k); return L.length ? `<div class="hrq">${e} ${esc(t)}</div>${L.map(x => `<div class="hrqt">“${esc(x.t)}”</div>`).join('')}` : ''; }).join('');
      if (tx) h += `<div class="hrbox">${tx}</div>`; }
    if (m.goals.length) h += `<div class="hrsec">🎯 เป้าหมายส่วนตัว</div><div class="hrgoals">${m.goals.map(g => { const [how, help] = String(g.how || '').split('\n🙌 ช่วย: ');
      return `<div class="hrg"><b>${esc(g.name)}</b> <span class="hrmut">${esc(g.area || '')}</span><div>🎯 ${esc(g.goal || '')}</div>${how ? `<div class="hrmut">วิธี: ${esc(how)}</div>` : ''}${help ? `<div class="hrmut">🙌 ขอให้ช่วย: ${esc(help)}</div>` : ''}${g.prev_progress ? `<div class="hrmut">↩️ เป้าเดือนก่อนทำได้ ${g.prev_progress}/5 ${esc(g.prev_note || '')}</div>` : ''}</div>`; }).join('')}</div>`;
    if (m.kpi.length) h += `<div class="hrsec">⭐ KPI Scorecard <span>เต็ม 100</span></div><img class="hrimg" src="${m.kImg}">
      <table class="hrtab"><tr><th>ชื่อ</th><th>เรื่อง</th><th>%</th><th>คะแนน</th><th>ที่มา</th></tr>${m.kpi.map(k => k.parts.map((p, i) => `<tr>${i ? '' : `<td rowspan="${k.parts.length + 1}"><b>${esc(k.name)}</b></td>`}<td>${esc(p[1])}</td><td style="color:${hrKc(p[2])};font-weight:700">${p[2] == null ? '–' : p[2] + '%'}</td><td>${SC_W[p[0]]}</td><td>${esc(p[3])}</td></tr>`).join('')
        + `<tr class="hrtot"><td>🏆 รวม</td><td colspan="3" style="color:${hrKc(k.total)}">${k.total ?? '–'} / 100</td></tr>`).join('')}</table>
      <div class="hrnote">คะแนนรวม = (% แต่ละเรื่อง × คะแนนเรื่องนั้น) รวมกัน ÷ คะแนนของเรื่องที่มีข้อมูล · LIVE = ร้านที่บันทึก LIVE ÷ เป้า · คุณภาพ = ผล Recorder ครั้งแรก ÷ 90% · ร้านพอใจ = ดาวเฉลี่ย ÷ 4.5 · ตามปัญหา = ปิดทันกำหนด ÷ ครบกำหนด</div>`;
    pages.push(h);
  }
  const hold = document.createElement('div'); hold.style.cssText = 'position:fixed;left:-10000px;top:0'; const wrap = document.createElement('div'); wrap.className = 'hrpdf';
  wrap.innerHTML = pages.map(p => `<div class="hrpage">${p}</div>`).join(''); hold.appendChild(wrap); document.body.appendChild(hold);
  await Promise.all([...wrap.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); try { await document.fonts.ready; } catch { }
  try { await html2pdf().set({ margin: [8, 8, 8, 8], filename: `HR-Report_${D.whoName.split(/[\s(]/)[0]}_${D.X.from}_to_${D.X.to}.pdf`, image: { type: 'jpeg', quality: .95 },
    html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }, pagebreak: { mode: ['css'], before: '.hrpage + .hrpage', avoid: ['.hrg', 'tr', '.hrimg', '.hrqt'] } }).from(wrap).save(); }
  finally { hold.remove(); }
}
async function hrExcel(D) {
  await hrCharts(D); const EX = await hrLoad('https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js', 'ExcelJS');
  const wb = new EX.Workbook(); wb.creator = 'L4U Migration Tracker';
  const F = { name: 'Tahoma', size: 11 }, fill = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + c.replace('#', '') } });
  const soft = c => ({ [HR_COL.g]: 'DCFCE7', [HR_COL.y]: 'FEF3C7', [HR_COL.r]: 'FEE2E2', [HR_COL.x]: 'F1F5F9' }[c] || 'FFFFFF');
  const img = (ws, url, row, w = 760, h = 360) => { const id = wb.addImage({ base64: url, extension: 'png' }); ws.addImage(id, { tl: { col: 0, row }, ext: { width: w, height: h } }); return row + Math.ceil(h / 20) + 1; };
  const title = (ws, t, sub) => { ws.mergeCells('A1:F1'); const c = ws.getCell('A1'); c.value = t; c.font = { name: 'Tahoma', size: 16, bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = fill(HR_COL.navy); c.alignment = { vertical: 'middle', indent: 1 }; ws.getRow(1).height = 32;
    ws.mergeCells('A2:F2'); const d = ws.getCell('A2'); d.value = sub; d.font = { name: 'Tahoma', size: 10, color: { argb: 'FF64748B' } }; };
  const hdr = (ws, r, vals) => { const row = ws.getRow(r); vals.forEach((v, i) => { const c = row.getCell(i + 1); c.value = v; c.font = { ...F, bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = fill(HR_COL.acc); c.alignment = { vertical: 'middle', wrapText: true }; }); row.height = 22; };
  const sec = (ws, r, t) => { ws.mergeCells(r, 1, r, 6); const c = ws.getCell(r, 1); c.value = t; c.font = { name: 'Tahoma', size: 13, bold: true, color: { argb: 'FF0F766E' } }; return r + 1; };
  const hAvg = m => { const v = HQ.map(q => m.health.avg[q[0]]).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => +a + +b, 0) / v.length * 10) / 10 : null; };
  // summary sheet
  const ws0 = wb.addWorksheet('สรุป', { properties: { tabColor: { argb: 'FF0F766E' } } }); ws0.columns = [{ width: 22 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 18 }];
  title(ws0, `📊 ${D.title}`, `${D.range} · สร้างเมื่อ ${D.made}`);
  const names = [...new Set(D.months.flatMap(m => m.kpi.map(k => k.name)))];
  hdr(ws0, 4, ['เดือน', 'Health Check ทีม (/5)'].concat(names.map(n => 'KPI ' + n + ' (/100)')));
  D.months.forEach((m, i) => { const r = ws0.getRow(5 + i); r.getCell(1).value = m.label + (m.partial ? ' *' : ''); const hv = m.health ? hAvg(m) : null; r.getCell(2).value = hv ?? '–'; r.getCell(2).fill = fill(soft(hrHc(hv)));
    names.forEach((n, j) => { const k = m.kpi.find(x => x.name === n); const c = r.getCell(3 + j); c.value = k && k.total != null ? k.total : '–'; c.fill = fill(soft(hrKc(k && k.total))); });
    r.eachCell(c => { c.font = c.font && c.font.bold ? c.font : F; c.alignment = { horizontal: 'center' }; }); });
  let r0 = 6 + D.months.length; ws0.getCell(r0, 1).value = '🟢 ดี (Health ≥ 4 · KPI ≥ 90)   🟡 พอใช้   🔴 ต้องช่วย   * ยังไม่จบเดือน · 🔒 Health Check ไม่ระบุชื่อ แสดงเฉพาะภาพรวมทีม'; ws0.getCell(r0, 1).font = { name: 'Tahoma', size: 9, color: { argb: 'FF64748B' } };
  if (D.trend) img(ws0, D.trend, r0 + 1);
  // one sheet per month
  for (const m of D.months) {
    const ws = wb.addWorksheet(m.label.replace(/[\\/?*[\]:]/g, ''), { properties: { tabColor: { argb: 'FF' + (m.health ? hrHc(hAvg(m)) : HR_COL.acc).slice(1) } } });
    ws.columns = [{ width: 46 }, { width: 14 }, { width: 10 }, { width: 10 }, { width: 10 }, { width: 10 }, { width: 10 }];
    title(ws, `${m.label}${m.partial ? ' (ยังไม่จบเดือน)' : ''} · ${D.whoName}`, D.range); let r = 4;
    if (m.health) { const H = m.health; r = sec(ws, r, `🌱 Health Check · ภาพรวมทีม (ตอบ ${H.answered || H.n}/${D.team} คน · เฉลี่ย ${hAvg(m)} / 5)`);
      hdr(ws, r, ['คำถาม', 'เฉลี่ย (/5)', 'ให้ 1', 'ให้ 2', 'ให้ 3', 'ให้ 4', 'ให้ 5']); r++;
      HQ.forEach(([k, e, t]) => { const row = ws.getRow(r++); const v = H.avg[k]; row.getCell(1).value = `${e} ${t}`; row.getCell(2).value = v ?? '–'; row.getCell(2).fill = fill(soft(hrHc(v))); row.getCell(2).font = { ...F, bold: true, color: { argb: 'FF' + hrHc(v).slice(1) } };
        [1, 2, 3, 4, 5].forEach(n => { const c = row.getCell(2 + n); const x = +((H.dist[k] || {})[n] || 0); c.value = x || ''; if (x) c.fill = fill(['', 'FEE2E2', 'FFEDD5', 'FEF3C7', 'D9F99D', 'BBF7D0'][n]); });
        row.eachCell(c => { if (!c.font || !c.font.bold) c.font = F; }); row.getCell(2).alignment = { horizontal: 'center' }; });
      r = img(ws, m.hImg, r, 760, 370);
      const tx = HT.map(([k, e, t]) => [e + ' ' + t, (H.texts || []).filter(x => x.q === k)]).filter(x => x[1].length);
      if (tx.length) { r = sec(ws, r, '💬 ความเห็นทีม (ไม่ระบุชื่อ · เรียงแบบสุ่ม)'); tx.forEach(([t, L]) => { ws.getCell(r, 1).value = t; ws.getCell(r++, 1).font = { ...F, bold: true };
        L.forEach(x => { ws.mergeCells(r, 1, r, 7); const c = ws.getCell(r, 1); c.value = '“' + x.t + '”'; c.font = { ...F, italic: true }; c.alignment = { wrapText: true }; c.fill = fill('#F8FAFC'); ws.getRow(r).height = Math.max(18, Math.ceil(String(x.t).length / 90) * 16); r++; }); }); r++; } }
    if (m.goals.length) { r = sec(ws, r, '🎯 เป้าหมายส่วนตัว'); hdr(ws, r++, ['ชื่อ / เรื่อง', 'เป้าหมาย', '', '', '', '', '']); ws.mergeCells(r - 1, 2, r - 1, 7);
      m.goals.forEach(g => { const [how, help] = String(g.how || '').split('\n🙌 ช่วย: '); ws.getCell(r, 1).value = `${g.name}\n${g.area || ''}`; ws.mergeCells(r, 2, r, 7);
        ws.getCell(r, 2).value = [`🎯 ${g.goal || ''}`, how ? `วิธี: ${how}` : '', help ? `🙌 ขอให้ช่วย: ${help}` : '', g.prev_progress ? `↩️ เป้าเดือนก่อนทำได้ ${g.prev_progress}/5 ${g.prev_note || ''}` : ''].filter(Boolean).join('\n');
        [1, 2].forEach(i => { const c = ws.getCell(r, i); c.font = F; c.alignment = { wrapText: true, vertical: 'top' }; }); ws.getRow(r).height = 70; r++; }); r++; }
    if (m.kpi.length) { r = sec(ws, r, '⭐ KPI Scorecard (เต็ม 100)'); hdr(ws, r++, ['ชื่อ / เรื่อง', '%', 'คะแนนเต็ม', 'ที่มา', '', '', '']); ws.mergeCells(r - 1, 4, r - 1, 7);
      m.kpi.forEach(k => { const t = ws.getRow(r++); t.getCell(1).value = `🏆 ${k.name} — รวม`; t.getCell(2).value = k.total ?? '–'; t.getCell(3).value = 100; [1, 2, 3].forEach(i => { t.getCell(i).font = { ...F, bold: true }; t.getCell(i).fill = fill(soft(hrKc(k.total))); });
        k.parts.forEach(p => { const row = ws.getRow(r); row.getCell(1).value = '    ' + p[1]; row.getCell(2).value = p[2] == null ? '–' : p[2] / 100; if (p[2] != null) row.getCell(2).numFmt = '0%'; row.getCell(2).font = { ...F, bold: true, color: { argb: 'FF' + hrKc(p[2]).slice(1) } };
          row.getCell(3).value = SC_W[p[0]]; ws.mergeCells(r, 4, r, 7); row.getCell(4).value = p[3]; [1, 3, 4].forEach(i => row.getCell(i).font = F); r++; }); });
      ws.mergeCells(r, 1, r, 7); const n = ws.getCell(r, 1); n.value = 'คะแนนรวม = (% แต่ละเรื่อง × คะแนนเรื่องนั้น) รวมกัน ÷ คะแนนของเรื่องที่มีข้อมูล · LIVE = ร้านที่บันทึก LIVE ÷ เป้า · คุณภาพ = ผล Recorder ครั้งแรก ÷ 90% · ร้านพอใจ = ดาวเฉลี่ย ÷ 4.5 · ตามปัญหา = ปิดทันกำหนด ÷ ครบกำหนด';
      n.font = { name: 'Tahoma', size: 9, color: { argb: 'FF64748B' } }; n.alignment = { wrapText: true }; ws.getRow(r).height = 30; r += 2; r = img(ws, m.kImg, r, 760, 355); }
  }
  const buf = await wb.xlsx.writeBuffer(); const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `HR-Report_${D.whoName.split(/[\s(]/)[0]}_${D.X.from}_to_${D.X.to}.xlsx`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
/* 🎯 FY2027 goals from the management meeting — Manager only (table mgr_docs, RLS = manager) · tick what is done */
async function viewFy27() {
  $('#main').innerHTML = '<div class="card"><p class="muted">กำลังโหลด…</p></div>';
  if (!isMgr()) { $('#main').innerHTML = '<div class="card">เฉพาะ Manager</div>'; return; }
  const { data, error } = await sb.from('mgr_docs').select('body,updated_at').eq('key', 'fy2027').maybeSingle();
  if (error || !data) { $('#main').innerHTML = `<div class="card">โหลดไม่ได้ ${esc(error ? error.message : '')}</div>`; return; }
  const doc = data.body; doc.done = doc.done || {};
  const key = (gi, bi, ri, ii) => `${gi}.${bi}.${ri}.${ii}`;
  const cnt = (gi, bi) => { let n = 0, d = 0; doc.groups[gi].blocks[bi].rows.forEach((r, ri) => r.items.forEach((_, ii) => { n++; if (doc.done[key(gi, bi, ri, ii)]) d++; })); return [d, n]; };
  const qcls = q => /Q1/.test(q) ? 'q1' : /Q2/.test(q) ? 'q2' : /Q3/.test(q) ? 'q3' : 'qx';
  const html = doc.groups.map((g, gi) => `<div class="card fyg"><h2>${gi === 0 ? '🏢' : '🌏'} ${esc(g.name)}</h2>
    ${g.blocks.map((b, bi) => { const [d, n] = cnt(gi, bi); const pc = n ? Math.round(100 * d / n) : 0;
      return `<div class="fyb"><div class="fyh"><b>${esc(b.h)}</b><span class="fyp"><i style="width:${pc}%"></i></span><span class="small muted">${d}/${n} เสร็จ</span></div>
      <div class="fyrows">${b.rows.map((r, ri) => `<div class="fyr"><div class="fyq ${qcls(r.q)}">${esc(r.q)}</div><div><div class="fyf">${esc(r.focus)}</div>
        ${r.items.map((it, ii) => { const k = key(gi, bi, ri, ii), on = doc.done[k]; return `<label class="fyi${on ? ' on' : ''}"><input type="checkbox" data-fy="${k}" ${on ? 'checked' : ''}> <span>${esc(it)}</span>${on ? ` <span class="small muted">✓ ${fd(on)}</span>` : ''}</label>`; }).join('')}</div></div>`).join('')}</div></div>`; }).join('')}</div>`).join('');
  $('#main').innerHTML = `<div class="card"><h2>🎯 ${esc(doc.title || 'เป้าหมาย FY2027')} <small>🔒 เห็นเฉพาะ Manager · ติ๊กเมื่อทำสำเร็จ · อัปเดตล่าสุด ${fd(String(data.updated_at).slice(0, 10))}</small></h2>
    <p class="small muted" style="margin:4px 0 0">ตัวเลขจริงของ CW (LIVE ต่อวัน/สัปดาห์/เดือน) ดูที่ KPI Dashboard · Setup accuracy ดูที่ Audit Reports · ความพึงพอใจทีมดูที่ Health Check ผล</p></div>${html}`;
  document.querySelectorAll('[data-fy]').forEach(c => c.onchange = async () => {
    if (c.checked) doc.done[c.dataset.fy] = C.iso(C.today()); else delete doc.done[c.dataset.fy];
    const { error: e2 } = await sb.from('mgr_docs').update({ body: doc, updated_at: new Date().toISOString() }).eq('key', 'fy2027');
    if (e2) toast(e2.message, true); viewFy27(); });
}
async function viewHealthRes() {
  $('#main').innerHTML = '<div id="hsum"><div class="card"><p class="muted">กำลังโหลด…</p></div></div><div id="hgoals"></div>';
  if (!(S.me && S.me.is_manager)) { $('#hsum').innerHTML = '<div class="card">เฉพาะ Manager</div>'; return; }
  await Promise.all([healthSummary(), hGoalsMgr()]);
}
async function healthSummary() {
  const { data: h, error } = await sb.rpc('health_summary'); const box = $('#hsum'); if (!box) return;
  if (error || !h) { box.innerHTML = `<div class="card"><p class="muted">โหลดผลไม่ได้${error ? ': ' + esc(error.message) : ''}</p></div>`; return; }
  const D = h.dist || {}; const dist = k => { const d = D[k] || {}; const n = [1, 2, 3, 4, 5].reduce((a, v) => a + (+d[v] || 0), 0); if (!n) return '';
    return `<div class="hdist">${[1, 2, 3, 4, 5].map(v => `<span class="hd${v}" title="ให้ ${v} คะแนน: ${+d[v] || 0} คน" style="flex:${+d[v] || 0}">${d[v] ? v + (d[v] > 1 ? '×' + d[v] : '') : ''}</span>`).join('')}</div>`; };
  const M = h.months || []; const cur = M.find(m => m.period === h.period), prev = M.find(m => m.period < h.period);
  const col = v => v == null ? '' : v >= 4 ? 'hgood' : v >= 3 ? 'hmid' : 'hbad';
  const arrow = (a, b) => a == null || b == null ? '' : a > b ? ` <span class="hup">↑ ${(a - b).toFixed(1)}</span>` : a < b ? ` <span class="hdn">↓ ${(b - a).toFixed(1)}</span>` : ' <span class="muted">=</span>';
  const ml = p => new Date(p + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
  const rows = HQ.map(([k, e, t]) => { const c = cur && cur.avg[k], pv = prev && prev.avg[k];
    return `<tr><td>${e} ${esc(t)}</td><td class="num"><span class="hv ${col(c)}">${c ?? '–'}</span>${arrow(c, pv)}</td><td style="min-width:150px">${dist(k)}</td>${M.slice(0, 6).filter(m => m.period !== h.period).map(m => `<td class="num small ${col(m.avg[k])}">${m.avg[k]}</td>`).join('')}</tr>`; }).join('');
  const texts = HT.map(([k, e, t]) => { const L = (h.texts || []).filter(x => x.q === k && String(x.t).trim()); return L.length ? `<div class="hsec">${e} ${esc(t)}</div>${L.map(x => `<div class="htx">“${esc(x.t)}”</div>`).join('')}` : ''; }).join('');
  box.innerHTML = `<div class="card"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">📊 ผลรวมของทีม <small>เห็นเฉพาะ Manager · ตอบแล้ว ${h.answered}/${h.team} คน</small></h2><button class="btn p" id="hrxb">📤 Export ให้ HR (Excel / PDF)</button></div>
    ${(h.talk || []).length ? `<div class="htalkbox">🙋 อยากคุยตัวต่อตัว: <b>${h.talk.map(esc).join(', ')}</b></div>` : ''}
    ${cur ? `<div class="tw"><table class="rtab"><thead><tr><th>คำถาม</th><th class="num">${ml(h.period)}</th><th>คำตอบเดือนนี้ (คะแนน × คน)</th>${M.slice(0, 6).filter(m => m.period !== h.period).map(m => `<th class="num">${ml(m.period)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
      <div class="small muted" style="margin-top:6px">คะแนนเฉลี่ย 1–5 · 🟢 4 ขึ้นไป · 🟡 3–3.9 · 🔴 ต่ำกว่า 3 · ลูกศรเทียบกับเดือนก่อน</div>` : '<p class="muted">เดือนนี้ยังไม่มีคำตอบ</p>'}
    ${texts ? `<div style="margin-top:10px">${texts}</div><div class="small muted">ข้อความสลับลำดับทุกครั้งที่เปิด เพื่อไม่ให้เดาได้ว่าใครเขียน</div>` : ''}</div>`;
  $('#hrxb').onclick = () => hrExportModal();
}
/* 🍽️ Food Amigo — stand-alone training page for the new system (not linked to other data) */
function viewAmigo() {
  S.amg = S.amg || {};
  $('#main').innerHTML = `<div class="card amigo"><div class="row" style="align-items:center;gap:8px"><h2 style="flex:1;margin:0">🍽️ Food Amigo <small>คู่มือการใช้ระบบใหม่ · หน้าเฉพาะกิจ</small></h2>
      ${(() => { let m = {}; try { m = JSON.parse(content('amigo_share') || '{}'); } catch { } const ok = u => /^https:\/\/docs\.google\.com\//.test(u || '');
        return [['platform_sheet', '📋 Online ordering platform comparison'], ['feedback_sheet', '📊 System Feedback Summary']].filter(([k]) => ok(m[k])).map(([k, t]) => `<a class="btn s p" href="${esc(m[k])}" target="_blank" rel="noopener">${t}</a>`).join(''); })()}
      ${S.me && S.me.is_manager ? '<button class="btn s" id="amshare">🔗 ลิงก์แชร์ (ไม่ต้องล็อกอิน)</button>' : ''}</div><div id="amsharebox"></div>
    <div class="amgoal"><div class="amtag">🎯 GOAL · FOOD AMIGO</div>
      <div class="amh">1. Online Ordering System (CW)</div>
      <div class="amsub">Testing &amp; Alternative Providers</div>
      <ol class="amlist">
        <li>Resolve CW printer issues before scaling migration</li>
        <li>FoodAmigo Plan — pilot customers to get feedback and check features
          <div class="amkpi"><span><b>5</b> live in 🇺🇸 USA</span><span><b>3</b> in 🇦🇺 AU <small>(Marketing)</small></span><span><b>All</b> 🇬🇧 UK stores</span><span class="amdue">📅 within <b>15 Jan</b></span></div>
          <div class="amnext">➡️ <b>Next step</b> · once all 🇬🇧 UK stores are done, raise the target to <b>10</b> per country: <span><b>10</b> 🇺🇸 USA</span><span><b>10</b> 🇬🇧 UK</span></div></li>
      </ol></div></div><div id="amguides"></div>`;
  const shareMap = () => { try { return JSON.parse(content('amigo_share') || '{}'); } catch { return {}; } };
  mountGuides($('#amguides'), amigoUrls, S.amg, async () => { const { data, error } = await sb.functions.invoke('amigo-videos', { body: {} }); if (error) throw error; return data; },
    { mgr: !!(S.me && S.me.is_manager), onPage: pg => accessLog('page', 'amigo/' + pg), cwAfter: () => { S.noTk = true; try { return { a: afterA(), b: flyerBlock(), it: afterIT(), d: afterD(), e: oldSysBlock() }; } finally { S.noTk = false; } },
      bindCw: root => { bindFlyers(); root.querySelectorAll('[data-new]').forEach(b => b.onclick = () => activityModal(b.dataset.new));
        if (!document.getElementById('fbbox')) { const fw = document.createElement('div'); fw.className = 'card fbwrap'; fw.id = 'feedback'; fw.innerHTML = '<div class="row" style="align-items:center;gap:12px"><div class="an">G</div><div><b style="font-size:16px">Feedback & Tools</b> <span class="small muted">ข้อเสนอแนะจากร้าน (Online Order) และเครื่องมือที่ทีมอยากได้ — เจอระหว่าง LIVE ก็บันทึกที่นี่</span></div></div><div id="fbbox"></div>'; root.after(fw); viewFeedback(); } const cm = root.querySelector('#cpmsg'); if (cm) cm.onclick = () => navigator.clipboard.writeText(content('howto_msg')).then(() => toast('คัดลอกข้อความแล้ว'));
        root.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => navigator.clipboard.writeText(b.dataset.cp).then(() => toast('คัดลอกแล้ว')));
        root.querySelectorAll('[data-zoom]').forEach(im => im.onclick = () => openModal(`<img src="${esc(im.dataset.zoom)}" style="width:100%;border-radius:10px"><div class="actions"><button class="btn" onclick="document.getElementById('modal').click()">ปิด</button></div>`)); },
      nextQueue: () => { let q = null; try { q = JSON.parse(content('fa_next_queue') || 'null'); } catch { } if (!q || !Array.isArray(q.stores)) return null;
        const liveK = new Set((S.acts || []).filter(a => a.kind === 'live').map(a => rkey(a.store_name || '')));
        const apK = new Map((S.acts || []).filter(a => a.kind === 'appointment' && /Scheduled|Rescheduled/.test(a.status || '')).map(a => [rkey(a.store_name || ''), a.act_date || String(a.appt_at || '').slice(0, 10)]));
        const hit = (set, n) => { const k = rkey(n); for (const x of (set instanceof Map ? set.keys() : set)) if (x && (x === k || x.includes(k) || k.includes(x))) return set instanceof Map ? set.get(x) : true; return null; };
        return Object.assign({}, q, { stores: q.stores.map(x => Object.assign({}, x, { live: !!hit(liveK, x.name), appt: hit(apK, x.name) || '' })) }); },
      recorderDine: async () => { const { data, error } = await sb.from('recorder_runs').select('store_name, created_at, summary').ilike('mode', '%food amigo%').not('summary->oldDineIn', 'is', null).order('created_at', { ascending: false }).limit(1000); if (error) throw error;
        const seen = new Set(), out = []; for (const r of data || []) { const d = (r.summary || {}).oldDineIn; if (!d || seen.has(r.store_name)) continue; seen.add(r.store_name);
          out.push({ store: r.store_name, at: new Date(r.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), status: d.status, orders: d.orders, tables: ((r.summary || {}).faTables || []).length }); } return out; },
      recorderTables: async () => { const { data, error } = await sb.from('recorder_runs').select('store_name, created_at, summary').ilike('mode', '%food amigo%').not('summary->faTables', 'is', null).order('created_at', { ascending: false }).limit(400); if (error) throw error;
        const seen = new Set(), out = []; for (const r of data || []) { const T = (r.summary || {}).faTables; if (!Array.isArray(T) || !T.length || seen.has(r.store_name)) continue; seen.add(r.store_name);
          out.push({ store: r.store_name, shown: (r.summary || {}).storeShown || '', at: new Date(r.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }), tables: T.filter(t => t && t.url) }); } return out; },
      stores: (() => { const list = async () => { const { data, error } = await sb.from('fa_stores').select('id,name,country,note,created_by,created_at').order('name'); if (error) throw error; return data || []; };
        const o = { list }; if (S.me && !S.me.is_visitor) { o.add = async rows => { for (const r of rows) { const { error } = await sb.from('fa_stores').insert({ ...r, created_by: S.me.name || S.me.email || null }); if (error && !/duplicate|unique/i.test(error.message)) throw error; } return list(); };
          if (S.me.is_manager) o.del = async id => { const { error } = await sb.from('fa_stores').delete().eq('id', id); if (error) throw error; return list(); }; } return o; })(),
      creds: async pw => { const { data, error } = await sb.functions.invoke('amigo-creds-unlock', { body: Object.assign({ password: pw }, devInfo()) });
        if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch { } throw new Error(m); } return data.creds; }, tpl: k => content('tpl_' + k),
      saveTpl: async (k, text) => { const key = 'tpl_' + k; const { error } = await sb.from('content').upsert({ key, body: String(text || ''), updated_at: new Date().toISOString() }, { onConflict: 'key' }); if (error) { toast(error.message, true); return false; } const c = (S.content || []).find(x => x.key === key); if (c) c.body = String(text || ''); else (S.content = S.content || []).push({ key, body: String(text || '') }); toast('บันทึกข้อความแล้ว 📋'); return true; },
      delTpl: async k => { const key = 'tpl_' + k; const { error } = await sb.from('content').upsert({ key, body: '', updated_at: new Date().toISOString() }, { onConflict: 'key' }); if (error) { toast(error.message, true); return false; } const c = (S.content || []).find(x => x.key === key); if (c) c.body = ''; toast('คืนค่าเริ่มต้นแล้ว'); return true; },
      get: id => shareMap()[id], set: async (id, u) => { const m = shareMap(); if (u) m[id] = u; else delete m[id];
      const { error } = await sb.from('content').upsert({ key: 'amigo_share', body: JSON.stringify(m), updated_at: new Date().toISOString() }, { onConflict: 'key' });
      if (error) return toast(error.message, true); const c = (S.content || []).find(x => x.key === 'amigo_share'); if (c) c.body = JSON.stringify(m); else if (S.content) S.content.push({ key: 'amigo_share', body: JSON.stringify(m) }); toast('บันทึกลิงก์แล้ว'); } });
  if ($('#amshare')) $('#amshare').onclick = () => amShareBox(false);
}
// signed URLs for the private guide files (cached ~50 min)
async function amigoUrls(paths) {
  S.amgUrl = S.amgUrl || {}; const fresh = p => S.amgUrl[p] && S.amgUrl[p].t > Date.now() - 50 * 60000;
  const need = paths.filter(p => !fresh(p));
  if (need.length) { try { const { data } = await sb.storage.from('guides').createSignedUrls(need, 3600);
    (data || []).forEach(d => { if (d.signedUrl) S.amgUrl[d.path] = { u: d.signedUrl, t: Date.now() }; }); } catch { } }
  const o = {}; paths.forEach(p => { if (S.amgUrl[p]) o[p] = S.amgUrl[p].u; }); return o;
}
async function amShareBox(rotate) {
  const box = $('#amsharebox'); if (!box) return;
  if (rotate && !confirm('สร้างลิงก์ใหม่? ลิงก์เดิมที่ส่งไปแล้วจะเปิดไม่ได้อีก')) return;
  const { data, error } = await sb.rpc(rotate ? 'amigo_share_rotate' : 'amigo_share_get'); if (error || !data) { toast('สร้างลิงก์ไม่ได้'); return; }
  const url = location.origin + '/amigo.html#t=' + data;
  box.innerHTML = `<div class="amshare"><div class="small" style="font-weight:700">🔗 ลิงก์สำหรับทีมที่ไม่มี login — เปิดได้ทุกหน้าโดยไม่ต้องล็อกอิน · All Credentials ล็อกไว้ ต้องใส่รหัส Visitor · ⚠️ ข้อมูลภายใน ห้ามส่งให้ร้านหรือคนนอก · ถ้าลิงก์หลุดให้กด 🔄 สร้างลิงก์ใหม่</div>
    <div class="row" style="gap:8px;margin-top:6px"><input id="amurl" readonly value="${esc(url)}" style="flex:1"><button class="btn s" id="amcopy">📋 คัดลอก</button><a class="btn s" href="${esc(url)}" target="_blank" rel="noopener">เปิดดู</a><button class="btn s" id="amrot" title="ลิงก์เดิมจะใช้ไม่ได้">🔄 สร้างลิงก์ใหม่</button></div></div>`;
  $('#amcopy').onclick = async () => { try { await navigator.clipboard.writeText(url); } catch { $('#amurl').select(); document.execCommand('copy'); } toast('คัดลอกลิงก์แล้ว 📋'); };
  $('#amrot').onclick = () => amShareBox(true);
}
function viewAudit() {
  const q = (S.auQ || '').toLowerCase(); const isFa = x => /food\s*amigo/i.test((x && x.mode) || '');
  const runOf = r => (S.runs || []).find(x => x.run_key && x.run_key === r.run_key);
  /* latest result per store only (older runs of the same store are hidden unless "show all" is ticked) */
  const latest = L => { if (S.auAll) return L; const seen = new Set(); return L.slice().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))).filter(r => { const k = rkey(r.store_name); if (!k || seen.has(k)) return !k; seen.add(k); return true; }); };
  const list0 = (S.reports || []).filter(r => (!q || (r.store_name || '').toLowerCase().includes(q)) && !isFa(runOf(r)));
  const fa0 = (S.runs || []).filter(r => isFa(r) && (!q || (r.store_name || '').toLowerCase().includes(q)));
  const list = latest(list0), fa = latest(fa0);
  const pc = v => v === null || v === undefined ? '–' : `<b style="color:${v >= 100 ? 'var(--goodT)' : v >= 90 ? 'var(--warnT)' : 'var(--badT)'}">${v}%</b>`;
  const cnt = (r, st) => (r.checks || []).filter(c => c.status === st).length;
  const faRow = r => { const open = S.auFa === r.id; const bad = (r.checks || []).filter(c => c.status !== 'PASS');
    return `<tr><td class="small" style="white-space:nowrap">${fmtDT(r.created_at)}</td><td><b>${esc(r.store_name)}</b>${r.summary && r.summary.storeShown && rkey(r.summary.storeShown) !== rkey(r.store_name) ? `<div class="small muted">ใน Food Amigo: ${esc(r.summary.storeShown)}</div>` : ''}</td>
      <td class="num">${pc(r.backend_percent)}</td><td class="small" style="white-space:nowrap"><span style="color:var(--goodT)">✅ ${cnt(r, 'PASS')}</span> · <span style="color:var(--badT)">❌ ${cnt(r, 'FAIL')}</span> · <span style="color:var(--warnT)">🔍 ${cnt(r, 'REVIEW')}</span></td>
      <td class="small">🤖 ${esc(opName(r.operator))}</td><td><button class="btn s ${open ? '' : 'p'}" data-aufa="${r.id}">${open ? 'ซ่อน' : 'ดูผล'}</button></td></tr>
      ${open ? `<tr><td colspan="6" style="background:#FFF7ED"><div class="small" style="margin-bottom:4px"><b>ข้อที่ต้องแก้ / ต้องเทียบกับ Gloria Food</b></div>${bad.length ? `<ul class="small" style="margin:0;padding-left:18px">${bad.map(c => `<li><b style="color:${c.status === 'FAIL' ? 'var(--badT)' : 'var(--warnT)'}">${c.status === 'FAIL' ? '❌' : '🔍'} ${esc(String(c.field || '').replace(/^\[i\d+\]\s*/, ''))}</b> · ตอนนี้: <code>${esc(c.new || '')}</code>${c.action ? `<div class="muted">→ ${esc(c.action)}</div>` : ''}</li>`).join('')}</ul>` : '<span class="small" style="color:var(--goodT)">ผ่านทุกข้อ 🎉</span>'}
        <div class="small muted" style="margin-top:4px">✅ ผ่าน: ${esc((r.checks || []).filter(c => c.status === 'PASS').map(c => String(c.field || '').replace(/^\[i\d+\]\s*/, '').split(':')[0]).join(' · ') || '–')}</div></td></tr>` : ''}`; };
  $('#main').innerHTML = `${recorderCard(true)}
  <div class="card"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">📄 Audit Reports ทุกร้าน <small>แยกตามระบบ · ซ้าย CloudWaitress · ขวา Food Amigo</small></h2>
    <button class="btn s ${S.auAll ? 'p' : ''}" id="auall" style="margin-right:8px;white-space:nowrap">${S.auAll ? '🕘 แสดงทุกครั้ง · กดเพื่อดูแค่ผลล่าสุด' : '🕘 ดูทุกครั้ง (ประวัติ)'}</button><input id="auq" placeholder="ค้นหาชื่อร้าน" value="${esc(S.auQ || '')}" style="width:220px">${content('mig_drive') ? `<a class="btn s" href="${esc(content('mig_drive'))}" target="_blank" rel="noopener">📁 วิดีโอ Final Proof (Drive)</a>` : ''}</div>
  <div class="ausplit">
   <div class="aucol cw"><div class="auhead"><b>☁️ CloudWaitress</b> <span class="small">Compare Report (PDF) · OLD vs NEW · ${S.auAll ? list.length + ' ไฟล์' : list.length + ' ร้าน · ผลล่าสุด'}</span></div>
    <div class="tw"><table><thead><tr><th>วันที่</th><th>ร้าน</th><th class="num">เมนู</th><th class="num">หลังบ้าน</th><th class="num">รวม</th><th>ตรวจโดย</th><th></th></tr></thead><tbody>
    ${list.map(r => { const run = runOf(r); return `<tr><td class="small" style="white-space:nowrap">${fmtDT(r.created_at)}</td><td><b>${esc(r.store_name)}</b></td>
      <td class="num">${run ? pc(run.menu_percent) : '–'}</td><td class="num">${run ? pc(run.backend_percent) : '–'}</td><td class="num">${run ? pc(run.overall_percent) : esc(r.score || '–')}</td>
      <td class="small">${r.run_key ? '🤖 ' : ''}${r.run_key ? esc(opName(r.uploaded_by)) : esc(memberName(r.uploaded_by))}</td>
      <td style="white-space:nowrap"><button class="btn s p" data-dl="${r.id}" title="${esc(r.file_name)}">📄 เปิด</button> ${isMgr() ? `<button class="btn s r" data-rd="${r.id}">ลบ</button>` : ''}</td></tr>`; }).join('')
      || '<tr><td colspan="7" class="muted">ยังไม่มี PDF</td></tr>'}</tbody></table></div></div>
   <div class="aucol fa"><div class="auhead"><b>🍽️ Food Amigo</b> <span class="small">Recorder โหมด Check Food Amigo — OLD + NEW · เทียบกับระบบเก่าให้เอง · ${S.auAll ? fa.length + ' ครั้ง' : fa.length + ' ร้าน · ผลล่าสุด'}</span></div>
    <div class="tw"><table><thead><tr><th>วันที่</th><th>ร้าน</th><th class="num">ผ่าน</th><th>ผล</th><th>ตรวจโดย</th><th></th></tr></thead><tbody>
    ${fa.map(faRow).join('') || '<tr><td colspan="6" class="muted">ยังไม่มีผลตรวจ Food Amigo · เปิด LFY Recorder (V18.73 ขึ้นไป) › Run mode <b>Check Food Amigo — NEW</b></td></tr>'}</tbody></table></div>
    <div class="small muted" style="margin-top:6px">✅ ผ่าน · ❌ ต้องแก้ · 🔍 Recorder อ่านเองไม่ได้ ต้องเปิดดูเอง (เช่น หน้า Website editor) หรือต้องคุยกับร้านก่อน</div></div>
  </div></div>`;
  bindRecorder();
  if ($('#auall')) $('#auall').onclick = () => { S.auAll = !S.auAll; viewAudit(); };
  $('#auq').onchange = e => { S.auQ = e.target.value; viewAudit(); };
  document.querySelectorAll('[data-aufa]').forEach(b => b.onclick = () => { S.auFa = S.auFa === +b.dataset.aufa ? null : +b.dataset.aufa; viewAudit(); });
  document.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => openReport(b.dataset.dl));
  document.querySelectorAll('[data-rd]').forEach(b => b.onclick = async () => {
    const r = S.reports.find(x => String(x.id) === b.dataset.rd); if (!confirm('ลบไฟล์ ' + r.file_name + '?')) return;
    await sb.storage.from('audit-reports').remove([r.file_path]); await save(sb.from('reports').delete().eq('id', r.id), 'ลบแล้ว');
  });
}

// --- Feedback & Tools ---
const FB_CAT = ['Client Online Order', 'Internal Migration Helper'];
function viewFeedback() {
  const cat = S.fbCat || ''; const q = (S.fbQ || '').toLowerCase();
  const list = (S.feedback || []).filter(f => (!cat || f.category === cat) && (!q || [f.title, f.detail, f.tags, f.submitter].join(' ').toLowerCase().includes(q)));
  const cnt = c => (S.feedback || []).filter(f => !c || f.category === c).length;
  const host = $('#fbbox') || $('#main');
  host.innerHTML = `<div class="card"><div class="row" style="align-items:center"><h2 style="flex:1;margin:0">Feedback & Internal Tools <small>ข้อเสนอแนะจากลูกค้า และเครื่องมือที่ทีมต้องการ</small></h2>
    <button class="btn" id="fx">Export CSV</button><button class="btn" id="ft2">Export TXT</button><button class="btn p" id="fn">+ New Feedback / Request</button></div>
    <div class="row" style="margin-top:10px">${[['', 'All Items'], [FB_CAT[0], '1. Client Online Order'], [FB_CAT[1], '2. Internal Migration Helper']].map(c => `<button class="btn s ${c[0] === cat ? 'p' : ''}" data-fc="${c[0]}">${c[1]} (${cnt(c[0])})</button>`).join('')}
      <input id="fq" placeholder="Search feedback, tags, keywords..." value="${esc(S.fbQ || '')}" style="flex:1;min-width:200px"></div></div>
  ${list.map(f => `<div class="card"><div class="row" style="align-items:center"><div style="flex:1"><b>${esc(f.title)}</b> ${badge(f.category === FB_CAT[0] ? 'Client Online Order' : 'Internal Helper', f.category === FB_CAT[0] ? 'blue' : 'grey')} ${badge(f.status, f.status === 'Done' ? 'good' : f.status === 'Rejected' ? 'bad' : f.status === 'In Review' ? 'warn' : 'grey')}
    <div class="small muted">${esc(f.submitter || '')} · ${fmtDT(f.created_at)}</div></div>${isMgr() || f.created_by === curUid() ? `<button class="btn s" data-fe="${f.id}">แก้ไข</button>` : ''}</div>
    <p style="white-space:pre-wrap;margin:8px 0">${esc(f.detail || '')}</p>${(f.tags || '').split(',').map(t => t.trim()).filter(Boolean).map(t => `<span class="badge b-grey">#${esc(t)}</span> `).join('')}</div>`).join('') || '<div class="card muted">ไม่พบรายการ</div>'}`;
  document.querySelectorAll('[data-fc]').forEach(b => b.onclick = () => { S.fbCat = b.dataset.fc; viewFeedback(); });
  $('#fq').oninput = e => { S.fbQ = e.target.value; const p = e.target.selectionStart; viewFeedback(); const el = $('#fq'); el.focus(); el.setSelectionRange(p, p); };
  $('#fn').onclick = () => fbModal(null);
  document.querySelectorAll('[data-fe]').forEach(b => b.onclick = () => fbModal(S.feedback.find(f => String(f.id) === b.dataset.fe)));
  const rows = () => [['Category', 'Title', 'Submitter', 'Description', 'Tags', 'Status', 'Created']].concat(list.map(f => [f.category, f.title, f.submitter, f.detail, f.tags, f.status, f.created_at]));
  $('#fx').onclick = () => download('feedback.csv', toCsv(rows()));
  $('#ft2').onclick = () => download('feedback.txt', list.map(f => `[${f.category}] ${f.title} (${f.status})\nBy: ${f.submitter || ''}\n${f.detail || ''}\nTags: ${f.tags || ''}\n`).join('\n'));
}
function fbModal(f) {
  const isNew = !f; f = f || { category: FB_CAT[0], submitter: S.me.name, status: 'Open' };
  openModal(`<h3>${isNew ? 'Log Feedback / Feature Request' : 'แก้ไข Feedback'}</h3><div id="ff">
    <label>Category (หมวดหมู่) *</label><select name="category">${FB_CAT.map(c => `<option ${c === f.category ? 'selected' : ''}>${c}</option>`).join('')}</select>
    <label>Feature / Title (หัวข้อเรื่อง) *</label><input name="title" value="${esc(f.title || '')}" placeholder="e.g., Support custom delivery fee rules...">
    <label>Submitter / Store Name (ผู้ส่งเรื่อง / ร้านค้า) *</label><input name="submitter" value="${esc(f.submitter || '')}">
    <label>Description (รายละเอียด) *</label><textarea name="detail">${esc(f.detail || '')}</textarea>
    <label>Tags (คั่นด้วย comma)</label><input name="tags" value="${esc(f.tags || '')}" placeholder="Online Order, Modifier, LINE">
    ${isMgr() ? `<label>Status</label><select name="status">${opts(['Open', 'In Review', 'Done', 'Rejected'], f.status)}</select>` : ''}</div>
    <div class="actions">${!isNew ? '<button class="btn r" id="del" style="margin-right:auto">ลบ</button>' : ''}<button class="btn" id="cx">Cancel</button><button class="btn p" id="sv">Save Entry</button></div>`);
  $('#cx').onclick = closeModal;
  if ($('#del')) $('#del').onclick = async () => { if (confirm('ลบรายการนี้?')) { closeModal(); await save(sb.from('feedback').delete().eq('id', f.id), 'ลบแล้ว'); } };
  $('#sv').onclick = async () => {
    const d = formData($('#ff')); if (!d.title || !d.submitter || !d.detail) return toast('กรุณากรอกช่องที่มี * ให้ครบ', true);
    closeModal(); await save(isNew ? sb.from('feedback').insert(d) : sb.from('feedback').update(d).eq('id', f.id), 'Saved');
  };
}

// ---------------- new version notice ----------------
(function watchVersion() {
  let tag = null;
  const check = async () => { try { const r = await fetch('/app.js', { method: 'HEAD', cache: 'no-store' }); const t = r.headers.get('etag') || r.headers.get('last-modified');
    if (!t) return; if (tag === null) { tag = t; return; }
    if (t !== tag && !document.getElementById('newver')) { const d = document.createElement('div'); d.id = 'newver'; d.className = 'newver';
      d.innerHTML = '🆕 มีเวอร์ชันใหม่ของเว็บ <button class="btn s p">รีเฟรชเลย</button>'; d.querySelector('button').onclick = () => location.reload(); document.body.appendChild(d); } } catch { } };
  check(); setInterval(check, 120000); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
})();

// ---------------- boot ----------------
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
let subscribed = false;
sb.auth.onAuthStateChange(async (_ev, session) => {
  S.session = session;
  if (!session) { renderLogin(); return; }
  try { await loadAll(); render(); if (!subscribed) { subscribe(); subscribed = true; } }
  catch (e) { console.error(e); $('#app').innerHTML = `<div class="login"><h1>Could not load data</h1><p>${esc(e.message || e)}</p><button class="btn" onclick="location.reload()">Retry</button></div>`; }
});

/* Keep each tab where you left it: page position + inner scroll boxes (e.g. Log การตรวจเช็ค), until refresh */
{
  const scrollKey = (el, i) => { const c = el.closest('.card'); const h = c && c.querySelector('h2,h3'); return ((h && h.textContent) || '').trim().slice(0, 40) + '|' + i; };
  const scrollables = () => [...document.querySelectorAll('#main *')].filter(e => !e.closest('.cxpage') && e.scrollHeight > e.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
  const save = () => { const t = S.__renderedTab; if (!t) return; S.__sc = S.__sc || {}; const els = {}; scrollables().forEach((e, i) => { els[scrollKey(e, i)] = e.scrollTop; }); S.__sc[t] = { y: window.scrollY, els }; };
  const restore = () => { const s = (S.__sc || {})[S.tab]; S.__renderedTab = S.tab; if (!s) return; scrollables().forEach((e, i) => { const v = s.els[scrollKey(e, i)]; if (v) e.scrollTop = v; }); if (s.y) window.scrollTo(0, s.y); };
  /* <details> stay open / closed exactly as the user left them (only the user folds them) */
  const detKeys = () => { const seen = {}; return [...document.querySelectorAll('#main details')].map(d => { const sm = d.querySelector('summary'); const t = ((sm && sm.textContent) || '').replace(/[0-9]+/g, '#').replace(/\s+/g, ' ').trim().slice(0, 60); seen[t] = (seen[t] || 0) + 1; return [d, t + '|' + seen[t]]; }); };
  const dsave = () => { const t = S.__renderedTab; if (!t) return; S.__det = S.__det || {}; const m = S.__det[t] = S.__det[t] || {}; detKeys().forEach(([d, k]) => { m[k] = d.open; }); };
  const drestore = () => { const m = (S.__det || {})[S.tab] || {}; detKeys().forEach(([d, k]) => { if (k in m) d.open = m[k]; d.addEventListener('toggle', () => { S.__det = S.__det || {}; (S.__det[S.tab] = S.__det[S.tab] || {})[k] = d.open; }); }); };
  const inner = render;
  render = function () { dsave(); save(); inner(); drestore(); restore(); };
}
/* Google Doc view: Google draws a fixed-width page, so render it narrow and scale it up to fill the box */
const DOC_W = 860;
function fitDocs() { document.querySelectorAll('.docfit').forEach(w => { const f = w.querySelector('iframe'); if (!f || !w.clientWidth) return;
  const sc = Math.max(1, w.clientWidth / DOC_W); f.style.width = (w.clientWidth / sc) + 'px'; f.style.height = (w.clientHeight / sc) + 'px'; f.style.transform = `scale(${sc})`; }); }
new MutationObserver(() => { if (document.querySelector('.docfit iframe:not([style])')) fitDocs(); }).observe(document.body, { childList: true, subtree: true });
window.addEventListener('resize', fitDocs);

const $$ = s => [...document.querySelectorAll(s)];
/* 🟣 monday.com — a store recorded LIVE here sets its status on the monday.com board (Manager setup) */
async function mondayCall(body) { const { data, error } = await sb.functions.invoke('monday', { body }); if (error) throw new Error(error.message); if (data && data.error) throw new Error(data.error); return data; }
async function mondayCard() {
  const box = $('#mondaybox'); if (!box) return; S.mon = S.mon || {};
  const { data: st, error } = await sb.rpc('monday_status'); if (error) { box.innerHTML = `<div class="card">monday.com: ${esc(error.message)}</div>`; return; }
  const { data: logs } = await sb.from('monday_log').select('*').order('at', { ascending: false }).limit(15);
  const M = S.mon; const ready = st.has_token && st.board_id && st.column_id && st.label;
  box.innerHTML = `<div class="card"><h2>🟣 monday.com — ร้าน LIVE แล้ว เปลี่ยนสถานะให้เอง <small>บันทึก 🔴 Record LIVE ในแอปนี้ → ร้านเดียวกันบน monday.com เปลี่ยนสถานะให้อัตโนมัติ</small></h2>
    <div>${st.enabled && ready ? badge('✓ เปิดใช้งาน', 'good') : ready ? badge('ตั้งค่าครบแล้ว แต่ยังปิดอยู่', 'warn') : badge('ยังตั้งค่าไม่ครบ', 'warn')}</div>
    <ol class="steps">
      <li><b>API token:</b> ใน monday.com กดรูปโปรไฟล์ (มุมขวาบน) → <b>Developers</b> → <b>API token</b> → <b>Show</b> → คัดลอก แล้ววางที่นี่ → กด บันทึก
        <div class="row" style="gap:8px;margin-top:6px"><input id="mn_tok" type="password" placeholder="${st.has_token ? '✓ ใส่ไว้แล้ว (ใส่ใหม่ถ้าต้องการเปลี่ยน)' : 'วาง API token'}" style="flex:1"><button class="btn s p" id="mn_tsv">บันทึก token</button></div>
        <div class="small muted">token เก็บในฐานข้อมูลส่วนตัว ไม่มีใครเห็น และไม่อยู่ในหน้าเว็บ</div></li>
      <li><b>Board:</b> ${st.board_name ? `<b>${esc(st.board_name)}</b> ` : ''}<button class="btn s" id="mn_lb" ${st.has_token ? '' : 'disabled'}>${st.board_id ? 'เปลี่ยน board' : 'โหลดรายชื่อ board'}</button>
        ${M.boards ? `<select id="mn_b" style="margin-top:6px;width:100%"><option value="">— เลือก board —</option>${M.boards.map(b => `<option value="${esc(b.id)}" ${b.id === st.board_id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>` : ''}</li>
      <li><b>คอลัมน์และสถานะที่จะตั้ง:</b> ${st.column_title ? `${esc(st.column_title)} → <b>${esc(st.label || '?')}</b> ` : ''}<button class="btn s" id="mn_lc" ${st.board_id ? '' : 'disabled'}>${st.column_id ? 'เปลี่ยน' : 'โหลดคอลัมน์'}</button>
        ${M.cols ? `<div class="row" style="gap:8px;margin-top:6px"><select id="mn_c" style="flex:1">${M.cols.map(c => `<option value="${esc(c.id)}" ${c.id === (M.col || st.column_id) ? 'selected' : ''}>${esc(c.title)}</option>`).join('')}</select>
          <select id="mn_l" style="flex:2"><option value="">— เลือกสถานะ —</option>${((M.cols.find(c => c.id === (M.col || st.column_id)) || M.cols[0] || {}).labels || []).map(l => `<option ${l === st.label ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
          <button class="btn s p" id="mn_csv">บันทึก</button></div>` : ''}</li>
      <li><b>เปิดใช้งาน:</b> <label class="row" style="gap:6px;display:inline-flex;align-items:center"><input type="checkbox" id="mn_on" ${st.enabled ? 'checked' : ''} ${ready ? '' : 'disabled'} style="width:auto"> ส่งอัตโนมัติทุกครั้งที่บันทึก Record LIVE</label></li>
    </ol>
    ${ready ? `<div class="hsec">ร้านที่ LIVE แล้ว (${st.live.length}) — ส่งไป monday.com เองได้</div>
      <div class="tw"><table class="rtab"><tbody>${st.live.map((x, i) => `<tr><td>${esc(x.store)}</td><td class="small muted">${fd(x.date)}</td><td style="text-align:right"><button class="btn s" data-mnchk="${i}">🔍 ดูรายการบน monday</button> <button class="btn s p" data-mnpush="${i}">ส่ง → ${esc(st.label)}</button></td></tr>`).join('') || '<tr><td class="muted">ยังไม่มี</td></tr>'}</tbody></table></div>` : ''}
    <div id="mn_pick"></div>
    ${(logs || []).length ? `<div class="hsec">ประวัติการส่ง</div><div class="tw"><table class="rtab"><tbody>${logs.map(l => `<tr><td class="small">${fmtDT(l.at)}</td><td>${esc(l.store_name || '')}</td><td>${l.ok ? '✅' : '⚠️'} ${esc(l.item_name || '')} <span class="small muted">${esc(l.msg || '')}</span></td>
      <td>${l.ok ? '' : `<button class="btn s" data-mnfix="${esc(l.store_name || '')}" data-mnrid="${esc(l.rid || '')}">เลือกรายการเอง</button>`}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>`;
  const busy = async (b, fn) => { b.disabled = true; try { await fn(); } catch (e) { toast(e.message, true); } b.disabled = false; };
  $('#mn_tsv').onclick = e => busy(e.target, async () => { const v = $('#mn_tok').value.trim(); if (!v) return toast('วาง token ก่อน', true);
    const d = await mondayCall({ action: 'boards', api_token: v }); await sb.rpc('monday_save', { p: { api_token: v } }); M.boards = d.boards; toast(`เชื่อมได้แล้ว (${d.me || 'monday.com'}) — เลือก board ต่อ`); mondayCard(); });
  $('#mn_lb').onclick = e => busy(e.target, async () => { M.boards = (await mondayCall({ action: 'boards' })).boards; mondayCard(); });
  if ($('#mn_b')) $('#mn_b').onchange = async e => { const b = M.boards.find(x => x.id === e.target.value); if (!b) return;
    await sb.rpc('monday_save', { p: { board_id: b.id, board_name: b.name, column_id: '', column_title: '', label: '', enabled: false } }); M.boards = null;
    M.cols = (await mondayCall({ action: 'columns', board_id: b.id })).columns; M.col = (M.cols.find(c => /mig\s*status/i.test(c.title)) || M.cols[0] || {}).id; mondayCard(); };
  $('#mn_lc').onclick = e => busy(e.target, async () => { M.cols = (await mondayCall({ action: 'columns', board_id: st.board_id })).columns; M.col = st.column_id || (M.cols.find(c => /mig\s*status/i.test(c.title)) || M.cols[0] || {}).id; mondayCard(); });
  if ($('#mn_c')) $('#mn_c').onchange = e => { M.col = e.target.value; mondayCard(); };
  if ($('#mn_csv')) $('#mn_csv').onclick = async () => { const c = M.cols.find(x => x.id === $('#mn_c').value); const l = $('#mn_l').value; if (!c || !l) return toast('เลือกคอลัมน์และสถานะ', true);
    await sb.rpc('monday_save', { p: { column_id: c.id, column_title: c.title, label: l } }); M.cols = null; toast('บันทึกแล้ว'); mondayCard(); };
  $('#mn_on').onchange = async e => { await sb.rpc('monday_save', { p: { enabled: e.target.checked } }); toast(e.target.checked ? 'เปิดใช้งานแล้ว' : 'ปิดแล้ว'); mondayCard(); };
  $$('[data-mnpush]').forEach(b => b.onclick = () => busy(b, async () => { const x = st.live[+b.dataset.mnpush]; if (!confirm(`เปลี่ยนสถานะ "${x.store}" บน monday.com เป็น "${st.label}"?`)) return;
    const r = await mondayCall({ action: 'push', rid: x.rid, store: x.store }); toast(r.ok ? `✅ ${r.item_name}: ${r.msg}` : '⚠️ ' + r.msg, !r.ok); mondayCard(); }));
  $$('[data-mnchk]').forEach(b => b.onclick = () => busy(b, async () => { const x = st.live[+b.dataset.mnchk]; const r = await mondayCall({ action: 'push', rid: x.rid, store: x.store, dry: true });
    toast(r.ok ? `เจอบน monday: ${r.item.name} · ${r.item.group} · สถานะตอนนี้ ${r.item.status || '(ว่าง)'}` : '⚠️ ' + r.msg, !r.ok); }));
  const picker = (store, rid) => { $('#mn_pick').innerHTML = `<div class="card" style="margin-top:10px;background:#F8FAFC"><b>เลือกรายการบน monday.com ให้ร้าน "${esc(store)}"</b>
      <div class="row" style="gap:8px;margin-top:6px"><input id="mn_q" placeholder="พิมพ์ชื่อร้านบน monday" value="${esc(store.split(/[\s(]/)[0])}" style="flex:1"><button class="btn s" id="mn_qs">ค้นหา</button></div><div id="mn_res" style="margin-top:6px"></div></div>`;
    const go = () => busy($('#mn_qs'), async () => { const r = await mondayCall({ action: 'search', q: $('#mn_q').value });
      $('#mn_res').innerHTML = r.items.map(i => `<div class="row" style="gap:8px;align-items:center;padding:4px 0;border-bottom:1px solid var(--line)"><div style="flex:1">${esc(i.name)} <span class="small muted">· ${esc(i.group)} · ${esc(i.status || '-')}</span></div><button class="btn s p" data-mnitem="${esc(i.id)}">เลือก</button></div>`).join('') || '<span class="muted">ไม่พบ</span>';
      $$('[data-mnitem]').forEach(x => x.onclick = () => busy(x, async () => { if (!confirm(`เปลี่ยนสถานะบน monday.com เป็น "${st.label}"?`)) return; const r2 = await mondayCall({ action: 'push', rid: rid || null, store, item_id: x.dataset.mnitem });
        toast(r2.ok ? `✅ ${r2.item_name}: ${r2.msg}` : '⚠️ ' + r2.msg, !r2.ok); mondayCard(); })); });
    $('#mn_qs').onclick = go; go(); };
  $$('[data-mnfix]').forEach(b => b.onclick = () => picker(b.dataset.mnfix, b.dataset.mnrid));
}

/* ===== 📑 Report — operations report, export Excel / PDF (whole page or per section) ===== */
const RP_SEC = [['sum', '📌 ภาพรวม'], ['live_t', '🚀 LIVE ตามช่วงเวลา'], ['live_l', '📋 รายชื่อร้านที่ LIVE'], ['appt', '📅 นัด & No-show ตามช่วงเวลา'], ['ns_l', '❌ รายการ No-show'],
  ['prob', '🧩 ปัญหา แยกประเภท'], ['prob_l', '⏳ ปัญหาที่ยังไม่แก้ (ณ วันนี้)'], ['post', '📂 ร้านที่ยังขาดไฟล์ใน Drive — ร้านไหนขาดอะไร (ณ วันนี้)'], ['team', '👥 ผลงานรายคน'], ['calls', '📞 การโทรหาร้าน ตามช่วงเวลา'], ['mig', '🏪 สถานะร้านทั้งหมด (ณ วันนี้)']];
function rpData() {
  const R = S.rp, inR = d => !!d && d >= R.from && d <= R.to, today = C.iso(C.today());
  const restOf = x => S.rests.find(r => x.rid && r.rid === x.rid) || S.rests.find(r => rkey(r.name) === rkey(x.store_name || '')) || {};
  const nm = x => x.store_name || restOf(x).name || x.rid || '';
  const sysL = n => { const v = sysOf(n); return v ? (v.sys === 'FA' ? 'Food Amigo' : 'CloudWaitress') : '-'; };
  const pk = d => { if (R.grp === 'year') return d.slice(0, 4); if (R.grp === 'month') return d.slice(0, 7); const t = new Date(d + 'T00:00:00'); t.setDate(t.getDate() - t.getDay()); return C.iso(t); };
  const plab = k => R.grp === 'week' ? 'สัปดาห์เริ่ม ' + k : R.grp === 'month' ? new Date(k + '-01T00:00:00').toLocaleDateString('th-TH-u-ca-gregory', { month: 'short', year: 'numeric' }) : k;
  const days = d => d ? Math.max(0, Math.round((C.today() - C.parseD(d)) / C.DAY)) : '';
  const apD = a => a.act_date || String(a.appt_at || '').slice(0, 10);
  const lives = (S.acts || []).filter(a => a.kind === 'live' && inR(a.act_date)).sort((a, b) => a.act_date.localeCompare(b.act_date));
  const appts = (S.acts || []).filter(a => a.kind === 'appointment' && inR(apD(a)));
  const calls = (S.rpCalls || []).filter(c => inR(c.call_date));
  const isCdb = b => b.created_by === 'system:custdb';
  const seen = {}; const probs = S.blockers.slice().sort((a, b) => (a.id || 0) - (b.id || 0)).filter(b => { if (b.category === 'No-show' || isCdb(b)) return false;
    const k = rkey(nm(b)) + '|' + (b.category || '') + '|' + String(b.description || '').toLowerCase().replace(/[^a-z0-9ก-๙]+/g, ''); if (seen[k]) return false; return seen[k] = true; });
  const probR = probs.filter(b => inR(b.log_date)), probOpen = probs.filter(b => b.status !== 'Resolved');
  const per = [...new Set([...lives.map(a => a.act_date), ...appts.map(apD), ...calls.map(c => c.call_date), ...probR.map(b => b.log_date)].filter(Boolean).map(pk))].sort();
  const team = S.members.filter(m => m.active !== false && !m.is_visitor && (m.is_team || lives.some(a => a.member_code === m.code) || appts.some(a => a.member_code === m.code)));
  const cnt = (L, f) => L.filter(f).length, pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '-';
  const st = s => a => a.status === s;
  const T = {};
  /* post-LIVE files still missing (system checks Drive every 15 min) */
  const post = {}; S.blockers.filter(b => isCdb(b) && b.status !== 'Resolved').forEach(b => { const n = nm(b), k = rkey(n); const p = post[k] = post[k] || { n, r: restOf(b), q: b.tag === 'queue', since: b.log_date, c: {} };
    p.c[b.category] = 1; if (b.log_date && (!p.since || b.log_date < p.since)) p.since = b.log_date; });
  const postL = Object.values(post).sort((a, b) => (a.q - b.q) || String(a.since || '').localeCompare(String(b.since || '')));
  const pc = (cat, q) => postL.filter(p => p.c[cat] && (q == null || p.q === q)).length;
  const pcs = cat => `${pc(cat)} ร้าน (LIVE แล้ว ${pc(cat, false)} · รอ LIVE ${pc(cat, true)})`;
  const nsAll = appts.filter(st('No-show'));
  T.sum = { cols: ['หัวข้อ', 'จำนวน'], rows: [['LIVE ทั้งหมด (ร้าน)', lives.length], ['  · CloudWaitress', cnt(lives, a => sysL(nm(a)) === 'CloudWaitress')], ['  · Food Amigo', cnt(lives, a => sysL(nm(a)) === 'Food Amigo')], ['  · ยังไม่ระบุระบบ', cnt(lives, a => sysL(nm(a)) === '-')],
    ['นัดทั้งหมด', appts.length], ['  · LIVE แล้ว', cnt(appts, st('LIVE Completed'))], ['  · No-show', nsAll.length], ['  · เลื่อนนัด (Rescheduled)', cnt(appts, st('Rescheduled'))], ['  · ติดปัญหา (Problem)', cnt(appts, st('Problem'))], ['  · ยังรอนัด (Scheduled)', cnt(appts, st('Scheduled'))],
    ['อัตรา No-show', pct(nsAll.length, appts.length)], ['ปัญหาที่ลงในช่วงนี้', probR.length], ['  · แก้แล้ว', cnt(probR, st('Resolved'))], ['  · ยังไม่แก้', cnt(probR, b => b.status !== 'Resolved')],
    ['ปัญหาค้างทั้งหมด ณ วันนี้', probOpen.length], ['ร้านที่ยังขาดไฟล์ใน Drive ณ วันนี้ (ดูรายชื่อที่หัวข้อ 📂)', postL.length + ' ร้าน'], ['  · ร้านที่ LIVE แล้ว (MIG Complete) — ต้องตามก่อน', postL.filter(p => !p.q).length + ' ร้าน'], ['  · ร้านที่ยังรอ LIVE (MIG QUEUE to LIVE)', postL.filter(p => p.q).length + ' ร้าน'],
    ['  📂 ยังไม่มี Customer data export', pcs('Customer Data Export')], ['  🎨 ยังไม่มี Flyers', pcs('Flyers Missing')], ['  🔳 ยังไม่มี Dine-in QR', pcs('Dine-in QR Missing')], ['โทรหาร้านทั้งหมด (ครั้ง)', calls.length]] };
  T.live_t = { cols: ['ช่วงเวลา', 'LIVE', 'CloudWaitress', 'Food Amigo', ...team.map(m => m.name)], bar: 1, rows: per.map(k => { const L = lives.filter(a => pk(a.act_date) === k);
    return [plab(k), L.length, cnt(L, a => sysL(nm(a)) === 'CloudWaitress'), cnt(L, a => sysL(nm(a)) === 'Food Amigo'), ...team.map(m => cnt(L, a => a.member_code === m.code))]; }).concat([['รวม', lives.length, cnt(lives, a => sysL(nm(a)) === 'CloudWaitress'), cnt(lives, a => sysL(nm(a)) === 'Food Amigo'), ...team.map(m => cnt(lives, a => a.member_code === m.code))]]) };
  T.live_l = { cols: ['#', 'วันที่ LIVE', 'ร้าน', 'ประเทศ', 'ระบบ', 'ผู้ทำ LIVE'], rows: lives.map((a, i) => [i + 1, a.act_date, nm(a), restOf(a).country || '', sysL(nm(a)), memberName(a.member_code)]) };
  T.appt = { cols: ['ช่วงเวลา', 'นัดทั้งหมด', 'LIVE แล้ว', 'No-show', 'เลื่อนนัด', 'ติดปัญหา', 'ยังรอนัด', 'อัตรา No-show'], bar: 1, rows: per.map(k => { const L = appts.filter(a => pk(apD(a)) === k);
    return [plab(k), L.length, cnt(L, st('LIVE Completed')), cnt(L, st('No-show')), cnt(L, st('Rescheduled')), cnt(L, st('Problem')), cnt(L, st('Scheduled')), pct(cnt(L, st('No-show')), L.length)]; })
    .concat([['รวม', appts.length, cnt(appts, st('LIVE Completed')), nsAll.length, cnt(appts, st('Rescheduled')), cnt(appts, st('Problem')), cnt(appts, st('Scheduled')), pct(nsAll.length, appts.length)]]) };
  T.ns_l = { cols: ['#', 'วันที่นัด', 'ร้าน', 'ประเทศ', 'ผู้ลงนัด', 'หมายเหตุ'], rows: nsAll.sort((a, b) => apD(a).localeCompare(apD(b))).map((a, i) => [i + 1, apD(a), nm(a), restOf(a).country || '', memberName(a.member_code), a.notes || a.issue_detail || '']) };
  const cats = [...new Set(probR.map(b => b.category || 'อื่นๆ'))].sort();
  const fixD = L => { const v = L.filter(b => b.status === 'Resolved' && b.res_date && b.log_date).map(b => (C.parseD(b.res_date) - C.parseD(b.log_date)) / C.DAY); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : '-'; };
  T.prob = { cols: ['ประเภทปัญหา', 'ทั้งหมด', 'แก้แล้ว', 'ยังไม่แก้', '% แก้แล้ว', 'เฉลี่ยวันที่ใช้แก้'], bar: 1, rows: cats.map(c => { const L = probR.filter(b => (b.category || 'อื่นๆ') === c);
    return [c, L.length, cnt(L, st('Resolved')), cnt(L, b => b.status !== 'Resolved'), pct(cnt(L, st('Resolved')), L.length), fixD(L)]; }).concat([['รวม', probR.length, cnt(probR, st('Resolved')), cnt(probR, b => b.status !== 'Resolved'), pct(cnt(probR, st('Resolved')), probR.length), fixD(probR)]]) };
  T.prob_l = { cols: ['#', 'วันที่ลง', 'ค้างมา (วัน)', 'ร้าน', 'ผู้ดูแล', 'ประเภท', 'รายละเอียด', 'สถานะ', 'ต้องตามภายใน'], rows: probOpen.sort((a, b) => String(a.log_date || '').localeCompare(String(b.log_date || ''))).map((b, i) => [i + 1, b.log_date || '', days(b.log_date), nm(b), memberName(b.employee), b.category || '', b.description || '', b.status || '', b.fu_due || '']) };
  T.post = { cols: ['#', 'ร้าน', 'ประเทศ', 'ช่วง', 'Customer data export', 'Flyers', 'Dine-in QR', 'ค้างตั้งแต่', 'ค้างมา (วัน)'], rows: postL.map((p, i) => [i + 1, p.n, p.r.country || '', p.q ? '⏳ รอ LIVE (MIG QUEUE to LIVE)' : '✅ LIVE แล้ว (MIG Complete)', p.c['Customer Data Export'] ? '❌ ยังไม่มี' : '✅', p.c['Flyers Missing'] ? '❌ ยังไม่มี' : '✅', p.c['Dine-in QR Missing'] ? '❌ ยังไม่มี' : '✅', p.since || '', days(p.since)]) };
  T.team = { cols: ['คน', 'LIVE', 'นัดที่ลง', 'No-show', 'อัตรา No-show', 'ปัญหาที่ลง', 'ปัญหาค้างที่ดูแล', 'โทรหาร้าน'], rows: team.map(m => { const A = appts.filter(a => a.member_code === m.code);
    return [m.name, cnt(lives, a => a.member_code === m.code), A.length, cnt(A, st('No-show')), pct(cnt(A, st('No-show')), A.length), cnt(probR, b => b.employee === m.code), cnt(probOpen, b => b.employee === m.code), cnt(calls, c => c.member_code === m.code)]; }) };
  const res = [...new Set(calls.map(c => c.result || '-'))].sort();
  T.calls = { cols: ['ช่วงเวลา', 'โทรทั้งหมด', ...res], bar: 1, rows: per.map(k => { const L = calls.filter(c => pk(c.call_date) === k); return [plab(k), L.length, ...res.map(r => cnt(L, c => (c.result || '-') === r))]; })
    .concat([['รวม', calls.length, ...res.map(r => cnt(calls, c => (c.result || '-') === r))]]) };
  const ctr = [...new Set(S.rests.map(r => r.country || '-'))].sort(), mst = [...new Set(S.rests.map(r => r.mig_status || '-'))].sort();
  T.mig = { cols: ['สถานะ Migration', ...ctr, 'รวม'], rows: mst.map(s => [s, ...ctr.map(c => cnt(S.rests, r => (r.mig_status || '-') === s && (r.country || '-') === c)), cnt(S.rests, r => (r.mig_status || '-') === s)])
    .concat([['รวม', ...ctr.map(c => cnt(S.rests, r => (r.country || '-') === c)), S.rests.length]]) };
  const notes = { live_l: 'นับจากการบันทึก LIVE', post: 'ไฟล์ที่ต้องมีของแต่ละร้าน: 📂 Customer data export = ไฟล์รายชื่อลูกค้าที่ export จากระบบเก่า → เก็บในโฟลเดอร์ "Customer Database (Migration)" · 🎨 Flyers = ไฟล์ใบปลิวของร้าน → โฟลเดอร์ "MIG - FLYERS ALL RESTUARANT" · 🔳 Dine-in QR = QR สั่งอาหารที่โต๊ะ (เฉพาะร้านที่มีทานที่ร้าน) → โฟลเดอร์ชื่อร้าน · ✅ = มีไฟล์แล้ว ❌ = ยังไม่มี · เรียงร้านที่ LIVE แล้วขึ้นก่อน (ต้องตามก่อน) · ระบบเช็ก Google Drive ทุก 15 นาที พอไฟล์ขึ้นจะหายจากรายการเอง',
    sum: 'ร้านที่ยังขาดไฟล์: ดูว่าร้านไหนขาดไฟล์อะไร ที่หัวข้อ 📂 ด้านล่าง', prob: 'ไม่รวม No-show และงานไฟล์หลัง LIVE · ปัญหาที่ซ้ำกันนับครั้งเดียว', prob_l: 'ไม่รวม No-show และงานไฟล์หลัง LIVE (ดูหัวข้อ 📂)', calls: S.rpCalls ? '' : 'กำลังโหลดข้อมูลการโทร…' };
  return RP_SEC.map(([id, title]) => Object.assign({ id, title, note: notes[id] || '' }, T[id]));
}
const rpRange = () => `${S.rp.from} ถึง ${S.rp.to} · แยกตาม${{ week: 'สัปดาห์', month: 'เดือน', year: 'ปี' }[S.rp.grp]}`;
const rpTable = (t, full) => { const mx = t.bar ? Math.max(1, ...t.rows.slice(0, -1).map(r => +r[t.bar] || 0)) : 0;
  return `<table class="rpt"><thead><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.length ? t.rows.map((r, i) => `<tr class="${r[0] === 'รวม' ? 'rptot' : ''}">${r.map((v, j) =>
    `<td>${j === t.bar && r[0] !== 'รวม' && mx ? `<span class="rpbar" style="width:${Math.round((+v || 0) / mx * 80)}px"></span>` : ''}${esc(String(v))}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${t.cols.length}" class="muted">ไม่มีข้อมูลในช่วงนี้</td></tr>`}</tbody></table>`; };
async function rpXlsx(tabs, fname) {
  const EX = await hrLoad('https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js', 'ExcelJS'); const wb = new EX.Workbook(); wb.creator = 'L4U Migration Tracker';
  const used = {}; tabs.forEach(t => { let sn = t.title.replace(/[^\p{L}\p{N} &\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 28) || t.id; while (used[sn]) sn = sn.slice(0, 26) + '_' + (used[sn]++); used[sn] = 1;
    const ws = wb.addWorksheet(sn); const F = { name: 'Tahoma', size: 10 };
    ws.mergeCells(1, 1, 1, Math.max(2, t.cols.length)); Object.assign(ws.getCell(1, 1), { value: t.title.replace(/^\S+\s/, ''), font: { name: 'Tahoma', size: 14, bold: true, color: { argb: 'FF1E293B' } } });
    ws.getCell(2, 1).value = rpRange() + ' · สร้างเมื่อ ' + new Date().toLocaleString('th-TH') + (t.note ? ' · ' + t.note : ''); ws.getCell(2, 1).font = { ...F, color: { argb: 'FF64748B' } };
    const h = ws.getRow(4); t.cols.forEach((c, i) => { const x = h.getCell(i + 1); x.value = c; x.font = { ...F, bold: true, color: { argb: 'FFFFFFFF' } }; x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } }; x.alignment = { vertical: 'middle', wrapText: true }; });
    t.rows.forEach((r, i) => { const row = ws.getRow(5 + i); r.forEach((v, j) => { const x = row.getCell(j + 1); x.value = v; x.font = { ...F, bold: r[0] === 'รวม' }; x.alignment = { vertical: 'top', wrapText: true };
      if (r[0] === 'รวม') x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } }; x.border = { bottom: { style: 'hair', color: { argb: 'FFCBD5E1' } } }; }); });
    ws.columns.forEach((col, i) => { const L = [t.cols[i], ...t.rows.map(r => r[i])].map(v => String(v ?? '').length); col.width = Math.min(60, Math.max(8, ...L) + 2); });
    ws.views = [{ state: 'frozen', ySplit: 4 }]; if (t.rows.length) ws.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + t.rows.length, column: t.cols.length } }; });
  const buf = await wb.xlsx.writeBuffer(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  a.download = fname + '.xlsx'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
async function rpPdf(tabs, fname) {
  await hrLoad('https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js', 'html2pdf');
  const hold = document.createElement('div'); hold.style.cssText = 'position:fixed;left:-10000px;top:0'; const wrap = document.createElement('div'); wrap.className = 'rppdf';
  wrap.innerHTML = `<div class="rpph"><div><div class="rpphb">LOCAL FOR YOU · OPERATIONS REPORT</div><div class="rpppt">Project &amp; Onboarding — Migration</div></div><div class="rpphs">${esc(rpRange())}<br>สร้างเมื่อ ${esc(new Date().toLocaleString('th-TH'))}</div></div>`
    + tabs.map(t => `<div class="rpps"><h3>${esc(t.title)}</h3>${t.note ? `<div class="rppn">${esc(t.note)}</div>` : ''}${rpTable(t, true)}</div>`).join('');
  hold.appendChild(wrap); document.body.appendChild(hold); try { await document.fonts.ready; } catch { }
  try { await html2pdf().set({ margin: [8, 8, 10, 8], filename: fname + '.pdf', image: { type: 'jpeg', quality: .95 }, html2canvas: { scale: 2, backgroundColor: '#ffffff' },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }, pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', 'h3', '.rppn'] } }).from(wrap).save(); }
  finally { hold.remove(); }
}
function viewReport() {
  const t0 = C.iso(C.today());
  if (!S.rp) { const f = (S.acts || []).map(a => a.act_date).filter(Boolean).sort()[0] || t0.slice(0, 4) + '-01-01'; S.rp = { from: f.slice(0, 8) + '01', to: t0, grp: 'month', off: {} }; }
  if (!S.rpCalls && !S.rpCallsL) { S.rpCallsL = 1; sb.from('call_log').select('member_code,call_date,result,rid,store_name').order('call_date').limit(20000).then(x => { S.rpCalls = x.data || []; if (S.tab === 'report') viewReport(); }); }
  const D = rpData(), R = S.rp, fn = id => `L4U-Report_${id}_${R.from}_to_${R.to}`;
  const sel = () => D.filter(t => !R.off[t.id]);
  const pre = (lab, f, to) => `<button class="btn s" data-rpq="${f}|${to}">${lab}</button>`;
  const y = t0.slice(0, 4), m0 = t0.slice(0, 8) + '01', ws = (() => { const d = C.today(); d.setDate(d.getDate() - d.getDay()); return C.iso(d); })();
  const pm = (() => { const d = new Date(m0 + 'T00:00:00'); d.setMonth(d.getMonth() - 1); const e = new Date(m0 + 'T00:00:00'); e.setDate(0); return [C.iso(d), C.iso(e)]; })();
  $('#main').innerHTML = `<div class="card"><h2 style="margin:0 0 6px">📑 Report — ข้อมูล Operation</h2>
    <div class="small muted">เลือกช่วงวันที่ + แยกตามสัปดาห์/เดือน/ปี · ติ๊กเลือกหัวข้อที่ต้องการ แล้วกดดึงเป็น Excel หรือ PDF · หรือกดปุ่มในแต่ละหัวข้อเพื่อดึงเฉพาะหัวข้อนั้น</div>
    <div class="row" style="align-items:flex-end;gap:10px;margin-top:10px;flex-wrap:wrap">
      <label class="small" style="margin:0">ตั้งแต่<input type="date" id="rpf" value="${R.from}"></label><label class="small" style="margin:0">ถึง<input type="date" id="rpt" value="${R.to}"></label>
      <label class="small" style="margin:0">แยกตาม<select id="rpg">${[['week', 'สัปดาห์'], ['month', 'เดือน'], ['year', 'ปี']].map(([v, l]) => `<option value="${v}" ${R.grp === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <div class="row" style="gap:4px;flex-wrap:wrap">${pre('สัปดาห์นี้', ws, t0)}${pre('เดือนนี้', m0, t0)}${pre('เดือนที่แล้ว', pm[0], pm[1])}${pre('ปีนี้', y + '-01-01', t0)}${pre('ทั้งหมด', '2020-01-01', t0)}</div></div>
    <div class="row" style="align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--line,#e2e8f0)">
      <b class="small">หัวข้อที่เลือก ${sel().length}/${D.length}</b><button class="btn s" id="rpall">☑ เลือกทั้งหมด</button><button class="btn s" id="rpnone">☐ ไม่เลือกเลย</button><div style="flex:1"></div>
      <button class="btn p" id="rpxa">📊 ดึง Excel (หัวข้อที่เลือก)</button><button class="btn p" id="rppa" style="background:#B91C1C;border-color:#B91C1C">📄 ดึง PDF (หัวข้อที่เลือก)</button></div></div>
  ${D.map(t => `<div class="card rpsec ${R.off[t.id] ? 'rpoff' : ''}"><div class="row" style="align-items:center;gap:8px"><label style="margin:0;display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" data-rpck="${t.id}" style="width:auto" ${R.off[t.id] ? '' : 'checked'}><b>${esc(t.title)}</b></label>
    <span class="small muted">${t.id.endsWith('_l') || t.id === 'post' ? t.rows.length + ' รายการ' : ''}</span><div style="flex:1"></div><button class="btn s" data-rpx="${t.id}">📊 Excel</button><button class="btn s" data-rpp="${t.id}">📄 PDF</button></div>
    ${t.note ? `<div class="small muted" style="margin:4px 0 0">${esc(t.note)}</div>` : ''}<div class="tw rptw">${rpTable(t)}</div></div>`).join('')}`;
  const upd = () => { const f = $('#rpf').value, to = $('#rpt').value; if (f && to && f <= to) { R.from = f; R.to = to; } R.grp = $('#rpg').value; viewReport(); };
  $('#rpf').onchange = upd; $('#rpt').onchange = upd; $('#rpg').onchange = upd;
  document.querySelectorAll('[data-rpq]').forEach(b => b.onclick = () => { [R.from, R.to] = b.dataset.rpq.split('|'); viewReport(); });
  document.querySelectorAll('[data-rpck]').forEach(c => c.onchange = () => { R.off[c.dataset.rpck] = !c.checked; viewReport(); });
  $('#rpall').onclick = () => { R.off = {}; viewReport(); }; $('#rpnone').onclick = () => { D.forEach(t => R.off[t.id] = true); viewReport(); };
  const run = async (b, f) => { const o = b.textContent; b.disabled = true; b.textContent = '⏳ กำลังสร้าง…'; try { await f(); } catch (e) { toast('สร้างไฟล์ไม่ได้: ' + (e.message || e), true); } finally { b.disabled = false; b.textContent = o; } };
  $('#rpxa').onclick = e => { const L = sel(); if (!L.length) return toast('ยังไม่ได้เลือกหัวข้อ', true); run(e.target, () => rpXlsx(L, fn(L.length === D.length ? 'All' : 'Selected'))); };
  $('#rppa').onclick = e => { const L = sel(); if (!L.length) return toast('ยังไม่ได้เลือกหัวข้อ', true); run(e.target, () => rpPdf(L, fn(L.length === D.length ? 'All' : 'Selected'))); };
  document.querySelectorAll('[data-rpx]').forEach(b => b.onclick = () => run(b, () => rpXlsx([D.find(t => t.id === b.dataset.rpx)], fn(b.dataset.rpx))));
  document.querySelectorAll('[data-rpp]').forEach(b => b.onclick = () => run(b, () => rpPdf([D.find(t => t.id === b.dataset.rpx || t.id === b.dataset.rpp)], fn(b.dataset.rpp))));
}

/* ===== 🖨️ Printer orders — screenshot → OCR / QR → auto tracking via 17TRACK ===== */
const PR_ST = { Ordered: ['🧾 สั่งแล้ว รอร้านส่ง', '#64748B'], InfoReceived: ['📦 ร้านเตรียมส่ง (มีเลขพัสดุแล้ว)', '#0EA5E9'], InTransit: ['🚚 กำลังขนส่ง', '#2563EB'],
  OutForDelivery: ['🛵 กำลังนำส่งวันนี้', '#7C3AED'], AvailableForPickup: ['🏤 รอรับที่จุดรับ', '#D97706'], Delivered: ['✅ ส่งถึงแล้ว', '#16A34A'],
  DeliveryFailure: ['⚠️ ส่งไม่สำเร็จ', '#DC2626'], Exception: ['⚠️ มีปัญหาการขนส่ง', '#DC2626'], Expired: ['⌛ ข้อมูลหมดอายุ', '#94A3B8'] };
const prSt = s => PR_ST[s] || [s || '-', '#64748B'];
/* carrier locked per country (content printer_carriers, e.g. AU = StarTrack 100335) */
const prCountry = o => /new zealand|\bNZ\b/i.test(o.ship_to || '') ? 'NZ' : /united kingdom|\bUK\b|england|scotland|wales/i.test(o.ship_to || '') ? 'UK' : /united states|\bUSA\b/i.test(o.ship_to || '') ? 'US' : 'AU';
const PR_HINT = [['🇦🇺 ออสเตรเลีย', ['StarTrack', 'Australia Post', 'CouriersPlease', 'Aramex Australia']], ['🇳🇿 นิวซีแลนด์', ['NZ Post', 'CourierPost', 'Aramex New Zealand', 'NZ Couriers']],
  ['🇬🇧 อังกฤษ', ['Royal Mail', 'Parcelforce', 'DPD UK', 'Evri']], ['🇺🇸 อเมริกา', ['USPS', 'UPS', 'FedEx']]];
const prHint = (n, open) => `<details class="small prhint" ${open ? 'open' : ''}><summary>💡 17TRACK หาไม่เจอ? เปลี่ยนขนส่งตามนี้</summary>
  <ol style="margin:6px 0 6px 18px;padding:0"><li>เปิด <a href="https://t.17track.net/en${n ? '#nums=' + encodeURIComponent(n) : ''}" target="_blank" rel="noopener"><b>17TRACK</b></a>${n ? ' (ใส่เลขพัสดุให้แล้ว)' : ' แล้ววางเลขพัสดุ'}</li>
  <li>กดปุ่ม <b>(Auto-detect)</b> ใต้ช่องเลขพัสดุ → พิมพ์ชื่อขนส่ง <b>ให้ครบทั้งคำ</b> → เลือก → กด <b>TRACK</b></li><li>ลองไล่ตามลำดับของประเทศที่ส่ง จนกว่าจะขึ้นเส้นทาง</li>
  <li>เจอตัวที่ใช้ได้ บอก Claude ให้ล็อกประเทศนั้นไว้ ระบบจะเช็กเองครั้งต่อไป</li></ol>
  ${PR_HINT.map(([c, L]) => `<div><b>${c}:</b> ${L.map((x, i) => `${i + 1}) ${esc(x)}`).join(' → ')}</div>`).join('')}</details>`;
const prFc = o => { if (o.carrier_code) return o.carrier_code; try { return (JSON.parse(content('printer_carriers') || '{}')[prCountry(o)] || {}).code || ''; } catch { return ''; } };
async function prLoad() { const x = await sb.from('printer_orders').select('*').order('created_at', { ascending: false }).limit(300); S.prOrders = x.data || [];
  const k = await sb.rpc('track_key_status'); S.prKey = k.data || {}; const m = await sb.rpc('printer_mail_status'); S.prMail = m.data || {}; }
function prParse(txt) {
  const L = txt.split(/\n/).map(s => s.trim()).filter(Boolean), out = {};
  const ti = L.findIndex(l => /tracking\s*(number|no)/i.test(l));
  const isTrk = s => /^[A-Z0-9]{12,30}$/.test(s) && (s.match(/\d/g) || []).length >= 8 && !/^0\d{9}$/.test(s);
  const cand = (ti >= 0 ? L.slice(ti, ti + 3) : L).flatMap(l => l.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/)).map(s => s.toUpperCase()).filter(isTrk);
  if (cand.length) out.tracking_no = cand[0];
  const on = txt.match(/order\s*(?:no\.?|number|#)\s*:?\s*#?\s*([A-Z0-9-]{3,})/i); if (on) out.order_no = on[1];
  const tt = txt.match(/\bTotal\b[^\n$\d]*(?:AUD|NZD|USD|GBP)?\s*\$?\s*([\d,]+\.\d{2})/i); if (tt) out.total = '$' + tt[1];
  const pl = L.find(l => /printer|tp-tm|epson|sunmi/i.test(l)); if (pl) out.product = pl.replace(/\$[\d.,]+/g, '').replace(/^[^A-Za-z0-9]+/, '').trim();
  const si = L.findIndex(l => /^shipping address/i.test(l));
  if (si >= 0) { const a = []; for (const l of L.slice(si + 1, si + 8)) { if (/^(shipping method|billing address|payment)/i.test(l)) break; a.push(l.replace(/\s{2,}.*$/, '')); } out.ship_to = a.join(', ');
    /* line 2 of the address is the business name when it has no digits (e.g. "Charmhor Thai Restaurant") */
    const biz = a.slice(1, 3).find(l => l && !/\d/.test(l) && !/^(australia|new zealand|united kingdom|united states)$/i.test(l) && /[a-z]{3}/i.test(l));
    if (biz) out.store_name = biz.trim(); }
  /* Australia Post tracking page: status + latest step + expected date (only the LATEST block, not the NEXT step) */
  const li = L.findIndex(l => /^latest$/i.test(l)), ni = L.findIndex((l, i) => i > li && /^next$/i.test(l));
  const blk = li >= 0 ? L.slice(li + 1, ni > li ? ni : li + 6) : [];
  const bt = (blk.length ? blk : L).join(' \n ');
  if (blk.length || /tracking number|auspost|australia post|parcel details/i.test(txt)) {
    const st = /been delivered|delivered\b(?! *by)|signed for/i.test(bt) && !/expected/i.test(blk.join(' ')) ? 'Delivered' : /coming today|out for delivery|onboard with driver|with driver/i.test(bt) ? 'OutForDelivery'
      : /awaiting collection|ready (for|to) (collect|pick)|parcel locker|post office/i.test(bt) ? 'AvailableForPickup' : /on its way|in transit|processed|arrived|received by|left/i.test(bt) ? 'InTransit'
      : /pending|haven.t received the full parcel details|shipping information received/i.test(bt) ? 'InfoReceived' : null;
    if (st) out.status = st;
    const dl = blk.find(l => /transit|facility|deliver|processed|arrived|collect|received|driver|left|pending/i.test(l) && !/^it.?s on its way$/i.test(l));
    if (dl) out.track_desc = dl.replace(/[^A-Za-z0-9 ,.'’()\/-].*$/, '').trim();
    const ll = blk.find(l => /[A-Z]{3,}.*•|\b(VIC|NSW|QLD|WA|SA|TAS|ACT|NT)\b/.test(l)); if (ll) out.track_loc = ll.replace(/\s*[«•·]\s*/g, ' · ').replace(/[!¹|]+$|(?<=[ap]m)\d$/i, '').trim();
    const eta = txt.match(/(?:now expected|expected|arriving|delivery by)\s+(?:on\s+)?([A-Z][a-z]+day\s+\d{1,2}\s+[A-Z][a-z]+)/i); if (eta) out.eta = eta[1];
  }
  return out;
}
async function prReadImg(file) {
  const url = URL.createObjectURL(file), img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  const res = {};
  /* Shop-app QR codes use round dots + a logo: zxing reads them, jsQR is only a fallback */
  try { if ('BarcodeDetector' in window) { const r = await new window.BarcodeDetector({ formats: ['qr_code'] }).detect(img); if (r[0]) res.shop_link = r[0].rawValue; } } catch { }
  if (!res.shop_link) try { const z = await import('https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/es/reader/index.js'); const r = await z.readBarcodes(file, { formats: ['QRCode'] }); if (r[0] && r[0].text) res.shop_link = r[0].text; } catch { }
  if (!res.shop_link) try { await hrLoad('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js', 'jsQR');
    for (const sc of [1, 0.5, 2]) { const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc); const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
      const q = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (q && q.data) { res.shop_link = q.data; break; } } } catch { }
  try { await hrLoad('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js', 'Tesseract');
    const r = await Tesseract.recognize(img, 'eng'); Object.assign(res, prParse(r.data.text || '')); } catch { }
  URL.revokeObjectURL(url); return res;
}
function printerCard() {
  const box = $('#prbox'); if (!box) return;
  if (!S.prOrders) { box.innerHTML = '<div class="card"><h2>🖨️ สั่งเครื่องปริ้น — ติดตามการจัดส่ง</h2><p class="muted small">กำลังโหลด…</p></div>'; prLoad().then(printerCard); return; }
  const O = S.prOrders, act = O.filter(o => o.status !== 'Delivered' || (o.delivered_at && Date.now() - new Date(o.delivered_at) < 14 * C.DAY)), old = O.filter(o => !act.includes(o));
  const ago = t => { if (!t) return ''; const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 60 ? m + ' นาทีที่แล้ว' : m < 1440 ? Math.round(m / 60) + ' ชม.ที่แล้ว' : Math.round(m / 1440) + ' วันที่แล้ว'; };
  const row = o => { const n = (o.tracking_no || '').replace(/\s+/g, ''); const [lab, col] = o.status === 'Ordered' && n ? ['📦 มีเลขพัสดุแล้ว', '#0EA5E9'] : prSt(o.status);
    const ev = o.track_events || [];
    const latest = o.track_desc ? `📍 <b>${esc(o.track_desc)}</b>${o.track_loc ? ' — ' + esc(o.track_loc) : ''}${o.track_time ? ' <span class="muted">(' + new Date(o.track_time).toLocaleString('th-TH-u-ca-gregory', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' เวลาไทย)</span>' : ''}`
      : n && /key/i.test(o.track_err || '') ? `<span style="color:#DC2626">⚠️ ${esc(o.track_err)}</span>`
      : n ? `<span class="muted">ℹ️ ยังไม่มีข้อมูลจากขนส่ง — ถ้าหน้า Australia Post อัปเดตแล้ว แคปหน้านั้นแล้วกด ✏️ → Cmd + V</span>` : `<span style="color:#B45309">⏳ ยังไม่มีเลขพัสดุ — ได้เลขแล้วกด ✏️ แล้ว Cmd + V</span>`;
    return `<div class="prrow"><div class="prmain"><div><b>${esc(o.store_name || '(ยังไม่ใส่ชื่อร้าน)')}</b> <span class="prpill" style="background:${col}">${lab}</span></div>
      <div class="small">${latest}</div>${n && !o.track_desc ? prHint(n) : ''}${o.eta && o.status !== 'Delivered' ? `<div class="small">🗓️ คาดว่าถึง <b>${esc(o.eta)}</b></div>` : ''}
      <details class="small prdet"><summary>ดูรายละเอียด${ev.length > 1 ? ` · เส้นทางทั้งหมด (${ev.length})` : ''}</summary>
        <div class="muted">สั่งวันที่ ${esc(o.ordered_on || '-')}${o.order_no ? ' · ออเดอร์ #' + esc(o.order_no) : ''}${o.total ? ' · ' + esc(o.total) : ''}${o.product ? ' · ' + esc(o.product.slice(0, 80)) : ''}</div>
        ${o.ship_to ? `<div class="muted">ส่งไปที่: ${esc(o.ship_to)}</div>` : ''}
        ${n ? `<div>📦 เลขพัสดุ <b>${esc(n)}</b>${o.carrier ? ' · ' + esc(o.carrier) : ''} · <a href="https://auspost.com.au/mypost/track/details/${encodeURIComponent(n)}" target="_blank" rel="noopener">Australia Post</a> · <a href="https://t.17track.net/en#nums=${encodeURIComponent(n)}${prFc(o) ? '&fc=' + prFc(o) : ''}" target="_blank" rel="noopener">17TRACK</a></div>` : ''}
        ${o.track_checked_at ? `<div class="muted">เช็กล่าสุด ${ago(o.track_checked_at)}</div>` : ''}
        ${ev.length ? `<div style="margin-top:4px"><b>เส้นทางพัสดุ</b>${ev.map(e => `<div>• ${e.t ? new Date(e.t).toLocaleString('th-TH') + ' — ' : ''}${esc(e.d || '')}${e.l ? ' (' + esc(e.l) + ')' : ''}</div>`).join('')}</div>` : ''}
        ${o.notes ? `<div class="muted">หมายเหตุ: ${esc(o.notes)}</div>` : ''}
        ${(o.images || []).length ? `<div style="margin-top:6px"><b>รูปที่แนบ</b> <span class="muted">(กดที่รูปเพื่อดูขนาดเต็ม)</span><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">${o.images.map(p => `<a target="_blank" rel="noopener"><img class="prthumb prbig" data-bimgsrc="${esc(p)}" alt=""></a>`).join('')}</div></div>` : ''}</details></div>
      <div class="prside prlinks">${n ? `<a data-prchk="${o.id}">🔄 เช็กตอนนี้</a>` : ''}<a data-predit="${o.id}">✏️ แก้ไข</a><a data-prdel="${o.id}" class="prdl">🗑️ ลบ</a></div></div>`; };
  box.innerHTML = `<div class="card"><div class="row" style="align-items:center;gap:8px"><h2 style="margin:0">🖨️ สั่งเครื่องปริ้น — ติดตามการจัดส่ง <small>วางหน้าออเดอร์ แล้วระบบติดตามให้เองจนส่งถึง</small></h2>${content('printer_shop_url') ? `<a class="btn s p" href="${esc(content('printer_shop_url'))}" target="_blank" rel="noopener">🛒 ไปหน้าสั่งเครื่องปริ้น</a>${isMgr() ? '<button class="btn s" id="prurl" title="เปลี่ยนลิงก์">✏️</button>' : ''}` : isMgr() ? '<button class="btn s" id="prurl">🛒 ใส่ลิงก์หน้าสั่งเครื่องปริ้น</button>' : ''}<div style="flex:1"></div>
      ${isMgr() ? '<button class="btn s" id="prmail">📧 อ่านอีเมลอัตโนมัติ</button>' : ''}${isMgr() ? `<button class="btn s" id="prkey">🔑 17TRACK key ${S.prKey.set ? '✅' : '❌ ยังไม่ใส่'}</button>` : ''}<input id="prq" placeholder="🔎 ค้นหาชื่อร้าน / เลขพัสดุ" value="${esc(S.prQ || '')}" style="width:240px"></div>
    <div id="prquick" class="prdrop prquick"><div style="font-size:17px;font-weight:700">📋 แคปหน้าออเดอร์ แล้วกด Cmd + V ที่หน้านี้ได้เลย</div>
      <div class="small muted">ระบบอ่านชื่อร้าน / เลขออเดอร์ / ยอด / ที่อยู่ แล้วบันทึกให้เองทันที — ไม่ต้องกดอะไรต่อ · หรือลากรูปมาวาง / <label style="display:inline;color:#2563EB;cursor:pointer;text-decoration:underline">เลือกไฟล์<input type="file" id="prqf" accept="image/*" multiple style="display:none"></label></div>
      <div id="prqmsg" class="small" style="margin-top:6px"></div></div>
    <div class="note small" style="margin-top:8px">หลังจากนั้นทุกอย่างอัตโนมัติ: 📧 อีเมล TechPOS (ส่งไป admin@localforyou.com) → ใส่เลขพัสดุให้เอง → 🚚 เช็ก timeline การส่งทุก 3 ชม.${S.prKey.set ? '' : ' · <b>⚠️ ยังไม่ได้ใส่ 17TRACK key ระบบจึงยังเช็กสถานะเองไม่ได้</b>'}${S.prMail && S.prMail.last_at ? '' : ' · <b>⚠️ ยังไม่ได้ตั้งค่าอ่านอีเมล</b>'}${prHint('')}</div>
    ${(() => { const q = (S.prQ || '').trim().toLowerCase();
      if (q) { const M = O.filter(o => [o.store_name, o.order_no, o.tracking_no, o.ship_to].join(' ').toLowerCase().includes(q));
        return M.length ? M.map(row).join('') : '<p class="muted small" style="margin-top:10px">ไม่พบร้าน / ออเดอร์ที่ค้นหา</p>'; }
      const open = O.filter(o => o.status !== 'Delivered'), done = O.filter(o => o.status === 'Delivered');
      const top = open[0], rest = open.slice(1);
      return (top ? row(top) : `<p class="muted small" style="margin-top:10px">${O.length ? '✅ ไม่มีออเดอร์ที่รอของ — ส่งถึงครบแล้ว' : 'ยังไม่มีออเดอร์เครื่องปริ้น'}</p>`)
        + (rest.length || done.length ? `<details class="prmore" ${S.prMore ? 'open' : ''}><summary>📂 ออเดอร์อื่นๆ</summary>${rest.map(row).join('')}
          ${done.length ? `<div class="prdonehd">✅ ส่งถึงแล้ว</div>${done.map(row).join('')}` : ''}</details>` : ''); })()}</div>`;
  { const ps = [...box.querySelectorAll('[data-bimgsrc]')].map(x => x.dataset.bimgsrc); if (ps.length) blkImgUrls(ps).then(u => box.querySelectorAll('[data-bimgsrc]').forEach(im => { if (u[im.dataset.bimgsrc]) { im.src = u[im.dataset.bimgsrc]; im.parentElement.href = u[im.dataset.bimgsrc]; } })); }
  { const d = box.querySelector('.prmore'); if (d) d.ontoggle = () => { S.prMore = d.open; }; }
  $('#prq').oninput = e => { S.prQ = e.target.value; const pos = e.target.selectionStart; printerCard(); const n = $('#prq'); n.focus(); n.setSelectionRange(pos, pos); };
  if ($('#prurl')) $('#prurl').onclick = async () => { const u = prompt('วางลิงก์หน้าเว็บที่ใช้สั่งเครื่องปริ้น', content('printer_shop_url') || ''); if (u === null) return;
    if (u.trim() && !/^https?:\/\//i.test(u.trim())) return toast('ลิงก์ต้องขึ้นต้นด้วย https://', true);
    const ok = await save(sb.from('content').upsert({ key: 'printer_shop_url', body: u.trim(), updated_at: new Date().toISOString() }, { onConflict: 'key' }), 'บันทึกลิงก์แล้ว');
    if (ok !== false) { const c = S.content.find(x => x.key === 'printer_shop_url'); if (c) c.body = u.trim(); else S.content.push({ key: 'printer_shop_url', body: u.trim() }); printerCard(); } };
  { const q = $('#prquick'); q.ondragover = e => { e.preventDefault(); q.classList.add('on'); }; q.ondragleave = () => q.classList.remove('on');
    q.ondrop = e => { e.preventDefault(); q.classList.remove('on'); prQuick([...e.dataTransfer.files]); }; $('#prqf').onchange = e => prQuick([...e.target.files]); }
  if (!window.__prPaste) { window.__prPaste = true; document.addEventListener('paste', e => {
    if (S.tab !== 'tools' || !$('#prquick') || !$('#modal').classList.contains('hidden') || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
    const f = [...((e.clipboardData || {}).files || [])].filter(x => /^image\//.test(x.type)); if (f.length) { e.preventDefault(); prQuick(f); } }); } box.querySelectorAll('[data-predit]').forEach(b => b.onclick = () => prModal(O.find(o => String(o.id) === b.dataset.predit)));
  box.querySelectorAll('[data-prdel]').forEach(b => b.onclick = async () => { const o = O.find(x => String(x.id) === b.dataset.prdel); if (!o) return;
    const t = prompt(`ลบออเดอร์ "${o.store_name || 'ยังไม่ใส่ชื่อร้าน'}"${o.order_no ? ' #' + o.order_no : ''} ถาวร (กู้คืนไม่ได้)\n\nพิมพ์คำว่า DELETE เพื่อยืนยัน`, ''); if (t === null) return;
    if (t.trim() !== 'DELETE') return toast('ไม่ได้ลบ — ต้องพิมพ์ DELETE (ตัวพิมพ์ใหญ่) ให้ตรง', true);
    const { error } = await sb.from('printer_orders').delete().eq('id', o.id); if (error) return toast(error.message, true); toast('ลบแล้ว'); await prLoad(); printerCard(); });
  box.querySelectorAll('[data-prdone]').forEach(b => b.onclick = async () => { await sb.from('printer_orders').update({ status: 'Delivered', delivered_at: new Date().toISOString() }).eq('id', b.dataset.prdone); await prLoad(); printerCard(); });
  box.querySelectorAll('[data-prchk]').forEach(b => b.onclick = async () => { b.disabled = true; b.textContent = '⏳ กำลังเช็ก…'; const { error } = await sb.rpc('printer_track_now'); if (error) return toast(error.message, true);
    setTimeout(async () => { await prLoad(); printerCard(); toast('เช็กแล้ว'); }, 9000); });
  if ($('#prmail')) $('#prmail').onclick = () => prMailSetup();
  if ($('#prkey')) $('#prkey').onclick = async () => { const k = prompt('วาง API key ของ 17TRACK (Security key จากหน้า API ของ 17TRACK)\nเว้นว่าง = ลบ key', ''); if (k === null) return;
    if (k.trim() && (/:\/\/|\s/.test(k.trim()) || k.trim().length < 20)) return toast('อันนี้ไม่ใช่ key — ต้องเป็นตัวอักษร/ตัวเลขยาวๆ ชุดเดียว (Security Key) ไม่ใช่ลิงก์', true);
    const { error } = await sb.rpc('track_key_set', { p_key: k.trim() }); if (error) return toast(error.message, true); toast(k.trim() ? 'บันทึก key แล้ว' : 'ลบ key แล้ว'); await prLoad(); printerCard(); };
}
/* paste an order screenshot → read → save straight away (merge by order no / tracking no) */
async function prQuick(files) {
  const msg = t => { const m = $('#prqmsg'); if (m) m.innerHTML = t; };
  for (const f of files) {
    msg('⏳ กำลังอ่านรูป… (ครั้งแรกอาจใช้ 10–20 วินาที)');
    const r = await prReadImg(f); const keys = ['store_name', 'order_no', 'total', 'product', 'ship_to', 'tracking_no', 'shop_link'];
    if (!keys.some(k => r[k]) && !r.status) { msg('⚠️ อ่านข้อมูลจากรูปนี้ไม่ได้ — ลองแคปให้เห็นชื่อร้าน / ที่อยู่ส่ง / ยอด ชัดๆ'); continue; }
    const path = `printer/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${(f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`;
    const up = await sb.storage.from('blocker-images').upload(path, f, { contentType: f.type });
    if (r.tracking_no) r.tracking_no = r.tracking_no.replace(/\s+/g, '').toUpperCase();
    const O = S.prOrders || [];
    const hit = (r.order_no && O.find(o => o.order_no === r.order_no)) || (r.tracking_no && O.find(o => (o.tracking_no || '').toUpperCase() === r.tracking_no))
      || (r.store_name && O.find(o => o.status !== 'Delivered' && !o.tracking_no && (o.store_name || '').toLowerCase() === r.store_name.toLowerCase()));
    const rec = {}; keys.forEach(k => { if (r[k] && (!hit || !hit[k])) rec[k] = r[k]; });
    ['status', 'track_desc', 'track_loc', 'eta'].forEach(k => { if (r[k]) rec[k] = r[k]; }); if (r.status === 'Delivered') rec.delivered_at = new Date().toISOString();
    rec.images = ((hit && hit.images) || []).concat(up.error ? [] : [path]); rec.updated_at = new Date().toISOString();
    const res = hit ? await sb.from('printer_orders').update(rec).eq('id', hit.id) : await sb.from('printer_orders').insert(Object.assign({ created_by: S.me.code, ordered_on: C.iso(C.today()) }, rec));
    if (res.error) { msg('⚠️ บันทึกไม่ได้: ' + esc(res.error.message)); continue; }
    const name = r.store_name || (hit && hit.store_name) || '(ยังไม่รู้ชื่อร้าน — กด ✏️ ใส่ได้)';
    msg(`✅ ${hit ? 'อัปเดต' : 'บันทึก'}ออเดอร์ <b>${esc(name)}</b> แล้ว${r.order_no ? ' · #' + esc(r.order_no) : ''}${r.total ? ' · ' + esc(r.total) : ''}${r.tracking_no ? ' · 📦 ' + esc(r.tracking_no) : ''}`);
    if (rec.tracking_no) sb.rpc('printer_track_now').then(() => setTimeout(async () => { await prLoad(); printerCard(); }, 9000));
    await prLoad(); const keep = $('#prqmsg') ? $('#prqmsg').innerHTML : ''; printerCard(); msg(keep);
  }
}
async function prMailSetup() {
  const { data, error } = await sb.rpc('printer_mail_cfg_get'); if (error || !data) return toast((error && error.message) || 'Manager only', true);
  const code = `// L4U — read TechPOS (Shopify) emails → printer tracking in Migration Tracker. Runs every 15 minutes.
const URL_ = 'https://fpmlikgwjijgylszeiba.supabase.co/rest/v1/rpc/printer_mail_ingest';
const KEY_ = '${SB_KEY}';
const TOKEN_ = '${data.token}';
function checkTechPOS() {
  const items = [];
  GmailApp.search('from:shopifyemail.com newer_than:30d', 0, 40).forEach(t => t.getMessages().forEach(m => {
    if (!/shopifyemail\\.com/i.test(m.getFrom()) || !/techpos/i.test(m.getFrom() + ' ' + m.getSubject() + ' ' + m.getPlainBody().slice(0, 3000))) return;
    items.push({ id: m.getId(), subject: m.getSubject(), date: m.getDate().toISOString(), body: m.getPlainBody().slice(0, 8000) });
  }));
  const r = UrlFetchApp.fetch(URL_, { method: 'post', contentType: 'application/json', headers: { apikey: KEY_ },
    payload: JSON.stringify({ p_token: TOKEN_, p: items }), muteHttpExceptions: true });
  console.log('TechPOS emails found: ' + items.length + ' → ' + r.getResponseCode() + ' ' + r.getContentText());
}
function setup() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('checkTechPOS').timeBased().everyMinutes(15).create();
  checkTechPOS();
}`;
  openModal(`<h2>📧 ให้ระบบอ่านเลขพัสดุจากอีเมล TechPOS อัตโนมัติ</h2>
    <div class="note small">${data.last_at ? `✅ ใช้งานอยู่ — อ่านอีเมลล่าสุด ${new Date(data.last_at).toLocaleString('th-TH-u-ca-gregory')}` : '⏳ ยังไม่ได้ติดตั้ง'}</div>
    <ol class="small" style="line-height:1.9;padding-left:18px">
      <li>เปิด Chrome ด้วยบัญชี Gmail <b>ที่ได้รับอีเมลจาก TechPOS</b> (อีเมลที่ใส่ตอนสั่งแบบ guest)</li>
      <li>ไปที่ <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener"><b>script.google.com → New project</b></a></li>
      <li>ลบโค้ดเดิมในหน้านั้นออกให้หมด แล้วกดปุ่ม <b>📋 Copy โค้ด</b> ด้านล่าง → วาง (Cmd + V) → กด 💾 Save</li>
      <li>ด้านบน ช่องเลือกฟังก์ชัน เลือก <b>setup</b> แล้วกด <b>▶ Run</b> <b>ครั้งเดียว</b></li>
      <li>Google จะถามสิทธิ์ → กด Review permissions → เลือกบัญชี → (ถ้าขึ้น "Google hasn't verified this app" กด Advanced → Go to … ) → Allow</li>
      <li>เสร็จแล้ว ปิดได้เลย — ระบบจะอ่านอีเมลเองทุก 15 นาที กลับมาเปิดหน้านี้จะเห็น ✅ ใช้งานอยู่</li></ol>
    <div class="small muted">ระบบอ่านแค่อีเมลจาก TechPOS (Shopify) เท่านั้น · เจอ "Order #…" จะจับคู่กับออเดอร์ที่วางไว้ (ถ้าไม่มี จะสร้างให้) · เจอเลขพัสดุจะใส่ให้แล้วเริ่มติดตามทันที · โค้ดนี้มีรหัสเฉพาะของทีม อย่าส่งต่อ</div>
    <textarea readonly style="width:100%;height:140px;font-family:monospace;font-size:11px;margin-top:8px">${esc(code)}</textarea>
    <div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn" id="pmx">ปิด</button><button class="btn p" id="pmcp">📋 Copy โค้ด</button></div>`);
  $('#pmx').onclick = closeModal;
  $('#pmcp').onclick = async () => { try { await navigator.clipboard.writeText(code); toast('Copy แล้ว — ไปวางใน script.google.com'); } catch { toast('Copy ไม่ได้ — คลิกในกล่องแล้วกด Cmd+A, Cmd+C', true); } };
}
function prModal(o) {
  const isNew = !o; o = Object.assign({ ordered_on: C.iso(C.today()), images: [] }, o || {}); const files = [], extra = {};
  const F = [['store_name', 'ร้าน'], ['ordered_on', 'วันที่สั่ง'], ['order_no', 'เลขออเดอร์'], ['product', 'สินค้า'], ['total', 'ยอด'], ['ship_to', 'ส่งไปที่'], ['tracking_no', 'เลขพัสดุ (tracking)'], ['shop_link', 'ลิงก์จาก QR แอป Shop'], ['notes', 'หมายเหตุ']];
  openModal(`<h2>🖨️ ${isNew ? 'เพิ่มออเดอร์เครื่องปริ้น' : 'แก้ออเดอร์เครื่องปริ้น'}</h2>
    <div id="prdrop" class="prdrop"><div style="font-size:18px;font-weight:700">📋 แคปจอ แล้วกด Cmd + V ที่หน้านี้ได้เลย</div>
      <div class="small muted" style="margin-top:4px">วางได้ทั้งรูป (หน้าสั่งซื้อ, QR แอป Shop, หน้า tracking) และข้อความที่ copy มา — วางกี่รูปก็ได้ ระบบอ่านแล้วกรอกให้เอง<br>หรือลากรูปมาวาง / <label style="display:inline;color:#2563EB;cursor:pointer;text-decoration:underline">เลือกไฟล์<input type="file" id="prf" accept="image/*" multiple style="display:none"></label></div><div id="prprev" class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"></div><div id="prmsg" class="small"></div></div>
    <label>ร้าน <span class="small muted">(ถ้ายังไม่รู้ เว้นไว้ก่อนได้)</span><input id="pr_store_name" autocomplete="off" value="${esc(o.store_name || '')}" placeholder="พิมพ์ชื่อร้าน"></label>
    <div id="prsum" class="prsum"></div>
    <details id="prdet" ${isNew ? '' : 'open'}><summary class="small">✏️ ดู / แก้ข้อมูลที่ระบบอ่านได้ (ปกติไม่ต้องแก้)</summary>
    ${F.filter(([k]) => k !== 'store_name').map(([k, l]) => `<label>${l}<input id="pr_${k}" ${k === 'ordered_on' ? 'type="date"' : ''} value="${esc(o[k] || '')}"></label>`).join('')}</details>
    <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">${!isNew && isMgr() ? '<button class="btn r" id="prdel">ลบ</button><div style="flex:1"></div>' : ''}<button class="btn" id="prx">ยกเลิก</button><button class="btn p" id="prsave">บันทึก</button></div>`);
  const add = async list => { for (const f of list) { if (!/^image\//.test(f.type)) continue; files.push(f);
      const im = document.createElement('img'); im.src = URL.createObjectURL(f); im.className = 'prthumb'; $('#prprev').appendChild(im);
      $('#prmsg').textContent = '⏳ กำลังอ่านรูป… (ครั้งแรกอาจใช้ 10–20 วินาที)'; const r = await prReadImg(f); const got = [];
      ['status', 'track_desc', 'track_loc', 'eta'].forEach(k => { if (r[k]) { extra[k] = r[k]; got.push({ status: 'สถานะ: ' + prSt(r[k])[0], track_desc: 'จุดล่าสุด', track_loc: 'สถานที่', eta: 'วันที่คาดว่าถึง' }[k]); } });
      if (r.store_name && !$('#pr_store_name').value) { $('#pr_store_name').value = r.store_name; got.push('ชื่อร้าน'); } delete r.store_name;
      Object.entries(r).forEach(([k, v]) => { const el = $('#pr_' + k); if (el && v && (!el.value || k === 'tracking_no')) { el.value = v; got.push({ shop_link: 'QR', tracking_no: 'เลขพัสดุ', order_no: 'เลขออเดอร์', total: 'ยอด', product: 'สินค้า', ship_to: 'ที่อยู่' }[k] || k); } });
      $('#prmsg').innerHTML = got.length ? '✅ อ่านได้: ' + got.join(', ') : '⚠️ อ่านข้อมูลจากรูปนี้ไม่ได้ — ลองแคปให้ชัดขึ้น หรือกด ✏️ ใส่เอง'; sum(); } };
  const sum = () => { const v = k => ($('#pr_' + k) || {}).value; const it = [['order_no', 'ออเดอร์ #'], ['total', 'ยอด '], ['product', ''], ['ship_to', '📍 '], ['tracking_no', '📦 เลขพัสดุ '], ['shop_link', '🛍️ ลิงก์ Shop ']].filter(([k]) => v(k));
    const ex = [extra.status ? prSt(extra.status)[0] : '', extra.track_desc ? '📍 ' + extra.track_desc : '', extra.eta ? '🗓️ คาดว่าถึง ' + extra.eta : ''].filter(Boolean);
    $('#prsum').innerHTML = it.length || ex.length ? '<b>ข้อมูลที่ได้:</b> ' + it.map(([k, l]) => `<span class="prchip">${esc(l + (k === 'shop_link' ? '✓' : String(v(k)).slice(0, 60)))}</span>`).concat(ex.map(x => `<span class="prchip">${esc(x)}</span>`)).join(' ') : ''; };
  sum();
  const addText = t => { const r = prParse(t); const u = (t.match(/https?:\/\/\S+/) || [])[0]; if (u) r.shop_link = u;
    if (!Object.keys(r).length) { const tk = t.replace(/\s+/g, '').toUpperCase(); if (/^[A-Z0-9]{10,30}$/.test(tk)) r.tracking_no = tk; }
    const got = []; Object.entries(r).forEach(([k, v]) => { const el = $('#pr_' + k); if (el && v) { el.value = v; got.push(k); } });
    $('#prmsg').innerHTML = got.length ? '✅ อ่านจากข้อความได้แล้ว' : '⚠️ ข้อความนี้ไม่มีข้อมูลออเดอร์ / เลขพัสดุ'; sum(); };
  if ((o.images || []).length) { $('#prprev').innerHTML = o.images.map(p => `<a target="_blank" rel="noopener" title="รูปที่แนบไว้แล้ว"><img class="prthumb prbig" data-bimgsrc="${esc(p)}" alt=""></a>`).join('');
    blkImgUrls(o.images).then(u => document.querySelectorAll('#prprev [data-bimgsrc]').forEach(im => { if (u[im.dataset.bimgsrc]) { im.src = u[im.dataset.bimgsrc]; im.parentElement.href = u[im.dataset.bimgsrc]; } })); }
  $('#prf').onchange = e => add([...e.target.files]);
  const dz = $('#prdrop'); dz.ondragover = e => { e.preventDefault(); dz.classList.add('on'); }; dz.ondragleave = () => dz.classList.remove('on');
  dz.ondrop = e => { e.preventDefault(); dz.classList.remove('on'); add([...e.dataTransfer.files]); };
  const paste = e => { const cd = e.clipboardData || {}; const f = [...cd.files || []]; if (f.length) { e.preventDefault(); add(f); return; }
    const t = cd.getData && cd.getData('text'); if (t && !(e.target && e.target.tagName === 'INPUT')) { e.preventDefault(); addText(t); } }; document.addEventListener('paste', paste);
  const close = () => { document.removeEventListener('paste', paste); closeModal(); };
  $('#prx').onclick = close;
  if ($('#prdel')) $('#prdel').onclick = async () => { if (!confirm('ลบออเดอร์นี้ถาวร?')) return; await sb.from('printer_orders').delete().eq('id', o.id); close(); await prLoad(); printerCard(); };
  $('#prsave').onclick = async () => { const b = $('#prsave'); b.disabled = true; b.textContent = '⏳ กำลังบันทึก…';
    const rec = {}; F.forEach(([k]) => rec[k] = $('#pr_' + k).value.trim() || null); if (rec.tracking_no) rec.tracking_no = rec.tracking_no.replace(/\s+/g, '').toUpperCase();
    const imgs = (o.images || []).slice();
    for (const f of files) { const path = `printer/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${(f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`;
      const { error } = await sb.storage.from('blocker-images').upload(path, f, { contentType: f.type }); if (!error) imgs.push(path); }
    rec.images = imgs; rec.updated_at = new Date().toISOString();
    Object.assign(rec, extra); if (extra.status === 'Delivered') rec.delivered_at = new Date().toISOString();
    if (extra.track_desc || extra.status) { rec.track_time = rec.track_time || null; rec.track_err = null; }
    let res; if (isNew) { rec.created_by = S.me.code; res = await sb.from('printer_orders').insert(rec); } else res = await sb.from('printer_orders').update(rec).eq('id', o.id);
    if (res.error) { b.disabled = false; b.textContent = 'บันทึก'; return toast(res.error.message, true); }
    close(); toast('บันทึกแล้ว'); if (rec.tracking_no && rec.tracking_no !== o.tracking_no) sb.rpc('printer_track_now').then(() => setTimeout(async () => { await prLoad(); printerCard(); }, 9000));
    await prLoad(); printerCard(); };
}
if (!window.__fvBound) { window.__fvBound = true;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fvt]'); if (!b) return; const v = document.getElementById('fvvid'); if (!v) return;
    v.currentTime = +b.dataset.fvt; v.play().catch(() => {}); v.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  document.addEventListener('timeupdate', e => { if (e.target.id !== 'fvvid') return; const t = e.target.currentTime; let on = null;
    document.querySelectorAll('[data-fvt]').forEach(b => { if (+b.dataset.fvt <= t) on = b; b.classList.remove('on'); }); if (on) on.classList.add('on'); }, true);
}

(function () {
  'use strict';

  var KEY = 'brainy.v2', OLD = 'brainy.v1', RECKEY = 'brainy.rec';
  var DRAFT_DUMP = 'brainy.draft.dump', DRAFT_PAGE = 'brainy.draft.page';
  var PALETTE = [
    { solid: '#2E9E5B', fg: '#1F7A45', bg: '#E2F5E9', on: '#FFFFFF' }, // green
    { solid: '#E5484D', fg: '#B42318', bg: '#FDE6E6', on: '#FFFFFF' }, // red
    { solid: '#F2B705', fg: '#7A5700', bg: '#FFF4C7', on: '#3B2A00' }, // yellow
    { solid: '#F07B24', fg: '#A74A0B', bg: '#FFE9D6', on: '#FFFFFF' }, // orange
    { solid: '#12A4A0', fg: '#0B6E6B', bg: '#D9F4F2', on: '#FFFFFF' }, // teal
    { solid: '#E0529C', fg: '#A8276F', bg: '#FDE3F0', on: '#FFFFFF' }, // pink
    { solid: '#84B81A', fg: '#4E700A', bg: '#EBF6D0', on: '#1F2D00' }, // lime
    { solid: '#A47148', fg: '#6E4423', bg: '#F3E6D9', on: '#FFFFFF' }  // brown
  ];
  var DEFAULT_TAGS = [{ name: 'ideas', color: 0 }, { name: 'work', color: 1 }, { name: 'personal', color: 2 }, { name: 'learning', color: 4 }];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MOOD_SVG = {
    great: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2F6B58" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/></svg>',
    okay: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D9622B" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M9 15h6"/><path d="M9 9h.01M15 9h.01"/></svg>',
    low: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6F5F52" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M8 16s1.5-2 4-2 4 2 4 2"/><path d="M9 9h.01M15 9h.01"/></svg>',
    tired: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6F5F52" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M8 15h8"/><path d="M8 9l2 1M16 9l-2 1"/></svg>',
    sad: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D63A62" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M8 17c1-1.5 2.5-2 4-2s3 .5 4 2"/><path d="M9 9h.01M15 9h.01"/></svg>',
    none: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6F5F52" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
  };
  var ICON = {
    play: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
    pauseDark: '<svg width="22" height="22" viewBox="0 0 24 24" fill="#2B2118"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
    resumeDark: '<svg width="22" height="22" viewBox="0 0 24 24" fill="#2B2118"><path d="M8 5v14l11-7z"/></svg>',
    share: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="m16 6-4-4-4 4"/><path d="M12 2v14"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9A8878" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    pin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="#B97508" stroke="#B97508" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 3h6l-1 7 3 3v2H7v-2l3-3-1-7z"/></svg>'
  };

  /* ---------- helpers ---------- */
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v; // only used with the static constants above
      else if (k === 'style') e.setAttribute('style', v);
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function pad(n, w) { var s = String(n); while (s.length < (w || 2)) s = '0' + s; return s; }
  function dayKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function shortDate(ts) { var d = new Date(ts); return MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate(); }
  function timeStr(ts) {
    var d = new Date(ts), hh = d.getHours(), ap = hh >= 12 ? 'PM' : 'AM';
    return ((hh % 12) || 12) + ':' + pad(d.getMinutes()) + ' ' + ap;
  }
  function fmtDur(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60), ss = sec % 60;
    return hh ? hh + ':' + pad(mm) + ':' + pad(ss) : mm + ':' + pad(ss);
  }
  function fmtSize(b) { return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  var toastTimer;
  function toast(msg, actionLabel, actionFn) {
    var t = $('#toast');
    clear(t);
    t.appendChild(h('span', { text: msg }));
    if (actionLabel) {
      t.appendChild(h('button', { class: 'toast-act', type: 'button', text: actionLabel, onclick: function () {
        t.classList.remove('on', 'act');
        clearTimeout(toastTimer);
        actionFn();
      } }));
    }
    t.classList.toggle('act', !!actionLabel);
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on', 'act'); }, actionLabel ? 6000 : 2000);
  }
  function deriveTitle(text) {
    var first = String(text || '').split('\n')[0].trim();
    return first.length > 40 ? first.slice(0, 40).replace(/\s+\S*$/, '') + '…' : first;
  }
  function wordCount(t) { var m = String(t || '').trim().match(/\S+/g); return m ? m.length : 0; }

  /* ---------- tags ---------- */
  function normTag(s) { return String(s || '').replace(/^#+/, '').trim().replace(/\s+/g, '-').slice(0, 20); }
  function findTagIn(st, name) {
    var l = name.toLowerCase();
    return st.tags.filter(function (t) { return t.name.toLowerCase() === l; })[0] || null;
  }
  function ensureTagIn(st, raw) {
    var name = normTag(raw);
    if (!name) return null;
    var t = findTagIn(st, name);
    if (t) return t.name;
    var used = {};
    st.tags.forEach(function (x) { used[x.color] = 1; });
    var c = 0;
    while (c < PALETTE.length && used[c]) c++;
    if (c >= PALETTE.length) c = st.tags.length % PALETTE.length;
    st.tags.push({ name: name, color: c });
    return name;
  }
  function ensureTag(raw) { return ensureTagIn(state, raw); }
  function tagColor(name) { var t = findTagIn(state, name); return PALETTE[(t ? t.color : 0) % PALETTE.length]; }
  function tagsFromText(text) {
    var out = [], m, r = /(?:^|\s)#([\p{L}\p{N}_-]{1,20})/gu;
    while ((m = r.exec(String(text || '')))) out.push(m[1]);
    return out;
  }
  function tagPill(name) {
    var c = tagColor(name);
    return h('span', { class: 'tag', style: 'background:' + c.bg + ';color:' + c.fg, text: '#' + name });
  }
  function tagStyle(name, on) {
    var c = tagColor(name);
    return on ? 'background:' + c.solid + ';border-color:' + c.solid + ';color:' + c.on
              : 'background:' + c.bg + ';border-color:' + c.bg + ';color:' + c.fg;
  }
  function renderTagPicker(box, sel, onChange) {
    clear(box);
    state.tags.forEach(function (t) {
      var on = sel.indexOf(t.name) >= 0;
      box.appendChild(h('button', {
        class: 'tagchip', type: 'button', text: '#' + t.name, style: tagStyle(t.name, on),
        onclick: function () {
          var i = sel.indexOf(t.name);
          if (i >= 0) sel.splice(i, 1); else sel.push(t.name);
          if (onChange) onChange();
          renderTagPicker(box, sel, onChange);
        }
      }));
    });
    var slot = h('span', { class: 'newrow' });
    function showButton() {
      clear(slot);
      slot.appendChild(h('button', { class: 'tagchip dash', type: 'button', text: '# new tag', onclick: showInput }));
    }
    function showInput() {
      clear(slot);
      var inp = h('input', { type: 'text', class: 'taginp', placeholder: '# name', maxlength: '20', 'aria-label': 'New tag name' });
      function commit() {
        var name = ensureTag(inp.value);
        if (!name) { showButton(); return; }
        if (sel.indexOf(name) < 0) sel.push(name);
        save();
        if (onChange) onChange();
        renderTagPicker(box, sel, onChange);
      }
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); commit(); } });
      slot.appendChild(inp);
      slot.appendChild(h('button', { class: 'tagchip', type: 'button', text: 'Add', style: 'background:#2B2118;border-color:#2B2118;color:#fff', onclick: commit }));
      inp.focus();
    }
    showButton();
    box.appendChild(slot);
  }

  /* ---------- state ---------- */
  var state = load();
  function blank() {
    return { v: 2, notes: [], pages: [], voices: [], settings: {}, tags: DEFAULT_TAGS.map(function (t) { return { name: t.name, color: t.color }; }) };
  }
  function load() {
    try {
      var s = JSON.parse(lsGet(KEY));
      if (s && s.v === 2 && Array.isArray(s.notes)) {
        s.pages = s.pages || []; s.voices = s.voices || []; s.tags = s.tags || []; s.settings = s.settings || {};
        return s;
      }
    } catch (e) { /* ignore */ }
    var st = blank();
    try {
      var o = JSON.parse(lsGet(OLD));
      if (o && o.notes) {
        (o.notes || []).forEach(function (n) {
          var tg = n.tag ? [ensureTagIn(st, n.tag)] : [];
          st.notes.push({ id: n.id || uid(), title: n.title || '', body: n.body || '', tags: tg, pinned: false, ts: n.ts || Date.now(), upd: n.upd || Date.now() });
        });
        (o.thoughts || []).forEach(function (t) {
          if (t.status === 'new') st.notes.push({ id: t.id || uid(), title: deriveTitle(t.text), body: t.text, tags: [], pinned: false, ts: t.ts, upd: t.ts });
        });
        Object.keys(o.journal || {}).forEach(function (k) {
          var e = o.journal[k];
          if (e && (e.text || e.mood)) {
            var p = k.split('-');
            st.pages.push({ id: uid(), ts: new Date(+p[0], +p[1] - 1, +p[2], 12, 0, 0).getTime(), mood: e.mood || '', text: e.text || '' });
          }
        });
      }
    } catch (e) { /* ignore */ }
    return st;
  }
  function save() { lsSet(KEY, JSON.stringify(state)); }
  function cfg() {
    var c = state.settings;
    if (!c.remind) c.remind = { on: false, time: '21:00' };
    if (!c.rate) c.rate = 1;
    return c;
  }

  /* ---------- sheets + navigation ---------- */
  var current = 'dump';
  function openSheet(id) { $('#' + id).classList.add('on'); }
  function closeSheet(id) { $('#' + id).classList.remove('on'); }
  function closeTopSheet() {
    var open = $$('.sheet-bg.on');
    if (!open.length) return false;
    open[open.length - 1].classList.remove('on');
    return true;
  }
  function go(id) {
    current = id;
    $$('.screen').forEach(function (s) { s.classList.toggle('on', s.id === id); });
    $$('nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === id); });
    $('#fab').style.display = id === 'notes' ? 'flex' : 'none';
    renderAll();
    window.scrollTo(0, 0);
  }
  $$('nav button').forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.t); }); });
  $('#micGo').addEventListener('click', function () { go('voice'); });

  /* ---------- dump ---------- */
  var dumpSel = [];
  var inp = $('#inp');
  var draft = lsGet(DRAFT_DUMP);
  if (draft) inp.value = draft;
  inp.addEventListener('input', function () { lsSet(DRAFT_DUMP, inp.value); });

  function saveDump() {
    var v = inp.value.trim();
    if (!v) { inp.focus(); return; }
    var tags = dumpSel.slice();
    tagsFromText(v).forEach(function (t) {
      var n = ensureTag(t);
      if (n && tags.indexOf(n) < 0) tags.push(n);
    });
    var now = Date.now();
    state.notes.unshift({ id: uid(), title: deriveTitle(v), body: v, tags: tags, pinned: false, ts: now, upd: now });
    save();
    inp.value = '';
    lsDel(DRAFT_DUMP);
    dumpSel.length = 0;
    toast('Saved to Notes');
    renderAll();
  }
  $('#dumpBtn').addEventListener('click', saveDump);

  function noteTagsEl(n) {
    var box = h('div', { class: 'tags' });
    (n.tags || []).forEach(function (t) { box.appendChild(tagPill(t)); });
    return box;
  }
  function renderDump() {
    var d = new Date();
    $('#today').textContent = DAYS[d.getDay()] + ' · ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate();
    renderTagPicker($('#dumpTags'), dumpSel);
    var box = $('#recent');
    clear(box);
    if (!state.notes.length) {
      box.appendChild(h('div', { class: 'empty', text: 'Nothing here yet. Write what is on your mind and tap Save.' }));
      return;
    }
    state.notes.slice().sort(function (a, b) { return b.ts - a.ts; }).slice(0, 5).forEach(function (n) {
      var body = n.body && n.body.trim() !== n.title ? h('p', { text: n.body }) : null;
      box.appendChild(h('div', { class: 'li', role: 'button', tabindex: '0', onclick: function () { openEditor(n.id); } }, [
        h('b', { text: n.title || 'Untitled' }), body,
        (n.tags && n.tags.length) ? noteTagsEl(n) : null,
        h('small', { text: shortDate(n.ts) + ' · ' + timeStr(n.ts) })
      ]));
    });
  }

  /* ---------- notes ---------- */
  var noteTag = 'All';
  function renderNotes() {
    var count = state.notes.length;
    $('#notesCount').textContent = count + (count === 1 ? ' note' : ' notes');
    var bar = $('#noteTags');
    clear(bar);
    bar.appendChild(h('button', { class: 'tagchip all' + (noteTag === 'All' ? ' sel' : ''), text: 'All', onclick: function () { noteTag = 'All'; renderNotes(); } }));
    state.tags.forEach(function (t) {
      bar.appendChild(h('button', { class: 'tagchip', text: '#' + t.name, style: tagStyle(t.name, noteTag === t.name), onclick: function () { noteTag = t.name; renderNotes(); } }));
    });
    if (noteTag !== 'All' && !findTagIn(state, noteTag)) noteTag = 'All';
    var q = $('#q').value.trim().toLowerCase().replace(/^#/, '');
    var items = state.notes.filter(function (n) {
      if (noteTag !== 'All' && (n.tags || []).indexOf(noteTag) < 0) return false;
      if (!q) return true;
      return ((n.title || '') + ' ' + (n.body || '') + ' ' + (n.tags || []).join(' ')).toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.upd - a.upd; });

    var tb = $('#tagBar');
    if (noteTag !== 'All') {
      var cnt = state.notes.filter(function (n) { return (n.tags || []).indexOf(noteTag) >= 0; }).length;
      $('#tagBarInfo').textContent = '#' + noteTag + ' · ' + cnt + (cnt === 1 ? ' note' : ' notes');
      tb.hidden = false;
    } else tb.hidden = true;

    var grid = $('#noteGrid');
    clear(grid);
    $('#noteEmpty').style.display = items.length ? 'none' : 'block';
    items.forEach(function (n) {
      var first = (n.tags || [])[0];
      var bg = first ? tagColor(first).bg : '#FFFFFF';
      var body = n.body && n.body.trim() !== n.title ? h('p', { text: n.body }) : null;
      grid.appendChild(h('div', { class: 'nc', style: 'background:' + bg + ';border-color:' + (first ? bg : 'var(--line)'), role: 'button', tabindex: '0', onclick: function () { openEditor(n.id); } }, [
        h('span', { class: 'meta' }, [h('span', { text: shortDate(n.upd) }), n.pinned ? h('span', { html: ICON.pin }) : null]),
        h('b', { text: n.title || 'Untitled' }), body,
        (n.tags && n.tags.length) ? noteTagsEl(n) : null
      ]));
    });
  }
  $('#q').addEventListener('input', renderNotes);
  $('#tagDelete').addEventListener('click', function () {
    var name = noteTag;
    if (name === 'All') return;
    if (!window.confirm('Delete the tag #' + name + '? Your notes stay, only the tag is removed.')) return;
    state.tags = state.tags.filter(function (t) { return t.name !== name; });
    state.notes.forEach(function (n) { n.tags = (n.tags || []).filter(function (t) { return t !== name; }); });
    noteTag = 'All';
    save();
    renderAll();
  });

  /* note editor */
  var edId = null, edSel = [], edPinned = false;
  function renderEdPin() {
    $('#edPin').classList.toggle('on', edPinned);
    $('#edPin span').textContent = edPinned ? 'Pinned' : 'Pin to top';
  }
  function openEditor(id) {
    edId = id;
    var n = id ? state.notes.filter(function (x) { return x.id === id; })[0] : null;
    $('#edTitle').textContent = n ? 'Edit note' : 'New note';
    $('#edName').value = n ? n.title : '';
    $('#edBody').value = n ? n.body : '';
    edSel = n ? (n.tags || []).slice() : (noteTag !== 'All' ? [noteTag] : []);
    edPinned = n ? !!n.pinned : false;
    $('#edDelete').style.display = n ? 'flex' : 'none';
    renderTagPicker($('#edTags'), edSel);
    renderEdPin();
    openSheet('editor');
  }
  $('#fab').addEventListener('click', function () { openEditor(null); });
  $('#edClose').addEventListener('click', function () { closeSheet('editor'); });
  $('#editor').addEventListener('click', function (e) { if (e.target === this) closeSheet('editor'); });
  $('#edPin').addEventListener('click', function () { edPinned = !edPinned; renderEdPin(); });
  $('#edSave').addEventListener('click', function () {
    var title = $('#edName').value.trim(), body = $('#edBody').value.trim();
    if (!title && !body) { toast('Write something first'); return; }
    if (!title) title = deriveTitle(body);
    var tags = edSel.slice();
    tagsFromText(title + ' ' + body).forEach(function (t) {
      var nm = ensureTag(t);
      if (nm && tags.indexOf(nm) < 0) tags.push(nm);
    });
    var now = Date.now();
    if (edId) {
      var n = state.notes.filter(function (x) { return x.id === edId; })[0];
      if (n) { n.title = title; n.body = body; n.tags = tags; n.pinned = edPinned; n.upd = now; }
    } else {
      state.notes.unshift({ id: uid(), title: title, body: body, tags: tags, pinned: edPinned, ts: now, upd: now });
    }
    save();
    closeSheet('editor');
    toast('Note saved');
    renderAll();
  });
  $('#edDelete').addEventListener('click', function () {
    if (!edId) return;
    var idx = -1, n = null;
    state.notes.forEach(function (x, i) { if (x.id === edId) { idx = i; n = x; } });
    if (!n) return;
    state.notes.splice(idx, 1);
    save();
    closeSheet('editor');
    renderAll();
    toast('Note deleted', 'Undo', function () {
      state.notes.splice(Math.min(idx, state.notes.length), 0, n);
      save();
      renderAll();
    });
  });
  function shareText(title, text) {
    if (isNative && Plug.Share) return Plug.Share.share({ title: title, text: text, dialogTitle: 'Share note' });
    if (navigator.share) return navigator.share({ title: title, text: text });
    if (navigator.clipboard) return navigator.clipboard.writeText(text).then(function () { toast('Copied to clipboard'); });
    return Promise.resolve();
  }
  $('#edShare').addEventListener('click', function () {
    var t = $('#edName').value.trim(), b = $('#edBody').value.trim();
    if (!t && !b) { toast('Nothing to share'); return; }
    shareText(t || 'Note', (t && b && b !== t && b.indexOf(t) !== 0) ? t + '\n\n' + b : (b || t)).catch(function () { /* cancelled */ });
  });

  /* ---------- journal ---------- */
  var pgId = null, pgMood = '';
  function dayLabel(k) {
    var now = new Date();
    if (k === dayKey(now)) return 'Today';
    if (k === dayKey(addDays(now, -1))) return 'Yesterday';
    var p = k.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate();
  }
  function streakCount() {
    var have = {};
    state.pages.forEach(function (p) { have[dayKey(new Date(p.ts))] = 1; });
    var d = new Date();
    if (!have[dayKey(d)]) d = addDays(d, -1);
    var n = 0;
    while (have[dayKey(d)]) { n++; d = addDays(d, -1); }
    return n;
  }
  function renderJournal() {
    var now = new Date();
    $('#jMonth').textContent = MONTHS[now.getMonth()] + ' ' + now.getFullYear();
    var s = streakCount();
    $('#streak').textContent = s + (s === 1 ? ' day' : ' days');
    var list = $('#jList');
    clear(list);
    $('#jEmpty').style.display = state.pages.length ? 'none' : 'block';
    var groups = {}, order = [];
    state.pages.slice().sort(function (a, b) { return b.ts - a.ts; }).forEach(function (p) {
      var k = dayKey(new Date(p.ts));
      if (!groups[k]) { groups[k] = []; order.push(k); }
      groups[k].push(p);
    });
    order.forEach(function (k) {
      var g = h('div', { class: 'jgroup' }, [h('h3', { text: dayLabel(k) })]);
      groups[k].forEach(function (p) {
        var w = wordCount(p.text);
        g.appendChild(h('button', { class: 'jrow', type: 'button', onclick: function () { openPage(p.id); } }, [
          h('span', { class: 'mi', html: MOOD_SVG[p.mood] || MOOD_SVG.none }),
          h('span', { class: 'grow' }, [h('span', { class: 't', text: timeStr(p.ts) }), h('span', { class: 'w', text: w + (w === 1 ? ' word' : ' words') })]),
          h('span', { html: ICON.chev })
        ]));
      });
      list.appendChild(g);
    });
  }
  function renderMood() { $$('#mood button').forEach(function (b) { b.classList.toggle('sel', b.dataset.m === pgMood); }); }
  function openPage(id) {
    pgId = id;
    var p = id ? state.pages.filter(function (x) { return x.id === id; })[0] : null;
    var ts = p ? p.ts : Date.now();
    $('#pgDate').textContent = dayLabel(dayKey(new Date(ts))) + ' · ' + timeStr(ts);
    $('#pgTitle').textContent = p ? 'Journal page' : 'New page';
    $('#pgText').value = p ? p.text : (lsGet(DRAFT_PAGE) || '');
    pgMood = p ? (p.mood || '') : '';
    $('#pgDelete').style.display = p ? 'flex' : 'none';
    renderMood();
    openSheet('pageSheet');
  }
  $('#jNew').addEventListener('click', function () { openPage(null); });
  $('#pgText').addEventListener('input', function () { if (!pgId) lsSet(DRAFT_PAGE, this.value); });
  $('#pgClose').addEventListener('click', function () { closeSheet('pageSheet'); });
  $('#pageSheet').addEventListener('click', function (e) { if (e.target === this) closeSheet('pageSheet'); });
  $$('#mood button').forEach(function (b) {
    b.addEventListener('click', function () { pgMood = pgMood === b.dataset.m ? '' : b.dataset.m; renderMood(); });
  });
  $$('[data-add]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = $('#pgText');
      t.value = t.value + (t.value && !/\n$/.test(t.value) ? '\n' : '') + b.dataset.add;
      if (!pgId) lsSet(DRAFT_PAGE, t.value);
      t.focus();
    });
  });
  $('#pgSave').addEventListener('click', function () {
    var text = $('#pgText').value.trim();
    if (!text) { toast('Write something first'); return; }
    if (pgId) {
      var p = state.pages.filter(function (x) { return x.id === pgId; })[0];
      if (p) { p.text = text; p.mood = pgMood; }
    } else {
      state.pages.unshift({ id: uid(), ts: Date.now(), mood: pgMood, text: text });
      lsDel(DRAFT_PAGE);
    }
    save();
    $('#pgText').value = '';
    closeSheet('pageSheet');
    toast('Page saved');
    renderAll();
  });
  $('#pgDelete').addEventListener('click', function () {
    if (!pgId) return;
    var idx = -1, pg = null;
    state.pages.forEach(function (x, i) { if (x.id === pgId) { idx = i; pg = x; } });
    if (!pg) return;
    state.pages.splice(idx, 1);
    save();
    $('#pgText').value = '';
    closeSheet('pageSheet');
    renderAll();
    toast('Page deleted', 'Undo', function () {
      state.pages.splice(Math.min(idx, state.pages.length), 0, pg);
      save();
      renderAll();
    });
  });
  var PROMPTS = [
    'What is one thing I am grateful for today?',
    'What took most of my energy today, and why?',
    'What made me smile today?',
    'What am I avoiding, and what is the smallest step I can take?',
    'What did I learn today?',
    'If today had a title, what would it be?',
    'Who do I want to thank or call?',
    'What would make tomorrow a good day?',
    'What is on my mind that I have not said out loud?',
    'What am I proud of this week?',
    'What do I need to let go of?',
    'How did I take care of myself today?'
  ];
  $('#pgPrompt').addEventListener('click', function () {
    var t = $('#pgText'), p = PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
    t.value = t.value + (t.value && !/\n$/.test(t.value) ? '\n' : '') + p + '\n';
    if (!pgId) lsSet(DRAFT_PAGE, t.value);
    t.focus();
  });

  /* ---------- voice recordings (stored on the phone, no internet) ---------- */
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var r = indexedDB.open('brainy', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('audio'); r.result.createObjectStore('chunks'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function tx(store, mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(store, mode), out = fn(t.objectStore(store));
        t.oncomplete = function () { res(out && out.result !== undefined ? out.result : undefined); };
        t.onerror = function () { rej(t.error); };
        t.onabort = function () { rej(t.error); };
      });
    });
  }
  function chunkRange(rid) { return IDBKeyRange.bound(rid + ':', rid + ':￿'); }

  var rec = { mr: null, stream: null, rid: null, i: 0, mime: '', startTs: 0, accum: 0, segStart: 0, timer: null, paused: false, wake: null, chain: Promise.resolve(), cancel: false };
  function pickMime() {
    var c = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
    for (var i = 0; i < c.length; i++) { if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c[i])) return c[i]; }
    return '';
  }
  function elapsed() { return rec.accum + (rec.mr && !rec.paused ? (Date.now() - rec.segStart) / 1000 : 0); }
  function autoName(ts) { return 'Recording ' + shortDate(ts) + ' · ' + timeStr(ts); }
  function acquireWake() {
    try {
      if (navigator.wakeLock && navigator.wakeLock.request) {
        navigator.wakeLock.request('screen').then(function (l) { rec.wake = l; }).catch(function () { /* ignore */ });
      }
    } catch (e) { /* ignore */ }
  }
  function releaseWake() { if (rec.wake) { try { rec.wake.release(); } catch (e) { /* ignore */ } rec.wake = null; } }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && rec.mr && rec.mr.state === 'recording') acquireWake();
  });

  function setRecUI() {
    var on = !!rec.mr;
    $('#recBtn').classList.toggle('on', on);
    $('#recCancel').hidden = !on;
    var pb = $('#recPause');
    pb.hidden = !on;
    pb.innerHTML = rec.paused ? ICON.resumeDark : ICON.pauseDark;
    pb.setAttribute('aria-label', rec.paused ? 'Resume recording' : 'Pause recording');
    $('#recState').textContent = !on ? 'Tap to record' : (rec.paused ? 'Paused' : 'Recording…');
    if (!on) $('#recTime').textContent = '0:00';
  }
  function tick() { $('#recTime').textContent = fmtDur(elapsed()); }
  function saveRecMeta() { lsSet(RECKEY, JSON.stringify({ rid: rec.rid, mime: rec.mime, ts: rec.startTs, dur: Math.round(elapsed()) })); }

  function startRec() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { toast('Recording is not supported on this phone'); return; }
    navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
      var mime = pickMime(), opts = { audioBitsPerSecond: 64000 };
      if (mime) opts.mimeType = mime;
      var mr;
      try { mr = new MediaRecorder(stream, opts); } catch (e) { mr = new MediaRecorder(stream); }
      rec.mr = mr; rec.stream = stream; rec.rid = uid(); rec.i = 0; rec.cancel = false;
      rec.mime = mr.mimeType || mime || 'audio/webm';
      rec.startTs = Date.now(); rec.accum = 0; rec.segStart = Date.now(); rec.paused = false;
      rec.chain = Promise.resolve();
      saveRecMeta();
      mr.ondataavailable = function (e) {
        if (!e.data || !e.data.size) return;
        var key = rec.rid + ':' + pad(rec.i++, 6), blob = e.data;
        rec.chain = rec.chain.then(function () {
          return tx('chunks', 'readwrite', function (s) { return s.put(blob, key); });
        }).catch(function () { toast('Storage problem while recording'); });
        saveRecMeta();
      };
      mr.onstop = function () { rec.chain.then(finishRec); };
      var track = stream.getAudioTracks()[0];
      if (track) track.onended = function () { if (rec.mr && rec.mr.state !== 'inactive') { toast('Recording stopped, saving…'); stopRec(); } };
      mr.start(5000);
      rec.timer = setInterval(tick, 250);
      acquireWake();
      setRecUI();
    }).catch(function (err) {
      toast(err && (err.name === 'NotAllowedError' || err.name === 'SecurityError') ? 'Allow microphone access to record' : 'Could not start recording');
    });
  }
  function stopRec() {
    if (!rec.mr) return;
    rec.accum = elapsed();
    rec.paused = true; // freeze the timer
    try { if (rec.mr.state !== 'inactive') rec.mr.stop(); } catch (e) { finishRec(); }
  }
  function finishRec() {
    var rid = rec.rid, mime = rec.mime, dur = rec.accum, startTs = rec.startTs, cancel = rec.cancel;
    clearInterval(rec.timer);
    releaseWake();
    if (rec.stream) rec.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) { /* ignore */ } });
    rec.mr = null; rec.stream = null; rec.paused = false; rec.accum = 0;
    setRecUI();
    lsDel(RECKEY);
    if (cancel) { tx('chunks', 'readwrite', function (s) { return s['delete'](chunkRange(rid)); }).catch(function () { /* ignore */ }); return; }
    saveFromChunks(rid, mime, dur, startTs, autoName(startTs));
  }
  function saveFromChunks(rid, mime, dur, ts, name) {
    return tx('chunks', 'readonly', function (s) { return s.getAll(chunkRange(rid)); }).then(function (blobs) {
      if (!blobs || !blobs.length) { toast('Nothing was recorded'); return; }
      var blob = new Blob(blobs, { type: mime });
      return tx('audio', 'readwrite', function (s) { return s.put(blob, rid); }).then(function () {
        state.voices.unshift({ id: rid, name: name, ts: ts, dur: Math.round(dur), mime: mime, size: blob.size });
        save();
        toast('Recording saved');
        return tx('chunks', 'readwrite', function (s) { return s['delete'](chunkRange(rid)); });
      });
    }).then(function () { renderAll(); }).catch(function () { toast('Could not save the recording'); });
  }
  $('#recBtn').addEventListener('click', function () { if (rec.mr) stopRec(); else startRec(); });
  $('#recPause').addEventListener('click', function () {
    if (!rec.mr) return;
    try {
      if (rec.paused) { rec.mr.resume(); rec.segStart = Date.now(); rec.paused = false; acquireWake(); }
      else { rec.mr.pause(); rec.accum += (Date.now() - rec.segStart) / 1000; rec.paused = true; }
    } catch (e) { /* ignore */ }
    setRecUI();
  });
  $('#recCancel').addEventListener('click', function () {
    if (!rec.mr || !window.confirm('Discard this recording?')) return;
    rec.cancel = true;
    stopRec();
  });

  /* recover a recording that was cut off (app closed or phone died) */
  (function recover() {
    var raw = lsGet(RECKEY);
    if (!raw) return;
    try {
      var m = JSON.parse(raw);
      if (m && m.rid) saveFromChunks(m.rid, m.mime || 'audio/webm', m.dur || 0, m.ts || Date.now(), 'Recovered ' + autoName(m.ts || Date.now()).toLowerCase());
    } catch (e) { /* ignore */ }
    lsDel(RECKEY);
  })();

  /* playback */
  var player = new Audio(), playId = null, playUrl = null, vRefs = {};
  var RATES = [1, 1.25, 1.5, 2];
  function applyRate() { player.defaultPlaybackRate = cfg().rate; player.playbackRate = cfg().rate; }
  function cycleRate() { var i = RATES.indexOf(cfg().rate); cfg().rate = RATES[(i + 1) % RATES.length]; save(); applyRate(); }
  applyRate();
  function curDur(id) { var v = state.voices.filter(function (x) { return x.id === id; })[0]; return v ? v.dur : 0; }
  function updPlayUI() {
    Object.keys(vRefs).forEach(function (id) {
      var r = vRefs[id], active = id === playId, dur = curDur(id);
      r.btn.innerHTML = active && !player.paused ? ICON.pause : ICON.play;
      var t = active ? player.currentTime : 0;
      r.range.value = dur ? Math.min(1000, Math.round((t / dur) * 1000)) : 0;
      r.time.textContent = fmtDur(t) + ' / ' + fmtDur(dur);
    });
  }
  player.addEventListener('timeupdate', updPlayUI);
  player.addEventListener('play', updPlayUI);
  player.addEventListener('pause', updPlayUI);
  player.addEventListener('ended', function () { player.currentTime = 0; updPlayUI(); });
  function playVoice(id) {
    if (playId === id && playUrl) { if (player.paused) player.play(); else player.pause(); return; }
    player.pause();
    tx('audio', 'readonly', function (s) { return s.get(id); }).then(function (blob) {
      if (!blob) { toast('Recording not found'); return; }
      if (playUrl) URL.revokeObjectURL(playUrl);
      playUrl = URL.createObjectURL(blob);
      playId = id;
      player.src = playUrl;
      applyRate();
      player.onloadedmetadata = function () {
        player.onloadedmetadata = null;
        if (!isFinite(player.duration)) {
          var back = function () { player.removeEventListener('timeupdate', back); player.currentTime = 0; player.play(); };
          player.addEventListener('timeupdate', back);
          player.currentTime = 1e7;
        } else player.play();
      };
      player.load();
    }).catch(function () { toast('Could not play this recording'); });
  }
  function seekVoice(id, frac) {
    if (playId !== id) return;
    var dur = curDur(id);
    if (dur) { try { player.currentTime = frac * dur; } catch (e) { /* ignore */ } }
  }
  function blobToBase64(blob) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(String(fr.result).split(',')[1] || ''); };
      fr.onerror = function () { rej(fr.error); };
      fr.readAsDataURL(blob);
    });
  }
  var Cap = window.Capacitor;
  var Plug = (Cap && Cap.Plugins) || {};
  var isNative = !!(Cap && typeof Cap.isNativePlatform === 'function' && Cap.isNativePlatform());
  function shareFile(fileName, dataOrBlob, isBlob, title) {
    if (isNative && Plug.Filesystem && Plug.Share) {
      var prep = isBlob ? blobToBase64(dataOrBlob).then(function (b64) { return { path: fileName, data: b64, directory: 'CACHE' }; })
                        : Promise.resolve({ path: fileName, data: dataOrBlob, directory: 'CACHE', encoding: 'utf8' });
      return prep.then(function (opts) { return Plug.Filesystem.writeFile(opts); }).then(function (r) {
        return Plug.Share.share({ title: title, url: r.uri, dialogTitle: title });
      });
    }
    var blob = isBlob ? dataOrBlob : new Blob([dataOrBlob], { type: 'application/json' });
    var a = h('a', { href: URL.createObjectURL(blob), download: fileName });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    return Promise.resolve();
  }
  function shareVoice(v) {
    tx('audio', 'readonly', function (s) { return s.get(v.id); }).then(function (blob) {
      if (!blob) { toast('Recording not found'); return; }
      var ext = v.mime.indexOf('mp4') >= 0 ? 'm4a' : 'webm';
      var base = v.name.replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '-') || 'recording';
      return shareFile(base + '.' + ext, blob, true, v.name);
    }).catch(function () { toast('Could not share this recording'); });
  }
  function deleteVoice(v) {
    var idx = state.voices.indexOf(v);
    if (idx < 0) return;
    if (playId === v.id) { player.pause(); playId = null; }
    state.voices.splice(idx, 1);
    save();
    renderAll();
    var timer = setTimeout(function () {
      tx('audio', 'readwrite', function (st) { return st['delete'](v.id); }).catch(function () { /* ignore */ });
    }, 6500);
    toast('Recording deleted', 'Undo', function () {
      clearTimeout(timer);
      state.voices.splice(Math.min(idx, state.voices.length), 0, v);
      save();
      renderAll();
    });
  }
  function renameVoice(v) {
    var name = window.prompt('Rename recording', v.name);
    if (name === null) return;
    name = name.trim();
    if (!name) return;
    v.name = name.slice(0, 80);
    save();
    renderVoice();
  }
  function renderVoice() {
    var n = state.voices.length;
    $('#voiceSub').textContent = n + (n === 1 ? ' recording' : ' recordings');
    $('#vEmpty').style.display = n ? 'none' : 'block';
    var list = $('#vList');
    clear(list);
    vRefs = {};
    var total = 0;
    state.voices.forEach(function (v) {
      total += v.size || 0;
      var btn = h('button', { class: 'pbtn', type: 'button', 'aria-label': 'Play or pause', html: ICON.play, onclick: function () { playVoice(v.id); } });
      var range = h('input', { type: 'range', min: '0', max: '1000', value: '0', 'aria-label': 'Seek' });
      range.addEventListener('input', function () { seekVoice(v.id, range.value / 1000); });
      var time = h('span', { class: 'vtime', text: '0:00 / ' + fmtDur(v.dur) });
      vRefs[v.id] = { btn: btn, range: range, time: time };
      list.appendChild(h('div', { class: 'vcard' }, [
        h('button', { class: 'vtitle', type: 'button', text: v.name, 'aria-label': 'Rename recording', onclick: function () { renameVoice(v); } }),
        h('span', { class: 'vmeta', text: shortDate(v.ts) + ' · ' + timeStr(v.ts) + ' · ' + fmtDur(v.dur) + ' · ' + fmtSize(v.size || 0) }),
        h('div', { class: 'vplay' }, [btn, range, time]),
        h('div', { class: 'vact' }, [
          h('button', { type: 'button', class: 'spd', text: cfg().rate + 'x', 'aria-label': 'Playback speed', onclick: function () { cycleRate(); renderVoice(); } }),
          h('button', { type: 'button', html: ICON.share + '<span>Share</span>', onclick: function () { shareVoice(v); } }),
          h('button', { type: 'button', class: 'del', html: ICON.trash + '<span>Delete</span>', onclick: function () { deleteVoice(v); } })
        ])
      ]));
    });
    $('#vStorage').textContent = n ? 'Recordings use ' + fmtSize(total) + ' on this phone.' : '';
    setRecUI();
    updPlayUI();
  }

  /* ---------- settings: backup ---------- */
  function backupJson() {
    return JSON.stringify({ app: 'brainy', v: 2, exported: new Date().toISOString(), notes: state.notes, pages: state.pages, tags: state.tags }, null, 2);
  }
  $('#openSettings').addEventListener('click', function () {
    function pl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
    var info = pl(state.notes.length, 'note') + ' · ' + pl(state.pages.length, 'journal page') + ' · ' + pl(state.tags.length, 'tag');
    $('#stInfo').textContent = info;
    refreshSettings();
    openSheet('settings');
  });
  $('#stClose').addEventListener('click', function () { closeSheet('settings'); });
  $('#settings').addEventListener('click', function (e) { if (e.target === this) closeSheet('settings'); });
  $('#stExport').addEventListener('click', function () {
    shareFile('brainy-backup-' + dayKey(new Date()) + '.json', backupJson(), false, 'Brainy backup').then(function () {
      toast('Backup ready');
    }).catch(function () { toast('Could not create the backup'); });
  });
  $('#stImport').addEventListener('click', function () { $('#stFile').click(); });
  $('#stFile').addEventListener('change', function () {
    var f = this.files && this.files[0], input = this;
    if (!f) return;
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var d = JSON.parse(String(fr.result));
        if (!d || d.app !== 'brainy' || !Array.isArray(d.notes)) throw new Error('bad');
        var haveN = {}, haveP = {}, added = 0;
        state.notes.forEach(function (n) { haveN[n.id] = 1; });
        state.pages.forEach(function (p) { haveP[p.id] = 1; });
        (d.tags || []).forEach(function (t) { if (t && t.name) ensureTag(t.name); });
        d.notes.forEach(function (n) {
          if (!n || !n.id || haveN[n.id]) return;
          n.tags = (n.tags || []).map(function (t) { return ensureTag(t); }).filter(Boolean);
          state.notes.push(n); added++;
        });
        (d.pages || []).forEach(function (p) { if (p && p.id && !haveP[p.id]) { state.pages.push(p); added++; } });
        save();
        renderAll();
        toast('Imported ' + added + (added === 1 ? ' item' : ' items'));
      } catch (e) { toast('That file is not a Brainy backup'); }
      input.value = '';
    };
    fr.readAsText(f);
  });

  /* ---------- daily reminder ---------- */
  function applyReminder() {
    var r = cfg().remind, LN = Plug.LocalNotifications;
    if (!isNative || !LN) return Promise.resolve();
    return LN.cancel({ notifications: [{ id: 1 }] }).catch(function () { /* ignore */ }).then(function () {
      if (!r.on) return null;
      var p = r.time.split(':');
      return LN.schedule({ notifications: [{ id: 1, title: 'Brainy', body: "Take a minute to write today's journal page.", schedule: { on: { hour: +p[0], minute: +p[1] }, allowWhileIdle: true } }] });
    });
  }
  $('#remOn').addEventListener('change', function () {
    var r = cfg().remind, box = this;
    function off(msg) { box.checked = false; r.on = false; save(); toast(msg); }
    if (!box.checked) { r.on = false; save(); applyReminder(); toast('Reminder off'); return; }
    if (!isNative || !Plug.LocalNotifications) { off('Reminders work in the installed app'); return; }
    Plug.LocalNotifications.requestPermissions().then(function (st) {
      if (!st || st.display !== 'granted') { off('Allow notifications to get reminders'); return null; }
      r.on = true; save();
      return applyReminder().then(function () { toast('Reminder set for ' + r.time); });
    }).catch(function () { off('Could not set the reminder'); });
  });
  $('#remTime').addEventListener('change', function () {
    var r = cfg().remind;
    r.time = this.value || '21:00';
    save();
    if (r.on) applyReminder().then(function () { toast('Reminder set for ' + r.time); }).catch(function () { toast('Could not set the reminder'); });
  });
  function refreshSettings() {
    $('#remOn').checked = !!cfg().remind.on;
    $('#remTime').value = cfg().remind.time || '21:00';
    $('#stLock').textContent = cfg().pin ? 'Turn off' : 'Turn on';
  }

  /* ---------- app lock (PIN) ---------- */
  var lockMode = null, lockBuf = '', lockFirst = '', hiddenAt = 0;
  function fnv(str) { var x = 2166136261; for (var i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); } return String(x >>> 0); }
  function sha(str) {
    if (!window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.resolve(fnv(str));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return pad(x.toString(16), 2); }).join('');
    });
  }
  var LOCK_TITLES = { unlock: 'Enter your PIN', set1: 'Choose a 4-digit PIN', set2: 'Repeat the PIN', off: 'Enter your PIN to turn off the lock' };
  function renderDots() { $$('#lockDots i').forEach(function (d, i) { d.classList.toggle('on', i < lockBuf.length); }); }
  function showLock(mode) {
    lockMode = mode; lockBuf = ''; lockFirst = '';
    $('#lockTitle').textContent = LOCK_TITLES[mode];
    $('#lockMsg').innerHTML = '&nbsp;';
    $('#lockCancel').hidden = mode === 'unlock';
    renderDots();
    $('#lock').hidden = false;
  }
  function hideLock() { $('#lock').hidden = true; lockMode = null; lockBuf = ''; }
  function lockSubmit() {
    var pin = lockBuf;
    lockBuf = '';
    renderDots();
    if (lockMode === 'unlock' || lockMode === 'off') {
      var pc = cfg().pin;
      if (!pc) { hideLock(); return; }
      sha(pc.salt + pin).then(function (hx) {
        if (hx === pc.hash) {
          if (lockMode === 'off') { cfg().pin = null; save(); toast('Lock turned off'); refreshSettings(); }
          hideLock();
        } else {
          $('#lockMsg').textContent = 'Wrong PIN, try again';
        }
      });
    } else if (lockMode === 'set1') {
      lockFirst = pin; lockMode = 'set2';
      $('#lockTitle').textContent = LOCK_TITLES.set2;
      $('#lockMsg').innerHTML = '&nbsp;';
    } else if (lockMode === 'set2') {
      if (pin !== lockFirst) {
        lockMode = 'set1'; lockFirst = '';
        $('#lockTitle').textContent = LOCK_TITLES.set1;
        $('#lockMsg').textContent = 'The PINs did not match, try again';
        return;
      }
      var salt = uid();
      sha(salt + pin).then(function (hx) {
        cfg().pin = { salt: salt, hash: hx };
        save();
        hideLock();
        toast('App lock is on');
        refreshSettings();
      });
    }
  }
  function lockKey(k) {
    if (!lockMode) return;
    if (k === 'del') { lockBuf = lockBuf.slice(0, -1); renderDots(); return; }
    if (lockBuf.length >= 4) return;
    lockBuf += k;
    renderDots();
    if (lockBuf.length === 4) setTimeout(lockSubmit, 120);
  }
  (function buildPad() {
    var pad9 = $('#lockPad');
    ['1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach(function (k) {
      pad9.appendChild(h('button', { type: 'button', text: k, onclick: function () { lockKey(k); } }));
    });
    pad9.appendChild(h('button', { type: 'button', class: 'ghosty', 'aria-hidden': 'true', tabindex: '-1' }));
    pad9.appendChild(h('button', { type: 'button', text: '0', onclick: function () { lockKey('0'); } }));
    pad9.appendChild(h('button', { type: 'button', class: 'ghosty', 'aria-label': 'Delete digit', html: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2B2118" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4H8l-6 8 6 8h13a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1z"/><path d="m18 9-6 6M12 9l6 6"/></svg>', onclick: function () { lockKey('del'); } }));
  })();
  $('#lockCancel').addEventListener('click', hideLock);
  $('#stLock').addEventListener('click', function () { showLock(cfg().pin ? 'off' : 'set1'); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (cfg().pin && hiddenAt && Date.now() - hiddenAt > 15000 && !lockMode) showLock('unlock');
  });
  if (cfg().pin) showLock('unlock');

  /* ---------- render + start ---------- */
  function renderAll() {
    if (current === 'dump') renderDump();
    else if (current === 'notes') renderNotes();
    else if (current === 'journal') renderJournal();
    else if (current === 'voice') renderVoice();
  }

  // Android back button: close a sheet, then go home, then leave the app
  var AppP = Plug.App;
  if (isNative && AppP && AppP.addListener) {
    AppP.addListener('backButton', function () {
      if (lockMode) { if (lockMode !== 'unlock') hideLock(); return; }
      if (closeTopSheet()) return;
      if (current !== 'dump') { go('dump'); return; }
      AppP.exitApp();
    });
  }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }

  renderAll();
})();

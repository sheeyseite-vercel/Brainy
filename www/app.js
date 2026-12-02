(function () {
  'use strict';

  var KEY = 'brainy.v1';
  var DEFAULT_TAGS = ['Ideas', 'Work', 'Personal', 'Learning'];
  var CARD_BG = ['#FFDCCB', '#DCEFE2', '#FFF0C4', '#FFDDE3', '#F1E4D2'];
  var TAG_COL = ['#E8542E', '#3C7860', '#B97508', '#D63A62', '#8A6A4A'];
  var DOT = { 'new': '#E8542E', note: '#3C7860', journal: '#D9822B', archived: '#A8967F' };
  var DEST_LABEL = { 'new': 'Unsorted', note: 'In Notes', journal: 'In Journal', archived: 'Archived' };
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------- storage ---------- */
  var state = load();
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.thoughts && s.notes && s.journal && s.tags) return s;
    } catch (e) { /* ignore */ }
    return { thoughts: [], notes: [], journal: {}, tags: DEFAULT_TAGS.slice() };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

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
      else if (k === 'style') e.setAttribute('style', v);
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function dayKey(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function ago(ts) {
    var s = (Date.now() - ts) / 1000;
    if (s < 60) return 'Just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' hr ago';
    var d = new Date(ts);
    if (dayKey(d) === dayKey(addDays(new Date(), -1))) return 'Yesterday';
    return MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate();
  }
  function shortDate(ts) { var d = new Date(ts); return MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate(); }
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 1800);
  }
  function unsorted() { return state.thoughts.filter(function (t) { return t.status === 'new'; }); }
  function tagIdx(tag) { var i = state.tags.indexOf(tag); return i < 0 ? 0 : i; }

  /* ---------- navigation ---------- */
  var current = 'dump';
  var sortStart = 0;
  function go(id) {
    if (current === 'journal' && id !== 'journal') saveJournal(true);
    current = id;
    $$('.screen').forEach(function (s) { s.classList.toggle('on', s.id === id); });
    $$('nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === id); });
    $('#fab').style.display = id === 'notes' ? 'flex' : 'none';
    if (id === 'sort') sortStart = unsorted().length;
    renderAll();
    window.scrollTo(0, 0);
  }
  $$('nav button').forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.t); }); });
  $$('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.go); }); });
  $('#inboxBtn').addEventListener('click', function () { go('sort'); });

  /* ---------- dump ---------- */
  function addThought() {
    var inp = $('#inp'), v = inp.value.trim();
    if (!v) { inp.focus(); return; }
    state.thoughts.unshift({ id: uid(), text: v, ts: Date.now(), status: 'new' });
    save();
    inp.value = '';
    toast('Dumped');
    renderAll();
  }
  $('#dumpBtn').addEventListener('click', addThought);

  function renderDump() {
    var d = new Date();
    $('#today').textContent = DAYS[d.getDay()] + ' · ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate();
    var n = unsorted().length;
    $('#inboxCount').textContent = n;
    $('#inboxBtn').style.display = n ? 'flex' : 'none';
    var list = $('#list');
    clear(list);
    if (!state.thoughts.length) {
      list.appendChild(h('div', { class: 'empty', text: 'Nothing here yet. Write whatever is on your mind and tap Dump it.' }));
      return;
    }
    state.thoughts.slice(0, 6).forEach(function (t) {
      list.appendChild(h('div', { class: 'li' }, [
        h('span', { class: 'dot', style: 'background:' + DOT[t.status] }),
        h('div', {}, [h('p', { text: t.text }), h('small', { text: ago(t.ts) + ' · ' + DEST_LABEL[t.status] })])
      ]));
    });
  }

  /* voice dictation: native Android recognizer in the app, Web Speech API in a browser */
  var mic = $('#mic');
  var Cap = window.Capacitor;
  var Native = Cap && Cap.Plugins && Cap.Plugins.SpeechRecognition;
  var isNative = !!(Cap && typeof Cap.isNativePlatform === 'function' && Cap.isNativePlatform() && Native);
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recBusy = false;
  function appendSpoken(text) {
    if (!text) return;
    var inp = $('#inp');
    inp.value = (inp.value && !/\s$/.test(inp.value) ? inp.value + ' ' : inp.value) + text;
    inp.focus();
  }
  function setRec(on) { recBusy = on; mic.classList.toggle('rec', on); }
  function dictateNative() {
    var lang = navigator.language || 'en-US';
    Native.checkPermissions().then(function (st) {
      if (st && st.speechRecognition === 'granted') return st;
      return Native.requestPermissions();
    }).then(function (st) {
      if (!st || st.speechRecognition !== 'granted') { toast('Allow microphone access to dictate'); return null; }
      return Native.available().then(function (av) {
        if (!av || !av.available) { toast('Speech recognition is not available on this phone'); return null; }
        setRec(true);
        return Native.start({ language: lang, maxResults: 1, prompt: 'Speak now', partialResults: false, popup: true });
      });
    }).then(function (res) {
      if (res && res.matches && res.matches.length) appendSpoken(res.matches[0]);
    }).catch(function () {
      toast('Could not hear you, try again');
    }).then(function () { setRec(false); });
  }
  function dictateWeb() {
    try {
      var r = new SR();
      r.lang = navigator.language || 'en-US';
      r.onresult = function (e) { appendSpoken(e.results[0][0].transcript); };
      r.onerror = function () { toast('Voice input unavailable'); };
      r.onend = function () { setRec(false); };
      setRec(true);
      r.start();
    } catch (e) { setRec(false); toast('Voice input unavailable'); }
  }
  if (isNative || SR) {
    mic.hidden = false;
    mic.addEventListener('click', function () {
      if (recBusy) return;
      if (isNative) dictateNative(); else dictateWeb();
    });
  }

  /* ---------- sort ---------- */
  var sortTag = null;
  function renderSort() {
    var list = unsorted();
    var has = list.length > 0;
    $('#sortEmpty').style.display = has ? 'none' : 'block';
    $('#sortMain').style.display = has ? 'flex' : 'none';
    if (!sortTag || state.tags.indexOf(sortTag) < 0) sortTag = state.tags[0];
    if (!has) { $('#sortCount').textContent = 'All done'; return; }
    var done = Math.max(0, sortStart - list.length);
    var total = Math.max(sortStart, list.length);
    $('#sortCount').textContent = (done + 1) + ' of ' + total;
    $('#sortBar').style.width = Math.round((done / total) * 100) + '%';
    var t = list[0];
    $('#sortWhen').textContent = ago(t.ts);
    $('#sortTxt').textContent = t.text;
    var box = $('#sortTags');
    clear(box);
    state.tags.forEach(function (tag) {
      var on = tag === sortTag;
      var b = h('button', { class: 'chip' + (on ? ' sel' : ''), text: tag, onclick: function () { sortTag = tag; renderSort(); } });
      if (on) b.style.background = TAG_COL[tagIdx(tag) % TAG_COL.length];
      box.appendChild(b);
    });
    box.appendChild(h('button', { class: 'chip dash', text: '+ New', onclick: function () {
      $('#sortNewTag').classList.add('on');
      $('#sortNewTagInp').focus();
    } }));
  }
  function addTagFromSort() {
    var inp = $('#sortNewTagInp'), v = inp.value.trim();
    if (!v) return;
    var found = state.tags.filter(function (t) { return t.toLowerCase() === v.toLowerCase(); })[0];
    if (!found) { state.tags.push(v); save(); }
    sortTag = found || v;
    inp.value = '';
    $('#sortNewTag').classList.remove('on');
    renderSort();
  }
  $('#sortNewTagOk').addEventListener('click', addTagFromSort);
  $('#sortNewTagInp').addEventListener('keydown', function (e) { if (e.key === 'Enter') addTagFromSort(); });

  $$('[data-dest]').forEach(function (b) {
    b.addEventListener('click', function () {
      var list = unsorted();
      if (!list.length) return;
      var t = list[0], dest = b.dataset.dest;
      if (dest === 'note') {
        var first = t.text.split('\n')[0];
        var title = first.length > 40 ? first.slice(0, 40).replace(/\s+\S*$/, '') + '…' : first;
        state.notes.unshift({ id: uid(), title: title, body: t.text, tag: sortTag, ts: t.ts, upd: Date.now() });
        t.status = 'note';
        toast('Moved to Notes');
      } else if (dest === 'journal') {
        var k = dayKey(new Date());
        var e = state.journal[k] || { text: '', mood: '' };
        e.text = e.text ? e.text + '\n\n' + t.text : t.text;
        state.journal[k] = e;
        t.status = 'journal';
        toast('Added to today\'s journal');
      } else {
        t.status = 'archived';
        toast('Archived');
      }
      save();
      renderAll();
    });
  });

  /* ---------- notes ---------- */
  var noteTag = 'All';
  function renderNotes() {
    $('#notesCount').textContent = state.notes.length + (state.notes.length === 1 ? ' note' : ' notes');
    var bar = $('#noteTags');
    clear(bar);
    ['All'].concat(state.tags).forEach(function (tag) {
      var on = tag === noteTag;
      var b = h('button', { class: 'chip' + (on ? ' sel' : ''), text: tag, onclick: function () { noteTag = tag; renderNotes(); } });
      if (on) b.style.background = '#3C7860';
      bar.appendChild(b);
    });
    var q = $('#q').value.trim().toLowerCase();
    var items = state.notes.filter(function (n) {
      if (noteTag !== 'All' && n.tag !== noteTag) return false;
      if (!q) return true;
      return (n.title + ' ' + n.body).toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return b.upd - a.upd; });
    var grid = $('#noteGrid');
    clear(grid);
    $('#noteEmpty').style.display = items.length ? 'none' : 'block';
    items.forEach(function (n) {
      var card = h('div', { class: 'nc', style: 'background:' + CARD_BG[tagIdx(n.tag) % CARD_BG.length], role: 'button', tabindex: '0', onclick: function () { openEditor(n.id); } }, [
        h('span', { class: 't', text: n.tag + ' · ' + shortDate(n.upd) }),
        h('b', { text: n.title || 'Untitled' }),
        n.body && n.body !== n.title ? h('p', { text: n.body }) : null
      ]);
      grid.appendChild(card);
    });
  }
  $('#q').addEventListener('input', renderNotes);

  /* note editor */
  var edId = null, edTag = null;
  function openEditor(id) {
    edId = id;
    var n = id ? state.notes.filter(function (x) { return x.id === id; })[0] : null;
    $('#edTitle').textContent = n ? 'Edit note' : 'New note';
    $('#edName').value = n ? n.title : '';
    $('#edBody').value = n ? n.body : '';
    edTag = n ? n.tag : (noteTag !== 'All' ? noteTag : state.tags[0]);
    $('#edDelete').style.display = n ? 'flex' : 'none';
    renderEdTags();
    $('#editor').classList.add('on');
  }
  function closeEditor() { $('#editor').classList.remove('on'); edId = null; }
  function renderEdTags() {
    var box = $('#edTags');
    clear(box);
    state.tags.forEach(function (tag) {
      var on = tag === edTag;
      var b = h('button', { class: 'chip' + (on ? ' sel' : ''), text: tag, onclick: function () { edTag = tag; renderEdTags(); } });
      if (on) b.style.background = TAG_COL[tagIdx(tag) % TAG_COL.length];
      box.appendChild(b);
    });
  }
  $('#fab').addEventListener('click', function () { openEditor(null); });
  $('#edClose').addEventListener('click', closeEditor);
  $('#editor').addEventListener('click', function (e) { if (e.target === this) closeEditor(); });
  $('#edSave').addEventListener('click', function () {
    var title = $('#edName').value.trim(), body = $('#edBody').value.trim();
    if (!title && !body) { toast('Write something first'); return; }
    if (!title) title = body.split('\n')[0].slice(0, 40);
    if (edId) {
      var n = state.notes.filter(function (x) { return x.id === edId; })[0];
      if (n) { n.title = title; n.body = body; n.tag = edTag; n.upd = Date.now(); }
    } else {
      state.notes.unshift({ id: uid(), title: title, body: body, tag: edTag, ts: Date.now(), upd: Date.now() });
    }
    save();
    closeEditor();
    toast('Note saved');
    renderAll();
  });
  $('#edDelete').addEventListener('click', function () {
    if (!edId) return;
    if (!window.confirm('Delete this note?')) return;
    state.notes = state.notes.filter(function (x) { return x.id !== edId; });
    save();
    closeEditor();
    toast('Note deleted');
    renderAll();
  });

  /* ---------- journal ---------- */
  var jDay = dayKey(new Date());
  function hasEntry(k) { var e = state.journal[k]; return !!(e && (e.text || e.mood)); }
  function streak() {
    var d = new Date();
    if (!hasEntry(dayKey(d))) d = addDays(d, -1);
    var n = 0;
    while (hasEntry(dayKey(d))) { n++; d = addDays(d, -1); }
    return n;
  }
  function renderJournal() {
    var today = new Date(), tk = dayKey(today);
    $('#jMonth').textContent = MONTHS[today.getMonth()] + ' ' + today.getFullYear();
    var s = streak();
    $('#streak').textContent = s + (s === 1 ? ' day streak' : ' day streak');
    var strip = $('#strip');
    clear(strip);
    var selEl = null;
    for (var i = -6; i <= 2; i++) {
      (function (off) {
        var d = addDays(today, off), k = dayKey(d);
        var fut = off > 0;
        var cls = 'd' + (k === jDay ? ' sel' : (fut ? ' fut' : (hasEntry(k) ? ' done' : '')));
        var el = h(fut ? 'div' : 'button', { class: cls }, [h('i', { text: DAYS[d.getDay()] }), h('b', { text: String(d.getDate()) })]);
        if (!fut) el.addEventListener('click', function () { saveJournal(true); jDay = k; renderJournal(); });
        if (k === jDay) selEl = el;
        strip.appendChild(el);
      })(i);
    }
    if (selEl) strip.scrollLeft = Math.max(0, selEl.offsetLeft - strip.clientWidth / 2 + 27);
    var e = state.journal[jDay] || { text: '', mood: '' };
    $('#jText').value = e.text || '';
    $$('#mood button').forEach(function (b) { b.classList.toggle('sel', b.dataset.m === e.mood); });
    $('#jText').placeholder = jDay === tk ? 'Today I…' : 'On this day I…';
  }
  function currentMood() {
    var b = $('#mood button.sel');
    return b ? b.dataset.m : '';
  }
  function saveJournal(silent) {
    if (!$('#jText')) return;
    var text = $('#jText').value.trim(), mood = currentMood();
    if (current !== 'journal' && !silent) return;
    var before = JSON.stringify(state.journal[jDay] || null);
    if (text || mood) state.journal[jDay] = { text: text, mood: mood };
    else delete state.journal[jDay];
    if (JSON.stringify(state.journal[jDay] || null) !== before) save();
  }
  $$('#mood button').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.classList.contains('sel');
      $$('#mood button').forEach(function (x) { x.classList.remove('sel'); });
      if (!on) b.classList.add('sel');
    });
  });
  $$('[data-add]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = $('#jText');
      t.value = t.value + (t.value && !/\n$/.test(t.value) ? '\n' : '') + b.dataset.add;
      t.focus();
    });
  });
  $('#jSave').addEventListener('click', function () {
    saveJournal(false);
    toast('Entry saved');
    renderJournal();
  });

  /* ---------- render ---------- */
  function renderBadge() {
    var n = unsorted().length, b = $('#navBadge');
    b.textContent = n;
    b.hidden = n === 0;
  }
  function renderAll() {
    renderBadge();
    if (current === 'dump') renderDump();
    else if (current === 'sort') renderSort();
    else if (current === 'notes') renderNotes();
    else if (current === 'journal') renderJournal();
  }
  renderAll();
})();

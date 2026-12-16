/* AI চ্যাট উইজেট: এই ফাইলে কোনো গোপন তথ্য বা API key নেই। */
(function () {
  if (window.__rcw) return;
  window.__rcw = 1;

  var API = '/api';
  var cid = null;
  var started = false;
  try {
    cid = localStorage.getItem('rcw_cid');
    started = localStorage.getItem('rcw_started') === '1';
  } catch (e) {}
  if (!cid) {
    cid =
      window.crypto && crypto.randomUUID
        ? crypto.randomUUID()
        : Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    try { localStorage.setItem('rcw_cid', cid); } catch (e) {}
  }

  var css =
    '.rcw-btn{position:fixed;right:18px;bottom:calc(156px + env(safe-area-inset-bottom,0px));width:52px;height:52px;border-radius:50%;border:2px solid rgba(255,255,255,0.2);background:#e5322d;color:#fff;font-size:24px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.45);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:0;overflow:hidden}' +
    '.rcw-btn img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}' +
    '.rcw-dot{position:absolute;top:2px;right:2px;width:12px;height:12px;border-radius:50%;background:#2ecc71;border:2px solid #14161a;display:none;z-index:2}' +
    '.rcw-panel{position:fixed;right:12px;bottom:calc(220px + env(safe-area-inset-bottom,0px));width:min(370px,calc(100vw - 24px));height:min(480px,calc(100vh - 250px));min-height:280px;background:#14161a;color:#eee;border:1px solid #2b2f36;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.6);z-index:2147483000;display:none;flex-direction:column;overflow:hidden;font-family:inherit}' +
    '.rcw-head{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#1c1f25;font-weight:600;font-size:15px}' +
    '.rcw-head-left{display:flex;align-items:center;gap:10px}' +
    '.rcw-head-avatar{width:30px;height:30px;border-radius:50%;object-fit:cover;background:#23272e}' +
    '.rcw-x{background:none;border:0;color:#aaa;font-size:24px;line-height:1;cursor:pointer;padding:0 4px;font-family:inherit}' +
    '.rcw-note{padding:6px 14px;font-size:11px;color:#9aa0a8;background:#181b20;border-bottom:1px solid #23272e}' +
    '.rcw-list{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}' +
    '.rcw-m{max-width:82%;padding:8px 12px;border-radius:14px;font-size:14px;line-height:1.5;white-space:pre-wrap;word-wrap:break-word}' +
    '.rcw-v{align-self:flex-end;background:#e5322d;color:#fff;border-bottom-right-radius:4px}' +
    '.rcw-ai{align-self:flex-start;background:#23272e;border-bottom-left-radius:4px}' +
    '.rcw-owner{align-self:flex-start;background:#1f3a2c;border:1px solid #2e6b4a;border-bottom-left-radius:4px}' +
    '.rcw-who{font-size:11px;color:#7fd6a4;margin-bottom:2px}' +
    '.rcw-agent{margin:0 12px 8px;padding:7px 10px;border:1px solid #3a3f48;background:transparent;color:#cfd3d8;border-radius:10px;font-size:12px;cursor:pointer;font-family:inherit}' +
    '.rcw-form{display:flex;gap:8px;padding:10px;border-top:1px solid #23272e;background:#181b20}' +
    '.rcw-form input{flex:1;min-width:0;padding:10px 12px;border-radius:10px;border:1px solid #333840;background:#0f1114;color:#eee;font-size:16px;font-family:inherit;outline:none}' +
    '.rcw-send{padding:0 14px;border:0;border-radius:10px;background:#e5322d;color:#fff;font-size:14px;cursor:pointer;font-family:inherit}' +
    '.rcw-send[disabled]{opacity:.5}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }

  function makeAvatarImg(clsName) {
    var img = document.createElement('img');
    img.className = clsName;
    img.src = '/bot-inner.jpg';
    img.alt = 'AI সহকারী';
    img.onerror = function () {
      if (img.dataset.fb !== '1') {
        img.dataset.fb = '1';
        img.src = '/icon-192.png';
      } else {
        img.remove();
      }
    };
    return img;
  }

  var btn = el('button', 'rcw-btn', null);
  btn.type = 'button';
  btn.setAttribute('aria-label', 'AI সহকারীর সাথে চ্যাট করুন');
  btn.appendChild(makeAvatarImg('rcw-btn-img'));
  var dot = el('span', 'rcw-dot');
  btn.appendChild(dot);

  var panel = el('div', 'rcw-panel');
  var head = el('div', 'rcw-head');
  var headLeft = el('div', 'rcw-head-left');
  headLeft.appendChild(makeAvatarImg('rcw-head-avatar'));
  headLeft.appendChild(el('span', null, 'AI সহকারী'));
  head.appendChild(headLeft);

  var closeBtn = el('button', 'rcw-x', '×');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'বন্ধ করুন');
  head.appendChild(closeBtn);

  var note = el('div', 'rcw-note', 'আমি একটি AI সহকারী। কথোপকথন সংরক্ষিত হয়; পাসওয়ার্ড, OTP বা কার্ড নম্বর লিখবেন না।');
  var list = el('div', 'rcw-list');
  var agentBtn = el('button', 'rcw-agent', 'মূল এজেন্টের সাথে কথা বলুন');
  agentBtn.type = 'button';
  var form = el('div', 'rcw-form');
  var input = el('input');
  input.type = 'text';
  input.maxLength = 500;
  input.placeholder = 'আপনার বার্তা লিখুন…';
  var sendBtn = el('button', 'rcw-send', 'পাঠান');
  sendBtn.type = 'button';
  form.appendChild(input);
  form.appendChild(sendBtn);
  panel.appendChild(head);
  panel.appendChild(note);
  panel.appendChild(list);
  panel.appendChild(agentBtn);
  panel.appendChild(form);

  document.body.appendChild(panel);
  document.body.appendChild(btn);

  var msgs = [];
  var pendingText = null;
  var typing = false;
  var busy = false;
  var open = false;
  var seen = 0;
  var loaded = false;

  function bubble(r, t) {
    var b = el('div', 'rcw-m rcw-' + r);
    if (r === 'owner') b.appendChild(el('div', 'rcw-who', 'মূল এজেন্ট'));
    b.appendChild(document.createTextNode(t));
    return b;
  }

  function render() {
    list.textContent = '';
    if (!msgs.length && !pendingText) list.appendChild(bubble('ai', 'হ্যালো! আমি একটি AI সহকারী। কীভাবে সাহায্য করতে পারি?'));
    msgs.forEach(function (m) { list.appendChild(bubble(m.r, m.t)); });
    if (pendingText) list.appendChild(bubble('v', pendingText));
    if (typing) list.appendChild(bubble('ai', '…'));
    list.scrollTop = list.scrollHeight;
  }

  function post(body) {
    return fetch(API + '/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(Object.assign({ cid: cid }, body)),
    }).then(function (r) {
      return r.json().then(function (j) { return { s: r.status, j: j }; });
    });
  }

  function submit(text, action) {
    if (busy) return;
    busy = true;
    sendBtn.disabled = true;
    pendingText = action === 'agent' ? 'আমি মূল এজেন্টের সাথে কথা বলতে চাই।' : text;
    typing = true;
    render();
    started = true;
    try { localStorage.setItem('rcw_started', '1'); } catch (e) {}
    post({ text: text, action: action })
      .then(function (res) {
        if (res.j && res.j.messages) msgs = res.j.messages;
        if (res.s === 429) msgs = msgs.concat([{ r: 'ai', t: 'অনেক মেসেজ পাঠানো হয়েছে, একটু পরে চেষ্টা করুন।' }]);
        else if (res.s >= 400 && !(res.j && res.j.messages)) msgs = msgs.concat([{ r: 'ai', t: 'কিছু সমস্যা হয়েছে, আবার চেষ্টা করুন।' }]);
      })
      .catch(function () {
        msgs = msgs.concat([{ r: 'ai', t: 'ইন্টারনেট সংযোগে সমস্যা। আবার চেষ্টা করুন।' }]);
      })
      .then(function () {
        pendingText = null;
        typing = false;
        busy = false;
        sendBtn.disabled = false;
        render();
        seen = msgs.length;
      });
  }

  function schedule() { setTimeout(poll, open ? 5000 : 30000); }

  function poll() {
    if (!started || document.hidden || busy) return schedule();
    fetch(API + '/poll?cid=' + encodeURIComponent(cid), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.messages) return;
        var last = j.messages[j.messages.length - 1];
        var prev = msgs[msgs.length - 1];
        var changed = j.messages.length !== msgs.length || (last && prev && last.ts !== prev.ts);
        msgs = j.messages;
        if (!loaded) { loaded = true; seen = msgs.length; return; }
        if (changed) {
          if (open) { render(); seen = msgs.length; }
          else if (msgs.length > seen && last && last.r !== 'v') dot.style.display = 'block';
        }
      })
      .catch(function () {})
      .then(schedule);
  }

  function toggle(v) {
    open = v;
    panel.style.display = v ? 'flex' : 'none';
    if (v) {
      dot.style.display = 'none';
      render();
      seen = msgs.length;
    }
  }

  btn.onclick = function () { toggle(!open); };
  closeBtn.onclick = function () { toggle(false); };
  sendBtn.onclick = function () {
    var v = input.value.trim();
    if (v) { input.value = ''; submit(v, 'text'); }
  };
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); sendBtn.onclick(); }
  });
  agentBtn.onclick = function () { submit('', 'agent'); };

  setTimeout(poll, 1500);
})();

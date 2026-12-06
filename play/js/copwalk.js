/* The police (only with "All the way hood" on), while you're sitting at a table playing:
   - Every once in a while a cop just walks up and asks something dumb ("y'all seen a guy run by here?"). Answer him or don't.
   - Sometimes a dude actually runs by, a cop comes running after him, then comes back and starts asking everybody at the table.
   - Pat-downs are built but switched OFF (the owner can turn them on later, when there are more players). */
(function (root) {
  'use strict';
  const T = () => root.TABLE ? root.TABLE() : null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const PATDOWN = () => !!(root.GC && root.GC('copPatdown')); // off unless the owner turns it on
  const ASK = ['Y’all seen a guy run by here? Red hoodie. Real fast.', 'Whose car is that out front with the music up?', 'Anybody here know a “Big Mike”? Like 6 foot, kinda big?', 'Y’all gambling? …That’s not money on the table, right?', 'Somebody called about a loud card game. Y’all loud?', 'I’m looking for a lost dog. Little white one. Answers to “Snowflake.”', 'You. You look like somebody. Who you look like?', 'Is this a… is this a book club?', 'Any of y’all got a phone charger? Asking for a friend.', 'How you play this game? I always lose at the precinct.', 'Y’all smell that? …Nah, never mind.', 'Who won the last hand? Just curious. For the report.'];
  const REPLY = [['Ain’t seen nothing, officer.', 'That’s what everybody says.'], ['Nope. We just playing cards.', 'Mm-hm. Cards.'], ['He went THAT way. 👉', 'Which way? …You pointing at the wall.'], ['You want a hand dealt in?', 'I’m on duty. …Deal me in next time though.'], ['Do you have a warrant?', 'I’m just ASKING, man.'], ['🤐 (say nothing)', 'Alright. I’m watching y’all.']];
  const TABLE_SAYS = ['I ain’t see nothing.', 'Wasn’t me.', 'He went left. No, right.', 'I just got here.', 'I’m blind in one eye, officer.', 'Ask him, not me.', 'Lawyer.', 'What guy?', 'I was in the bathroom.', 'I don’t even live here.'];
  const RUNNER = ['🏃🏿‍♂️', '🏃🏾‍♂️', '🏃🏽‍♂️', '🏃🏻‍♂️'], COP = ['👮🏾‍♂️', '👮🏿‍♂️', '👮🏻‍♂️', '👮🏽‍♀️'];
  let next = Date.now() + 5 * 60e3, busy = false;

  function css() { if (document.getElementById('cwCss')) return; const s = document.createElement('style'); s.id = 'cwCss';
    s.textContent = '@keyframes cwRun{from{transform:translateX(110vw)}to{transform:translateX(-30vw)}}@keyframes cwIn{from{transform:translateX(120%)}to{transform:none}}@keyframes cwFlash{0%,100%{box-shadow:inset 0 0 60px rgba(239,68,68,.65)}50%{box-shadow:inset 0 0 60px rgba(59,130,246,.75)}}' +
      '#cwBox{position:fixed;right:10px;bottom:calc(env(safe-area-inset-bottom) + 120px);z-index:60;width:min(330px,82vw);font-family:system-ui;color:#fff;animation:cwIn .5s ease-out}#cwBox .b{background:#0b1a3a;border:2px solid #60a5fa;border-radius:14px;padding:10px 12px;box-shadow:0 8px 30px #000}#cwBox .face{font-size:54px;line-height:1;float:left;margin:0 10px 4px 0}#cwBox button{margin-top:6px}';
    document.head.appendChild(s); }
  const stillHere = () => { const t = T(); return t && t.mode === 'game' && t.hood; };
  function box(html) { css(); let el = document.getElementById('cwBox'); if (el) el.remove(); el = document.createElement('div'); el.id = 'cwBox'; el.innerHTML = '<div class="b">' + html + '</div>'; document.body.appendChild(el); return el; }
  const gone = (ms) => setTimeout(() => { const el = document.getElementById('cwBox'); if (el) { el.style.transition = 'transform .5s'; el.style.transform = 'translateX(120%)'; setTimeout(() => el.remove(), 550); } busy = false; }, ms || 0);

  // a cop walks up with a dumb question
  function walkUp() { const t = T(); if (!t) return; busy = true; const face = pick(COP), q = pick(ASK), opts = REPLY.slice().sort(() => Math.random() - 0.5).slice(0, 3); try { t.sfx('click'); } catch (e) {}
    const el = box('<div class="face">' + face + '</div><b>Officer walked up</b><br>“' + esc(q) + '”<div style="clear:both"></div>' + opts.map((o, i) => '<button class="btn ghost" data-r="' + i + '" style="width:100%;padding:6px;font-size:13px">' + esc(o[0]) + '</button>').join(''));
    const t0 = setTimeout(() => { if (document.getElementById('cwBox') === el) { el.querySelector('.b').innerHTML = '<div class="face">' + face + '</div>“Y’all have a good night. …I’m watching you.”<div style="clear:both"></div>'; gone(3500); } }, 16000);
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { clearTimeout(t0); const o = opts[+b.dataset.r]; el.querySelector('.b').innerHTML = '<div class="face">' + face + '</div><b>You:</b> ' + esc(o[0]) + '<br><b>Officer:</b> “' + esc(o[1]) + '”<div style="clear:both"></div>'; maybePat(el, face); gone(4200); }); }

  // somebody runs by, a cop chases him, then comes back and asks everybody
  function chase() { const t = T(); if (!t) return; busy = true; css(); const run = document.createElement('div'), fl = document.createElement('div');
    run.style.cssText = 'position:fixed;left:0;top:18%;z-index:61;pointer-events:none;font:64px system-ui;white-space:nowrap;animation:cwRun 1.7s linear forwards'; run.innerHTML = '' + pick(RUNNER) + '<span style="font:800 15px system-ui;background:#fff;color:#111;border-radius:10px;padding:3px 8px;vertical-align:top">MOVE!</span>';
    document.body.appendChild(run); try { t.sfx('click'); } catch (e) {}
    const face = pick(COP); setTimeout(() => { const cop = document.createElement('div'); cop.style.cssText = run.style.cssText + ';animation-duration:1.9s'; cop.innerHTML = '' + face + '<span style="font:800 15px system-ui;background:#1d4ed8;color:#fff;border-radius:10px;padding:3px 8px;vertical-align:top">STOP! POLICE!</span>'; document.body.appendChild(cop);
      fl.style.cssText = 'position:fixed;inset:0;z-index:59;pointer-events:none;animation:cwFlash .5s 6'; document.body.appendChild(fl); try { root.HUSTLE && root.HUSTLE.siren && root.HUSTLE.siren(); } catch (e) {} setTimeout(() => { cop.remove(); fl.remove(); }, 3200); }, 900);
    setTimeout(() => run.remove(), 1900);
    // he comes back out of breath and asks everybody at the table, one at a time
    setTimeout(() => { if (!stillHere()) { busy = false; return; } const t2 = T(), others = t2.names.slice(1).filter(Boolean), lines = [];
      others.forEach(n => lines.push('<b>Officer:</b> “' + esc(n) + '. Which way he go?”<br><b>' + esc(n) + ':</b> “' + esc(pick(TABLE_SAYS)) + '”'));
      const el = box('<div class="face">' + face + '</div><b>He came back… out of breath</b><br>“Alright. NOBODY move. Somebody at this table saw something.”<div style="clear:both"></div><div id="cwLines" style="font-size:13px;margin-top:6px"></div>'); let i = 0;
      const step = () => { if (document.getElementById('cwBox') !== el) return; const L = el.querySelector('#cwLines'); if (i < lines.length) { L.innerHTML = lines[i++]; setTimeout(step, 2600); return; }
        const opts = REPLY.slice().sort(() => Math.random() - 0.5).slice(0, 3); L.innerHTML = '<b>Officer:</b> “And YOU. What you see?”' + opts.map((o, k) => '<button class="btn ghost" data-r="' + k + '" style="width:100%;padding:6px;font-size:13px">' + esc(o[0]) + '</button>').join('');
        const t0 = setTimeout(() => { if (document.getElementById('cwBox') === el) { L.innerHTML = '<b>Officer:</b> “Nobody saw nothing. Typical.” 🙄'; gone(3000); } }, 15000);
        L.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { clearTimeout(t0); const o = opts[+b.dataset.r]; L.innerHTML = '<b>You:</b> ' + esc(o[0]) + '<br><b>Officer:</b> “' + esc(o[1]) + '”'; maybePat(el, face); gone(4200); }); };
      step(); }, 4200); }

  // pat-downs: OFF for now. When the owner turns it on, the cop pats somebody down before he leaves.
  function maybePat(el, face) { if (!PATDOWN() || Math.random() > 0.35) return; const t = T(); if (!t) return; const who = Math.random() < 0.4 ? 'you' : pick(t.names.slice(1).filter(Boolean) || ['somebody']);
    setTimeout(() => { if (document.getElementById('cwBox') !== el) return; const L = el.querySelector('.b'); let tail = '';
      if (who === 'you') { const h = root.HUSTLE && root.HUSTLE.state ? root.HUSTLE.state() : null; if (h && (h.packs || 0) > 0 && Math.random() < 0.5) { const took = Math.min(h.packs, 1 + Math.floor(Math.random() * 3)); h.packs -= took; try { t.save(); } catch (e) {} tail = ' He found ' + took + ' pack' + (took > 1 ? 's' : '') + ' on you and kept them. 😤'; } else tail = ' You’re clean. He lets it go.'; }
      L.innerHTML = '<div class="face">' + face + '</div>“Hands on the table.” He pats down <b>' + esc(who) + '</b>.' + esc(tail) + '<div style="clear:both"></div>'; }, 2200); }

  setInterval(() => { if (busy || Date.now() < next || !stillHere() || document.querySelector('dialog[open]')) return; next = Date.now() + (6 + Math.random() * 9) * 60e3; if (Math.random() < 0.35) chase(); else walkUp(); }, 5000);
  root.COPWALK = { walkUp, chase, _test: () => { next = 0; } };
})(window);

/* Weed shows as a real cannabis leaf everywhere, not a cartoon emoji (🌿 🍃 🍁 get swapped for the real leaf drawing). */
(function () {
  const RX = /🌿|🍃|🍁/g, TEST = /🌿|🍃|🍁/;
  let SRC = '';
  function src() { if (SRC) return SRC; if (!window.PARTY || !PARTY.leafSvg) return '';
    const svg = PARTY.leafSvg(64).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" ').replace(/style="[^"]*"/, '');
    SRC = 'data:image/svg+xml,' + encodeURIComponent(svg); return SRC; }
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, TITLE: 1 };
  function swap(t) {
    const p = t.parentNode; if (!p || SKIP[p.nodeName] || p.isContentEditable || !TEST.test(t.nodeValue)) return; const s = src(); if (!s) return;
    const f = document.createDocumentFragment(); let last = 0; const v = t.nodeValue; v.replace(RX, (m, i) => {
      if (i > last) f.appendChild(document.createTextNode(v.slice(last, i)));
      const im = document.createElement('img'); im.src = s; im.alt = 'weed'; im.className = 'weedleaf'; im.draggable = false; f.appendChild(im); last = i + m.length; return m; });
    if (last < v.length) f.appendChild(document.createTextNode(v.slice(last)));
    p.replaceChild(f, t);
  }
  function scan(n) { if (!n) return; if (n.nodeType === 3) { swap(n); return; } if (n.nodeType !== 1 || SKIP[n.nodeName]) return;
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, null); const L = []; let x; while ((x = w.nextNode())) if (TEST.test(x.nodeValue)) L.push(x); L.forEach(swap); }
  function start() {
    const st = document.createElement('style'); st.textContent = 'img.weedleaf{display:inline-block;width:1.15em;height:1.15em;vertical-align:-0.2em;margin:0 .05em;pointer-events:none}'; document.head.appendChild(st);
    scan(document.body);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') swap(m.target); else for (const a of m.addedNodes) scan(a); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

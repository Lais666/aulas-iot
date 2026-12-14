/* Comum às aulas de IoT: atalhos, confete, som, ganchos por slide, laço de animação e quiz. Carregar depois de deck.js. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clique = (el, fn) => el.addEventListener("click", e => { e.stopPropagation(); fn(e); });
const fmt = n => n.toFixed(2).replace(".", ",");
const espera = ms => new Promise(r => setTimeout(r, ms));
function confete(slide) { const c = ["#0A8A94", "#C26A00", "#D7141D", "#111214", "#FFD24A"]; for (let i = 0; i < 60; i++) { const s = document.createElement("i"); s.className = "confete"; s.style.cssText = `left:${200 + Math.random() * 1200}px;top:${-40 - Math.random() * 200}px;background:${c[i % 5]};--x:${(Math.random() - .5) * 400}px;--r:${Math.random() * 720}deg;animation-delay:${Math.random() * .4}s`; slide.appendChild(s); setTimeout(() => s.remove(), 2200); } }
function addLog(el, txt, cls = "", max = 9) { const d = document.createElement("div"); d.className = cls; d.textContent = txt; el.appendChild(d); while (el.children.length > max) el.firstChild.remove(); }
let _audio; function bip(freq = 1200, dur = .08, tipo = "sine", vol = .2) { _audio = _audio || new (window.AudioContext || window.webkitAudioContext)(); const o = _audio.createOscillator(), g = _audio.createGain(); o.type = tipo; o.frequency.value = freq; g.gain.value = vol; g.gain.exponentialRampToValueAtTime(.0001, _audio.currentTime + dur); o.connect(g).connect(_audio.destination); o.start(); o.stop(_audio.currentTime + dur); }
// vários ganchos no mesmo slide (Deck.on aceita só um)
const _HK = {}; function on(id, h) { if (!_HK[id]) { _HK[id] = []; Deck.on(id, { entra(s) { _HK[id].forEach(x => x.entra && x.entra(s)); }, sai(s) { _HK[id].forEach(x => x.sai && x.sai(s)); } }); } _HK[id].push(h); }
function loop(id, fn) { let raf; on(id, { entra() { cancelAnimationFrame(raf); (function f(t) { fn(t); raf = requestAnimationFrame(f); })(performance.now()); }, sai() { cancelAnimationFrame(raf); } }); }
// controles não avançam o slide
$$("input, select, textarea").forEach(el => ["click", "pointerdown", "keydown", "mousedown", "touchstart"].forEach(t => el.addEventListener(t, e => e.stopPropagation())));
// quiz: <div class="quiz" data-quiz='[{"p","o":[],"c","e"}]'>
$$("[data-quiz]").forEach(qz => {
  const qs = JSON.parse(qz.dataset.quiz); let pts = 0;
  qz.innerHTML = `<div class="placar"><span>0</span><small>/${qs.length} acertos</small></div>` + qs.map((q, i) => `<div class="q${i ? "" : " at"}"><h3>${i + 1}. ${q.p}</h3><div class="ops">${q.o.map((o, j) => `<button class="op" data-j="${j}"><i>${"ABCD"[j]}</i>${o}</button>`).join("")}</div><div class="exp">💡 ${q.e}</div><button class="btn pri prox">${i < qs.length - 1 ? "Próxima →" : "Ver resultado"}</button></div>`).join("") + `<div class="fim"><b>0/${qs.length}</b><p></p></div>`;
  $$(".q", qz).forEach((qe, i) => {
    $$(".op", qe).forEach(b => clique(b, () => { if (qe.classList.contains("resp")) return; qe.classList.add("resp"); const ok = +b.dataset.j === qs[i].c; b.classList.add(ok ? "certo" : "errado"); $$(".op", qe)[qs[i].c].classList.add("certo"); if (ok) { pts++; $(".placar span", qz).textContent = pts; } }));
    clique($(".prox", qe), () => { qe.classList.remove("at"); const n = $$(".q", qz)[i + 1]; if (n) n.classList.add("at"); else { const f = $(".fim", qz); f.classList.add("at"); $("b", f).textContent = `${pts}/${qs.length}`; $("p", f).textContent = pts === qs.length ? "Gabaritou! 🏆" : pts ? "Boa! Revise o que errou. 💪" : "Errar faz parte. Vamos revisar juntos! 🤝"; if (pts === qs.length) confete(qz.closest(".slide")); } });
  });
});
// voar: bolinha de mensagem entre dois elementos do mesmo slide (coordenadas do palco)
function centro(el, slide) { const a = el.getBoundingClientRect(), b = slide.getBoundingClientRect(), k = b.width / 1600; return [(a.left - b.left + a.width / 2) / k, (a.top - b.top + a.height / 2) / k]; }
function voa(de, para, txt, cls = "", ms = 900, falha = false) { return new Promise(res => { const s = de.closest(".slide"), m = document.createElement("div"); m.className = "msg " + cls; m.textContent = txt; s.appendChild(m); const [x1, y1] = centro(de, s), [x2, y2] = centro(para, s); const meio = falha ? .5 : 1;
  const an = m.animate([{ left: x1 + "px", top: y1 + "px", opacity: 0 }, { opacity: 1, offset: .1 }, { left: x1 + (x2 - x1) * meio + "px", top: y1 + (y2 - y1) * meio + "px", opacity: 1 }], { duration: ms * meio, easing: "cubic-bezier(.45,0,.25,1)", fill: "forwards" });
  an.onfinish = () => { if (falha) { m.animate([{ opacity: 1 }, { opacity: 0, translate: "-50% 60px", rotate: "40deg" }], { duration: 500, fill: "forwards" }).onfinish = () => { m.remove(); res(false); }; } else { m.remove(); para.classList.remove("pisca"); void para.offsetWidth; para.classList.add("pisca"); res(true); } }; }); }

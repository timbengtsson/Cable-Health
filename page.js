// English is in index.html. This holds the Swedish texts and the example answers, worded as in the app.
const swedish = {
  title: 'Är kabeln okej?',
  pitch: 'Segt eller ostadigt internet? Ethernet Health kontrollerar nätverkskabeln på ungefär 30 sekunder och säger vad du ska göra.',
  download: 'Ladda ner för Windows',
  fine: 'Windows 10 eller 11, 64-bitars. Ungefär 110 MB, inget att installera.',
  try: 'Prova på den här exempelkabeln', good: 'Bra kabel', damaged: 'Skadad tråd', unplugged: 'Urdragen',
  safeTitle: 'Tryggt att köra när som helst',
  safe1: 'Du är uppkopplad hela tiden', safe1Say: 'Kontrollen läser av hastigheten, skickar lite testtrafik till routern och räknar fel.',
  safe2: 'Inget ändras', safe2Say: 'Dina inställningar lämnas i fred och du behöver inte vara administratör.',
  safe3: 'Dina adresser förblir privata', safe3Say: 'Kopierade resultat innehåller inga IP- eller MAC-adresser, så du kan dela dem när du ber om hjälp.',
  sureTitle: 'Vill du vara säker? Jämför två kablar',
  sureLead: 'En enda kontroll kan bara misstänka kabeln. Byt till en som du vet fungerar, så kan appen skilja en trasig kabel från en lös kontakt eller en dålig port. Det tar 2 till 3 minuter.',
  step1: 'Kontrollera din kabel', step1Say: 'Appen hittar något som ser fel ut.',
  step2: 'Byt till en bra kabel', step2Say: 'Finns problemet kvar är det troligen inte kabeln.',
  step3: 'Sätt tillbaka din', step3Say: 'Kommer problemet tillbaka är det fel på din kabel.',
  getTitle: 'Ladda ner',
  portable: 'Portabel app', portableSay: 'En enda fil. Öppna den så startar appen. Ta bort den när du är klar.', getPortable: 'Ladda ner portabel app',
  warnTitle: 'Windows varnar första gången',
  warnSay: 'Appen är inte kodsignerad än, så Windows visar en varning om att datorn har skyddats. Om du laddade ner appen från den här sidan väljer du <b>Mer information</b> och sedan <b>Kör ändå</b>.',
  limitsTitle: 'Det här kan den inte svara på',
  limit1: 'Vilken tråd som är trasig, eller var. Windows har inget dokumenterat sätt att fråga nätverkskortet om det.',
  limit2: 'Att ett fel säkert kom från kabeln. Windows ger bara en summa för alla mottagningsfel.',
  limit3: 'Om en kabel uppfyller en standard som Cat 6. Det kräver ett certifieringsinstrument.',
  versions: 'Alla versioner', report: 'Rapportera ett problem',
};
const examples = {
  en: {
    checking: ['Checking your cable', 'Sending test traffic to your router.'],
    healthy: ['Healthy cable', 'Running at 1\u00a0Gbit/s with no errors. Nothing to do.'],
    possible: ['Possible cable problem', 'Running at 100\u00a0Mbit/s, but 1\u00a0Gbit/s was expected. A damaged wire often causes this. Next: try another cable, then check again.'],
    none: ['No connection', 'Nothing is answering at the other end of the cable. Next: push both plugs in until they click, and check that the router or switch is on.'],
    computer: 'Computer', router: 'Router', twoPairs: 'Only two of the four wire pairs are used', twoPairsShort: '2 of 4 wire pairs in use',
    drawing: 'A network cable with four twisted wire pairs, between a computer and a router', page: 'Ethernet Health: is your cable OK?',
  },
  sv: {
    checking: ['Kontrollerar kabeln', 'Skickar testtrafik till routern.'],
    healthy: ['Kabeln ser bra ut', 'Den går i 1\u00a0Gbit/s utan fel. Du behöver inte göra något.'],
    possible: ['Möjligt kabelfel', 'Den går i 100\u00a0Mbit/s, men borde klara 1\u00a0Gbit/s. Det beror ofta på en skadad tråd. Nästa steg: prova en annan kabel och kontrollera igen.'],
    none: ['Ingen anslutning', 'Inget svarar i andra änden av kabeln. Nästa steg: tryck in båda kontakterna tills de klickar och kontrollera att routern eller switchen är på.'],
    computer: 'Dator', router: 'Router', twoPairs: 'Bara två av de fyra trådparen används', twoPairsShort: '2 av 4 trådpar används',
    drawing: 'En nätverkskabel med fyra tvinnade trådpar, mellan en dator och en router', page: 'Ethernet Health: är kabeln okej?',
  },
};
const marks = { checking: 'M14 26h.1M26 26h.1M38 26h.1', healthy: 'M14 27l8 8 16-18', possible: 'M26 13v17M26 37v2', none: 'M15 26h22' };

const find = (id) => document.getElementById(id);
const translated = [...document.querySelectorAll('[data-t]')];
const english = Object.fromEntries(translated.map((node) => [node.dataset.t, node.innerHTML]));
const cable = find('cable');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let language = 'en';
let chosen = 'healthy';
let checking = false;
let gap = 0; // How far the plug is pulled out: 0 is in, 1 is out.
let checkTimer;
let frame;

/* The cable, drawn as in the app. Real cables twist each pair at its own rate; `twist` is one turn in pixels. */
const pairs = [{ color: 'orange', twist: 58 }, { color: 'green', twist: 72 }, { color: 'blue', twist: 50 }, { color: 'brown', twist: 84 }];

function plug(x, y, width, flip) {
  const contacts = [-14, -5, 4, 13].map((contact) => `<path d="M3 ${contact}h11" stroke="#c99518" stroke-width="3.5"/>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><rect y="-23" width="${width}" height="46" rx="4" fill="var(--core)" stroke="var(--outline)" stroke-width="2.5"/><path d="M6 -23l${width - 12} -9" stroke="var(--outline)" stroke-width="4" stroke-linecap="round"/>${contacts}</g>`;
}

function draw() {
  const { width, height } = cable.getBoundingClientRect();
  const text = examples[language];
  const small = width < 600;
  const device = small ? 48 : Math.max(90, (width - 1120) / 2);
  const middle = height / 2 - 12;
  const pulled = gap * (small ? 26 : 72);
  const lead = small ? 34 : 64;
  const jacket = small ? 16 : 50;
  const start = device + lead + jacket;
  const end = width - device - lead - pulled - jacket;
  const length = end - start;
  if (length <= 0) return;
  const spacing = small ? 36 : 46;
  const damaged = chosen === 'possible' && !checking;
  const powered = chosen !== 'none';

  // Pairs leave the jacket together, then fan out.
  const spread = (x) => {
    const t = Math.max(0, Math.min(1, Math.min(x, length - x) / (length * 0.17)));
    return t * t * (3 - 2 * t);
  };
  const drawPair = ({ color, twist }, index) => {
    const center = (x) => middle + (index - 1.5) * spacing * spread(x);
    const point = (x, side) => `${(start + x).toFixed(1)} ${(center(x) + side * Math.sin((x / twist) * Math.PI * 2) * 9.5 * (0.35 + 0.65 * spread(x))).toFixed(1)}`;
    let wires = '';
    // The strands swap over and under each half turn.
    for (let turn = 0; (turn * twist) / 2 < length; turn++) {
      const from = (turn * twist) / 2;
      const to = Math.min(length, from + twist / 2);
      const back = turn % 2 ? 1 : -1;
      for (const side of [back, -back]) {
        let path = `M${point(from, side)}`;
        for (let x = from + 3; x < to; x += 3) path += `L${point(x, side)}`;
        path += `L${point(to, side)}`;
        const paint = `var(--${color})`;
        wires += `<path d="${path}" stroke="var(--outline)" stroke-width="10.5"/><path d="${path}" stroke="${side > 0 ? '#fff' : paint}" stroke-width="8"/>`;
        if (side > 0) wires += `<path d="${path}" stroke="${paint}" stroke-width="8" stroke-dasharray="7 9"/>`;
      }
    }
    if (checking) {
      let route = '';
      for (let x = 0; x <= length; x += 5) route += `${x ? 'L' : 'M'}${start + x} ${center(x).toFixed(1)}`;
      wires += `<path class="pulse" style="animation-delay:-${index * 0.27}s" d="${route}" pathLength="100"/>`;
    }
    return `<g fill="none" opacity="${damaged && index > 1 ? 0.28 : 1}">${wires}</g>`;
  };

  const jackets = (y, high, radius, left, right, wide) => [left, right].map((x) => `<rect x="${x}" y="${middle - y}" width="${wide}" height="${high}" rx="${radius}" fill="var(--jacket)"/>`).join('');
  const edge = Math.max(16, device - 90);
  cable.innerHTML = jackets(9, 18, 0, device - 2, end - 2, lead + jacket)
    + pairs.map(drawPair).join('')
    + jackets(26, 52, 9, start - jacket, end - 8, jacket + 8)
    + plug(device - 4, middle, small ? 30 : 46) + plug(width - device + 4 - pulled, middle, small ? 30 : 46, true)
    + [-20, width - device].map((x) => `<rect x="${x}" y="${middle - 68}" width="${device + 20}" height="136" rx="16" fill="var(--device)"/>`).join('')
    + [device - 15, width - device + 15].map((x) => `<circle cx="${x}" cy="${middle - 50}" r="5" fill="${powered ? '#7be495' : '#69716d'}"/>`).join('')
    + `<text x="${edge}" y="${middle + 94}">${text.computer}</text><text x="${width - edge}" y="${middle + 94}" text-anchor="end">${text.router}</text>`
    + (damaged ? `<text x="${width / 2}" y="${middle + (small ? 118 : 122)}" text-anchor="middle">${small ? text.twoPairsShort : text.twoPairs}</text>` : '');
}

function show() {
  const text = examples[language];
  const state = checking ? 'checking' : chosen;
  document.querySelector('.field').dataset.state = state;
  [find('verdict').textContent, find('say').textContent] = text[state];
  find('mark').setAttribute('d', marks[state]);
  cable.setAttribute('aria-label', text.drawing);
  draw();
}

function movePlug(then) {
  cancelAnimationFrame(frame);
  const from = gap;
  const to = chosen === 'none' ? 1 : 0;
  if (from === to || calm.matches) { gap = to; then(); return; }
  const began = performance.now();
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - began) / 260));
    gap = from + (to - from) * (1 - (1 - t) ** 3);
    draw();
    if (t < 1) frame = requestAnimationFrame(step);
    else then();
  };
  frame = requestAnimationFrame(step);
}

/** Plugs the example cable in or out, then plays a short check before the answer. */
function choose(next) {
  clearTimeout(checkTimer);
  chosen = next;
  checking = false;
  for (const button of document.querySelectorAll('[data-cable]')) button.setAttribute('aria-pressed', String(button.dataset.cable === next));
  movePlug(() => {
    checking = next !== 'none' && !calm.matches;
    show();
    if (checking) checkTimer = setTimeout(() => { checking = false; show(); }, 1500);
  });
}

function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  document.title = examples[next].page;
  for (const node of translated) node.innerHTML = (next === 'sv' ? swedish : english)[node.dataset.t];
  for (const button of document.querySelectorAll('[data-language]')) button.setAttribute('aria-pressed', String(button.dataset.language === next));
  show();
}

for (const button of document.querySelectorAll('[data-cable]')) {
  button.addEventListener('click', () => {
    find('answer').setAttribute('role', 'status'); // Only read answers aloud once the visitor has asked for one.
    choose(button.dataset.cable);
  });
}
for (const button of document.querySelectorAll('[data-language]')) {
  button.addEventListener('click', () => {
    try { localStorage.setItem('language', button.dataset.language); } catch { /* The choice just isn't remembered. */ }
    setLanguage(button.dataset.language);
  });
}

let saved;
try { saved = localStorage.getItem('language'); } catch { /* Storage can be blocked. */ }
choose('healthy');
setLanguage(saved === 'en' || saved === 'sv' ? saved : navigator.language.startsWith('sv') ? 'sv' : 'en');
new ResizeObserver(draw).observe(cable);

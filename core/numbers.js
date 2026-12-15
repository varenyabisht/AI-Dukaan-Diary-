// Turns spoken number words into numbers: "dhai sau" -> 250, "forty five" -> 45, "saadhe teen sau" -> 350
const ONES = 'ek do teen char panch chhe saat aath nau das gyarah barah terah chaudah pandrah solah satrah atharah unnis bees ikkis baais teis chaubis pachchis chhabbis sattais atthais untis tees ikatis battis taintis chautis paintis chhattis saintis adtis untalis chalis iktalis bayalis taintalis chauvalis paintalis chhiyalis saintalis adtalis unchas pachas ikyavan bavan tirpan chauvan pachpan chhappan sattavan atthavan unsath saath iksath basath tirsath chausath painsath chhiyasath sadsath adsath unhattar sattar ikhattar bahattar tihattar chauhattar pachhattar chhihattar satattar athattar unyasi assi ikyasi bayasi tirasi chaurasi pachasi chhiyasi satasi athasi navasi nabbe ikyanve banve tiranve chauranve pachanve chhiyanve sattanve atthanve ninyanve'.split(' ');
const V = new Map();
ONES.forEach((w, i) => V.set(w, i + 1));
Object.entries({ paanch:5, chaar:4, chhah:6, cheh:6, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10,
  eleven:11, twelve:12, thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18, nineteen:19,
  twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90,
  एक:1, दो:2, तीन:3, चार:4, पांच:5, पाँच:5, छह:6, सात:7, आठ:8, नौ:9, दस:10, बीस:20, तीस:30, चालीस:40, पचास:50, साठ:60, सत्तर:70, अस्सी:80, नब्बे:90 }).forEach(([k, v]) => V.set(k, v));
const FRAC = new Map(Object.entries({ dhai:2.5, ढाई:2.5, dedh:1.5, derh:1.5, डेढ़:1.5, sawa:1.25, सवा:1.25, aadha:.5, adha:.5, आधा:.5, half:.5, paune:.75, पौने:.75 }));
const MULT = new Map(Object.entries({ sau:100, so:100, सौ:100, hundred:100, hazaar:1000, hazar:1000, हज़ार:1000, हजार:1000, thousand:1000, lakh:100000, लाख:100000 }));
const ETENS = new Set('twenty thirty forty fifty sixty seventy eighty ninety'.split(' '));
const VERBPREV = new Set('de दे le ले mat मत rehne रहने rahne chhod छोड़ kar कर dena देना lo लो'.split(' '));
const val = w => /^\d+(\.\d+)?$/.test(w) ? +w : V.has(w) ? V.get(w) : FRAC.has(w) ? FRAC.get(w) : null;
export function foldNumbers(ws) {
  const out = []; let multed = false;
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], last = out[out.length - 1];
    if ((w === 'saadhe' || w === 'साढ़े') && val(ws[i + 1]) !== null && val(ws[i + 1]) < 10) { out.push(val(ws[++i]) + .5); multed = false; continue; }
    if (MULT.has(w)) { const m = MULT.get(w); if (typeof last === 'number') out[out.length - 1] = last * m; else out.push(m); multed = true; continue; }
    let v = val(w);
    if ((w === 'do' || w === 'दो') && (VERBPREV.has(ws[i - 1]) || i === ws.length - 1 || ['you', 'u', 'not', 'we', 'they', 'i', 'this', 'that'].includes(ws[i + 1]))) v = null; // "de do" = give, not 2
    if (v === null) { out.push(w); multed = false; continue; }
    if (typeof last === 'number' && multed && last % 100 === 0 && Number.isInteger(v) && v < 100) { out[out.length - 1] = last + v; multed = false; }
    else if (typeof last === 'number' && ETENS.has(ws[i - 1]) && v < 10 && /^[a-z]+$/.test(w)) out[out.length - 1] = last + v;
    else { out.push(v); multed = false; }
  }
  return out;
}

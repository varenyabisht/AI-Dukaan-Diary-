// SPOKEN NUMBERS -> digits. Hindi, Hinglish, English and Devanagari, with many spellings.
// "tis" / "tees" / "तीस" = 30 · "dhai sau" = 250 · "sawa do sau" = 225 · "ek sau chaubis" = 124 · "forty five" = 45 · "ek hazaar do sau pachas" = 1250
export const normDev = s => s.replace(/\u093c/g, '').replace(/\u0901/g, '\u0902');        // drop the dot under letters, chandrabindu -> anusvara
// number | Roman spellings | Devanagari spellings   (add a new spelling here and it works everywhere)
export const TABLE = `1|ek aik|एक
2|do dho|दो
3|teen tin theen|तीन
4|char chaar chaaar|चार
5|paanch panch paach pach paanc|पांच पाँच
6|chhe chhah che chah chhai chheh chhey|छह छः छ
7|saat saatt sat satt|सात
8|aath ath aat aaath|आठ
9|nau nao naw|नौ
10|das dus dass|दस
11|gyarah gyaarah gyara giyarah igyarah gyarha|ग्यारह
12|barah baarah bara barha baraah|बारह
13|terah terha terrah tehra|तेरह
14|chaudah chaudha chodah choudah chaudaha|चौदह
15|pandrah pandra pandarah pendra pandhrah|पंद्रह पन्द्रह
16|solah solaah solha sola|सोलह
17|satrah satra satarah sataraah|सत्रह
18|atharah atharaah athara atharha atthara|अठारह
19|unnis unis unnees unnish unees|उन्नीस
20|bees bis biis bish|बीस
21|ikkis ikkees ikis ekis ikaees ikkais|इक्कीस
22|baais baaees bais baaais bayees|बाईस
23|teis teyis taees tayis teeis|तेईस
24|chaubis chaubees chobis chaubish choubis|चौबीस
25|pachchis pachis pachees pacchis pachhis pachiis pacis pachchees|पच्चीस
26|chhabbis chhabis chabbis chhabees chabbees chhabish|छब्बीस
27|sattais sataees sattaees satais sataais|सत्ताईस
28|atthais athais athaees aththais atthaees athaaees|अट्ठाईस अठाईस
29|unattis unatis unnatis untis unatees|उनतीस
30|tees tis tiis teesh teess|तीस
31|ikattis ikatis ekatis ikatees ikatiss|इकतीस
32|battis batis batees bhatis battees|बत्तीस
33|taintis tentis tentees taintees tetis|तैंतीस
34|chauntis chautis chauntees chontis|चौंतीस
35|paintis pentis paitis paintees pentees|पैंतीस
36|chhattis chattis chhatis chhattees chattees|छत्तीस
37|saintis saitis saintees saitees|सैंतीस
38|adtis artis adatis adtees aratis|अड़तीस
39|untalis untaalis untalees unchalis unchaalis|उनतालीस
40|chalis chaalis chaleess chalees chaliss|चालीस
41|iktalis ektalis iktaalis iktalees|इकतालीस
42|bayalis bayaalis bayalees beyalis|बयालीस
43|taintalis tentalis taintaalis trealis|तैंतालीस
44|chauvalis chavalis chauwalis chowalis chavaalis|चौवालीस चवालीस
45|paintalis pentalis paintaalis paitalis pentaalis|पैंतालीस
46|chhiyalis chhiyaalis chiyalis chhyalis chhiyalees|छियालीस
47|saintalis saitalis saintaalis sentalis|सैंतालीस
48|adtalis artalis adtaalis adtalees|अड़तालीस
49|unchas unanchas unaas unachas unchaas|उनचास
50|pachas pachaas pachaash pachass pachash pacaas panchas|पचास
51|ikyavan ikyawan ikawan ikyaavan ekyavan ikyaawan|इक्यावन
52|bavan bawan baavan bawaan bavvan|बावन
53|tirpan tirpann tirpaan tirepan trepan tirpanh|तिरपन तिरेपन
54|chauvan chauwan chavan chauvann chavvan|चौवन
55|pachpan pachchpan pachhpan pachpann pachapan|पचपन
56|chhappan chappan chhapan chhappann chapan|छप्पन
57|sattavan satavan sattawan satawan sattaavan|सत्तावन
58|atthavan athavan atthawan athawan atthaavan|अट्ठावन अठावन
59|unsath unsaath unasath unasth unsaat|उनसठ
60|saath saathh sathh|साठ
61|iksath eksath iksaath ikasath|इकसठ
62|basath baasath bayasath baasaath basaath|बासठ
63|tirsath tirasath tirsaath tirasaath|तिरसठ
64|chausath chaunsath chausaath chaunsaath|चौंसठ
65|painsath pensath paisath painsaath paisaath|पैंसठ
66|chhiyasath chiyasath chhiyaasath chhiasath|छियासठ
67|sadsath sarsath saadsath sarasath sadasath|सड़सठ
68|adsath arsath adhsath adasath arasath|अड़सठ
69|unhattar unhatar unnahttar unahtar unhattr|उनहत्तर
70|sattar satar sattarr sattur|सत्तर
71|ikhattar ikahtar ekhattar ikhatar|इकहत्तर
72|bahattar bahatar bahattarr bihattar|बहत्तर
73|tihattar tihatar tihattarr tehattar|तिहत्तर
74|chauhattar chauhatar chauhattarr chohattar|चौहत्तर
75|pachhattar pachattar pachhatar pichattar pachahattar|पचहत्तर
76|chhihattar chihattar chhiyattar chhihatar|छिहत्तर
77|satattar sattattar satahtar satatar|सतहत्तर
78|athattar atthattar athatar athahtar athhattar|अठहत्तर
79|unyasi unasi unnyasi unaasi unyaasi|उन्यासी
80|assi asi aassi ashi|अस्सी
81|ikyasi ekyasi ikyaasi ikasi ikyaassi|इक्यासी
82|bayasi bayaasi baasi bayaassi|बयासी
83|tirasi tiraasi tirasii tirasee|तिरासी
84|chaurasi chorasi chaurasee chaurasii|चौरासी
85|pachasi pachaasi pachaashi pacasi pachasii|पचासी
86|chhiyasi chiyasi chhiyaasi chhiasi|छियासी
87|satasi sataasi satasii sattasi|सत्तासी
88|athasi athaasi atthasi athasii|अट्ठासी
89|navasi nawasi navaasi nevasi navasii|नवासी
90|nabbe nabbay nabbey nabe nabbai|नब्बे
91|ikyanve ikyanbe ikyaanve ekyanve ikyanwe|इक्यानवे
92|banve baanve banbe baanbe banwe|बानवे
93|tiranve tiranbe tiraanve tiranwe|तिरानवे
94|chauranve chauranbe chauraanve choranve|चौरानवे
95|pachanve pachaanve pachanbe pachanwe|पचानवे
96|chhiyanve chiyanve chhiyaanve chhiyanbe|छियानवे
97|sattanve satanve sattaanve sattanbe|सत्तानवे
98|atthanve athanve atthanbe atthaanve|अट्ठानवे
99|ninyanve ninanve ninnanve ninyaanve|निन्यानवे`;
const V = new Map(), ENG = new Map(Object.entries({ one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12, thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18, nineteen:19, twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90 }));
TABLE.split('\n').forEach(row => { const [n, roman, dev] = row.split('|'); [...roman.split(' '), ...dev.split(' ')].forEach(w => V.set(normDev(w), +n)); });
ENG.forEach((n, w) => { if (!V.has(w)) V.set(w, n); });
const FRAC = new Map(), MULT = new Map();
const put = (m, words, v) => words.split(' ').forEach(w => m.set(normDev(w), v));
put(FRAC, 'dhai dhaai dhayi dhaee ढाई', 2.5); put(FRAC, 'dedh derh dhed डेढ़', 1.5); put(FRAC, 'sawa sava sawaa सवा', 1.25); put(FRAC, 'paune poune पौने', .75); put(FRAC, 'aadha adha aadhaa half आधा', .5);
put(MULT, 'sau sou sao shau hundred सौ', 100); put(MULT, 'hazaar hazar hajar hajaar hazzar thousand हजार', 1000); put(MULT, 'lakh lac लाख', 100000);
const SAADHE = new Set('saadhe sadhe saade साढ़े'.split(' ').map(normDev)), SAWA = new Set('sawa sava सवा'.split(' ').map(normDev)), PAUNE = new Set('paune poune पौने'.split(' ').map(normDev));
const ETENS = new Set('twenty thirty forty fifty sixty seventy eighty ninety'.split(' '));
const VERBPREV = new Set('de दे le ले mat मत rehne रहने rahne chhod छोड़ kar कर dena देना lo लो'.split(' '));
const VERBNEXT = new Set(['you', 'u', 'not', 'we', 'they', 'i', 'this', 'that']);
const val = w => { if (/^\d+(\.\d+)?$/.test(w)) return +w; const k = normDev(w); return V.has(k) ? V.get(k) : FRAC.has(k) ? FRAC.get(k) : null; };
export function foldNumbers(ws) {
  const out = []; let total = 0, cur = null, inG = false, afterMult = false;
  const flush = () => { if (inG) out.push(total + (cur || 0)); total = 0; cur = null; inG = false; afterMult = false; };
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], k = normDev(w);
    if (MULT.has(k)) { const m = MULT.get(k); if (!inG) { inG = true; cur = 1; } if (m === 100) cur = (cur ?? 1) * 100; else { total += (cur ?? 1) * m; cur = null; } afterMult = true; continue; }
    let v = null;
    if ((SAADHE.has(k) || SAWA.has(k) || PAUNE.has(k)) && val(ws[i + 1] ?? '') !== null && val(ws[i + 1]) < 10 && (SAADHE.has(k) || val(ws[i + 1]) >= 2)) { v = val(ws[++i]) + (SAADHE.has(k) ? .5 : SAWA.has(k) ? .25 : -.25); }
    else { v = val(w); if ((k === 'do' || k === 'दो') && (VERBPREV.has(ws[i - 1]) || i === ws.length - 1 || VERBNEXT.has(ws[i + 1]))) v = null; }   // "de do" = give, "do you" = English
    if (v === null) { flush(); out.push(w); continue; }
    if (inG && afterMult && v < 100 && Number.isInteger(v)) { cur = (cur ?? 0) + v; afterMult = false; }            // "do sau" + "pachas"
    else if (inG && ETENS.has(ws[i - 1]) && v < 10 && /^[a-z]+$/.test(w)) cur += v;                                // "forty" + "five"
    else { flush(); cur = v; inG = true; afterMult = false; }
  }
  flush(); return out;
}

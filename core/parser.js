// core/parser.js  (ESM — matches server/app.js import { parse } from '../core/parser.js')
// Returns ledger-compatible actions: sale | missed | udhaar | settle | undo

const HINDI_NUMBERS = {
  shunya: 0, zero: 0, sifar: 0,
  ek: 1, eak: 1, ik: 1,
  do: 2, doe: 2, dho: 2,
  teen: 3, tin: 3, tran: 3,
  char: 4, chaar: 4, charr: 4,
  paanch: 5, panch: 5, panchh: 5, five: 5,
  chhe: 6, che: 6, chhah: 6, chah: 6,
  saat: 7, sat: 7,
  aath: 8, aat: 8, ath: 8,
  nau: 9, no: 9, nav: 9,
  das: 10, dus: 10, dash: 10,
  gyarah: 11, gyara: 11, eleven: 11,
  barah: 12, bara: 12, twelve: 12,
  terah: 13, tera: 13,
  chaudah: 14, chauda: 14,
  pandrah: 15, pandra: 15,
  solah: 16, sola: 16,
  satrah: 17, satra: 17,
  atharah: 18, athara: 18,
  unnis: 19, unis: 19,
  bees: 20, bis: 20, beez: 20,
  tees: 30, tis: 30, tish: 30,
  chalees: 40, chalis: 40, chaleis: 40,
  pachas: 50, pachaas: 50, pachash: 50,
  saath: 60, saathh: 60,
  sattar: 70, sattarh: 70,
  assi: 80, asi: 80,
  nabbe: 90, nabai: 90,
  sau: 100, so: 100, hundred: 100,
  dhai: 2.5, dhaai: 2.5, adha: 0.5, aadha: 0.5,
};

const UNIT_WORDS = {
  packet: 'packet', pkt: 'packet', pack: 'packet',
  kilo: 'kg', kg: 'kg', kelo: 'kg',
  litre: 'litre', liter: 'litre', ltr: 'litre',
  piece: 'piece', pcs: 'piece', nag: 'piece',
  dozen: 'dozen', darjan: 'dozen',
  bottle: 'bottle', botal: 'bottle',
  dabba: 'box', box: 'box', dibbi: 'box',
};

const ITEM_ALIASES = {
  doodh: 'Milk', dudh: 'Milk', milk: 'Milk', doodhh: 'Milk',
  dahi: 'Curd', dahee: 'Curd', curd: 'Curd', yoghurt: 'Curd',
  bread: 'Bread', bred: 'Bread',
  anda: 'Eggs', ande: 'Eggs', egg: 'Eggs', eggs: 'Eggs',
  paneer: 'Paneer', panir: 'Paneer',
  chini: 'Sugar', cheeni: 'Sugar', sugar: 'Sugar',
  ata: 'Flour', atta: 'Flour', flour: 'Flour',
  chawal: 'Rice', rice: 'Rice', chaawal: 'Rice',
  tel: 'Oil', oil: 'Oil', sarson: 'Oil',
  namak: 'Salt', salt: 'Salt',
  biscuit: 'Biscuit', biscut: 'Biscuit',
  maggi: 'Maggi', noodles: 'Maggi',
  ghee: 'Ghee', ghi: 'Ghee',
  butter: 'Butter', makhan: 'Butter',
  lassi: 'Lassi', chhaach: 'Buttermilk',
};

const DENIAL_PHRASES = [
  /\bnahi\s*(hai|h|he|ha)?\b/i, /\bnhi\s*(hai|h)?\b/i,
  /\bnai\s*(hai|h)?\b/i, /\bkhatam\s*(hai|ho\s*gaya)?\b/i,
  /\bout\s*of\s*stock\b/i, /\bavailable\s*nahi\b/i,
  /\bna\s*hai\b/i, /\bno\s*hai\b/i,
];

const AFFIRM_PHRASES = [
  /\bhaan\s*(hai|h|ji)?\b/i, /\bhan\s*(hai|h)?\b/i,
  /\byes\b/i, /\bji\s*(hai)?\b/i,
];

const PRICE_QUESTION = [
  /\bkitne\s*(ka|ki|ke)\b/i, /\bkitna\s*(hai|h)?\b/i,
  /\bprice\s*(kya|kya\s*hai)?\b/i, /\brate\s*kya\b/i,
];

const WANT_WORDS = [
  /\bdedo\b/i, /\bde\s*do\b/i, /\bdijiye\b/i,
  /\bchahiye\b/i, /\badd\s*karo\b/i, /\bdena\b/i,
];

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[₹$]/g, ' rupees ')
    .replace(/[.,!?;:"'()\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseNumberPhrase(words, idx) {
  if (idx >= words.length) return null;
  let total = 0, used = 0, i = idx;

  if (words[i] === 'dhai' || words[i] === 'dhaai') {
    if (words[i + 1] === 'sau' || words[i + 1] === 'so') return { value: 250, consumed: 2 };
    return { value: 2.5, consumed: 1 };
  }
  if (words[i] === 'dedh' || words[i] === 'derh') {
    if (words[i + 1] === 'sau' || words[i + 1] === 'so') return { value: 150, consumed: 2 };
    return { value: 1.5, consumed: 1 };
  }
  if (words[i] === 'adha' || words[i] === 'aadha') return { value: 0.5, consumed: 1 };

  if (/^\d+(\.\d+)?$/.test(words[i])) {
    let val = parseFloat(words[i]); used = 1;
    if ((words[i + 1] === 'sau' || words[i + 1] === 'so') && val <= 9) {
      val *= 100; used = 2;
    }
    return { value: val, consumed: used };
  }

  let current = 0, hasHundred = false;
  while (i < words.length) {
    const w = words[i];
    if (w === 'sau' || w === 'so' || w === 'hundred') {
      if (current === 0) current = 1;
      current *= 100; hasHundred = true;
      total += current; current = 0; used++; i++;
      continue;
    }
    if (w in HINDI_NUMBERS) {
      let val = HINDI_NUMBERS[w];
      if (w === 'saat' || w === 'sat') val = 7;
      if (w === 'saath' || w === 'saathh') val = 60;
      if (hasHundred && val >= 10) { total += val; used++; i++; break; }
      current += val; used++; i++;
      if (val >= 20) break;
    } else break;
  }
  total += current;
  if (total === 0 && used === 0) return null;
  return { value: total, consumed: used };
}

function findAllItems(words) {
  const out = [];
  for (let i = 0; i < words.length; i++) {
    if (words[i] in ITEM_ALIASES) out.push({ index: i, item: ITEM_ALIASES[words[i]], raw: words[i] });
  }
  return out;
}

function isDenial(c) { return DENIAL_PHRASES.some(r => r.test(c)); }
function isPriceQ(c) { return PRICE_QUESTION.some(r => r.test(c)); }
function extractUnit(words, idx) {
  for (let i = idx; i < Math.min(words.length, idx + 4); i++) {
    if (words[i] in UNIT_WORDS) return { unit: UNIT_WORDS[words[i]], index: i };
  }
  return null;
}

/**
 * parse(text, { lang, prices, context })
 * context (optional) = { activeItem, items: { [item]: {price,unit,available} }, pendingQty, cart }
 * Returns: { actions: [...ledger actions], reply: string, context: updatedContext }
 */
export function parse(text, opts = {}) {
  const prices = opts.prices || {};
  const st = opts.context || {
    activeItem: null, items: {}, pendingQty: null, cart: [],
  };

  const norm = normalize(text);
  const clauses = norm.split(/\b(?:aur|and|phir|then)\b|,/).map(c => c.trim()).filter(Boolean);
  const actions = [];
  let replyParts = [];

  const getPrice = (item) => st.items[item]?.price ?? prices[item] ?? null;

  for (const clause of clauses) {
    const words = clause.split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    const items = findAllItems(words);

    // Denial
    if (isDenial(clause)) {
      const targets = items.length ? items.map(x => x.item) : (st.activeItem ? [st.activeItem] : []);
      for (const it of targets) {
        st.items[it] = { ...(st.items[it] || {}), available: false };
        actions.push({ type: 'missed', item: it });
        replyParts.push(`${it} out of stock`);
      }
      if (targets.length) st.activeItem = targets[targets.length - 1];
      continue;
    }

    // Presence question "doodh hai"
    if (items.length === 1 && /\bhai\s*$/.test(clause) && !isPriceQ(clause) && !/\d/.test(clause) && !WANT_WORDS.some(r => r.test(clause))) {
      st.activeItem = items[0].item;
      replyParts.push(`Checking ${st.activeItem}`);
      continue;
    }

    // Price question
    if (isPriceQ(clause) && !items.length && st.activeItem) {
      replyParts.push(`Price of ${st.activeItem}?`);
      continue;
    }

    // Affirmation
    if (!items.length && st.activeItem && AFFIRM_PHRASES.some(r => r.test(clause)) && !/\d/.test(clause)) {
      st.items[st.activeItem] = { ...(st.items[st.activeItem] || {}), available: true };
      replyParts.push(`${st.activeItem} available`);
      continue;
    }

    // Total question
    if (/\b(total|kul|kitna\s*hua|kitne\s*ka\s*hua)\b/i.test(clause)) {
      const t = st.cart.reduce((s, c) => s + (c.amt || 0), 0);
      replyParts.push(`Total ₹${t}`);
      continue;
    }

    // If item mentioned, process segment per item
    if (items.length) {
      for (let k = 0; k < items.length; k++) {
        const cur = items[k];
        const nextIdx = k + 1 < items.length ? items[k + 1].index : words.length;
        const seg = words.slice(cur.index, nextIdx);
        const segText = seg.join(' ');
        st.activeItem = cur.item;
        const itemState = st.items[cur.item] || { price: null, unit: 'piece', available: true };
        let price = itemState.price, qty = null, unit = itemState.unit;

        for (let i = 1; i < seg.length; i++) {
          const num = parseNumberPhrase(seg, i);
          if (!num) continue;
          const after = seg[i + num.consumed] || '';
          const u = extractUnit(seg, i + num.consumed);
          if (u && !/rupay|rupee|rs/.test(after)) { qty = num.value; unit = u.unit; }
          else if (/rupay|rupee|rs|ka|ki|ke|hai|h/.test(after)) { price = num.value; }
          else if (price == null) price = num.value;
          i += num.consumed - 1;
        }
        if (qty == null) {
          const m = segText.match(/\b(ek|do|teen|char|paanch|1|2|3|4|5)\s+(packet|pkt|kg|kilo|litre|piece|bottle)\b/);
          if (m) { const n = parseNumberPhrase([m[1]], 0); qty = n ? n.value : 1; unit = UNIT_WORDS[m[2]] || unit; }
        }
        st.items[cur.item] = { price: price ?? itemState.price, unit, available: true };

        const wants = WANT_WORDS.some(r => r.test(segText));
        if (wants && qty != null) {
          const p = st.items[cur.item].price ?? getPrice(cur.item) ?? 0;
          const amt = qty * p;
          st.cart.push({ item: cur.item, qty, unit, amt });
          actions.push({ type: 'sale', item: cur.item, qty, unit, amt });
          replyParts.push(`${qty} ${unit} ${cur.item} ₹${amt}`);
        }
      }
      continue;
    }

    // No item but activeItem + price/qty statement ("56 rupees ka hai ek packet")
    if (st.activeItem) {
      const itemState = st.items[st.activeItem] || { price: null, unit: 'piece', available: true };
      let price = itemState.price, qty = null, unit = itemState.unit;
      for (let i = 0; i < words.length; i++) {
        const num = parseNumberPhrase(words, i);
        if (!num) continue;
        const after = words[i + num.consumed] || '';
        const u = extractUnit(words, i + num.consumed);
        if (u && !/rupay|rupee|rs/.test(after)) { qty = num.value; unit = u.unit; }
        else if (/rupay|rupee|rs|ka|ki|ke|hai|h/.test(after)) { price = num.value; }
        else if (price == null) price = num.value;
        i += num.consumed - 1;
      }
      if (qty == null) {
        const m = clause.match(/\b(ek|do|teen|char|paanch|1|2|3|4|5)\s+(packet|pkt|kg|kilo|litre|piece|bottle)\b/);
        if (m) { const n = parseNumberPhrase([m[1]], 0); qty = n ? n.value : 1; unit = UNIT_WORDS[m[2]] || unit; }
      }
      st.items[st.activeItem] = { price: price ?? itemState.price, unit, available: true };
      const wants = WANT_WORDS.some(r => r.test(clause));
      if (wants && qty != null) {
        const p = st.items[st.activeItem].price ?? getPrice(st.activeItem) ?? 0;
        const amt = qty * p;
        st.cart.push({ item: st.activeItem, qty, unit, amt });
        actions.push({ type: 'sale', item: st.activeItem, qty, unit, amt });
        replyParts.push(`${qty} ${unit} ${st.activeItem} ₹${amt}`);
      } else if (qty != null) {
        st.pendingQty = qty;
      }
    }
  }

  return { actions, reply: replyParts.join('; '), context: st };
}

export default { parse };
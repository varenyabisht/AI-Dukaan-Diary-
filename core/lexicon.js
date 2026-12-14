// The "vocabulary" of the brain. To teach it a new word, add it here — no logic changes needed.
const S = s => new Set(s.trim().split(/\s+/));
// id | English | Hindi | emoji | spoken aliases (; separated)
export const ITEMS = `brown_bread|Brown Bread|ब्राउन ब्रेड|🍞|brown bread;ब्राउन ब्रेड
bread|Bread|ब्रेड|🍞|bread;pav;ब्रेड;पाव
milk|Milk|दूध|🥛|doodh;dudh;milk;दूध
curd|Curd|दही|🥣|dahi;curd;yogurt;दही
butter|Butter|बटर|🧈|butter;makkhan;बटर;मक्खन
paneer|Paneer|पनीर|🧀|paneer;panir;पनीर
eggs|Eggs|अंडा|🥚|anda;ande;egg;eggs;अंडा;अंडे
aata|Atta|आटा|🌾|aata;atta;flour;आटा
rice|Rice|चावल|🍚|chawal;rice;चावल
dal|Dal|दाल|🫘|dal;daal;दाल
sugar|Sugar|चीनी|🍬|chini;cheeni;sugar;चीनी
salt|Salt|नमक|🧂|namak;salt;नमक
oil|Oil|तेल|🛢️|tel;oil;तेल
ghee|Ghee|घी|🫕|ghee;घी
tea|Tea|चाय पत्ती|🍵|chai patti;chai;tea;चाय पत्ती;चाय
biscuit|Biscuit|बिस्कुट|🍪|biscuit;biscuits;parle;बिस्कुट
maggi|Maggi|मैगी|🍜|maggi;noodles;मैगी
chips|Chips|चिप्स|🥔|chips;lays;चिप्स
namkeen|Namkeen|नमकीन|🥨|namkeen;bhujia;नमकीन
soap|Soap|साबुन|🧼|sabun;soap;साबुन
shampoo|Shampoo|शैंपू|🧴|shampoo;शैंपू
toothpaste|Toothpaste|टूथपेस्ट|🪥|toothpaste;colgate;टूथपेस्ट
water|Water|पानी|💧|pani;paani;water;पानी
colddrink|Cold Drink|कोल्ड ड्रिंक|🥤|cold drink;coke;pepsi;sprite;कोल्ड ड्रिंक
juice|Juice|जूस|🧃|juice;maaza;frooti;जूस
notebook|Notebook|कॉपी|📓|notebook;copy;register;कॉपी
pen|Pen|पेन|🖊️|pen;pencil;पेन;पेंसिल
matchbox|Matchbox|माचिस|🔥|matchbox;machis;माचिस
agarbatti|Agarbatti|अगरबत्ती|🪔|agarbatti;incense;अगरबत्ती
poha|Poha|पोहा|🥣|poha;पोहा
besan|Besan|बेसन|🌾|besan;बेसन
suji|Suji|सूजी|🌾|suji;sooji;rava;सूजी`.split('\n').map(l => {
  const [id, en, hi, emoji, al] = l.split('|');
  return { id, en, hi, emoji, aliases: al.split(';').map(a => a.trim().split(/\s+/)) };
});
// Word groups the brain recognises (Hindi, Hinglish, English, Devanagari)
export const W = {
  neg: S('nahi nhi nahin nai ni not no mat नहीं नही मत'),
  has: S('hai hain tha thi the mila milta milega available stock है हैं था थी थे मिला मिलता मिलेगा स्टॉक'),
  oosw: S('oos khatam khatm finished unavailable खत्म खतम'),
  want: S('chahiye chahie lena lunga lungi zaroorat zarurat need want dijiye चाहिए चाहिये लेना लूंगा ज़रूरत जरूरत'),
  give: S('do de dena दो दे देना'),
  ask: S('ask maanga manga mangta mangti maang poocha pucha puchha asked asking माँगा मांगा मांग मांगते पूछा'),
  udh: S('udhaar udhar credit baaki baki khata loan उधार बाकी खाता लोन'),
  rest: S('baaki baki rest remaining बाकी बचा'),
  paid: S('chukaya chukaye chuka chuke paid wapas jama चुकाया चुकाए वापस जमा'),
  pnow: S('diye cash nakad दिए नकद'),
  tot: S('hue hoye total kul milakar bill हुए कुल मिलाकर बिल'),
  cue: S('both dono दोनों together combined total kul कुल milakar मिलाकर sab all cost costs worth aaya aayi आया'),
  undo: S('undo galti पिछला गलती hatao हटाओ'),
  fix: S('actually sorry wait correction mistake दरअसल सॉरी रुको'),
  defer: S('defer cancel'),
  conj: S('aur और and phir fir फिर acha achha अच्छा par lekin magar but पर लेकिन'),
  per: S('ka ke ki each per har का के की प्रति हर'),
  cur: S('rs rupees rupee rupaye rupay ₹ रुपये रुपए'),
  unit: S('packet packets pkt kg kilo liter litre ltr pcs pc piece pieces पैकेट किलो लीटर नग'),
};
export const PHRASES = [['out of stock','oos'],['sold out','oos'],['looking for','ask'],['asked for','ask'],['rehne do','defer'],['rahne do','defer'],['chhod do','defer'],['chod do','defer'],['baad mein','defer'],['baad me','defer'],['never mind','defer'],['रहने दो','defer'],['छोड़ दो','defer'],['बाद में','defer'],['mila ke','milakar'],['mila kar','milakar'],['sab mila','milakar'],['de diye','diye'],['hata do','undo'],['cancel last','undo']];
// Filler words that are never an item or a name
export const FILL = S(`bhaiya bhai didi behen aunty uncle sir madam ji sahab aap aapko mujhe mera meri hum humko tum paas kya ho hoon haan han toh to abhi kitne kitna acha theek thik badiya bhi lelo le lo sold sale bika bik gaya gayi gaye becha bech diya liya karo karna kar customer grahak koi yaar arre dekho matlab samjhe ek out of finish for the a an is was please bhejo both took take bought buy gave give price only just also then so got get taken today kal aaj yesterday tomorrow on to from by with in at it its my our your this that these those upi paytm gpay phonepe online card i me we you hello hi how are he she they him her his customers logon log people nikal likh ne ko se mein me wala wali wale भैया भाई दीदी जी साहब आप मुझे मेरा हम तुम पास क्या हाँ हां तो पर फिर अभी कितने से में भी लेना बिका बेचा लिया दिया करो ग्राहक कोई वाला वाली एक ने को`);

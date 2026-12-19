// The "vocabulary" of the brain. To teach it a new word, add it here — no logic changes needed.
const S = s => new Set(s.trim().split(/\s+/));
// id | English | Hindi | emoji | spoken aliases (; separated)
export const ITEMS = `brown_bread|Brown Bread|ब्राउन ब्रेड|🍞|brown bread;ब्राउन ब्रेड
bread|Bread|ब्रेड|🍞|bread;breed;pav;paav;double roti;ब्रेड;पाव
milk|Milk|दूध|🥛|doodh;dudh;dood;dhoodh;milk;दूध;दुध
curd|Curd|दही|🥣|dahi;dahee;dehi;curd;yogurt;दही
butter|Butter|बटर|🧈|butter;buttar;makkhan;makhan;amul;बटर;मक्खन
paneer|Paneer|पनीर|🧀|paneer;panir;panner;पनीर
eggs|Eggs|अंडा|🥚|anda;ande;egg;eggs;अंडा;अंडे
aata|Atta|आटा|🌾|aata;atta;aatta;flour;आटा
rice|Rice|चावल|🍚|chawal;chaawal;chaval;rice;चावल
dal|Dal|दाल|🫘|dal;daal;dall;dhal;दाल
sugar|Sugar|चीनी|🍬|chini;cheeni;sugar;shakkar;shakar;चीनी;शक्कर
salt|Salt|नमक|🧂|namak;salt;नमक
oil|Oil|तेल|🛢️|tel;tail;oil;teil;तेल
ghee|Ghee|घी|🫕|ghee;ghi;घी
tea|Tea|चाय पत्ती|🍵|chai patti;chai;tea;चाय पत्ती;चाय
biscuit|Biscuit|बिस्कुट|🍪|biscuit;biskut;biscut;biscuits;parle;parle g;बिस्कुट
maggi|Maggi|मैगी|🍜|maggi;magi;noodle;noodles;मैगी
chips|Chips|चिप्स|🥔|chips;lays;चिप्स
namkeen|Namkeen|नमकीन|🥨|namkeen;bhujia;नमकीन
soap|Soap|साबुन|🧼|sabun;saabun;sabaun;soap;साबुन
shampoo|Shampoo|शैंपू|🧴|shampoo;शैंपू
toothpaste|Toothpaste|टूथपेस्ट|🪥|toothpaste;colgate;टूथपेस्ट
water|Water|पानी|💧|pani;paani;water;पानी
colddrink|Cold Drink|कोल्ड ड्रिंक|🥤|cold drink;coke;pepsi;sprite;कोल्ड ड्रिंक
juice|Juice|जूस|🧃|juice;maaza;frooti;जूस
notebook|Notebook|कॉपी|📓|notebook;copy;kapi;register;कॉपी
pen|Pen|पेन|🖊️|pen;pencil;kalam;पेन;पेंसिल;कलम
matchbox|Matchbox|माचिस|🔥|matchbox;machis;माचिस
agarbatti|Agarbatti|अगरबत्ती|🪔|agarbatti;incense;अगरबत्ती
poha|Poha|पोहा|🥣|poha;पोहा
besan|Besan|बेसन|🌾|besan;बेसन
suji|Suji|सूजी|🌾|suji;sooji;rava;सूजी
potato|Potato|आलू|🥔|aloo;alu;potato;potatoes;आलू
onion|Onion|प्याज़|🧅|pyaaz;pyaz;onion;onions;प्याज;प्याज़
tomato|Tomato|टमाटर|🍅|tamatar;tomato;tomatoes;टमाटर
ginger|Ginger|अदरक|🌿|adrak;ginger;अदरक
garlic|Garlic|लहसुन|🧄|lehsun;lasun;garlic;लहसुन
chilli|Green Chilli|मिर्च|🌶️|mirch;mirchi;chilli;chili;मिर्च
lemon|Lemon|नींबू|🍋|nimbu;lemon;नींबू
coriander|Coriander|धनिया|🌿|dhaniya;coriander;धनिया
banana|Banana|केला|🍌|kela;banana;केला
apple|Apple|सेब|🍎|seb;apple;सेब
cucumber|Cucumber|खीरा|🥒|kheera;cucumber;खीरा
cauliflower|Cauliflower|गोभी|🥦|gobhi;gobi;cauliflower;गोभी
peas|Peas|मटर|🟢|matar;peas;मटर
spinach|Spinach|पालक|🥬|palak;spinach;पालक
haldi|Haldi|हल्दी|🟡|haldi;turmeric;हल्दी
jeera|Jeera|जीरा|🌱|jeera;zeera;cumin;जीरा
masala|Masala|मसाला|🧂|masala;मसाला
chana|Chana|चना|🫘|chana;chole;चना
rajma|Rajma|राजमा|🫘|rajma;राजमा
kurkure|Kurkure|कुरकुरे|🥨|kurkure;कुरकुरे
chocolate|Chocolate|चॉकलेट|🍫|chocolate;chocolates;चॉकलेट
icecream|Ice Cream|आइसक्रीम|🍦|icecream;ice cream;kulfi;आइसक्रीम;कुल्फी
bournvita|Bournvita|बॉर्नविटा|☕|bournvita;horlicks;complan;बॉर्नविटा
coffee|Coffee|कॉफ़ी|☕|coffee;nescafe;कॉफी
jam|Jam|जैम|🍓|jam;ketchup;sauce;जैम
pickle|Pickle|अचार|🥒|achar;pickle;अचार
papad|Papad|पापड़|🫓|papad;पापड़
cheese|Cheese|चीज़|🧀|cheese;चीज़;चीज
lassi|Lassi|लस्सी|🥛|lassi;chaas;buttermilk;छाछ;लस्सी
battery|Battery|बैटरी|🔋|battery;बैटरी
bulb|Bulb|बल्ब|💡|bulb;बल्ब
candle|Candle|मोमबत्ती|🕯️|candle;mombatti;मोमबत्ती
detergent|Detergent|सर्फ़|🧺|surf;detergent;सर्फ;सर्फ़
phenyl|Phenyl|फिनायल|🧴|phenyl;harpic;फिनायल
blade|Blade|ब्लेड|🪒|blade;razor;ब्लेड
eraser|Eraser|रबर|🧽|rubber;eraser;रबर
sharpener|Sharpener|शार्पनर|✏️|sharpener;शार्पनर
glue|Glue|गोंद|🧴|fevicol;glue;गोंद
tape|Tape|टेप|📏|tape;टेप`.split('\n').map(l => {
  const [id, en, hi, emoji, al] = l.split('|');
  return { id, en, hi, emoji, aliases: al.split(';').map(a => a.trim().split(/\s+/)) };
});
// Word groups the brain recognises (Hindi, Hinglish, English, Devanagari)
export const W = {
  neg: S('nahi nhi nahin nai ni not no mat naahi nahii nahee nehi naheen नहीं नही नाही मत'),
  has: S('have hay hae hei hai hain tha thi the mila milta milega available stock है हैं था थी थे मिला मिलता मिलेगा स्टॉक'),
  oosw: S('oos khatam khatm finished unavailable खत्म खतम'),
  want: S('chaiye chahiyea chahiey chahiyee chaahie chahiye chahie lena lunga lungi zaroorat zarurat need want dijiye चाहिए चाहिये लेना लूंगा ज़रूरत जरूरत'),
  give: S('give gimme bring do de dena dedoo deedo dedeejiye denaa dedo dedijiye dijiye deejiye nikalo nikaal दो दे देना दीजिए'),
  ask: S('ask maanga manga mangta mangti maang poocha pucha puchha asked asking माँगा मांगा मांग मांगते पूछा'),
  udh: S('udhari udhaari uthaar udhaar udhar credit baaki baki khata loan उधार बाकी खाता लोन'),
  rest: S('baaki baki rest remaining बाकी बचा'),
  paid: S('chukaya chukaye chuka chuke paid wapas jama चुकाया चुकाए वापस जमा'),
  pnow: S('diye cash nakad दिए नकद'),
  tot: S('hue hoye hua hui total totel kul milakar bill हुए हुआ हुई टोटल कुल मिलाकर बिल'),
  cue: S('sab insab insaab सब both dono दोनों together combined total kul कुल milakar मिलाकर sab all cost costs worth aaya aayi आया'),
  undo: S('undo galti पिछला गलती hatao हटाओ'),
  fix: S('actually sorry wait correction mistake दरअसल सॉरी रुको'),
  defer: S('defer cancel'),
  conj: S('aur और and phir fir फिर acha achha अच्छा par lekin magar but पर लेकिन'),
  per: S('ka ke ki each per har का के की प्रति हर'),
  cur: S('rs rupees rupee rupaye rupay rupya rupiya rupye rupaiye rupaya rupai ₹ रुपये रुपए रुपया रूपये रूपए रु'),
  unit: S('paket pakit pkts keelo kilogram kgs lit lt पेकेट packet packets pkt pack packs pouch bottle bottles botal box dabba kg kilo liter litre ltr pcs pc piece pieces gram grams gm gms dozen darjan पैकेट किलो लीटर नग ग्राम दर्जन'),
};
export const PHRASES = [['out of stock','oos'],['out of','oos'],['sold out','oos'],['looking for','ask'],['asked for','ask'],['rehne do','defer'],['rahne do','defer'],['chhod do','defer'],['chod do','defer'],['baad mein','defer'],['baad me','defer'],['never mind','defer'],['रहने दो','defer'],['छोड़ दो','defer'],['बाद में','defer'],['mila ke','milakar'],['mila kar','milakar'],['sab mila','milakar'],['de diye','diye'],['hata do','undo'],['cancel last','undo']];
// Filler words that are never an item or a name
export const FILL = S(`bhaiya bhai didi behen aunty uncle sir madam ji sahab aap aapko mujhe mera meri hum humko tum paas kya ho hoon haan han toh to abhi kitne kitna acha theek thik badiya bhi lelo le lo sold sale bika bik gaya gayi gaye becha bech diya liya karo karna kar customer grahak koi yaar arre dekho matlab samjhe ek out of finish for the a an is was please bhejo both took take bought buy gave give price only just also then so got get taken today kal aaj yesterday tomorrow on to from by with in at it its my our your this that these those upi paytm gpay phonepe online card i me we you hello hi how are aapke aapka aapki insab insaab kitni kitnaa wo woh ye yeh yahan vahan unhone isko usko bas bas toh आपके आपका आपकी पास तो वो ये यह कितना कितनी इनसब इन bhiaya bhayya bhaiyaa bhiya bhaiyya bhaia bhaiji ok okay yes yeah haa haan hanji ha bahut bike biki bikee rate daam batao bata ruko rukiye suno dekhiye good morning evening thank thanks have he she they him her his customers logon log people nikal likh ne ko se mein me wala wali wale भैया भाई दीदी जी साहब आप मुझे मेरा हम तुम पास क्या हाँ हां तो पर फिर अभी कितने से में भी लेना बिका बेचा लिया दिया करो ग्राहक कोई वाला वाली एक ने को`);

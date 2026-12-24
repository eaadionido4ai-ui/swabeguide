// Gabay sa Basura: anong uri ang bawat basura, paano ito hahawakan, at saan ito dadalhin. One page inside the same sheet as the menus.
import { BASURA, basura, URI, ORDER, GAWA, SUB } from './items.js';
import { $, esc, nw, mark, pic, chip, subchip } from './ui.js';
import { iconSVG } from './bins.js';
import { GAWA_ICON } from './sort.js';
import { NOTICE, SOURCES } from './credits.js';

export const URI_PAGE = {
  b: {
    ano: 'Galing sa halaman, hayop o pagkain. Kusa itong nabubulok at nagiging lupa.',
    hawak: [
      'Patuluin muna ang basang tira para hindi bumaho.',
      'Ilagay sa lalagyang may takip para hindi langawin.',
      'Ihalo sa compost ang balat ng gulay at prutas, balat ng itlog, damo at tuyong dahon.',
      'Ilagay sa berdeng basurahan ang tirang karne, isda at mamantikang ulam. Hindi ito para sa compost.',
      'Maghugas ng kamay gamit ang sabon pagkatapos.',
    ],
    huwag: ['Huwag haluan ng plastic, kahit maliit.', 'Huwag sunugin ang tuyong dahon.'],
    saan: 'Sa compost sa bakuran o school. Kung wala, iabot nang hiwalay sa garbage collector.',
    dagdag: ['kompost', 'Paano gumawa ng compost'],
  },
  r: {
    ano: 'Malinis at tuyong papel, karton, bote, garapon at lata. Puwede pa itong gawing bagong gamit.',
    hawak: [
      'Ubusin ang laman.',
      'Banlawan. Puwede ang pinagbanlawan ng labada para makatipid ng tubig.',
      'Patuyuin.',
      'Tupiin ang karton at papel. Yupiin ang plastic bottle at lata ng inumin.',
      'Dalhin sa MRF o junk shop, o iabot nang hiwalay sa garbage collector.',
    ],
    huwag: [
      'Huwag hawakan ang matalim na gilid ng lata. Adult ang dapat gumawa nito.',
      'Huwag ihalo ang basang papel. Sa nabubulok na ito.',
    ],
    saan: 'Sa MRF ng barangay o school, o sa junk shop.',
  },
  t: {
    ano: 'Hindi na nabubulok, hindi na nare-recycle, at wala ring delikadong chemical. May dalawang uri nito.',
    may: {
      ano: 'Malinis na sachet, wrapper, straw, lumang tela, at karton ng gatas o juice. May tumatanggap pa ng mga ito.',
      hawak: [
        'Ubusin ang laman, at banlawan o punasan ang loob.',
        'Patuyuin, saka tupiin o patagin.',
        'Ipunin sa sariling sako o kahon.',
        'Dalhin sa collection point ng barangay o school, kung meron.',
        'Kung wala pang collection point, isama ito sa residual na hahakutin.',
      ],
    },
    wala: 'Gamit na diaper at tissue, maruming plastic at styro, at basag na tasa o plato. Wala nang tumatanggap ng mga ito.',
    hawak: [
      'Siguraduhing walang natirang pagkain o inumin sa loob.',
      'Balutin nang mabuti ang gamit na diaper at ang mga basag na gamit.',
      'Ipunin sa isang garbage bag at itali nang mahigpit.',
      'Ilabas lang sa tamang araw at oras ng hakot.',
      'Maghugas ng kamay gamit ang sabon pagkatapos.',
    ],
    huwag: [
      'Huwag sunugin. Nakakasama sa baga ang usok ng plastic.',
      'Huwag itapon sa kanal, ilog o bakanteng lote.',
      'Huwag pulutin ng kamay ang basag. Tumawag ng adult.',
    ],
    saan: 'Puwedeng kolektahin ng barangay ang may potential. Munisipyo o city hall ang magdadala ng iba sa landfill. Magdala ng bayong at baunan para kaunti lang ito.',
  },
  s: {
    ano: 'May chemical, baterya, kuryente o langis. Puwede itong makalason, makasugat o sumabog.',
    hawak: [
      'Huwag hawakan. Tumawag ng adult.',
      'Adult ang maglalagay nito sa matibay na lalagyang may takip. Ibalik ang bumbilya sa dati nitong box.',
      'Lagyan ng label na SPECIAL WASTE.',
      'Itago nang malayo sa bata, alagang hayop, init at apoy.',
      'Adult ang magdadala nito sa MRF ng barangay. Puwede ring itanong kung kailan ito hahakutin.',
    ],
    huwag: ['Huwag basagin, buksan, butasin o sunugin.', 'Huwag ibuhos sa lababo, kanal o lupa ang pintura at langis.'],
    saan: 'Itatago muna ito nang maayos sa MRF ng barangay. Responsibilidad ng munisipyo o city hall ang pagkuha at pagtatapon nito.',
    dagdag: ['bumbilya', 'Kapag may nabasag na bumbilya'],
  },
};
export const PAKSA = [
  {
    id: 'bakit',
    name: 'Bakit mahalaga ito?',
    icon: 'M12 21s-8-4.700-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 6.300-8 11-8 11z',
    tip: true,
    hawak: [
      '<b>Mas safe ang mga garbage collector.</b> Hindi sila na-e-expose sa nabubulok na basura, bubog at hazardous waste.',
      '<b>Mas nakakatipid ang local government.</b> Kapag kaunti ang basura, mas kaunti ang gastos sa paghahakot at pagtatapon. Puwedeng mapunta ang natipid sa mga project gaya ng Basuraffle, Plastic Palit Bigas at iba pa.',
      '<b>Mas iwas-baha.</b> Hindi bumabara ang mga kanal kapag walang kalat.',
      '<b>May pakinabang pa.</b> Nagiging pataba ang nabubulok, at naibebenta ang recyclable.',
    ],
  },
  {
    id: 'palit',
    name: 'May kapalit ang basura',
    icon: 'M4 9h13l-3.500-3.500M20 15H7l3.500 3.500',
    tip: true,
    hawak: [
      '<b>Basuraffle.</b> May raffle ticket kapalit ng naipong basura o plastic. Ginawa na ito sa Tanay, Rizal at sa Imus, Cavite.',
      '<b>Plastic Palit Bigas.</b> Bigas ang kapalit ng naipong plastic. Ginawa na ito sa Angeles City.',
      '<b>Palit-Basura sa school.</b> Points ang kapalit ng malinis na bote, papel at sachet. Example lang ang nasa kuwento. Puwede ninyo itong i-suggest sa YES-O.',
      '<b>Itanong sa barangay</b> kung may ganito sa inyo. Iba-iba ang rules ng bawat lugar.',
    ],
  },
  {
    id: 'yeso',
    name: 'YES-O sa school',
    icon: 'M5 21V4M5 5c4-2.500 7 2 14-.500v9c-7 2.500-10-2-14 .500M9 9.500l2 2 3.500-3.500',
    tip: true,
    hawak: [
      '<b>Ano ito?</b> Youth for Environment in Schools Organization ang buong pangalan nito. Ito ang environmental club ng mga estudyante na kinikilala ng DepEd.',
      '<b>Sino ang puwede?</b> Para ito sa Grade 4 to 6 at sa high school.',
      '<b>Ano ang ginagawa?</b> Naglilinis ng paligid, nagse-segregate at nagre-recycle ng basura, nagtatanim ng puno, at nagpapaalala sa iba.',
      '<b>Paano sumali?</b> Magtanong sa teacher mo o sa YES-O adviser ng school ninyo.',
    ],
  },
  {
    id: 'barangay',
    name: 'Ang role ng barangay',
    icon: 'M3.500 10v4H7l7.500 4.500v-13L7 10zM17.500 9a4.200 4.200 0 0 1 0 6M20 6.500a8 8 0 0 1 0 11',
    tip: true,
    hawak: [
      '<b>Committee.</b> Si Kap ang leader. Kasama ang isang kagawad, ang SK Chair at mga representative ng iba’t ibang grupo. BESWMC ang tawag dito, o Barangay Ecological Solid Waste Management Committee.',
      '<b>Action plan.</b> Gumagawa ang barangay ng solid waste management action plan, na may mga project na kaya nitong pondohan. Dapat tugma ito sa plano ng munisipyo o city hall.',
      '<b>Segregation.</b> Nagpapasa ng ordinansa ang barangay, at itinuturo sa bawat bahay, tindahan, office at school kung paano mag-segregate.',
      '<b>Sagot ng barangay.</b> Ang nabubulok at recyclable. Puwede ring isama ang residual na may potential, gaya ng plastic sachet at karton ng gatas o juice.',
      '<b>Tulong lang ng barangay.</b> Ang tamang segregation ng residual na walang potential, at ang maayos na storage ng hazardous waste. Responsibilidad na ang mga ito ng munisipyo o city hall.',
      '<b>MRF.</b> Dapat may MRF ang bawat barangay o ang magkakasamang barangay. Dito dinadala ang mga naka-segregate na basura.',
      '<b>Pondo.</b> Puwede itong galing sa budget ng barangay, bayad sa serbisyo, multa, at kita sa recycling at composting.',
      '<b>Monthly report.</b> Sinasabi sa munisipyo kung ano na ang nagawa at kung ano pa ang kulang.',
      '<b>Ikaw naman.</b> Sumunod sa schedule ng hakot, um-attend ng meeting, at sabihin sa barangay kung may tambak.',
    ],
  },
  {
    id: 'plano',
    name: 'Action plan ng barangay',
    icon: 'M9 3.500h6v3.500H9zM8 5H5v16h14V5h-3M8.500 12.500l2 2 4.500-4.500M8.500 18h7',
    tip: true,
    hawak: [
      '<b>Alamin muna ang basura.</b> Kumuha ng sample, paghiwalayin, timbangin, at ilista ang bawat uri. WACS ang tawag dito, at makakatulong ang munisipyo o city hall.',
      '<b>Pumili ng kaya.</b> Ilista ang mga project na kaya ng pondo ng barangay. Unahin ang uri ng basurang pinakamarami.',
      '<b>Composting.</b> Nagiging pataba ang nabubulok. Puwede itong gamitin sa garden o ibenta.',
      '<b>House-to-house collection.</b> Kinokolekta ang recyclable at ang residual na may potential mula sa mga bahay, para maibenta.',
      '<b>Sachet collection point.</b> Dito dinadala ang malinis na sachet, wrapper, at karton ng gatas o juice. Alamin muna kung sino ang tumatanggap o bumibili nito sa lugar ninyo.',
      '<b>Ibalik ang kita.</b> Gamitin ito sa MRF at sa susunod na project, at ipakita sa mga tao ang pasok at labas ng pera.',
    ],
  },
  {
    id: 'wacs',
    name: 'Mga uri ng basura sa WACS',
    icon: 'M4 20V11h4v9M10 20V4h4v16M16 20v-6h4v6M2.500 20.500h19',
    tip: true,
    hawak: [
      '<b>Ano ang WACS?</b> Waste Analysis and Characterization Study ang buong pangalan nito. Sinusukat dito kung anong uri ng basura ang meron sa isang lugar, at kung gaano karami.',
      '<b>Nabubulok (biodegradable).</b> Tirang pagkain, balat ng gulay at prutas, dahon at damo, at dumi ng alagang hayop sa bukid.',
      '<b>Recyclable.</b> Papel at karton, plastic bottle at container, babasaging bote at garapon, at lata, tanso at bakal.',
      '<b>Residual na may potential (with potential for diversion or recycling).</b> Sachet, wrapper, plastic bag at straw, karton ng gatas o juice, at lumang tela, leather at goma gaya ng tsinelas.',
      '<b>Residual na walang potential (for disposal).</b> Maruming papel at plastic, gamit na tissue, diaper at napkin, at upos ng sigarilyo.',
      '<b>Special waste.</b> Baterya, bumbilya, sirang cellphone, lalagyan ng pintura at chemical, basurang galing sa ospital o may sakit, gulong at malalaking gamit.',
      '<b>Para saan ito?</b> Dito ibinabase ang action plan, dahil nakikita kung aling uri ang marami at kung alin ang puwede pang magamit.',
    ],
  },
  {
    id: 'multa',
    name: 'Mga bawal at multa',
    icon: 'M12 3.500v17M7.500 20.500h9M4.500 7h15M4.500 7L2 13.500a2.800 2.800 0 0 0 5 0zM19.500 7L17 13.500a2.800 2.800 0 0 0 5 0z',
    tip: true,
    hawak: [
      '<b>Pagkakalat</b> sa kalsada, bangketa, kanal at park: P300 to P1,000, o 1 to 15 days na community service, o pareho.',
      '<b>Pagsusunog ng basura:</b> P300 to P1,000, o 1 to 15 days na kulong, o pareho.',
      '<b>Paghakot ng basurang halo-halo:</b> P1,000 to P3,000, o 15 days to 6 months na kulong, o pareho.',
      '<b>Pagtatambak sa lugar na binabaha:</b> P1,000 to P3,000, o 15 days to 6 months na kulong, o pareho.',
      '<b>Paghahalo ng naka-segregate na recyclable</b> sa ibang basura habang hinahakot: P500,000 sa first offense, at may dagdag pang bahagi ng kita.',
      '<b>Opisyal na nagpapabaya.</b> Accountable din siya, at puwede siyang kasuhan ng kahit sinong citizen.',
      '<b>Tandaan.</b> Galing ito sa RA 9003 noong 2001. Puwedeng mas mataas na ang multa ngayon, at puwedeng may sariling ordinansa ang lugar ninyo.',
    ],
  },
  {
    id: 'bago',
    name: 'Bago humawak ng basura',
    icon: 'M7 13V6a1.500 1.500 0 0 1 3 0v5V4.500a1.500 1.500 0 0 1 3 0V11V6a1.500 1.500 0 0 1 3 0v8c0 4-2 6.500-5.500 6.500S6 18.500 5 16l-1.800-4C2.500 10.500 4.500 9.500 5.500 11z',
    hawak: [
      'Magsuot ng gloves at saradong sapatos.',
      'Huwag hawakan ang mukha habang naglilinis.',
      'Kung matalim, mabigat o may chemical ito, tumawag ng adult.',
      'Maghugas ng kamay gamit ang sabon pagkatapos.',
    ],
  },
  {
    id: 'kompost',
    name: 'Paano gumawa ng compost',
    icon: 'M12 21v-9M12 12C5 12 4 7 4 4c5 0 8 2 8 8zM12 14c0-5 3-7 8-7 0 4-2 7-8 7z',
    hawak: [
      'Maghanda ng drum o balde na may maliliit na butas. Adult ang magbubutas.',
      'Maglagay ng tuyong dahon sa ilalim.',
      'Idagdag ang tinadtad na balat ng gulay at prutas, at dinurog na balat ng itlog.',
      'Takpan ng lupa, at diligan hanggang mamasa-masa.',
      'Haluin tuwing dalawang linggo.',
      'Ready na ito kapag maitim, pino, malamig at walang amoy. Mga 4 to 5 months ang hihintayin.',
    ],
    huwag: [
      'Huwag lagyan ng karne, isda, gatas o mamantikang pagkain. Lalapitan ito ng daga at langaw.',
      'Huwag lagyan ng dumi ng aso o pusa.',
    ],
  },
  {
    id: 'salamin',
    name: 'Kapag may nabasag na salamin',
    icon: 'M8 3h8l-1 8 3 3-2 7H8l-2-7 3-3zM10 12l2 3 2-3',
    hawak: [
      'Lumayo, at huwag maglakad nang nakayapak.',
      'Tumawag ng adult. Huwag itong pulutin ng kamay.',
      'Adult ang magwawalis nito gamit ang walis at dustpan.',
      'Babalutin ito sa makapal na dyaryo at lalagyan ng label na BASAG NA SALAMIN.',
      'Iaabot ito nang hiwalay sa garbage collector para hindi siya masugatan.',
    ],
  },
  {
    id: 'bumbilya',
    name: 'Kapag may nabasag na bumbilya',
    icon: 'M9 18h6M10 21h4M8.500 15C6.500 13.500 5.500 11.500 5.500 9.500a6.500 6.500 0 0 1 13 0c0 2-1 4-3 5.500zM12 7l-1.500 3h3L12 13',
    hawak: [
      'Para ito sa fluorescent at CFL, dahil may mercury ang mga ito.',
      'Lumabas agad ng kuwarto. Isama ang mga alagang hayop.',
      'Buksan ang bintana o pinto nang 5 to 10 minutes.',
      'Adult ang maglilinis, at dapat naka-gloves.',
      'Ilalagay ang mga piraso sa garapon o lalagyang naisasara, at lalagyan ng label.',
      'Dadalhin ito sa MRF ng barangay kasama ng special waste.',
    ],
  },
  {
    id: 'mask',
    name: 'Gamit na mask, gasa at gloves',
    icon: 'M4 9c3 0 5-2 8-2s5 2 8 2v4c0 3-4 5.500-8 5.500S4 16 4 13zM4 10.500C2 10.500 2 14 4.500 14M20 10.500c2 0 2 3.500-.500 3.500M8 11.500h8M8.500 14.500h7',
    hawak: [
      'Ilagay sa sarili nitong plastic bag. Dilaw ang kulay kung meron.',
      'Itali nang mahigpit at lagyan ng label.',
      'Iabot nang hiwalay sa garbage collector.',
      'Maghugas ng kamay gamit ang sabon pagkatapos.',
    ],
    huwag: ['Huwag ihalo sa ibang basura.'],
  },
  {
    id: 'gamot',
    name: 'Expired na gamot',
    icon: 'M10.500 20.500a5 5 0 0 1-7-7l7-7a5 5 0 0 1 7 7zM7 10l7 7M15 3.500h5v5',
    hawak: [
      'Huwag inumin, at huwag ibigay sa iba.',
      'Ipatabi sa adult, malayo sa abot ng bata.',
      'Magtanong sa botika, health center o barangay kung saan ito dadalhin.',
    ],
  },
  {
    id: 'hakot',
    name: 'Sa araw ng hakot',
    icon: 'M2.500 6h11v10h-11zM13.500 9.500h4l4 3.500v3h-8M6.500 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    hawak: [
      'Alamin sa barangay ang araw at oras ng hakot sa lugar ninyo.',
      'Ilabas lang ang basura sa tamang araw at oras.',
      'Itali nang maayos, at ilagay kung saan hindi maaabot ng aso at pusa.',
      'Iabot nang hiwalay ang bawat uri.',
      'Magpasalamat sa mga garbage collector!',
    ],
    huwag: ['Huwag paghaluin ang mga uri. Bawal sa batas ang paghakot ng basurang halo-halo.'],
  },
];
// other words a child or a parent may look for
const IBA = {
  saging: 'banana',
  gulay: 'sibuyas repolyo carrot',
  itlog: 'egg shell',
  dahon: 'leaves',
  tinik: 'isda buto fish bone',
  kanin: 'food tira ulam pagkain rice',
  mangga: 'prutas fruit seed',
  mais: 'corn',
  bunot: 'niyog buko coconut',
  damo: 'grass',
  bote: 'bote plastik mineral water tubig',
  dyaryo: 'newspaper diyaryo magasin',
  karton: 'cardboard kahon',
  lata: 'can sardinas corned beef',
  garapon: 'jar salamin glass',
  soda: 'softdrinks can aluminum lata',
  papel: 'paper',
  toyo: 'suka patis glass bottle salamin',
  kaldero: 'metal bakal yero',
  kuwaderno: 'kuwaderno libro',
  tsitsirya: 'tsitsirya balot balat chips junk food supot',
  kendi: 'kendi balat balot',
  sachet: 'shampoo kape',
  diaper: 'lampin napkin',
  styro: 'styrofoam styropor',
  straw: 'istro',
  basopapel: 'baso papel kape',
  tasa: 'plato pinggan mug ceramic seramika',
  tetra: 'tetra pack gatas milk box',
  supot: 'supot labo plastik',
  sipilyo: 'sipilyo',
  basahan: 'tela damit trapo gulanit',
  baterya: 'battery',
  bumbilya: 'cfl ilaw bulb led',
  ilaw: 'fluorescent tubo',
  pintura: 'paint thinner',
  spray: 'insecticide pabango aerosol lamok ipis',
  cellphone: 'phone tablet gadget',
  charger: 'kable kuryente earphones',
  gulong: 'tire goma',
  remote: 'remote gadget',
  langis: 'langis motor',
  barangay: 'kap kapitan kagawad committee komite beswmc ordinansa mrf pondo report ulat iec tungkulin duties',
  plano: 'plano project proyekto pondo budget composting kompostan collection kolekta kita beswmc',
  wacs: 'waste analysis characterization study classification klasipikasyon residual potential potensiyal biodegradable recyclable special',
  kompost: 'kompost pataba',
  mask: 'guwantes',
  gamot: 'paso medicine',
  multa: 'batas law ra 9003 kulong parusa penalty fine',
};
// the older Tagalog names of the kinds still find them
const DATI = { b: 'biodegradable', r: 'nareresiklo recycle', t: '', s: 'espesyal hazardous delikado' };
const flat = (t) =>
  String(t)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
export const find = (q) => {
  const w = flat(q).split(/\s+/).filter(Boolean);
  if (!w.length) return [];
  const hit = (t) => w.every((x) => flat(t).includes(x));
  return [
    ...BASURA.filter((b) => hit(`${b.name} ${IBA[b.id] ?? ''} ${URI[b.uri].name} ${DATI[b.uri]}`)).map((b) => ['i', b]),
    ...PAKSA.filter((p) => hit(`${p.name} ${IBA[p.id] ?? ''}`)).map((p) => ['t', p]),
  ];
};
const li = (l, n) => `<ol class="stp${n ? '' : ' no'}">${l.map((t) => `<li>${nw(t)}</li>`).join('')}</ol>`,
  no = (l) => `<ul class="li nos">${l.map((t) => `<li>${mark('bad')}<div>${t}</div></li>`).join('')}</ul>`;
const ico = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const paksa = (p) =>
    `<button type="button" class="gt" data-a="gabay" data-g="t:${p.id}"><i>${ico(p.icon)}</i><span>${esc(p.name)}</span></button>`,
  item = (b) =>
    `<button type="button" class="gi" data-a="gabay" data-g="i:${b.id}" style="--k:${URI[b.uri].c}">${pic(b.id)}<span>${esc(b.name)}</span></button>`;
let trail = [],
  word = '';
export function guide(ui, key = 'home') {
  if (key === 'home') {
    trail = [];
    word = '';
  }
  if (key === 'back') {
    trail.pop();
    key = trail.pop() ?? 'home';
  }
  trail.push(key);
  const [k, id] = key.split(':'),
    o = trail.length > 1 ? { back: true, cls: 'gab' } : { cls: 'gab' };
  const mga = (l) => `<div class="gg">${l.map(item).join('')}</div>`,
    sub = (x, t) =>
      `<div class="gh sm" style="--k:${SUB[x].c};--k2:${SUB[x].c2}">${iconSVG(x)}<p><b>${SUB[x].name}</b>${esc(t)}</p></div>`;
  if (k === 'k') {
    const u = URI[id],
      p = URI_PAGE[id],
      l = BASURA.filter((b) => b.uri === id),
      saan = `<h3>Saan ito napupunta?</h3><p class="note">${esc(p.saan)}</p>${p.dagdag ? `<button class="btn" data-a="gabay" data-g="t:${p.dagdag[0]}">${p.dagdag[1]}</button>` : ''}`,
      bawal = `<h3>Bawal</h3>${no(p.huwag)}`,
      head = `<div class="gh" style="--k:${u.c};--k2:${u.c2}">${iconSVG(id)}<p><b>${u.kulay} na lalagyan</b>${esc(p.ano)}</p></div>`;
    // residual waste comes in two sorts, and each has its own steps and examples
    if (p.may)
      ui.sheet(
        u.name,
        `${head}${sub('may', p.may.ano)}${li(p.may.hawak, 1)}${mga(l.filter((b) => b.may))}${sub('wala', p.wala)}${li(p.hawak, 1)}${mga(l.filter((b) => !b.may))}${bawal}${saan}`,
        o,
      );
    else
      ui.sheet(
        u.name,
        `${head}<h3>Paano hawakan at itapon</h3>${li(p.hawak, 1)}${bawal}${saan}<h3>Mga halimbawa</h3>${mga(l)}`,
        o,
      );
    return;
  }
  if (k === 't') {
    const p = PAKSA.find((x) => x.id === id);
    ui.sheet(
      esc(p.name),
      `${li(p.hawak, !p.tip)}${p.huwag ? `<h3>Bawal</h3>${no(p.huwag)}` : ''}<p class="note o">${NOTICE.short}</p>`,
      o,
    );
    return;
  }
  if (k === 'i') {
    const b = basura(id),
      p = URI_PAGE[b.uri],
      g = b.gawa && GAWA[b.gawa];
    ui.sheet(
      esc(b.name),
      `<div class="gd" style="--k:${URI[b.uri].c}">${pic(id, 'big')}<div>${chip(b.uri)}${subchip(b)}<p>${esc(b.why)}</p></div></div>${g ? `<p class="gw"><i>${GAWA_ICON[b.gawa]}</i><span>Unang gagawin<b>${esc(g.name)}</b></span></p>` : ''}<h3>Paano hawakan at itapon</h3>${li(b.may ? p.may.hawak : p.hawak, 1)}<h3>Bawal</h3>${no(b.may ? p.huwag.slice(0, 2) : p.huwag)}<button class="btn" data-a="gabay" data-g="k:${b.uri}">Lahat tungkol sa ${URI[b.uri].name.toLowerCase()}</button>`,
      o,
    );
    return;
  }
  if (k === 'src') {
    ui.sheet(
      'Sources',
      `<ul class="src">${SOURCES.map(([n, w, u]) => `<li>${u ? `<a href="${u}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>` : `<b>${esc(n)}</b>`}<small>${esc(w)}</small></li>`).join('')}</ul><p class="note o"><b class="nh">${NOTICE.head}</b>${NOTICE.full}</p>`,
      o,
    );
    return;
  }
  ui.sheet(
    'Gabay sa Basura',
    `<label class="gs"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg><span class="sro">Hanapin ang basura</span><input id="gq" type="search" autocomplete="off" enterkeyhint="search" placeholder="Hanapin: baterya, bote" value="${esc(word)}"></label><div id="gr" aria-live="polite"></div>`,
    o,
  );
  const q = $('gq'),
    r = $('gr');
  const draw = () => {
    word = q.value;
    const l = find(word);
    r.innerHTML = word.trim()
      ? l.length
        ? `<div class="gg">${l
            .filter(([t]) => t === 'i')
            .map(([, b]) => item(b))
            .join('')}</div>${l
            .filter(([t]) => t === 't')
            .map(([, p]) => paksa(p))
            .join('')}`
        : `<p class="note">Wala pa rito ang “${esc(word.trim())}”. Itanong: galing ba ito sa halaman o hayop? Malinis na papel, bote o lata ba ito? May chemical o kuryente ba ito? Kung hindi sa lahat, residual ito.</p>`
      : `<div class="gk">${ORDER.map((x) => `<button type="button" data-a="gabay" data-g="k:${x}" style="--k:${URI[x].c};--k2:${URI[x].c2}">${iconSVG(x)}<b>${URI[x].name}</b><small>${URI[x].kulay}</small></button>`).join('')}</div><h3>Mga step at safety tips</h3><div class="gts">${PAKSA.map(paksa).join('')}</div><button class="lk tlk" data-a="gabay" data-g="src">Sources ng mga paalala</button><p class="note o">${NOTICE.short}</p>`;
  };
  q.oninput = draw;
  draw();
}

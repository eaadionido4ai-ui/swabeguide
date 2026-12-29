// The name of the game sits here once. The logo, About and the page title all read it from here.
export const GAME = {
  logo: ['SWABE', 'Guide'],
  name: 'SWABE Guide',
  hook: 'Maging SWEETizen!',
  // the long name: letters in [ ] are the ones that spell SWABE
  long: '[S]olid [W]aste Management [A]ctions for a [B]etter [E]nvironment',
  // where SWEET's name comes from: the team of the DENR
  sweet: '[S]olid [W]aste [E]nforcers and [E]ducators [T]eam',
  // shown when a phone offers to install the game, and under the link when somebody shares it
  about:
    'Tatlong kuwento, isang segregation game, at gabay sa bawat uri ng basura. Puwedeng laruin kahit walang internet.',
};
export const VERSION = { n: 1.8, date: 'December 29, 2026' };
// The credits are in English. A person without a name is not shown, so these lines can be filled in later.
export const TEAM = [
  {
    name: 'Edward Andrew A. Dionido',
    role: 'Lead developer. Conceptualized and developed with AI assistance. Science Research Specialist II, UPRI',
    more: [
      'MS Environmental Science (Ongoing)',
      'College of Professional and Graduate Studies, De La Salle University Dasmariñas',
    ],
  },
  { name: '', role: '', more: [''] },
  { name: '', role: '', more: [''] },
  { name: '', role: '', more: [''] },
  { name: '', role: '', more: [''] },
];
// Shown in About, before a story and at every ending.
export const NOTICE = {
  head: 'Note',
  full: 'Basic lang ang itinuturo ng larong ito. Puwedeng iba ang kulay ng basurahan, araw ng hakot at rules sa lugar ninyo. Magtanong sa barangay, munisipyo o school ninyo. Hindi ito official na material ng DENR, DepEd o ng local government ninyo.',
  short: 'Puwedeng iba ang rules sa lugar ninyo. Magtanong sa barangay o school ninyo.',
};
// Who reviewed the game and who worked with the lead developer, in groups. Blank people are not shown, so they can be filled in later.
export const CHECKS = [
  {
    name: 'Code and Data Security Review',
    people: [
      { name: 'Yoshilyn Fujitani', lines: ['Graduate Student', 'Mariano Marcos State University'] },
      { name: 'Jomar Lazaro', lines: ['Mariano Marcos State University', ''] },
      { name: '', lines: ['', ''] },
    ],
  },
  {
    name: 'Content Review',
    people: [
      {
        name: 'Anisah Romoros',
        lines: [
          'Solid Waste Enforcers and Educators Team',
          'Environmental Monitoring Officer (SWEET-EnMO)',
          'DENR PEMU Cavite',
        ],
      },
      { name: 'Flordeliz Agra', lines: ['Senior Science Research Specialist, UPRI', ''] },
      { name: 'Franklin Joshua Gali', lines: ['Science Research Specialist II, UPRI', ''] },
      { name: 'Jerzyne Anne Corpuz', lines: ['Junior Project Officer, UPRI', ''] },
      { name: '', lines: ['', ''] },
      { name: '', lines: ['', ''] },
    ],
  },
  {
    name: 'Collaborators',
    people: [
      { name: 'Edsel Paredes', lines: ['MENRO', 'LGU Magallanes, Cavite'] },
      { name: 'Alona Yap', lines: ['MENRO', 'LGU Indang, Cavite'] },
      { name: 'Leah Jean Andag', lines: ['Acting MENRO', 'LGU General Emilio Aguinaldo, Cavite'] },
      { name: 'Antonete A. Digno', lines: ['OIC MENRO', 'LGU Naic, Cavite'] },
      { name: '', lines: ['', ''] },
      { name: '', lines: ['', ''] },
    ],
  },
];
// Where the advice in the stories, the sorting game and the guide comes from: [name, what it was used for, address if it has a stable one]
export const SOURCES = [
  [
    'Republic Act 9003, Ecological Solid Waste Management Act of 2000',
    'Mga uri ng basura, hiwalay na lalagyan, MRF, at bawal na pagkakalat at pagsusunog',
    'https://lawphil.net/statutes/repacts/ra2001/ra_9003_2001.html',
  ],
  ['DENR, mga kulay ng basurahan', 'Berde, asul, itim, pula at dilaw', 'https://denr.gov.ph/?p=1268'],
  [
    'UP Diliman Institute of Biology, waste segregation guideline (October 2022)',
    'Mga halimbawa ng residual, at pagbabanlaw ng recyclable',
    '',
  ],
  ['Agricultural Training Institute, ATI-4B, composting guide', 'Ano ang puwede at hindi puwede sa compost', ''],
  [
    'US EPA, kapag nabasag ang bumbilyang CFL',
    'Lumabas ng kuwarto at magpahangin muna',
    'https://www.epa.gov/cfl/cleaning-broken-cfl',
  ],
  [
    'DepEd Order 72, s. 2003',
    'Ano ang YES-O, at ang mga activity nito',
    'https://www.deped.gov.ph/2003/09/01/do-72-s-2003-establishment-of-the-youth-for-environment-in-schools-yes-organization/',
  ],
  ['DepEd Order 52, s. 2011', 'YES-O para sa Grade 4 to 6 at sa high school', 'https://deped.gov.ph/?p=8556'],
  [
    'Inquirer, Basuraffle sa Tanay, Rizal',
    'Raffle ticket kapalit ng bawat kilo ng naipong basura',
    'https://newsinfo.inquirer.net/705455/in-tanay-rizal-garbage-out-is-very-in',
  ],
  [
    'PTV News, Basuraffle sa Imus City',
    'Raffle ticket kapalit ng bawat kilo ng plastic',
    'https://ptvnews.ph/imus-city-holds-basuraffle-vs-plastic-residual-waste',
  ],
  [
    'Inquirer, bigas kapalit ng plastic sa Angeles City',
    'Isang kilong bigas kapalit ng isang kilong plastic',
    'https://newsinfo.inquirer.net/1717747/angeles-city-offers-rice-for-plastics',
  ],
  [
    'Republic Act 9003 sa Supreme Court E-Library, Sections 10, 20, 32, 48, 49 at 52',
    'Role ng barangay, 25% na dapat i-recycle, MRF, mga multa, at accountability ng mga opisyal',
    'https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/4800',
  ],
  [
    'Idol Ko Si Kap, IEC material ng NSWMC at DENR-EMB',
    'Mga responsibilidad ni Kap, mga member ng committee, tatlong step, pondo at monthly report',
    '',
  ],
  [
    'NSWMC, WACS guidelines (Resolution 1380, s. 2020)',
    'Limang uri ng basura, kasama ang residual na may potential at walang potential',
    'https://www.scribd.com/document/534059506/WACS-Guidelines-Final',
  ],
  [
    'Barcelo et al. (2024), DOST-ITDI study tungkol sa WACS',
    'Mga halimbawa ng residual na may potential at walang potential',
    'https://ph02.tci-thaijo.org/index.php/ennrj/article/view/253851',
  ],
  [
    'Malabon City, WACS noong 2014',
    'Pinagkunan ng percentages sa board ng Kuwento 3',
    'https://nswmc.emb.gov.ph/wp-content/uploads/2017/08/Malabon-WACS.pdf',
  ],
  [
    'DILG MC 2018-112, mga responsibilidad ng BESWMC',
    'Program o plano ng barangay, pondo at monthly report',
    'https://sites.google.com/view/lgmed-region-10/programs/lgmed-ppas/atpeg/bbis-strengthening/beswmc',
  ],
];

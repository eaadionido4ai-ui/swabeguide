// Ang limang bilog sa pabalat: tatlong kuwento, isang laro at isang gabay.
import bahayStory from '../stories/story-bahay.js';
import paaralanStory from '../stories/story-paaralan.js';
import barangayStory from '../stories/story-barangay.js';
import bahayFilm from './film-bahay.js';
import paaralanFilm from './film-paaralan.js';
import barangayFilm from './film-barangay.js';
import { laroFilm, gabayFilm } from './film-laro.js';
export const LIST = [
  {
    id: 'bahay',
    story: bahayStory,
    film: bahayFilm,
    name: 'Ang Umaapaw na Basurahan',
    tag: 'Sa bahay',
    icon: 'house',
    c: '#2c9a62',
    c2: '#17623a',
    short:
      'Umaapaw na ang basurahan, at bukas na ng umaga ang dating ng truck. Tulungan ang pamilya na mag-segregate ng basura!',
  },
  {
    id: 'paaralan',
    story: paaralanStory,
    film: paaralanFilm,
    name: 'Ang Baradong Kanal',
    tag: 'Sa school',
    icon: 'school',
    c: '#2673c8',
    c2: '#164f91',
    short: 'Puno ng kalat ang school pagkatapos ng recess, at mukhang uulan pa. Ano kaya ang mangyayari?',
  },
  {
    id: 'barangay',
    story: barangayStory,
    film: barangayFilm,
    name: 'Ang Tambak sa Kanto',
    tag: 'Sa barangay',
    icon: 'barangay',
    c: '#8a3fa8',
    c2: '#5c2673',
    short: 'Ikaw ang bagong Kap! May tambak sa kanto na laging bumabalik. Kaya mo bang maging idol ng buong barangay?',
  },
  {
    id: 'laro',
    film: laroFilm,
    name: 'Hiwa-Hiwalay!',
    tag: 'Segregation game',
    icon: 'laro',
    c: '#e2582f',
    c2: '#a93b19',
    short: 'Kaya mo bang ilagay ang bawat basura sa tamang lalagyan? Pumili ng level at mag-ipon ng maraming dahon!',
  },
  {
    id: 'gabay',
    film: gabayFilm,
    name: 'Gabay sa Basura',
    tag: 'Paghawak at pagtatapon',
    icon: 'gabay',
    c: '#7a5a34',
    c2: '#56391a',
    short: 'Hanapin kung saan itatapon ang isang basura, at kung paano ito hahawakan nang ligtas.',
  },
];
export const STORIES = LIST.filter((t) => t.story);
export const byId = (id) => LIST.find((t) => t.id === id);

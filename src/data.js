// Mga pangalan at iginuhit na mukha. The drawn faces are the ones HANDAventures uses in its notebook; SWEET, Kuya Dado and Mang Tino are new.
export const NAMES = {
  you: 'Ikaw',
  mama: 'Mama',
  papa: 'Papa',
  lola: 'Lola',
  migo: 'Migo',
  tonton: 'Tonton',
  isay: 'Isay',
  teacher: 'Ma’am Joy',
  neighbor: 'Tita Bing',
  sweet: 'SWEET',
  dado: 'Kuya Dado',
  tino: 'Mang Tino',
  lita: 'Kagawad Lita',
  gusting: 'Mang Gusting',
  tess: 'Engr. Tess',
};
export const MEDAL_ICON = {
  star: '<path d="M50 25l6.6 15.6 17 1.4-12.9 11.2 3.9 16.6L50 61l-14.6 8.8 3.9-16.6L26.4 42l17-1.4z" fill="#fff"/>',
  house: '<path d="M28 52L50 32l22 20v20H28z" fill="#fff"/><rect x="45" y="56" width="10" height="16" fill="COL"/>',
  school:
    '<path d="M50 21v14M50 22h12l-3 4 3 4H50" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M34 47L50 35l16 12v26H34z" fill="#fff"/><path d="M20 54h13v19H20zM67 54h13v19H67z" fill="#fff"/><rect x="45" y="59" width="10" height="14" fill="COL"/><circle cx="50" cy="49" r="4" fill="COL"/>',
  laro: '<path d="M31 51h38l-4 25H35z" fill="#fff"/><path d="M26 47l46-13" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M50 57v10M42 57l1.200 10M58 57l-1.200 10" stroke="COL" stroke-width="3.600" stroke-linecap="round"/><path d="M38 28c4-7 12-8 17-3" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M57 17l1 11-10-3z" fill="#fff"/>',
  gabay:
    '<path d="M50 36C42 29 31 28 22 30v38c9-2 20-1 28 6 8-7 19-8 28-6V30c-9-2-20-1-28 6z" fill="#fff"/><path d="M50 37v36M29 40c5-.500 9 .300 13 2.500M29 50c5-.500 9 .300 13 2.500M58 42.500c4-2.200 8-3 13-2.500M58 52.500c4-2.200 8-3 13-2.500" fill="none" stroke="COL" stroke-width="3.400" stroke-linecap="round"/>',
  dahon:
    '<path d="M27 26C58 22 77 38 75 61c-1.500 13-14 18-25 16.500C31 74.500 22 54 27 26z" fill="#fff"/><path d="M35 36C48 46 57 60 61 82M46 46l-1 14M55 57l14-3" fill="none" stroke="COL" stroke-width="4.400" stroke-linecap="round"/>',
  walis:
    '<path d="M67 22L49 48" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M41 43l16 11-5 9C46 72 36 76 24 76c5-8 6-17 11-25z" fill="#fff"/><path d="M33 70l8-12M43 70l5-9" stroke="COL" stroke-width="3.400" stroke-linecap="round"/><path d="M66 66l2.200 5.200 5.300 2.100-5.300 2.200L66 81l-2.200-5.500-5.300-2.200 5.300-2.100z" fill="#fff"/>',
  amoy: '<path d="M33 52h34l-4 26H37z" fill="#fff"/><path d="M29 49h42" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M38 40c-4-5 4-8 0-14M50 40c-4-5 4-8 0-14M62 40c-4-5 4-8 0-14" fill="none" stroke="#fff" stroke-width="4.200" stroke-linecap="round"/><path d="M45 59l.800 11M55 59l-.800 11" stroke="COL" stroke-width="3.400" stroke-linecap="round"/>',
  kalat:
    '<path d="M27 63c6-9 14-6 20-1M27 63c5 9 14 10 20 2M27 63l-8-6v12z" fill="#fff"/><path d="M54 35l12-5 6 15-13 5z" fill="#fff"/><path d="M55 65h19l-3 13H58z" fill="#fff"/><circle cx="39" cy="38" r="7" fill="#fff"/>',
  benda:
    '<g transform="rotate(-38 50 50)"><rect x="20" y="37" width="60" height="26" rx="13" fill="#fff"/><rect x="38" y="37" width="24" height="26" fill="COL" opacity=".28"/><g fill="COL"><circle cx="45" cy="45" r="2.200"/><circle cx="55" cy="45" r="2.200"/><circle cx="45" cy="55" r="2.200"/><circle cx="55" cy="55" r="2.200"/></g></g>',
  wave: '<path d="M24 44 q6.5 -8 13 0 t13 0 t13 0 t13 0M24 58 q6.5 -8 13 0 t13 0 t13 0 t13 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  barangay:
    '<path d="M22 43h12l30-15v44L34 57H22z" fill="#fff"/><path d="M30 58l5 18h9l-5-16z" fill="#fff"/><path d="M71 38c5 6 5 18 0 24M79 31c9 10 9 28 0 38" fill="none" stroke="#fff" stroke-width="4.600" stroke-linecap="round"/><path d="M36 44v12" stroke="COL" stroke-width="3.600" stroke-linecap="round"/>',
  karatula:
    '<rect x="24" y="24" width="52" height="32" rx="4" fill="#fff"/><path d="M36 56v24M64 56v24" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="40" r="10.500" fill="none" stroke="COL" stroke-width="4"/><path d="M42.500 47.500l15-15" stroke="COL" stroke-width="4" stroke-linecap="round"/>',
  tambak:
    '<path d="M18 74c0-13 6-19 13-20-1-3-3-5-6-6h15c-3 1-5 3-6 6 7 1 13 7 13 20z" fill="#fff"/><path d="M52 74c0-14 6-21 14-22-1-3-3-5-6-7h16c-3 2-5 4-6 7 8 1 13 8 13 22z" fill="#fff"/><path d="M36 50c0-13 5-19 12-20-1-3-3-5-6-6h15c-3 1-5 3-6 6 7 1 12 8 12 18-7 1-12 6-15 13-3-6-7-10-12-11z" fill="#fff"/>',
  unknown:
    '<text x="50" y="66" text-anchor="middle" font-size="46" font-weight="800" fill="#fff" font-family="Bowlby One, sans-serif">?</text>',
};
const HAIR = '#1F1A17';
export const LOOKS = {
  youGirl: {
    bg: '#FFD36B',
    skin: '#D7A178',
    shirt: '#E4473A',
    kid: true,
    back: `<circle cx="15.5" cy="21" r="6.2" fill="${HAIR}"/><circle cx="48.5" cy="21" r="6.2" fill="${HAIR}"/><rect x="19" y="18.5" width="3.2" height="5" rx="1.2" fill="#2E6FD0"/><rect x="41.8" y="18.5" width="3.2" height="5" rx="1.2" fill="#2E6FD0"/>`,
    front: `<path d="M18.5 28 C18 15 25 12 32 12 C39 12 46 15 45.5 28 C43 21 37 18.5 32 21.5 C27 18.5 21 21 18.5 28Z" fill="${HAIR}"/>`,
  },
  youBoy: {
    bg: '#8FD0F5',
    skin: '#B87A4C',
    shirt: '#2E6FD0',
    kid: true,
    front: `<path d="M18.5 27 C17.5 15 25 11 32 11 C39 11 46.5 15 45.5 27 C43.5 21 40 19 36 19.5 L34 16.5 L31.5 20 L28 17.5 L26.5 20.5 C22.5 21 20 23.5 18.5 27Z" fill="${HAIR}"/>`,
  },
  mama: {
    bg: '#F7B9A8',
    skin: '#C88A5C',
    shirt: '#2A9D8F',
    back: `<path d="M17 31 C15.5 14 24 10 32 10 C40 10 48.5 14 47 31 C47.5 37 48.5 42 46.5 47 L17.5 47 C15.5 42 16.5 37 17 31Z" fill="${HAIR}"/>`,
    front: `<path d="M19 27 C19.5 15 27 11.5 34 12 C41 12.5 45.5 18 45 26 C41 20 34 17.5 27 21 C24 22.5 21 24.5 19 27Z" fill="${HAIR}"/>`,
    extra: `<circle cx="19" cy="34" r="1.6" fill="#F4B400"/><circle cx="45" cy="34" r="1.6" fill="#F4B400"/>`,
  },
  papa: {
    bg: '#B9DBA3',
    skin: '#A86D44',
    shirt: '#3E7D4F',
    front: `<path d="M19 25 C19 15 25 12 32 12 C39 12 45 15 45 25 C43 19 38 17.5 32 17.5 C26 17.5 21 19 19 25Z" fill="${HAIR}"/>`,
    shirtx: `<path d="M26.5 46 l5.5 5.5 5.5 -5.5" fill="none" stroke="#2A5A37" stroke-width="2.2" stroke-linejoin="round"/>`,
    extra: `<path d="M26.8 32.6 q2.6-2 5.2-.4 q2.6-1.6 5.2.4 q-2.2 1.9-5.2.8 q-3 1.1-5.2-.8Z" fill="${HAIR}"/>`,
    mouthY: 1,
  },
  lola: {
    bg: '#D9C6EE',
    skin: '#C88A5C',
    shirt: '#7B5EA7',
    browC: '#9C9893',
    back: `<circle cx="32" cy="11.5" r="6.2" fill="#D4D2CF"/>`,
    front: `<path d="M19 26 C19 15 25 13 32 13 C39 13 45 15 45 26 C42 19 37 17 32 18 C27 17 22 19 19 26Z" fill="#D4D2CF"/>`,
    extra: `<g fill="none" stroke="#5B4636" stroke-width="1.4"><circle cx="27" cy="29.5" r="3.9"/><circle cx="37" cy="29.5" r="3.9"/><path d="M30.9 29.5h2.2"/></g>`,
  },
  migo: {
    bg: '#B8E6D8',
    skin: '#D7A178',
    shirt: '#F4B400',
    kid: true,
    shirtx: `<path d="M12.5 54h39M11 59.5h42" stroke="#D97F00" stroke-width="2.2"/>`,
    shirtxTall: `<path d="M11.5 54h41M9 60h46M8 66h48M7.5 72h49M7.2 78h49.6" stroke="#D97F00" stroke-width="2.2"/>`,
    front: `<path d="M20 25 C20 16 26 13 32 13 C38 13 44 16 44 25 C40 21 36 20 32 20 C28 20 24 21 20 25Z" fill="${HAIR}"/><path d="M31 13.5 q1.5-5.5 6-4.5 q-3.5 1-3.5 4.5Z" fill="${HAIR}"/>`,
  },
  tonton: {
    bg: '#FFC99A',
    skin: '#A86D44',
    shirt: '#F26B3A',
    kid: true,
    front: `<path d="M18 23 C18 12 26 9 32 9 C38 9 46 12 46 23 C40 20 24 20 18 23Z" fill="#2B59C3"/><path d="M18.5 21.5 C14 20.5 11 21.5 9.5 24 C12.5 25 15.5 25 19 24Z" fill="#1E3F8F"/><circle cx="32" cy="9.6" r="1.5" fill="#1E3F8F"/>`,
  },
  isay: {
    bg: '#CDEBF2',
    skin: '#B87A4C',
    shirt: '#E8577E',
    kid: true,
    back: `<path d="M16 30 C14.500 14 24 10 32 10 C40 10 49.500 14 48 30 C48.500 37 47.500 41 45 43.500 L19 43.500 C16.500 41 15.500 37 16 30Z" fill="${HAIR}"/>`,
    front: `<path d="M18.500 29 C17.500 16 25 12 32 12 C39 12 46.500 16 45.500 29 C44.500 25 42.500 23.600 40 23.800 L24 23.800 C21.500 23.600 19.500 25 18.500 29Z" fill="${HAIR}"/><path d="M17.800 20.500 C23 10.500 41 10.500 46.200 20.500" fill="none" stroke="#F4B400" stroke-width="3" stroke-linecap="round"/>`,
  },
  teacher: {
    bg: '#F9D5E5',
    skin: '#C88A5C',
    shirt: '#8E3B5A',
    back: `<path d="M17.5 33 C16 16 24 10.5 32 10.5 C40 10.5 48 16 46.5 33 C46.5 38 44.5 41 41.5 41 L22.5 41 C19.5 41 17.5 38 17.5 33Z" fill="${HAIR}"/>`,
    front: `<path d="M19 26.5 C19.5 16 26 12 32 12 C38 12 44.5 16 45 26.5 C42 21 37 18.5 31 19.5 C26 20.5 21.5 23 19 26.5Z" fill="${HAIR}"/>`,
    shirtx: `<path d="M24.5 46.5 L32 57 L39.5 46.5" fill="none" stroke="#2E6FD0" stroke-width="1.6"/><rect x="28.5" y="56" width="7" height="9" rx="1.2" fill="#FFFFFF" stroke="#2E6FD0" stroke-width="1.2"/>`,
    extra: `<circle cx="19" cy="34" r="1.4" fill="#E9E1D0"/><circle cx="45" cy="34" r="1.4" fill="#E9E1D0"/>`,
  },
  neighbor: {
    bg: '#FFE4B5',
    skin: '#D7A178',
    shirt: '#E76F51',
    back: `<g fill="${HAIR}"><circle cx="20" cy="22" r="6"/><circle cx="26" cy="15" r="6"/><circle cx="34" cy="12.5" r="6.5"/><circle cx="42" cy="16" r="6"/><circle cx="46" cy="24" r="5.5"/><circle cx="18" cy="31" r="4.5"/><circle cx="46.5" cy="32" r="4.5"/></g>`,
    front: `<path d="M20 25 C21 17 27 14.5 32 15 C38 15 43 17.5 44 25 C40 21.5 35.5 20.5 32 21.5 C28 20.5 24 21.5 20 25Z" fill="${HAIR}"/>`,
    shirtx: `<g fill="#FFFFFF" opacity=".85"><circle cx="20" cy="56" r="1.6"/><circle cx="27" cy="60" r="1.6"/><circle cx="40" cy="57" r="1.6"/><circle cx="46" cy="61" r="1.6"/><circle cx="33" cy="62" r="1.6"/></g>`,
  },
  dado: {
    bg: '#FFE3B0',
    skin: '#A86D44',
    shirt: '#2F74B8',
    shirtx: `<path d="M12 66 C12 54 18 48.5 25.5 46.8 L28.5 66Z M52 66 C52 54 46 48.5 38.5 46.8 L35.5 66Z" fill="#FF8A1F"/><path d="M14 58 H27.5 M36.5 58 H50" stroke="#FDF6C8" stroke-width="2.2"/>`,
    front: `<path d="M18 22 C18 13 25 9.5 32 9.5 C39 9.5 46 13 46 22 C40 19.5 24 19.5 18 22Z" fill="#2F9E5B"/><path d="M17 21.5 C22 23.5 42 23.5 47 21.5 L47.5 23 C42 25.2 22 25.2 16.5 23Z" fill="#1F6F42"/><text x="32" y="18.4" text-anchor="middle" font-size="5.2" font-weight="700" fill="#FFE066" font-family="Playpen Sans, sans-serif">ECO</text>`,
  },
  tino: {
    bg: '#CFE9E6',
    skin: '#B87A4C',
    shirt: '#3F8F9C',
    browC: '#8F8B90',
    front: `<path d="M19 25 C19 15 25 12 32 12 C39 12 45 15 45 25 C43 19 38 17.5 32 17.5 C26 17.5 21 19 19 25Z" fill="#BDB9BE"/>`,
    shirtx: `<path d="M26.5 46 l5.5 5.5 5.5 -5.5" fill="none" stroke="#2D6D78" stroke-width="2.2" stroke-linejoin="round"/>`,
    extra: `<path d="M26.8 32.6 q2.6-2 5.2-.4 q2.6-1.6 5.2.4 q-2.2 1.9-5.2.8 q-3 1.1-5.2-.8Z" fill="#BDB9BE"/>`,
    mouthY: 1,
  },
  // the barangay: Kap as a woman and as a man, the people Kap works with, and those who come to the first meeting
  kapitana: {
    bg: '#FFE08A',
    skin: '#C88A5C',
    shirt: '#FBF7EC',
    back: `<path d="M16.500 32 C14.500 15 23 9.500 32 9.500 C41 9.500 49.500 15 47.500 32 C47.500 37 46.500 40.500 43.500 42.500 L20.500 42.500 C17.500 40.500 16.500 37 16.500 32Z" fill="${HAIR}"/>`,
    front: `<path d="M18.500 27.500 C18.500 15.500 26 11.500 33 11.500 C41 11.500 46 17 45.500 27.500 C44 22.500 40 18.500 35 17 C31 20.500 24 21.500 18.500 27.500Z" fill="${HAIR}"/>`,
    shirtx: `<path d="M12 66 C12 54 18 48.500 25.500 46.800 L28.500 66Z M52 66 C52 54 46 48.500 38.500 46.800 L35.500 66Z" fill="#2456B8"/><path d="M13.500 59 H27.600 M36.400 59 H50.500" stroke="#FFD23C" stroke-width="2.200"/><path d="M26.500 46 l5.500 5.500 5.500 -5.500" fill="none" stroke="#1F3F7A" stroke-width="2.200" stroke-linejoin="round"/>`,
    extra: `<circle cx="19" cy="34.500" r="1.500" fill="#F4B400"/><circle cx="45" cy="34.500" r="1.500" fill="#F4B400"/>`,
  },
  kapitan: {
    bg: '#FFE08A',
    skin: '#A86D44',
    shirt: '#FBF7EC',
    front: `<path d="M18.500 26 C17.500 14.500 24 10 32.500 10 C41 10 46.500 15 45.500 26 C44.500 21.500 42.500 19 40 17.800 C34 19.800 27 18.800 23.500 16.500 C21 18.500 19.500 21.500 18.500 26Z" fill="${HAIR}"/>`,
    shirtx: `<path d="M12 66 C12 54 18 48.500 25.500 46.800 L28.500 66Z M52 66 C52 54 46 48.500 38.500 46.800 L35.500 66Z" fill="#2456B8"/><path d="M13.500 59 H27.600 M36.400 59 H50.500" stroke="#FFD23C" stroke-width="2.200"/><path d="M26.500 46 l5.500 5.500 5.500 -5.500" fill="none" stroke="#1F3F7A" stroke-width="2.200" stroke-linejoin="round"/>`,
  },
  lita: {
    bg: '#F6D9A8',
    skin: '#C58A5F',
    shirt: '#D99A1F',
    browC: '#4A352E',
    back: `<path d="M17 28 C16 13.500 24 9.500 32 9.500 C40 9.500 48 13.500 47 28 C47 32 46 34 44.500 35 L19.500 35 C18 34 17 32 17 28Z" fill="#4A352E"/>`,
    front: `<path d="M19 27 C18.500 16 25 11.500 32.500 11.500 C40 11.500 45.500 16 45 27 C43 21.500 39.500 19 36 18.500 C32 22.500 24.500 21 19 27Z" fill="#4A352E"/><path d="M33.500 14.300 C37.500 14.300 40.500 15.800 42 18.300" fill="none" stroke="#8D7D76" stroke-width="1.300" stroke-linecap="round"/>`,
    shirtx: `<path d="M26.500 46 l5.500 5.500 5.500 -5.500" fill="none" stroke="#7A4F12" stroke-width="2.400" stroke-linejoin="round"/>`,
    extra: `<g fill="none" stroke="#8E2F4F" stroke-width="1.500"><circle cx="27" cy="29.500" r="4.100"/><circle cx="37" cy="29.500" r="4.100"/><path d="M31.100 29.300h1.800"/></g>`,
  },
  gusting: {
    bg: '#F4C9B0',
    skin: '#A76F48',
    shirt: '#F7F3E8',
    front: `<path d="M19 26 C18 17 21 13 25 12 C27.500 14.500 36.500 14.500 39 12 C43 13 46 17 45 26 C44 21.500 42.500 19.500 40.500 18.500 C36 16.300 28 16.300 23.500 18.500 C21.500 19.500 20 21.500 19 26Z" fill="${HAIR}"/>`,
    shirtx: `<path d="M20 66 L22 55 H42 L44 66Z" fill="#D9402F"/><path d="M22.500 55 L25 47 M41.500 55 L39 47" stroke="#D9402F" stroke-width="2.600"/><path d="M39.500 46.600 L48.500 50.500 L46.500 63 L41 62Z" fill="#FFFFFF"/><path d="M41.600 58.500 L46.800 59.400" stroke="#D9402F" stroke-width="1.800"/>`,
    extra: `<path d="M25.800 32.800 q3-2.600 6.200-.600 q3.200-2 6.200.600 q-2.600 2.500-6.200 1.200 q-3.600 1.300-6.200-1.200Z" fill="${HAIR}"/>`,
    mouthY: 1.4,
  },
  tess: {
    bg: '#CFE9D8',
    skin: '#D7A178',
    shirt: '#5FB7E8',
    back: `<path d="M44 16 C53 17 55 28 50 38 C48.500 34 47.500 27 43 23Z" fill="${HAIR}"/>`,
    front: `<path d="M18.500 27 C18 15 25 11 32 11 C39 11 46 15 45.500 27 C43.500 21.500 40 18.500 32 18 C24 18.500 20.500 21.500 18.500 27Z" fill="${HAIR}"/>`,
    shirtx: `<path d="M24.500 46.500 L32 57 L39.500 46.500" fill="none" stroke="#1D7A37" stroke-width="1.800"/><rect x="28.500" y="56" width="7" height="9" rx="1.200" fill="#FFFFFF" stroke="#1D7A37" stroke-width="1.200"/>`,
    extra: `<circle cx="19" cy="34" r="1.400" fill="#E9E1D0"/><circle cx="45" cy="34" r="1.400" fill="#E9E1D0"/>`,
  },
  sk: {
    bg: '#CDE7FF',
    skin: '#B87A4C',
    shirt: '#3FBF7A',
    front: `<path d="M18.500 26 C16.500 17 20 12.500 24 12 C26 8.500 31 8.500 33 10.500 C37 8.500 41 10 42 13 C46.500 14.500 47 20 45.500 26 C44 21.500 41.500 20 39 20.300 C36.500 18.500 33.500 18.800 31.500 20.300 C28.500 18.500 25 19 23.500 20.800 C21 21.300 19.500 23 18.500 26Z" fill="${HAIR}"/>`,
    shirtx: `<text x="32" y="60.500" text-anchor="middle" font-size="10" font-weight="700" fill="#FFFFFF" font-family="Playpen Sans, sans-serif">SK</text>`,
  },
  tindera: {
    bg: '#D9F2C4',
    skin: '#C58A5F',
    shirt: '#E8577E',
    front: `<path d="M18 24.500 C17.500 13 25 9 32 9 C39 9 46.500 13 46 24.500 C40 18.500 24 18.500 18 24.500Z" fill="#F2B632"/><g fill="#C4461F"><circle cx="24" cy="16.500" r="1.300"/><circle cx="30" cy="12.800" r="1.300"/><circle cx="36.500" cy="15.500" r="1.300"/><circle cx="41.500" cy="18.800" r="1.200"/></g><path d="M46 22 l6-1.500 -2.500 4.500 -4-.500z" fill="#D99A1F"/>`,
    shirtx: `<path d="M21 66 L23.500 54 H40.500 L43 66Z" fill="#FFF4E6"/><path d="M24 54 L26 47 M40 54 L38 47" stroke="#FFF4E6" stroke-width="2.200"/>`,
    extra: `<circle cx="19" cy="34" r="1.500" fill="#F4B400"/><circle cx="45" cy="34" r="1.500" fill="#F4B400"/>`,
  },
  artista: {
    bg: '#F7C5E0',
    skin: '#E0B08A',
    shirt: '#2B2F3A',
    back: `<path d="M15.500 33 C13.500 14 23 8.500 32 8.500 C41 8.500 50.500 14 48.500 33 C49.500 40 51 45 48 50 L16 50 C13 45 14.500 40 15.500 33Z" fill="#6B3F2A"/>`,
    front: `<path d="M18.500 27.500 C18 15.500 25 11 32 11 C39 11 46 15.500 45.500 27.500 C43 20.500 38 17.500 31 17.800 C25 18.300 21 22 18.500 27.500Z" fill="#7F4C33"/>`,
    extra: `<path d="M22 27.500 h9.200 v2.600 a4.300 4.300 0 0 1-9 0z M32.800 27.500 h9.200 l-.200 2.600 a4.300 4.300 0 0 1-9 0z M30.500 28.300 h3" fill="#1D1F27" stroke="#1D1F27" stroke-width=".800"/><path d="M24 29 l2-1 M35 29 l2-1" stroke="#FFFFFF" stroke-width=".900" stroke-linecap="round" opacity=".800"/><path d="M54 9 l1.500 3.600 3.600 1.500 -3.600 1.500 -1.500 3.600 -1.500-3.600 -3.600-1.500 3.600-1.500z M9 17 l1.100 2.600 2.600 1.100 -2.600 1.100 -1.100 2.600 -1.100-2.600 -2.600-1.100 2.600-1.100z" fill="#FFFFFF"/>`,
  },
  junkshop: {
    bg: '#D8DEE4',
    skin: '#A86D44',
    shirt: '#71804F',
    browC: '#4F4A4E',
    front: `<path d="M18 22 C18 13 25 9.500 32 9.500 C39 9.500 46 13 46 22 C40 19.500 24 19.500 18 22Z" fill="#D9402F"/><path d="M17 21.500 C22 23.500 42 23.500 47 21.500 L47.500 23 C42 25.200 22 25.200 16.500 23Z" fill="#A52A1C"/>`,
    shirtx: `<path d="M26.500 46 l5.500 5.500 5.500 -5.500" fill="none" stroke="#4C5733" stroke-width="2.200" stroke-linejoin="round"/>`,
    extra: `<path d="M26.8 32.6 q2.6-2 5.2-.4 q2.6-1.6 5.2.4 q-2.2 1.9-5.2.8 q-3 1.1-5.2-.8Z" fill="#4F4A4E"/>`,
    mouthY: 1,
  },
  pinsan: {
    bg: '#E4D4F4',
    skin: '#B87A4C',
    shirt: '#8262B0',
    front: `<path d="M18.500 26 C17.500 14.500 24 10 32.500 10 C41 10 46.500 15 45.500 26 C44.500 21.500 42.500 19 40 17.800 C34 19.800 27 18.800 23.500 16.500 C21 18.500 19.500 21.500 18.500 26Z" fill="${HAIR}"/><path d="M24 18.500 C29 20.500 35 20.500 40.500 18.300" fill="none" stroke="#3FA0E0" stroke-width="2.600" stroke-linecap="round"/>`,
    shirtx: `<path d="M13 60 h38" stroke="#F4D35E" stroke-width="3"/>`,
  },
};
function face(L, mood, tall) {
  mood = mood || 'calm';
  const my = L.mouthY || 0;
  const eyes = {
    calm: `<circle cx="27" cy="29.5" r="1.9" fill="${HAIR}"/><circle cx="37" cy="29.5" r="1.9" fill="${HAIR}"/>`,
    happy: `<path d="M25 30.2 q2-2.6 4 0M35 30.2 q2-2.6 4 0" fill="none" stroke="${HAIR}" stroke-width="1.8" stroke-linecap="round"/>`,
    worried: `<circle cx="27" cy="30" r="1.9" fill="${HAIR}"/><circle cx="37" cy="30" r="1.9" fill="${HAIR}"/>`,
    shock: `<circle cx="27" cy="29.5" r="2.5" fill="${HAIR}"/><circle cx="37" cy="29.5" r="2.5" fill="${HAIR}"/><circle cx="27.8" cy="28.7" r=".8" fill="#fff"/><circle cx="37.8" cy="28.7" r=".8" fill="#fff"/>`,
  }[mood];
  const brows = {
    calm: 'M24.5 25 q2.5-1.4 5 0M34.5 25 q2.5-1.4 5 0',
    happy: 'M24.5 24.2 q2.5-1.6 5 0M34.5 24.2 q2.5-1.6 5 0',
    worried: 'M24.5 25.4 L29.5 23.4M34.5 23.4 L39.5 25.4',
    shock: 'M24.5 22.8 q2.5-2 5 0M34.5 22.8 q2.5-2 5 0',
  }[mood];
  const mouth = {
    calm: `<path d="M28.5 ${35 + my} q3.5 2.6 7 0" fill="none" stroke="#6B2A22" stroke-width="1.7" stroke-linecap="round"/>`,
    happy: `<path d="M27.5 ${34 + my} q4.5 5.6 9 0Z" fill="#7A2E26"/>`,
    worried: `<path d="M28.5 ${36.6 + my} q3.5-2.2 7 0" fill="none" stroke="#6B2A22" stroke-width="1.7" stroke-linecap="round"/>`,
    shock: `<ellipse cx="32" cy="${36 + my}" rx="2.3" ry="2.9" fill="#7A2E26"/>`,
  }[mood];
  const blush =
    L.kid || mood === 'happy'
      ? '<circle cx="23.8" cy="33.6" r="2.4" fill="#E9806E" opacity=".5"/><circle cx="40.2" cy="33.6" r="2.4" fill="#E9806E" opacity=".5"/>'
      : '';
  const vb = tall ? '0 0 64 84' : '0 0 64 64';
  const bg = tall ? '' : `<rect width="64" height="64" fill="${L.bg}"/>`;
  const body = tall
    ? `<path d="M7 84 C7 64 10 52 20 47.6 C24 46 28 45.5 32 45.5 C36 45.5 40 46 44 47.6 C54 52 57 64 57 84Z" fill="${L.shirt}"/>`
    : `<path d="M9 66 C9 51 19 45.5 32 45.5 C45 45.5 55 51 55 66Z" fill="${L.shirt}"/>`;
  const shirtx = tall ? L.shirtxTall || L.shirtx || '' : L.shirtx || '';
  return `<svg viewBox="${vb}" aria-hidden="true">${bg}${body}${L.back || ''}<rect x="28" y="37" width="8" height="10" rx="2" fill="${L.skin}"/>${shirtx}<circle cx="19" cy="29.5" r="2.7" fill="${L.skin}"/><circle cx="45" cy="29.5" r="2.7" fill="${L.skin}"/><ellipse cx="32" cy="28.5" rx="13" ry="14" fill="${L.skin}"/>${L.front || ''}${blush}<path d="${brows}" fill="none" stroke="${L.browC || HAIR}" stroke-width="1.6" stroke-linecap="round"/>${eyes}${L.extra || ''}${mouth}</svg>`;
}

// SWEET has a face of her own: a pink bin with a leafy lid
const SWEET_EYES = { calm: 'o', happy: 'u', worried: 'o', shock: 'O' };
const sweetFace = (mood) => {
  const e = SWEET_EYES[mood] ?? 'o',
    eye = (x) =>
      e === 'u'
        ? `<path d="M${x - 4} 36 q4-5 8 0" fill="none" stroke="#3A1420" stroke-width="2.4" stroke-linecap="round"/>`
        : `<ellipse cx="${x}" cy="35" rx="${e === 'O' ? 4.2 : 3.6}" ry="${e === 'O' ? 5.2 : 4.6}" fill="#3A1420"/><circle cx="${x + 1.3}" cy="33.2" r="1.4" fill="#fff"/>`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="#D9F2C4"/><path d="M32 13C29 7 23 6 18 7c3 5 8 7 14 6zM32 13c2-6 8-8 14-7-2 6-8 8-14 7z" fill="#5CB14C"/><path d="M32 18v-6" stroke="#2C8A45" stroke-width="2.4" stroke-linecap="round"/><path d="M14 24h36l-3 36H17z" fill="#FF8FB0"/><path d="M11 24c0-5 8-8 21-8s21 3 21 8z" fill="#3FAE5A"/><rect x="10" y="22.500" width="44" height="4.500" rx="2.200" fill="#2F8F4A"/><path d="M15.700 50h32.600l-.700 8H16.400z" fill="#D9F23C"/><circle cx="21" cy="41" r="3.400" fill="#FF4F86" opacity=".5"/><circle cx="43" cy="41" r="3.400" fill="#FF4F86" opacity=".5"/>${eye(26)}${eye(38)}<path d="${mood === 'worried' ? 'M28.500 44.500q3.500-3 7 0' : mood === 'shock' ? 'M30 43a2 2.500 0 1 0 4 0a2 2.500 0 1 0-4 0' : 'M27.500 42q4.500 4.600 9 0'}" fill="${mood === 'shock' ? '#8A1F42' : 'none'}" stroke="#8A1F42" stroke-width="2" stroke-linecap="round"/></svg>`;
};
// Bantay, for the first meeting of the committee
const asoFace = () =>
  '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="#FFE4B5"/><path d="M12 66C12 54 21 50 32 50s20 4 20 16z" fill="#B5713A"/><path d="M22 53c6 3 14 3 20 0" fill="none" stroke="#E23D4B" stroke-width="3.600" stroke-linecap="round"/><path d="M19 17C11 13 7 20 9 30c1 5 5 8 9 5zM45 17c8-4 12 3 10 13-1 5-5 8-9 5z" fill="#7A4626"/><ellipse cx="32" cy="30" rx="16.500" ry="16" fill="#B5713A"/><ellipse cx="32" cy="38" rx="9.500" ry="7.500" fill="#F0D9B5"/><path d="M28 33.500c1.500-1.500 6.500-1.500 8 0 .700 1.800-2 4-4 4s-4.700-2.200-4-4z" fill="#1D1517"/><path d="M32 37.500v3M27.500 41c2 2 4.500 1 4.500-.500 0 1.500 2.500 2.500 4.500.500" fill="none" stroke="#1D1517" stroke-width="1.500" stroke-linecap="round"/><path d="M30.200 42.500c0 4.500 3.800 4.500 3.800 0z" fill="#F0808A"/><circle cx="25" cy="27" r="2.500" fill="#1D1517"/><circle cx="39" cy="27" r="2.500" fill="#1D1517"/><circle cx="25.800" cy="26.200" r=".800" fill="#fff"/><circle cx="39.800" cy="26.200" r=".800" fill="#fff"/></svg>';
const YOU = { ate: 'youGirl', kuya: 'youBoy', kapitana: 'kapitana', kapitan: 'kapitan' },
  whose = (who, hero) => (who === 'you' ? (YOU[hero] ?? 'youGirl') : who);
export const portrait = (who, hero, mood = 'happy') =>
  who === 'sweet'
    ? sweetFace(mood)
    : who === 'bantay'
      ? asoFace()
      : face(LOOKS[whose(who, hero)] ?? LOOKS.tonton, mood);
export const plate = (who, hero) => (who === 'sweet' ? '#ffc4d6' : (LOOKS[whose(who, hero)] ?? { bg: '#ffe27a' }).bg);

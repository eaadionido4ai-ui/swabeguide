// A name spelled out: one tile for each letter, in the colors of the five kinds of waste, with its word beside it.
// It is used on the loading screen, which build.mjs fills in, and in the tour. The letters come from the [ ] in credits.js.
const KULAY = [
  ['#23883f', '#1d7a37'],
  ['#2470cc', '#1a57a8'],
  ['#0e7f78', '#0a5a55'],
  ['#30343f', '#171a21'],
  ['#d8301f', '#a11f14'],
];
export const titik = (long) =>
  `<div class="ttk" lang="en">${[...long.matchAll(/\[(.)\]([^[]*)/g)].map((m, i) => `<div style="--k:${KULAY[i][0]};--d:${KULAY[i][1]};--i:${i}"><i aria-hidden="true">${m[1]}</i><span><b>${m[1]}</b>${m[2].trim()}</span></div>`).join('')}</div>`;

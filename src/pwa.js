// The installable version of the game, the one on GitHub Pages. sw.js keeps a copy of the whole game on the device.
// This file starts it, and gives Settings two rows: how to install the game, and if it can already be played without internet.
// The copy of the game that is one single file is built with PWA = false, so none of this is in it.
export const installable = typeof PWA !== 'undefined' && PWA;

const agent = installable ? navigator.userAgent : '';
// an iPad says that it is a Mac, but a Mac has no touch screen
const APPLE = /iphone|ipad|ipod/i.test(agent) || (/macintosh/i.test(agent) && navigator.maxTouchPoints > 1);
// a link opened inside Messenger or another app cannot be installed from there
const INSIDE = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly/i.test(agent);
// browsers keep an offline copy only for an https address, or for a page served by this same computer
const canSave = installable && 'serviceWorker' in navigator && isSecureContext;

let offer = null, // the browser's own offer to install, kept for the button in Settings
  added = false, // installed just now, while the game is still open in the browser
  saved = false; // the whole game is on this device
const opened = installable && (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true); // from its icon on the home screen

// onChange: something in the two rows changed. onSaved: the first copy on this device is complete.
export function startPwa(onChange, onSaved) {
  if (!installable) return;
  addEventListener('beforeinstallprompt', (e) => {
    offer = e;
    onChange();
  });
  addEventListener('appinstalled', () => {
    offer = null;
    added = true;
    onChange();
  });
  if (!canSave) return;
  const first = !navigator.serviceWorker.controller;
  const look = async () => {
    const was = saved;
    saved = !!(await caches.match('./'));
    if (saved !== was) onChange();
    return saved;
  };
  const go = async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      await navigator.serviceWorker.ready; // only after every file is on the device
      if ((await look()) && first) onSaved();
      // Look for a newer version at every opening. The browser also does this by itself, but only once the page is idle, and a 3D game never is.
      if (!first) reg.update().catch(() => {});
      if (opened) navigator.storage?.persist?.().catch(() => {}); // ask the device not to clear the copy when it runs out of space
      let last = Date.now();
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) return;
        look().catch(() => {});
        if (Date.now() - last < 30 * 60 * 1000) return;
        last = Date.now(); // a phone can keep the game open for days, so look for a newer version when it comes back
        reg.update().catch(() => {});
      });
    } catch {
      /* a private window, or saving is blocked: the game still plays online */
    }
  };
  if (document.readyState === 'complete') go();
  else addEventListener('load', go, { once: true });
}

export async function install(onChange) {
  const e = offer;
  if (!e) return;
  offer = null; // the browser lets each offer be used only once
  try {
    await e.prompt();
    added = (await e.userChoice)?.outcome === 'accepted';
  } catch {
    /* the browser said no this time */
  }
  onChange();
}

const row = (name, note, end) => `<div class="opt"><span>${name}<small>${note}</small></span>${end}</div>`;
const how = () => {
  if (offer) return 'Magkakaroon ito ng icon sa home screen.';
  if (added) return 'Naka-install na. Buksan ito mula sa home screen.';
  if (INSIDE) return 'Buksan muna ang link na ito sa Chrome o Safari, tapos doon i-install.';
  if (APPLE) return 'Pindutin ang Share ng browser, tapos ang Add to Home Screen.';
  return 'Buksan ang menu ng browser, tapos piliin ang Install o Add to Home screen.';
};
export function pwaRows() {
  if (!installable) return '';
  const button = offer ? '<button class="btn y" data-a="install">I-install</button>' : '';
  const ready = saved
    ? 'Naka-save na ang buong laro sa device na ito.'
    : 'Sine-save pa ang laro. Huwag munang patayin ang internet.';
  return (
    (opened ? '' : row('I-install ang laro', how(), button)) +
    (canSave ? row('Laruin kahit walang internet', ready, saved ? '<span class="st ok">Ready na</span>' : '') : '')
  );
}

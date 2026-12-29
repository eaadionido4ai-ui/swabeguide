# SWABE Guide

**Solid Waste Management Actions for a Better Environment**

An interactive story game in Taglish about ecological solid waste management at home, in school and in the barangay.

**Play it online:** https://eaadionido4ai-ui.github.io/swabeguide/

![A family beside their overflowing trash can, with SWEET, the mascot](screenshots/share.jpg)

- **Three stories.** The player decides what to do, and each story has four endings: Ang Umaapaw na Basurahan (at home), Ang Baradong Kanal (in school) and Ang Tambak sa Kanto, where the player is Kap.
- **Hiwa-Hiwalay!** A sorting game with four levels: Easy, Medium, Tamang Hawak and 60 Seconds.
- **Gabay sa Basura.** How to handle and throw away 42 kinds of waste, with the rules in RA 9003.

It gets its own icon on the home screen, opens without the browser bar, and plays without internet after the first visit. The background music, Tugtog Basura, can be changed to Tara, SWEETizens! or turned off in **Settings**.

## Install it on a phone

Open the address above once with internet. In the game, **Settings** says **Ready na** when the whole game is saved on the device.

- **Android, in Chrome:** open **Settings** in the game and tap **I-install**, or open the browser menu and choose **Install** or **Add to Home screen**.
- **iPhone and iPad, in Safari:** tap **Share**, then **Add to Home Screen**.
- **Computer, in Chrome or Edge:** use the install icon in the address bar.

A link that was opened inside Messenger or another app has to be opened in Chrome or Safari first.

## Put it online

This repository holds the files as they are. To serve them with GitHub Pages, open **Settings**, then **Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save. Any other web host with https works the same way.

## Updates

To update the game, change the files in `stories/` or `src/`, run `npm run build`, and commit `index.html`, `sw.js` and `manifest.webmanifest` together with your change.

An installed copy checks for a new version when it is opened with internet, saves it in the background, and shows it the next time it is opened. It knows about the new version because the build gives `sw.js` a new fingerprint. A copy is saved only when every file matches its fingerprint, so never upload a changed `index.html` without its `sw.js`. Files that did not change, such as the songs, are not downloaded again.

## Privacy

No account is needed, and nothing is sent anywhere. The player's name, age range, notebook, scores and endings stay on the device. The button **Burahin ang lahat sa device na ito**, in Tungkol dito, erases them.

The game has no server and no database. It is static files only, and `index.html` carries a Content Security Policy (`connect-src 'self'`) that makes the browser refuse any request to another site. The game asks its own site for two files, the songs in `music/`, and it sends nothing with that request. Progress is one `localStorage` entry, `swabe:v1`. The offline copy holds only the game's own files.

On iPhone and iPad, the copy on the home screen keeps its own progress, separate from Safari's.

## Work on the code

You need Node.js 20 or newer.

```
npm ci            install the tools and three.js
npm run build     make index.html, sw.js and manifest.webmanifest
npm run check     check that those three match the source
npm test          check the stories, the typed answers, the save file and the install files
npm run lint      look for mistakes
npm run format    tidy the code
```

To try a build, serve the folder, for example with `npx serve`, and open the address it shows.

| Folder | What it holds |
| --- | --- |
| `stories/` | Only the words of the three stories: lines, choices, tips and endings |
| `src/film-*.js` | The acting and the camera for the same lines, in the same order |
| `src/items.js`, `sort.js`, `laro.js` | The 42 waste items, sorting, and the levels of Hiwa-Hiwalay |
| `src/guide.js` | The words and pages of Gabay sa Basura |
| `src/credits.js` | The name, version, notice, credits, reviews and sources |
| `src/main.js`, `ui.js`, `tour.js` | The flow of the game, the screens and the app tour |
| `src/pwa.js`, `sw.template.js` | Installing, and the copy for playing without internet |
| `src/music.js`, `music/` | The two songs, and when each one plays |
| `src/own.js`, `rules.js`, `save.js` | Typed answers, scoring, and what the game remembers |
| other files in `src/` | The 3D stage, the people, the places, the things and the sounds |
| `assets/`, `fonts/` | The small pictures of the waste items, and the fonts |
| `tools/`, `test/` | The build and the tests |
| `icons/`, `screenshots/` | The app icons, and the pictures for the install screen and for shared links |

## Credits

**Lead developer:** Edward Andrew A. Dionido, Science Research Specialist II, UPRI. Conceptualized and developed with AI assistance.

**Code and Data Security Review:** Yoshilyn Fujitani, Graduate Student, Mariano Marcos State University; Jomar Lazaro, Mariano Marcos State University.

**Content Review:** Anisah Romoros, Solid Waste Enforcers and Educators Team, Environmental Monitoring Officer (SWEET-EnMO), DENR PEMU Cavite; Flordeliz Agra, Senior Science Research Specialist, UPRI; Franklin Joshua Gali, Science Research Specialist II, UPRI; Jerzyne Anne Corpuz, Junior Project Officer, UPRI.

**Collaborators:** Edsel Paredes, MENRO, LGU Magallanes, Cavite; Alona Yap, MENRO, LGU Indang, Cavite; Leah Jean Andag, Acting MENRO, LGU General Emilio Aguinaldo, Cavite; Antonete A. Digno, OIC MENRO, LGU Naic, Cavite.

**Disclaimer:** The people, school and barangay in the stories are made up. SWEET is named after the DENR's Solid Waste Enforcers and Educators Team, but she is not an official DENR mascot. The barangay story is based on "Idol Ko Si Kap", an IEC material of NSWMC and DENR-EMB, but the game itself is not official material. The sources of the advice are listed in the game, in Tungkol dito.

The background music, "Tugtog Basura" and "Tara, SWEETizens!", was made for this game with AI assistance. It uses recordings of instruments from [VCSL](https://github.com/sgossner/VCSL) and [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios (CC0, public domain) and [GeneralUser GS](https://github.com/mrbumpy409/GeneralUser-GS) by S. Christian Collins (free for any music). The game also uses [three.js](https://threejs.org) (MIT License) and the fonts Bowlby One and Playpen Sans (SIL Open Font License, in `fonts/`).

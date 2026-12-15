'use strict';
/* Pocket NES player — JSNES (Apache-2.0) bundled in vendor/. No external
   requests. Nothing is persisted by the intro or background code. */

/* ---------- era background + room-entry intro ----------
   Same pattern as the Pocket Retro NES room: phones get the dedicated
   portrait art, wider screens the landscape homage heroes — never
   both. Decode-before-swap: the visible background only changes once
   the new art has actually loaded, so a slow or failed animated WebP
   never leaves a broken-image icon or a solid page. The fast static
   frame paints first, then the animated art swaps in when decoded;
   if the animated file fails, the static frame stays. Reduced motion
   keeps the static frame and never sees the intro. */
var bgImg = document.getElementById('bgImg');
var introImg = document.getElementById('introImg');
var roomIntro = document.getElementById('roomIntro');
var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
var phoneScreen = window.matchMedia('(max-width: 640px)');
/* Versioned asset URL: a stale/partial cached copy of the animated
   art on a phone must not stick — bump with the app.js cache-bust. */
var BG_V = '?v=15';
function bgUrl(key) { return 'assets/' + key + '.webp' + BG_V; }
var bgKey = null, bgToken = 0;
var bgReady = Promise.resolve(false); /* resolves on first art paint */
function loadBg(key) {
  return new Promise(function (resolve) {
    var im = new Image();
    im.onload = function () {
      (im.decode ? im.decode().catch(function () {}) : Promise.resolve())
        .then(function () { resolve(true); });
    };
    im.onerror = function () { resolve(false); };
    im.src = bgUrl(key);
  });
}
function applyBg(key) {
  bgImg.src = bgUrl(key);
  bgImg.classList.add('loaded');
  /* Fullscreen + intro carry the same artwork; same URL, so they
     reuse the already-loaded asset. */
  document.documentElement.style.setProperty(
    '--fs-bg', 'url("' + bgUrl(key) + '")');
  if (introImg) introImg.src = bgUrl(key);
}
function setBackground() {
  var anim = !reducedMotion.matches;
  var base = phoneScreen.matches ? 'nes-phone' : 'homage-heroes';
  var key = base + (anim ? '-anim' : '');
  if (bgKey === key) return bgReady;
  bgKey = key;
  var token = ++bgToken;
  bgReady = (async function () {
    if (anim) {
      /* Paint the fast static frame first so the intro never plays
         over a blank page on a cold cache, then swap the animated
         art in when it has decoded. */
      var animLoad = loadBg(key);
      if (await loadBg(base)) {
        if (token === bgToken) applyBg(base);
        animLoad.then(function (ok) {
          if (ok && token === bgToken) applyBg(key);
        });
        return true;
      }
      var ok = await animLoad;
      if (ok && token === bgToken) applyBg(key);
      return ok;
    }
    var okStatic = await loadBg(key);
    if (okStatic && token === bgToken) applyBg(key);
    return okStatic;
  })();
  return bgReady;
}

/* Entry intro: era art full-bleed, POCKET NES pops, INSERT COIN
   blinks, TV scales in ~0.68s, controls/shelf settle ~0.82s, done
   at 1.25s. Tap anywhere skips; reduced motion never sees it. Game
   boot is unaffected — the intro only plays on page entry. */
var introTimer = null, introDoneTimer = null, introSeq = 0;
function finishIntro() {
  introSeq++; /* cancel a pending intro still waiting on art */
  if (introTimer) { clearTimeout(introTimer); introTimer = null; }
  document.body.classList.remove('intro-playing');
  if (roomIntro.hidden) return;
  roomIntro.classList.remove('playing');
  roomIntro.classList.add('done');
  if (introDoneTimer) clearTimeout(introDoneTimer);
  introDoneTimer = setTimeout(function () {
    roomIntro.hidden = true;
    roomIntro.classList.remove('done');
  }, 170);
}
async function playIntro() {
  if (reducedMotion.matches) return;
  var seq = ++introSeq;
  /* The art is the intro: don't start the clock until the first
     frame has loaded/decoded (cap the wait at 1.2s so a slow
     network never holds the page hostage). On a cold cache the
     animated WebP can take longer than the whole 1.25s intro. */
  await Promise.race([
    bgReady,
    new Promise(function (r) { setTimeout(r, 1200); })
  ]);
  if (seq !== introSeq || reducedMotion.matches) return;
  if (introDoneTimer) { clearTimeout(introDoneTimer); introDoneTimer = null; }
  roomIntro.hidden = false;
  roomIntro.classList.remove('done', 'playing');
  void roomIntro.offsetWidth; /* restart the CSS animation */
  document.body.classList.add('intro-playing');
  roomIntro.classList.add('playing');
  if (introTimer) clearTimeout(introTimer);
  introTimer = setTimeout(finishIntro, 1250);
}
roomIntro.addEventListener('pointerdown', function (e) {
  e.preventDefault();
  finishIntro();
});
[reducedMotion, phoneScreen].forEach(function (mq) {
  if (mq.addEventListener) {
    mq.addEventListener('change', function () {
      if (reducedMotion.matches) finishIntro();
      bgKey = null;
      setBackground();
    });
  }
});
setBackground();
playIntro();

/* Shelf data, sorted honestly into tabs (2026-12-15):
   tab:'free'    type:'play' ROMs hosted here under a license/terms that
                 allow redistribution — they run in-page, free.
   tab:'buy'     paid games sold by their makers as .nes downloads; the
                 card links to the maker's own store page with the price
                 checked 2026-12-15 (sales happen — the store page wins).
   tab:'freerow' free / name-your-price maker downloads that can't be
                 re-hosted here; shown in a labelled row inside the BUY
                 tab and never counted as paid picks. */
var GAMES = [
  { tab:'free', type:'play', title:'Super Tilt Bro', img:'assets/previews/super-tilt-bro.png', alt:'Super Tilt Bro gameplay screenshot — two fighters on a floating stage', rom:'roms/super-tilt-bro.nes', color:'#1e90ff',
    meta:'Versus platform fighter · 1–2P · by sgadrat',
    url:'https://sgadrat.itch.io/super-tilt-bro',
    credit:'by Sylvain Gadrat (sgadrat) and contributors. WTFPL — the author explicitly permits redistribution; this is the no-network UNROM build compiled from the official source so it runs in this emulator.' },
  { tab:'free', type:'play', title:'Lan Master', img:'assets/previews/lan-master.png', alt:'Lan Master gameplay screenshot — a grid of network tiles to connect', rom:'roms/lan-master.nes', color:'#ffa502',
    meta:'NetWalk-style puzzler · 1P · by Shiru',
    url:'https://shiru.untergrund.net/software.shtml',
    credit:'by Shiru (2011). Released into the public domain, per its manual. ROM from the maker’s own site.' },
  { tab:'free', type:'play', title:'Zooming Secretary', img:'assets/previews/zooming-secretary.png', alt:'Zooming Secretary gameplay screenshot — office platforms and ladders', rom:'roms/zooming-secretary.nes', color:'#ff6b81',
    meta:'Game & Watch-style arcade · 1P · Shiru + PinWizz',
    url:'https://shiru.untergrund.net/software.shtml',
    credit:'by Shiru (code/sound) and Alexei “PinWizz” Bespalko (graphics), 2011. Creative Commons Attribution (CC BY), per its manual. ROM from the maker’s own site.' },
  { tab:'free', type:'play', title:'Lawn Mower', img:'assets/previews/lawn-mower.png', alt:'Lawn Mower gameplay screenshot — a mower cutting a green lawn', rom:'roms/lawn-mower.nes', color:'#2ed573',
    meta:'Mow-the-lawn arcade · 1P · by Shiru',
    url:'https://shiru.untergrund.net/software.shtml',
    credit:'by Shiru (2011). Released into the public domain, per its manual. ROM from the maker’s own site.' },
  { tab:'free', type:'play', title:'Chase', img:'assets/previews/chase.png', alt:'Chase gameplay screenshot — a maze of blocks and gems', rom:'roms/chase.nes', color:'#eccc68',
    meta:'Maze chase · 1P · by Shiru',
    url:'https://shiru.untergrund.net/software.shtml',
    credit:'by Shiru (2012), public domain. ROM from the maker’s own site.' },
  { tab:'free', type:'play', title:'Concentration Room', img:'assets/previews/concentration-room.png', alt:'Concentration Room gameplay screenshot — a ring of face-down cards', rom:'roms/concentration-room.nes', color:'#7bed9f',
    meta:'Card-matching · 1–2P / vs CPU · Damian Yerrick',
    url:'https://github.com/pinobatch/croom-nes',
    credit:'by Damian Yerrick (2010). GPL-3.0-or-later with the author’s special exception permitting distribution of exact iNES copies without source; source is on GitHub. ROM is the author’s own release build.' },

  { tab:'buy', type:'link', title:'Micro Mages', price:'$9.99', img:'assets/previews/micro-mages.webp', alt:'Original pixel-art illustration of four tiny wizards in a castle (not a screenshot)', color:'#ff6b81',
    meta:'Co-op platformer · 1–4P · Morphcat — mapper 0, plays here',
    url:'https://morphcatgames.itch.io/micromages',
    credit:'by Morphcat Games. A paid game (no free demo), so it is not hosted here — buy it from the maker and drop the .nes in above; mapper 0, it plays here.' },
  { tab:'buy', type:'link', title:'Alwa’s Awakening: The 8-Bit Edition', price:'$9.99', img:'assets/previews/alwas-awakening.webp', alt:'Alwa’s Awakening: The 8-Bit Edition cover art from the maker’s store page', color:'#a55eea',
    meta:'Metroidvania platformer · Elden Pixels — buy this 8-Bit Edition (mapper 2), not the PC version',
    url:'https://eldenpixels.itch.io/alwas-awakening-the-8-bit-edition',
    credit:'by Elden Pixels (NES port by Brad Smith). Paid NES remake with battery save; not hosted here — buy the 8-Bit Edition from the maker (the PC version of the same name has no ROM) and drop the .nes in above.' },
  { tab:'buy', type:'link', title:'Project Blue', price:'$10.00', img:'assets/previews/project-blue.webp', alt:'Project Blue cover art from the maker’s store page', color:'#45aaf2',
    meta:'Action platformer · toggleswitch — English + Japanese ROMs included',
    url:'https://toggleswitch.itch.io/projectblue',
    credit:'by toggleswitch with FrankenGraphics. Paid download with English and Japanese ROMs; not hosted here — buy it from the maker and drop the .nes in above.' },
  { tab:'buy', type:'link', title:'Witch n’ Wiz', price:'$9.99', img:'assets/previews/witch-n-wiz.webp', alt:'Witch n’ Wiz cover art from the maker’s store page', color:'#8854d0',
    meta:'Puzzle adventure · Matt Hughson',
    url:'https://mhughson.itch.io/witch-n-wiz',
    credit:'by Matt Hughson. Paid download; not hosted here — buy it from the maker and drop the .nes in above.' },
  { tab:'buy', type:'link', title:'Lizard', price:'$10.00', img:'assets/previews/lizard.webp', alt:'Lizard cartridge label art from the maker’s store page', color:'#2ed573',
    meta:'Action-adventure platformer · Brad Smith — ROM + Steam key',
    url:'https://rainwarrior.itch.io/lizard',
    credit:'by Brad Smith (rainwarrior). Paid download including the ROM and a Steam key; not hosted here — buy it from the maker and drop the .nes in above.' },
  { tab:'buy', type:'link', title:'Battle Kid: Fortress of Peril', price:'$10.00', img:'assets/previews/battle-kid.webp', alt:'Battle Kid: Fortress of Peril cover art from the maker’s store page', color:'#20bf6b',
    meta:'Hardcore platformer · Sivak Games — ROM + manual PDF',
    url:'https://8bitlegit.itch.io/battle-kid-fortress-of-peril',
    credit:'by Sivak Games (sold via 8-Bit Legit). The 2010 homebrew hit; paid download with ROM and manual PDF, not hosted here — buy it from the maker and drop the .nes in above.' },
  { tab:'buy', type:'link', title:'Trophy', price:'$10.00', img:'assets/previews/trophy.webp', alt:'Trophy cover art from the maker’s store page', color:'#f7b731',
    meta:'Mega Man-style action, 9 levels · Gradual Games — MMC3, plays here',
    url:'https://6502collective.itch.io/trophy',
    credit:'by Gradual Games (sold via 6502 Collective). Paid .nes download (MMC3 / mapper 4); not hosted here — buy it from the maker and drop the .nes in above.' },
  { tab:'buy', type:'link', title:'Twin Dragons', price:'$9.00', img:'assets/previews/twin-dragons.webp', alt:'Twin Dragons cover art from the maker’s store page', color:'#fc5c65',
    meta:'Platformer with two switchable dragons · Broke Studio',
    url:'https://broke-studio.itch.io/twin-dragons',
    credit:'by Broke Studio. Paid download; not hosted here — buy it from the maker and drop the .nes in above.' },
  { tab:'buy', type:'link', title:'Orebody: Binder’s Tale', price:'$9.99', img:'assets/previews/orebody.webp', alt:'Orebody: Binder’s Tale cover art from the maker’s store page', color:'#4b7bec',
    meta:'Platform shooter · Orebody Inc. — unzip, then drop the .nes',
    url:'https://orebodyinc.itch.io/orebody-binders-tale',
    credit:'by Orebody Inc. Paid download (ROM inside a zip); not hosted here — buy it from the maker, unzip, and drop the .nes in above.' },
  { tab:'buy', type:'link', title:'Nebs ’n Debs', price:'$9.99', img:'assets/previews/nebs-n-debs.webp', alt:'Nebs ’n Debs cover art from the maker’s store page', color:'#fd79a8',
    meta:'Run-jump-dash platformer · Dullahan Software',
    url:'https://dullahan-software.itch.io/nebs-n-debs',
    credit:'by Dullahan Software. Paid download; not hosted here — buy it from the maker and drop the .nes in above.' },
  { tab:'buy', type:'link', title:'Eyra, the Crow Maiden', price:'$10.00', img:'assets/previews/eyra.webp', alt:'Eyra, the Crow Maiden box art from the maker’s store page', color:'#eccc68',
    meta:'Sword-and-sorcery action platformer · Second Dimension — pick the NES Digital Package',
    url:'https://www.second-dimension.com/store/eyra-the-crow-maiden',
    credit:'by Second Dimension. Paid download — choose the “NES, Digital Package” option on the maker’s store; not hosted here, drop the .nes in above.' },
  { tab:'buy', type:'link', title:'NEScape!', price:'$10.00', img:'assets/previews/nescape.webp', alt:'NEScape! gameplay screenshot from the maker’s store page', color:'#7bed9f',
    meta:'Escape-room adventure · KHAN Games — optional mouse control won’t work here, pad/keyboard does',
    url:'https://khangames.itch.io/nescape',
    credit:'by KHAN Games. Paid download including PC builds; not hosted here — buy it from the maker and drop the .nes in above. Its optional mouse support does not work in this player; pad and keyboard do.' },
  { tab:'buy', type:'link', title:'Flea!', price:'$8.00', img:'assets/previews/flea.webp', alt:'Flea! cover art from the maker’s store page', color:'#ffa502',
    meta:'Hardcore retro platformer · Lowtek Games — drop the mapper-2 .nes (not mapper 30)',
    url:'https://lowtekgames.itch.io/fleanes',
    credit:'by Lowtek Games. Paid download shipping mapper-30 and mapper-2 builds; not hosted here — buy it from the maker and drop the mapper-2 .nes in above (mapper 30 does not run in this emulator).' },
  { tab:'buy', type:'link', title:'Doodle World', price:'$10.00', img:'assets/previews/doodle-world.webp', alt:'Doodle World cover art from the maker’s store page', color:'#d1d8e0',
    meta:'By Nate Peters — drop the mapper-2 .nes (not mapper 30)',
    url:'https://natepeters.itch.io/doodle-world',
    credit:'by Nate Peters. Paid download shipping mapper-30 and mapper-2 builds; not hosted here — buy it from the maker and drop the mapper-2 .nes in above (mapper 30 does not run in this emulator).' },

  { tab:'freerow', type:'link', title:'Blade Buster', price:'FREE', img:'assets/previews/blade-buster.webp', alt:'Original pixel-art illustration evoking a vertical shoot-em-up boss fight (not a screenshot)', color:'#ff4757',
    meta:'Shoot-’em-up · 1P · High Level Challenge — free from the maker, then drop it in',
    url:'http://hlc6502.web.fc2.com/Bbuster.htm',
    credit:'by High Level Challenge. Free download from the maker; no redistribution license is stated, so it is not hosted here — get it there and drop the .nes in above.' },
  { tab:'freerow', type:'link', title:'Alter Ego', price:'FREE', img:'assets/previews/alter-ego.webp', alt:'Original pixel-art illustration of a hero facing his mirror phantom (not a screenshot)', color:'#ffa502',
    meta:'Puzzle platformer · 1P · Shiru / Denis Grachev — free from the maker, then drop it in',
    url:'https://shiru.untergrund.net/software.shtml',
    credit:'NES version by Shiru, original design by Denis Grachev, music by Kulor. Freeware, but no exact license was negotiated, so it is not hosted here — get it from the maker and drop the .nes in above.' },
  { tab:'freerow', type:'link', title:'Böbl', price:'NAME YOUR PRICE', img:'assets/previews/bobl.webp', alt:'Original pixel-art illustration of a frog in a bubble underwater (not a screenshot)', color:'#2ed573',
    meta:'Bubble platformer · 1P · Morphcat — free from the maker (mapper 69: needs a desktop emulator)',
    url:'https://morphcatgames.itch.io/bobl',
    credit:'by Morphcat Games. Free (name-your-price) from the maker, with no redistribution grant, so it is not hosted here. It also needs the FME-7 mapper (69), which this browser emulator does not support — play it in Mesen or FCEUX.' },
  { tab:'freerow', type:'link', title:'Spacegulls', price:'NAME YOUR PRICE', img:'assets/previews/spacegulls.webp', alt:'Original pixel-art illustration of seagulls in space helmets (not a screenshot)', color:'#eccc68',
    meta:'Arcade action · 1–2P · Morphcat — free from the maker, then drop it in',
    url:'https://morphcatgames.itch.io/spacegulls',
    credit:'by Morphcat Games. Free (name-your-price) from the maker, with no redistribution grant, so it is not hosted here — get it there and drop the .nes in above; it will play here.' },
];

var SUPPORTED_MAPPERS = [0,1,2,3,4,5,7,9,11,34,38,66,71,79,94,118,119,140,180,240,241]; /* JSNES 3.1.0 */
var SCREEN_W = 256, SCREEN_H = 240;

var canvas = document.getElementById('canvas');
var ctx = canvas.getContext('2d');
var imageData = ctx.createImageData(SCREEN_W, SCREEN_H);
var buf = new ArrayBuffer(imageData.data.length);
var buf8 = new Uint8ClampedArray(buf);
var buf32 = new Uint32Array(buf);

var splash = document.getElementById('splash');
var gameNameEl = document.getElementById('gameName');
var pressEl = document.getElementById('pressStart');
var statusEl = document.getElementById('status');
var led = document.getElementById('led');
var btnPause = document.getElementById('btnPause');
var btnReset = document.getElementById('btnReset');
var btnMute = document.getElementById('btnMute');
var btnSave = document.getElementById('btnSave');
var btnLoad = document.getElementById('btnLoad');

function setStatus(msg, isError) {
  statusEl.textContent = msg;
  statusEl.className = 'status' + (isError ? ' error' : '');
}

/* ---------- audio ---------- */
var audioCtx = null, audioNode = null, muted = false;
var AUDIO_CAP = 16384;
var audioL = new Float32Array(AUDIO_CAP), audioR = new Float32Array(AUDIO_CAP);
var audioRead = 0, audioWrite = 0;
function audioPush(l, r) {
  var next = (audioWrite + 1) % AUDIO_CAP;
  if (next === audioRead) return; /* full: drop */
  audioL[audioWrite] = l; audioR[audioWrite] = r; audioWrite = next;
}
function ensureAudio() {
  if (audioCtx) { if (audioCtx.state === 'suspended') audioCtx.resume(); return; }
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { audioCtx = new AC({ sampleRate: 48000 }); }
  catch (e) { audioCtx = new AC(); }
  audioNode = audioCtx.createScriptProcessor(1024, 0, 2);
  audioNode.onaudioprocess = function (e) {
    var outL = e.outputBuffer.getChannelData(0);
    var outR = e.outputBuffer.getChannelData(1);
    for (var i = 0; i < outL.length; i++) {
      if (muted || audioRead === audioWrite) { outL[i] = 0; outR[i] = 0; }
      else {
        outL[i] = audioL[audioRead]; outR[i] = audioR[audioRead];
        audioRead = (audioRead + 1) % AUDIO_CAP;
      }
    }
  };
  audioNode.connect(audioCtx.destination);
}

/* ---------- emulator ---------- */
var nes = null, rafId = null, running = false, paused = false;
var currentTitle = null, currentRomString = null, savedState = null;

function makeNes() {
  return new jsnes.NES({
    sampleRate: audioCtx ? audioCtx.sampleRate : 48000,
    onFrame: function (frameBuffer) {
      for (var i = 0; i < SCREEN_W * SCREEN_H; i++) {
        buf32[i] = 0xff000000 | frameBuffer[i];
      }
      imageData.data.set(buf8);
      ctx.putImageData(imageData, 0, 0);
    },
    onAudioSample: function (l, r) { audioPush(l, r); }
  });
}

var lastFrameTime = 0, frameAcc = 0;
var FRAME_MS = 1000 / 60.0988; /* NTSC NES refresh */
function frameLoop(now) {
  if (!running) return;
  rafId = requestAnimationFrame(frameLoop);
  if (paused || !nes) { lastFrameTime = now; frameAcc = 0; return; }
  if (!lastFrameTime) lastFrameTime = now;
  frameAcc += now - lastFrameTime;
  lastFrameTime = now;
  var steps = Math.floor(frameAcc / FRAME_MS);
  if (steps > 3) steps = 3; /* avoid spiral after tab switch */
  frameAcc -= steps * FRAME_MS;
  if (frameAcc > FRAME_MS) frameAcc = 0;
  try {
    for (var i = 0; i < steps; i++) nes.frame();
  } catch (e) {
    stopWithError('The emulator hit a snag running this cartridge: ' + e.message);
  }
}

function stopWithError(msg) {
  running = false; paused = false;
  if (rafId) cancelAnimationFrame(rafId);
  led.className = 'led';
  setStatus(msg, true);
  splash.hidden = false;
  pressEl.textContent = 'PICK ANOTHER CARTRIDGE';
  updateButtons();
}

function updateButtons() {
  var active = !!currentRomString;
  btnPause.disabled = !active;
  btnReset.disabled = !active;
  btnMute.disabled = !active;
  btnSave.disabled = !active;
  btnLoad.disabled = !active || !savedState;
  btnPause.textContent = paused ? '▶ RESUME' : '❚❚ PAUSE';
  btnMute.textContent = muted ? '🔇 MUTED' : '🔊 SOUND';
  /* short labels for the compact fullscreen chrome row */
  btnPause.dataset.short = paused ? '▶' : '❚❚';
  btnMute.dataset.short = muted ? '🔇' : '🔊';
}

function parseHeader(bytes) {
  if (bytes.length < 16 || bytes[0] !== 0x4e || bytes[1] !== 0x45 ||
      bytes[2] !== 0x53 || bytes[3] !== 0x1a) return null;
  return { mapper: (bytes[6] >> 4) | (bytes[7] & 0xf0), prg: bytes[4], chr: bytes[5] };
}

function bytesToBinaryString(bytes) {
  var out = '', CHUNK = 0x8000;
  for (var i = 0; i < bytes.length; i += CHUNK) {
    out += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return out;
}

function loadRomBytes(bytes, title) {
  var header = parseHeader(bytes);
  if (!header) {
    setStatus('That file is not an NES cartridge — a valid .nes file starts with the iNES header. ' +
              'If it came in a .zip, unzip it first.', true);
    return false;
  }
  if (SUPPORTED_MAPPERS.indexOf(header.mapper) === -1) {
    var hint = header.mapper === 30
      ? 'If the download included a mapper-2 version, drop that file instead — it plays here. ' +
        'Otherwise try a desktop emulator like Mesen.'
      : 'Try it in a desktop emulator like Mesen instead.';
    setStatus('"' + title + '" uses mapper ' + header.mapper + ', which this browser emulator ' +
              'does not support yet — it would boot to a black screen, so I have not loaded it. ' +
              hint, true);
    return false;
  }
  ensureAudio();
  nes = makeNes();
  try {
    nes.loadROM(bytesToBinaryString(bytes));
  } catch (e) {
    setStatus('Could not load "' + title + '": ' + e.message, true);
    return false;
  }
  currentTitle = title;
  currentRomString = bytesToBinaryString(bytes);
  savedState = null;
  paused = false;
  splash.hidden = true;
  led.className = 'led on';
  if (!running) { running = true; rafId = requestAnimationFrame(frameLoop); }
  setStatus('Now playing: ' + title + '  ·  Arrows = D-pad, Z = B, X = A, Enter = Start.');
  updateButtons();
  return true;
}

function loadShelfGame(game, card) {
  setStatus('Loading ' + game.title + '…');
  fetch(game.rom)
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    })
    .then(function (ab) {
      if (loadRomBytes(new Uint8Array(ab), game.title)) {
        document.querySelectorAll('.card.active').forEach(function (c) { c.classList.remove('active'); });
        if (card) card.classList.add('active');
        document.getElementById('screen').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    })
    .catch(function (e) { setStatus('Could not fetch ' + game.title + ' (' + e.message + ').', true); });
}

/* ---------- shelf tabs + cards + credits ---------- */
/* PLAY FREE is the default tab. BUY & DROP IN holds the paid maker
   picks (counted on the tab) plus a clearly labelled free /
   name-your-price row that is never counted as paid. Tab choice is
   not stored — every visit starts on PLAY FREE. */
var shelfFree = document.getElementById('shelfFree');
var shelfBuy = document.getElementById('shelfBuy');
var shelfFreeRow = document.getElementById('shelfFreeRow');
var creditList = document.getElementById('creditList');
var counts = { free: 0, buy: 0 };
GAMES.forEach(function (g) {
  if (counts.hasOwnProperty(g.tab)) counts[g.tab]++;
  var card;
  if (g.type === 'play') {
    card = document.createElement('button');
    card.type = 'button';
    card.addEventListener('click', function () { loadShelfGame(g, card); });
  } else {
    card = document.createElement('a');
    card.href = g.url; card.target = '_blank'; card.rel = 'noopener';
  }
  card.className = 'card';
  card.style.setProperty('--c', g.color);
  card.innerHTML =
    '<img class="card-img" alt="" loading="lazy" width="256" height="192">' +
    '<span class="card-title"></span>' +
    '<span class="card-meta"></span>' +
    (g.price ? '<span class="price-chip"></span>' : '') +
    '<span class="badge' + (g.type === 'play' ? '' : ' link') + '">' +
      (g.type === 'play' ? '▶ PLAY' : 'GET IT ↗') + '</span>';
  var img = card.querySelector('.card-img');
  img.src = g.img; img.alt = g.alt;
  card.querySelector('.card-title').textContent = g.title;
  card.querySelector('.card-meta').textContent = g.meta;
  if (g.price) card.querySelector('.price-chip').textContent = g.price;
  (g.tab === 'free' ? shelfFree : g.tab === 'buy' ? shelfBuy : shelfFreeRow).appendChild(card);

  var li = document.createElement('li');
  var b = document.createElement('b'); b.textContent = g.title;
  li.appendChild(b);
  li.appendChild(document.createTextNode(' — ' + g.credit + ' '));
  var a = document.createElement('a');
  a.href = g.url; a.target = '_blank'; a.rel = 'noopener';
  a.textContent = g.type === 'play' ? 'Maker’s page ↗' : 'Get it from the maker ↗';
  li.appendChild(a);
  creditList.appendChild(li);
});

var SHELF_SUBS = {
  free: 'These run right here in your browser — tap a card and play. Nothing to download.',
  buy: 'Top picks from their makers — buy the .nes there, then drop it in above and it plays here. ' +
       'Prices checked December 2026; sales happen, the store page wins. If a download offers a ' +
       'choice of mappers, pick mapper 2 — mapper 30 and 69 don’t run in this emulator.'
};
var shelfTabs = [
  { tab: document.getElementById('tabFree'), panel: document.getElementById('panelFree'), key: 'free' },
  { tab: document.getElementById('tabBuy'), panel: document.getElementById('panelBuy'), key: 'buy' }
];
var shelfSub = document.getElementById('shelfSub');
document.getElementById('countFree').textContent = counts.free;
document.getElementById('countBuy').textContent = counts.buy;
function selectShelfTab(index, focus) {
  shelfTabs.forEach(function (t, i) {
    var on = i === index;
    t.tab.setAttribute('aria-selected', on ? 'true' : 'false');
    t.tab.tabIndex = on ? 0 : -1;
    t.panel.hidden = !on;
    if (on) shelfSub.textContent = SHELF_SUBS[t.key];
  });
  if (focus) shelfTabs[index].tab.focus();
}
shelfTabs.forEach(function (t, i) {
  t.tab.addEventListener('click', function () { selectShelfTab(i, false); });
  t.tab.addEventListener('keydown', function (e) {
    var n = shelfTabs.length, next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i + n - 1) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next !== null) { e.preventDefault(); selectShelfTab(next, true); }
  });
});
selectShelfTab(0, false);

/* ---------- drop your own ---------- */
var drop = document.getElementById('drop');
var fileInput = document.getElementById('file');
function handleFile(file) {
  if (!file) return;
  if (!/\.nes$/i.test(file.name)) {
    setStatus('"' + file.name + '" does not look like a .nes cartridge. ' +
              'Drop the raw .nes file (unzip it first if needed).', true);
    return;
  }
  file.arrayBuffer().then(function (ab) {
    var title = file.name.replace(/\.nes$/i, '');
    if (loadRomBytes(new Uint8Array(ab), title)) {
      document.querySelectorAll('.card.active').forEach(function (c) { c.classList.remove('active'); });
      document.getElementById('screen').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }).catch(function () { setStatus('Could not read that file.', true); });
}
drop.addEventListener('click', function () { fileInput.click(); });
drop.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
});
fileInput.addEventListener('change', function () { handleFile(fileInput.files[0]); fileInput.value = ''; });
['dragenter', 'dragover'].forEach(function (ev) {
  document.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
});
['dragleave', 'drop'].forEach(function (ev) {
  document.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); });
});
document.addEventListener('drop', function (e) {
  if (e.dataTransfer && e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
});

/* ---------- controls ---------- */
var KEYMAP = {
  ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT',
  KeyZ: 'B', KeyX: 'A', Enter: 'START', ShiftLeft: 'SELECT', ShiftRight: 'SELECT'
};
function press(btn, down, player) {
  if (!nes || !running) return;
  var code = jsnes.Controller['BUTTON_' + btn];
  if (code === undefined) return;
  if (down) nes.buttonDown(player || 1, code); else nes.buttonUp(player || 1, code);
}
var KEYMAP2 = {
  KeyW: 'UP', KeyS: 'DOWN', KeyA: 'LEFT', KeyD: 'RIGHT', KeyF: 'B', KeyG: 'A'
};
document.addEventListener('keydown', function (e) {
  if (e.code === 'KeyP') { togglePause(); return; }
  var btn = KEYMAP[e.code];
  if (btn) { e.preventDefault(); if (!e.repeat) press(btn, true, 1); return; }
  var btn2 = KEYMAP2[e.code];
  if (!btn2) return;
  e.preventDefault();
  if (!e.repeat) press(btn2, true, 2);
});
document.addEventListener('keyup', function (e) {
  var btn = KEYMAP[e.code];
  if (btn) { e.preventDefault(); press(btn, false, 1); return; }
  var btn2 = KEYMAP2[e.code];
  if (!btn2) return;
  e.preventDefault();
  press(btn2, false, 2);
});
/* Touch pad. The D-pad keeps the original 3x3 button grid, except the
   four cardinal buttons stretch inward as pentagons meeting at the
   center point — full-size buttons, no dead center square — so the
   thumb slides between directions without lifting. 4-way is the
   default; the D-PAD toggle switches to 8-way, where the corner
   buttons send both directions from one touch (diagonal aim in
   run-and-gun games). The choice is the only thing this page stores,
   and only once the visitor toggles it. */
var dpadEl = document.getElementById('dpad');
var dpadToggle = document.getElementById('dpadToggle');
var dpad8 = false;
try { dpad8 = localStorage.getItem('pocket-nes-dpad') === '8'; } catch (e) {}
var dpadPointers = new Map(); /* pointerId -> {btn, x, y} on the pad */
function applyDpadMode() {
  dpadEl.classList.toggle('dpad8', dpad8);
  dpadToggle.textContent = dpad8 ? 'D-PAD 8-WAY' : 'D-PAD 4-WAY';
  dpadToggle.setAttribute('aria-pressed', dpad8 ? 'true' : 'false');
}
dpadToggle.addEventListener('click', function () {
  dpad8 = !dpad8;
  try { localStorage.setItem('pocket-nes-dpad', dpad8 ? '8' : '4'); } catch (e) {}
  applyDpadMode();
  /* A thumb already on the pad re-reads its zone in the new mode. */
  dpadPointers.forEach(function (p, id) { dpadUpdate(id, p.x, p.y); });
  dpadToggle.blur();
});
applyDpadMode();
/* Held-direction refcounts: a corner and its cardinal can overlap
   (two thumbs), so a direction releases only when every holder lets go. */
var touchHeld = {};
function touchSet(btn, down) {
  btn.split('+').forEach(function (part) {
    var n = (touchHeld[part] || 0) + (down ? 1 : -1);
    if (n < 0) n = 0;
    touchHeld[part] = n;
    if (down && n === 1) press(part, true);
    if (!down && n === 0) press(part, false);
    var el = dpadEl.querySelector('[data-btn="' + part + '"]');
    if (el) el.classList.toggle('pressed', n > 0);
  });
}
/* Button zone for a point on the pad, hit-tested against the same
   polygons the CSS clip-paths draw (normalized 0..1 coordinates):
   corner squares are the diagonals (8-way only; inactive in 4-way,
   as in the original grid), each cardinal is its outer cell plus a
   triangular point reaching the exact center, so the four cardinals
   tile the middle cell with no dead zone. Returns e.g. 'UP' or
   'UP+RIGHT', or null off the pad / on an inactive corner. */
var DPAD_ZONES = [
  ['UP+LEFT',    [[0,0],[1/3,0],[1/3,1/3],[0,1/3]]],
  ['UP+RIGHT',   [[2/3,0],[1,0],[1,1/3],[2/3,1/3]]],
  ['DOWN+LEFT',  [[0,2/3],[1/3,2/3],[1/3,1],[0,1]]],
  ['DOWN+RIGHT', [[2/3,2/3],[1,2/3],[1,1],[2/3,1]]],
  ['UP',    [[1/3,0],[2/3,0],[2/3,1/3],[1/2,1/2],[1/3,1/3]]],
  ['DOWN',  [[1/3,1],[2/3,1],[2/3,2/3],[1/2,1/2],[1/3,2/3]]],
  ['LEFT',  [[0,1/3],[1/3,1/3],[1/2,1/2],[1/3,2/3],[0,2/3]]],
  ['RIGHT', [[1,1/3],[2/3,1/3],[1/2,1/2],[2/3,2/3],[1,2/3]]]
];
function pointInPolygon(u, v, poly) {
  var inside = false;
  for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if ((yi > v) !== (yj > v) &&
        u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function dpadZoneAt(x, y) {
  var r = dpadEl.getBoundingClientRect();
  var u = (x - r.left) / r.width, v = (y - r.top) / r.height;
  if (u < 0 || u > 1 || v < 0 || v > 1) return null;
  for (var i = 0; i < DPAD_ZONES.length; i++) {
    var zone = DPAD_ZONES[i];
    if (zone[0].indexOf('+') > 0 && !dpad8) continue; /* inactive corner */
    if (pointInPolygon(u, v, zone[1])) return zone[0];
  }
  /* Exactly on a shared boundary (incl. the center point): resolve to
     the nearest cardinal by dominant axis from the center. */
  if (u < 1/3 || u > 2/3 || v < 1/3 || v > 2/3) return null;
  var dx = u - 1/2, dy = v - 1/2;
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 'RIGHT' : dx < 0 ? 'LEFT' : 'UP';
  return dy > 0 ? 'DOWN' : 'UP';
}
function dpadHighlight() {
  var active = {};
  dpadPointers.forEach(function (p) { if (p.btn) active[p.btn] = true; });
  dpadEl.querySelectorAll('button').forEach(function (el) {
    el.classList.toggle('zone-active', !!active[el.getAttribute('data-btn')]);
  });
}
function dpadUpdate(id, x, y) {
  var p = dpadPointers.get(id);
  if (!p) return;
  p.x = x; p.y = y;
  var btn = dpadZoneAt(x, y);
  if (btn !== p.btn) {
    /* Diff the parts so sliding diagonal -> cardinal (or back) never
       drops the shared direction for a frame. */
    var oldParts = p.btn ? p.btn.split('+') : [];
    var newParts = btn ? btn.split('+') : [];
    oldParts.forEach(function (part) {
      if (newParts.indexOf(part) < 0) touchSet(part, false);
    });
    newParts.forEach(function (part) {
      if (oldParts.indexOf(part) < 0) touchSet(part, true);
    });
    p.btn = btn;
    dpadHighlight();
  }
}
dpadEl.addEventListener('pointerdown', function (e) {
  e.preventDefault();
  ensureAudio();
  try { dpadEl.setPointerCapture(e.pointerId); } catch (err) {}
  dpadPointers.set(e.pointerId, {btn: null, x: e.clientX, y: e.clientY});
  dpadUpdate(e.pointerId, e.clientX, e.clientY);
});
dpadEl.addEventListener('pointermove', function (e) {
  if (dpadPointers.has(e.pointerId)) {
    e.preventDefault();
    dpadUpdate(e.pointerId, e.clientX, e.clientY);
  }
});
function dpadRelease(e) {
  var p = dpadPointers.get(e.pointerId);
  if (!p) return;
  e.preventDefault();
  if (p.btn) touchSet(p.btn, false);
  dpadPointers.delete(e.pointerId);
  dpadHighlight();
}
dpadEl.addEventListener('pointerup', dpadRelease);
dpadEl.addEventListener('pointercancel', dpadRelease);
dpadEl.addEventListener('contextmenu', function (e) { e.preventDefault(); });
/* A/B cluster: same slide tracking as the pad. A held thumb sliding
   from A onto B presses B and releases A (unless another touch holds
   it — touchSet refcounts); sliding off both releases, sliding back
   re-presses. Hit radius is a touch wider than the button face so the
   diagonal handoff is direct, with the nearer center winning.
   Bridge zone: the band between the faces where the thumb is within
   AB_BRIDGE_R diameters of BOTH centers presses A and B together —
   one thumb holds B firing, rolls into the bridge to add A (jump),
   rolls back to release A only. Pure aim at a button center is well
   outside the other button's bridge radius, so no accidental doubles. */
var AB_BRIDGE_R = 0.72; /* bridge radius, in button diameters (landscape) */
var AB_BRIDGE_R_PORTRAIT = 0.78; /* wider bridge with the bigger portrait cluster:
   pure center aim (other center 1.15d away) and a 30% roll (0.81d) still
   don't trigger; A joins from ~32% of the roll toward it */
function abBridgeR() {
  return window.matchMedia('(pointer:coarse) and (orientation:portrait)').matches
    ? AB_BRIDGE_R_PORTRAIT : AB_BRIDGE_R;
}
var abEl = document.querySelector('.touch .ab');
var abPointers = new Map(); /* pointerId -> [btn, ...] */
function abBtnsAt(x, y) {
  var hits = [], best = null, bestDist = Infinity;
  abEl.querySelectorAll('[data-btn]').forEach(function (el) {
    var r = el.getBoundingClientRect();
    var dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist <= r.width * abBridgeR()) hits.push(el.getAttribute('data-btn'));
    if (dist <= r.width * 0.58 && dist < bestDist) {
      best = el.getAttribute('data-btn'); bestDist = dist;
    }
  });
  if (hits.length > 1) return hits; /* bridge: both buttons */
  return best ? [best] : [];
}
function abHighlight() {
  abEl.querySelectorAll('[data-btn]').forEach(function (el) {
    el.classList.toggle('pressed', (touchHeld[el.getAttribute('data-btn')] || 0) > 0);
  });
  var bridge = abEl.querySelector('.ab-bridge');
  if (bridge) {
    var active = false;
    abPointers.forEach(function (btns) { if (btns.length > 1) active = true; });
    bridge.classList.toggle('active', active);
  }
}
function abUpdate(id, x, y) {
  if (!abPointers.has(id)) return;
  var btns = abBtnsAt(x, y), old = abPointers.get(id);
  old.forEach(function (b) { if (btns.indexOf(b) < 0) touchSet(b, false); });
  btns.forEach(function (b) { if (old.indexOf(b) < 0) touchSet(b, true); });
  abPointers.set(id, btns);
  abHighlight();
}
abEl.addEventListener('pointerdown', function (e) {
  e.preventDefault();
  ensureAudio();
  try { abEl.setPointerCapture(e.pointerId); } catch (err) {}
  abPointers.set(e.pointerId, []);
  abUpdate(e.pointerId, e.clientX, e.clientY);
});
abEl.addEventListener('pointermove', function (e) {
  if (abPointers.has(e.pointerId)) {
    e.preventDefault();
    abUpdate(e.pointerId, e.clientX, e.clientY);
  }
});
function abRelease(e) {
  if (!abPointers.has(e.pointerId)) return;
  e.preventDefault();
  var btns = abPointers.get(e.pointerId);
  btns.forEach(function (b) { touchSet(b, false); });
  abPointers.delete(e.pointerId);
  abHighlight();
}
abEl.addEventListener('pointerup', abRelease);
abEl.addEventListener('pointercancel', abRelease);
abEl.addEventListener('contextmenu', function (e) { e.preventDefault(); });
document.querySelectorAll('.touch [data-btn]').forEach(function (el) {
  if (el.closest('.dpad') || el.closest('.ab')) return; /* slide-tracked above */
  var btn = el.getAttribute('data-btn');
  var held = false;
  function on(e) {
    e.preventDefault();
    if (held) return;
    held = true;
    ensureAudio();
    el.classList.add('pressed');
    touchSet(btn, true);
  }
  function off(e) {
    e.preventDefault();
    if (!held) return;
    held = false;
    el.classList.remove('pressed');
    touchSet(btn, false);
  }
  el.addEventListener('pointerdown', on);
  el.addEventListener('pointerup', off);
  el.addEventListener('pointerleave', off);
  el.addEventListener('pointercancel', off);
  el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
});

/* ---------- tv buttons ---------- */
function togglePause() {
  if (!currentRomString) return;
  paused = !paused;
  setStatus(paused ? 'Paused — ' + currentTitle : 'Now playing: ' + currentTitle);
  updateButtons();
}
btnPause.addEventListener('click', togglePause);
btnReset.addEventListener('click', function () {
  if (!currentRomString) return;
  nes = makeNes();
  nes.loadROM(currentRomString);
  paused = false;
  splash.hidden = true;
  setStatus('Reset — ' + currentTitle);
  updateButtons();
});
btnMute.addEventListener('click', function () { muted = !muted; updateButtons(); });
btnSave.addEventListener('click', function () {
  if (!nes || typeof nes.toJSON !== 'function') {
    setStatus('Save states are not supported by this emulator build.', true); return;
  }
  try {
    savedState = JSON.stringify(nes.toJSON());
    setStatus('State saved for ' + currentTitle + ' (kept in this tab only).');
  } catch (e) { setStatus('Could not save state: ' + e.message, true); }
  updateButtons();
});
btnLoad.addEventListener('click', function () {
  if (!nes || !savedState || typeof nes.fromJSON !== 'function') return;
  try {
    nes.fromJSON(JSON.parse(savedState));
    paused = false;
    setStatus('State loaded — ' + currentTitle);
  } catch (e) { setStatus('Could not load state: ' + e.message, true); }
  updateButtons();
});

/* ---------- fullscreen + theater ---------- */
var playCol = document.getElementById('playCol');
var btnFull = document.getElementById('btnFull');
var btnTheater = document.getElementById('btnTheater');
function isFullscreen() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function updateFullBtn() {
  var on = isFullscreen() || playCol.classList.contains('maximized');
  btnFull.textContent = on ? '⛶ EXIT FULL' : '⛶ FULL SCREEN';
  btnFull.dataset.short = on ? '⛶ EXIT' : '⛶ FULL';
}
function exitMaximized() { playCol.classList.remove('maximized'); updateFullBtn(); }
function toggleFullscreen() {
  if (playCol.classList.contains('maximized')) { exitMaximized(); return; }
  if (isFullscreen()) {
    (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    return;
  }
  var req = playCol.requestFullscreen || playCol.webkitRequestFullscreen;
  if (req) {
    var p;
    try { p = req.call(playCol); } catch (e) { p = null; }
    if (p && p.catch) p.catch(function () {
      playCol.classList.add('maximized'); updateFullBtn();
    });
  } else {
    /* e.g. iPhone Safari: maximized in-page mode instead */
    playCol.classList.add('maximized');
  }
  updateFullBtn();
}
btnFull.addEventListener('click', function () { toggleFullscreen(); btnFull.blur(); });
document.addEventListener('fullscreenchange', updateFullBtn);
document.addEventListener('webkitfullscreenchange', updateFullBtn);
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && playCol.classList.contains('maximized')) exitMaximized();
});
btnTheater.addEventListener('click', function () {
  var on = document.body.classList.toggle('theater');
  btnTheater.textContent = on ? '⤢ SHELF' : '⤢ THEATER';
  btnTheater.blur();
});
updateButtons();

// js/aesthetics/dark/grunge.js
import * as THREE from 'three';

function makeFlannelPlaidTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#6b1919';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(20, 20, 22, 0.62)';
  for (let i = 0; i < 256; i += 64) {
    ctx.fillRect(i, 0, 28, 256);
    ctx.fillRect(0, i, 256, 28);
  }

  ctx.fillStyle = 'rgba(202, 138, 4, 0.38)';
  for (let i = 38; i < 256; i += 64) {
    ctx.fillRect(i, 0, 4, 256);
    ctx.fillRect(0, i, 256, 4);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function makeWoodFloorTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#241c16';
  ctx.fillRect(0, 0, 256, 256);

  const plankH = 28;
  for (let row = 0; row < 10; row++) {
    const shade = 28 + ((row * 17) % 14);
    ctx.fillStyle = `rgb(${shade + 12}, ${shade + 3}, ${shade - 4})`;
    ctx.fillRect(0, row * plankH + 1, 256, plankH - 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeWornRugTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');

  // Faded thrift-store Persian / geometric rug
  ctx.fillStyle = '#4c1d1d';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 220, 220);

  ctx.strokeStyle = '#365314';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, 184, 184);

  // Scuffed faded patches
  ctx.fillStyle = 'rgba(120, 113, 108, 0.25)';
  ctx.beginPath();
  ctx.ellipse(128, 132, 65, 42, 0.3, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGrungyWallTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');

  // Faded nicotine-olive plaster
  ctx.fillStyle = '#3a352c';
  ctx.fillRect(0, 0, 256, 256);

  // Water stains & scuff marks
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(24, 21, 18, 0.22)' : 'rgba(87, 83, 78, 0.16)';
    ctx.beginPath();
    ctx.ellipse((i * 61) % 240, (i * 89) % 240, 24 + (i % 4) * 12, 14 + (i % 3) * 10, i, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makePosterTex(bgHex, blockHex, titleText, subText) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 176;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 128, 176);

  // Photocopy zine halftone contrast block
  ctx.fillStyle = blockHex;
  ctx.fillRect(10, 16, 108, 86);

  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(titleText, 12, 124);
  ctx.font = '10px monospace';
  ctx.fillText(subText, 12, 142);

  // Masking tape corners
  ctx.fillStyle = 'rgba(254, 243, 199, 0.72)';
  ctx.fillRect(2, 2, 22, 8);
  ctx.fillRect(104, 166, 22, 8);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCrtStaticTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 96;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 128, 96);

  for (let y = 0; y < 96; y += 3) {
    const v = 35 + ((y * 37) % 90);
    ctx.fillStyle = `rgb(${v}, ${v + 12}, ${v + 24})`;
    ctx.fillRect(0, y, 128, 1.5);
  }

  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('CH 03 // VHS', 10, 18);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGrunge() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Materials
  const floorMat = track(new THREE.MeshStandardMaterial({ map: track(makeWoodFloorTex()), roughness: 0.88 }));
  const wallMat = track(new THREE.MeshStandardMaterial({ map: track(makeGrungyWallTex()), roughness: 0.94 }));
  const woodDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x221914, roughness: 0.85 }));
  const flannelMat = track(new THREE.MeshStandardMaterial({ map: track(makeFlannelPlaidTex()), roughness: 0.95 }));
  const wornRugMat = track(new THREE.MeshStandardMaterial({ map: track(makeWornRugTex()), roughness: 0.96 }));
  const sheetCreamMat = track(new THREE.MeshStandardMaterial({ color: 0xc7c2ba, roughness: 0.92 }));
  const ampTolexMat = track(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 }));
  const grilleClothMat = track(new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.94 }));
  const guitarSunburstMat = track(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.45 }));
  const olivePedalMat = track(new THREE.MeshStandardMaterial({ color: 0x3f4a3c, roughness: 0.78, metalness: 0.3 }));
  const cardboardMat = track(new THREE.MeshStandardMaterial({ color: 0x927354, roughness: 0.92 }));
  const silverCdMat = track(new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.88, roughness: 0.22 }));
  const amberGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
  const rainyWindowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x334155,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    })
  );

  // 1. Grungy Bedroom Corner, Rainy Window, Crooked Blinds & Worn Rug
  const room = new THREE.Group();

  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(2.75, 2.75)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.68;

  // Faded Thrift-Store Area Rug angled across the floorboards
  const rug = new THREE.Mesh(track(new THREE.PlaneGeometry(1.65, 1.35)), wornRugMat);
  rug.rotation.x = -Math.PI / 2;
  rug.rotation.z = 0.08;
  rug.position.set(0.18, -0.676, 0.15);

  const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(2.75, 1.72, 0.08)), wallMat);
  backWall.position.set(0, 0.18, -1.32);

  const leftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.72, 2.75)), wallMat);
  leftWall.position.set(-1.32, 0.18, 0);

  room.add(floor, rug, backWall, leftWall);

  // Rainy Overcast Window with Crooked Venetian Blind Slats
  const windowFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.82, 0.72)), woodDarkMat);
  windowFrame.position.set(-1.27, 0.32, -0.32);
  const windowGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.72, 0.62)), rainyWindowMat);
  windowGlass.position.set(-1.27, 0.32, -0.32);
  room.add(windowFrame, windowGlass);

  for (let s = 0; s < 5; s++) {
    const slat = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.015, 0.6)), sheetCreamMat);
    slat.position.set(-1.24, 0.62 - s * 0.045, -0.32);
    slat.rotation.x = s === 4 ? 0.09 : 0.015; // Bottom slat hanging crooked
    room.add(slat);
  }

  // 2. Dense 90s DIY Wall Collage (Overlapping Gig Flyers, Zine Pages & Polaroids)
  const posterSpecs = [
    { x: -0.92, y: 0.56, w: 0.34, h: 0.46, rz: 0.09, bg: '#e7e5e4', blk: '#991b1b', t1: 'SUB POP', t2: 'LIVE TONIGHT' },
    { x: -0.62, y: 0.42, w: 0.32, h: 0.44, rz: -0.07, bg: '#fef3c7', blk: '#3f6212', t1: 'MUDHONEY', t2: 'ALL AGES $5' },
    { x: -0.36, y: 0.64, w: 0.28, h: 0.36, rz: 0.12, bg: '#d6d3d1', blk: '#1e293b', t1: 'MELVINS', t2: 'SEATTLE 92' },
    { x: 0.04, y: 0.54, w: 0.36, h: 0.48, rz: -0.05, bg: '#fde68a', blk: '#7f1d1d', t1: 'SONIC YOUTH', t2: 'DIRTY TOUR' },
    { x: 0.42, y: 0.62, w: 0.3, h: 0.42, rz: 0.08, bg: '#e5e7eb', blk: '#18181b', t1: 'NIRVANA', t2: 'BLEACH 89' },
    { x: 0.78, y: 0.52, w: 0.34, h: 0.46, rz: -0.09, bg: '#fecaca', blk: '#312e81', t1: 'BIKINI KILL', t2: 'OLYMPIA WA' },
    { x: 1.08, y: 0.68, w: 0.24, h: 0.32, rz: 0.14, bg: '#d6d3d1', blk: '#3f6212', t1: 'ZINE #04', t2: 'DIY PUNK' },
  ];

  posterSpecs.forEach((p, idx) => {
    const poster = new THREE.Mesh(
      track(new THREE.PlaneGeometry(p.w, p.h)),
      track(
        new THREE.MeshStandardMaterial({
          map: track(makePosterTex(p.bg, p.blk, p.t1, p.t2)),
          roughness: 0.9,
        })
      )
    );
    poster.position.set(p.x, p.y, -1.275 + (idx % 3) * 0.002);
    poster.rotation.z = p.rz;
    room.add(poster);
  });

  // Band Pennant & Polaroid Strip on Left Wall
  const pennant = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.14, 0.42, 3)),
    track(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.9 }))
  );
  pennant.position.set(-1.26, 0.62, 0.38);
  pennant.rotation.set(0, Math.PI / 2, -Math.PI / 2 + 0.08);
  room.add(pennant);

  // 3. Floor Mattress Bed (No Fancy Frame—True 90s Grunge Slacker Setup)
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-0.62, -0.68, -0.58);

  const mattress = new THREE.Mesh(track(new THREE.BoxGeometry(1.04, 0.18, 1.32)), sheetCreamMat);
  mattress.position.y = 0.09;

  // Rumpled flannel plaid comforter bunched up messily
  const duvet = new THREE.Mesh(track(new THREE.BoxGeometry(1.08, 0.12, 0.92)), flannelMat);
  duvet.position.set(0.03, 0.16, 0.18);
  duvet.rotation.set(0.02, -0.04, -0.02);

  // Two lumpy pillows
  const pillow1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.1, 0.28)), sheetCreamMat);
  pillow1.position.set(-0.22, 0.22, -0.46);
  pillow1.rotation.set(0.18, 0.14, -0.08);

  const pillow2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.44, 0.09, 0.26)), flannelMat);
  pillow2.position.set(0.24, 0.21, -0.44);
  pillow2.rotation.set(0.12, -0.22, 0.06);

  bedGroup.add(mattress, duvet, pillow1, pillow2);
  room.add(bedGroup);
  // 4. Thrifted Dresser with CRT TV, VHS Stack & Hanging Flannel Shirt
const dresserGroup = new THREE.Group();
dresserGroup.position.set(0.22, -0.68, -1.04);
const dresserBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.56, 0.38)), woodDarkMat);
dresserBody.position.y = 0.28;
dresserGroup.add(dresserBody);
// Half-open drawer with clothes spilling out
const openDrawer = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.14, 0.12)), woodDarkMat);
openDrawer.position.set(0, 0.42, 0.22);
const spilledTee = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.08, 0.16)), flannelMat);
spilledTee.position.set(-0.1, 0.46, 0.25);
spilledTee.rotation.z = 0.25;
dresserGroup.add(openDrawer, spilledTee);
// 90s Tube CRT TV + VCR on top of dresser
const crtBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.34, 0.34)), ampTolexMat);
crtBody.position.set(-0.08, 0.73, 0);
const crtScreen = new THREE.Mesh(
track(new THREE.PlaneGeometry(0.32, 0.24)),
track(new THREE.MeshBasicMaterial({ map: track(makeCrtStaticTex()) }))
);
crtScreen.position.set(-0.08, 0.74, 0.172);
// Rabbit-ears antenna
[-0.06, 0.06].forEach((ax, idx) => {
const ear = new THREE.Mesh(track(new THREE.CylinderGeometry(0.004, 0.006, 0.26, 6)), silverCdMat);
ear.position.set(-0.08 + ax, 0.99, 0.02);
ear.rotation.z = idx === 0 ? 0.42 : -0.42;
dresserGroup.add(ear);
});
// Stack of VHS tapes beside the TV
for (let v = 0; v < 4; v++) {
const vhs = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.032, 0.11)), ampTolexMat);
vhs.position.set(0.23, 0.576 + v * 0.033, 0.04);
vhs.rotation.y = (v % 2 === 0 ? 1 : -1) * 0.15;
dresserGroup.add(vhs);
}
room.add(dresserGroup);
// 5. Practice Amp, Offset Electric Guitar, Distortion Pedal & Messy Cables
const musicCorner = new THREE.Group();
musicCorner.position.set(0.86, -0.68, -0.82);
musicCorner.rotation.y = -0.22;
const ampCab = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.5, 0.3)), ampTolexMat);
ampCab.position.y = 0.25;
const ampGrille = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.34, 0.03)), grilleClothMat);
ampGrille.position.set(0, 0.21, 0.145);
const ampLed = new THREE.Mesh(track(new THREE.SphereGeometry(0.014, 8, 8)), amberGlowMat);
ampLed.position.set(0.19, 0.44, 0.155);
musicCorner.add(ampCab, ampGrille, ampLed);
// Offset Electric Guitar Leaning Against Amp
const guitar = new THREE.Group();
guitar.position.set(-0.32, 0.36, 0.08);
guitar.rotation.set(-0.22, 0.28, -0.18);
const gBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.36, 0.045)), guitarSunburstMat);
const gPickguard = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.24, 0.05)), sheetCreamMat);
gPickguard.position.set(0.02, -0.02, 0.002);
const gNeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.54, 0.03)), woodDarkMat);
gNeck.position.y = 0.42;
const gHeadstock = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.14, 0.03)), guitarSunburstMat);
gHeadstock.position.set(0.01, 0.73, 0);
guitar.add(gBody, gPickguard, gNeck, gHeadstock);
musicCorner.add(guitar);
room.add(musicCorner);
// Distortion Pedal + Tangled Cable on Rug
const pedal = new THREE.Group();
pedal.position.set(0.44, -0.65, -0.08);
pedal.rotation.y = -0.45;
const pBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.055, 0.24)), olivePedalMat);
const pPad = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.02, 0.09)), ampTolexMat);
pPad.position.set(0, 0.032, 0.055);
const pLed = new THREE.Mesh(track(new THREE.SphereGeometry(0.01, 8, 8)), amberGlowMat);
pLed.position.set(0, 0.032, -0.02);
pedal.add(pBox, pPad, pLed);
room.add(pedal);
const cableCurve = new THREE.CatmullRomCurve3([
new THREE.Vector3(0.52, -0.66, -0.08),
new THREE.Vector3(0.84, -0.66, -0.18),
new THREE.Vector3(0.48, -0.66, -0.42),
new THREE.Vector3(0.78, -0.44, -0.68),
]);
room.add(new THREE.Mesh(track(new THREE.TubeGeometry(cableCurve, 24, 0.01, 6, false)), ampTolexMat));
// 6. Clutter Props: Milk Crate of Vinyl, Scattered CDs, Cassettes, Pizza Box & Ashtray/Mug
const crateGroup = new THREE.Group();
crateGroup.position.set(0.94, -0.68, 0.26);
crateGroup.rotation.y = -0.32;
const crateBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.26, 0.32)), ampTolexMat);
crateBox.position.y = 0.13;
crateGroup.add(crateBox);
const sleeveColors = [0x7f1d1d, 0xd6d3d1, 0x3f4a3c, 0xd97706, 0x1e293b];
for (let i = 0; i < 6; i++) {
const sleeve = new THREE.Mesh(
track(new THREE.BoxGeometry(0.27, 0.27, 0.012)),
track(new THREE.MeshStandardMaterial({ color: sleeveColors[i % sleeveColors.length], roughness: 0.88 }))
);
sleeve.position.set(0, 0.21, -0.1 + i * 0.04);
sleeve.rotation.x = -0.18 + i * 0.06;
crateGroup.add(sleeve);
}
room.add(crateGroup);
// Leftover Cardboard Pizza Box & Mug on the Floor
const pizzaBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.04, 0.36)), cardboardMat);
pizzaBox.position.set(-0.08, -0.66, 0.56);
pizzaBox.rotation.y = 0.38;
room.add(pizzaBox);
// Scattered Jewel Cases, Shiny CDs & Cassette Tapes on the Rug
const cdGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.004, 18));
[
[0.24, -0.672, 0.42],
[0.36, -0.672, 0.48],
[-0.36, -0.672, 0.35],
].forEach(([cx, cy, cz]) => {
const cd = new THREE.Mesh(cdGeo, silverCdMat);
cd.position.set(cx, cy, cz);
room.add(cd);
});
[
[0.14, -0.668, 0.28, 0.4],
[0.58, -0.668, 0.36, -0.7],
[-0.28, -0.668, 0.52, 1.1],
].forEach(([tx, ty, tz, ry]) => {
const tape = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.018, 0.07)), ampTolexMat);
tape.position.set(tx, ty, tz);
tape.rotation.y = ry;
room.add(tape);
});
// 7. Thrifted Floor Lamp with Crooked Shade & Warm Tungsten Bulb
const lampGroup = new THREE.Group();
lampGroup.position.set(-1.08, -0.68, 0.56);
const stand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.09, 0.78, 12)), woodDarkMat);
stand.position.y = 0.39;
const shade = new THREE.Mesh(
track(new THREE.CylinderGeometry(0.11, 0.19, 0.22, 14)),
track(
new THREE.MeshStandardMaterial({
color: 0xfef3c7,
emissive: 0xd97706,
emissiveIntensity: 0.65,
roughness: 0.88,
})
)
);
shade.position.y = 0.82;
shade.rotation.z = 0.08; // Slightly crooked thrift-store lampshade
lampGroup.add(stand, shade);
room.add(lampGroup);
group.add(room);
// Moody Warm Tungsten Lamp + Cool Rainy Window Fill + CRT Blue Glow
const ambient = new THREE.AmbientLight(0x3f352b, 0.62);
const lampLight = new THREE.PointLight(0xf59e0b, 3.1, 6, 1.4);
lampLight.position.set(-0.95, 0.12, 0.56);
const crtGlow = new THREE.PointLight(0x38bdf8, 0.85, 2.5, 1.6);
crtGlow.position.set(0.14, 0.08, -0.72);
const windowFill = new THREE.DirectionalLight(0x94a3b8, 0.8);
windowFill.position.set(-2.5, 1.8, 0.8);
group.add(ambient, lampLight, crtGlow, windowFill);
return {
group,
description:
'An unfiltered 1990s Seattle grunge bedroom — floor mattress draped in rumpled flannel plaid, water-stained walls plastered with overlapping Sub Pop and punk zine flyers, a static-humming CRT TV, spilled dresser drawers, offset guitar and amp, distortion pedal, and scattered CDs, cassettes, and pizza boxes.',
background: 'radial-gradient(circle at 50% 35%, #3b241c 0%, #1c1917 58%, #09090b 100%)',
update(t, bounce = 0, spring = 0) {
const hum = Math.sin(t * 7.5) * 0.15 + Math.cos(t * 13) * 0.08;
lampLight.intensity = 3.0 + hum + bounce * 0.5;
crtGlow.intensity = 0.75 + Math.sin(t * 19) * 0.18;
pLed.scale.setScalar(0.95 + Math.sin(t * 9) * 0.12);
room.rotation.y = Math.sin(t * 0.28) * 0.05;
group.scale.setScalar(1 + spring * 0.16);
},
dispose() {
disposables.forEach((d) => d.dispose?.());
},
};
}


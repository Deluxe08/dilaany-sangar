// Interactive HV DC-DC converter board. Coordinates follow the Altium layout (viewBox 980 x 1190).
// To edit a component: change its text, its box r:[x,y,w,h], or which nets light up with it.
// mine:true marks the parts I added; they get the pink outline and the "My changes" highlight.

export const PARTS = [
  { id: 'HVZ', name: 'HV isolation zone', r: [400, 690, 548, 475], zone: true, nets: ['hv', 'hvn'],
    what: 'The hatched black area is the high-voltage side of the board.',
    how: 'HV copper stays inside this zone with creepage and clearance spacing from the GLV side. U7 bridges the two sides only through its isolation barrier.' },
  { id: 'J3', name: 'J3 · GLV harness connector', r: [30, 72, 80, 140], pins: [2, 5], nets: ['en', 'sense', 'p5'],
    what: 'Connects the board to the LV Controller harness.',
    how: 'Carries VICOR_EN (the enable signal), 5 V, ground and the analog sense lines between this board and the LV Controller.' },
  { id: 'J2', name: 'J2 · Fused output connector', r: [30, 235, 75, 55], pins: [2, 2], nets: ['fuse'],
    what: 'E-fused 24 V output (DCDC_FUSE).',
    how: 'The switched DC-DC output leaves here toward the LV Controller.' },
  { id: 'J4', name: 'J4 · Output connector', r: [30, 312, 65, 50], pins: [1, 2], nets: ['fuse'],
    what: 'Second low-voltage output connector.',
    how: 'Shares the protected output path from U1.' },
  { id: 'U1', name: 'U1 · High-side switch / e-fuse', r: [135, 290, 60, 75], ic: true, nets: ['fuse', 'sense'],
    what: 'TPS1HA08A-Q1 smart high-side power switch.',
    how: 'Acts as an electronic fuse. It turns the DC-DC output to the LV Controller on and off from an open-drain enable, cuts off on overcurrent, and reports current-sense and fault signals.' },
  { id: 'C1', name: 'C1–C3 · Decoupling capacitors', r: [205, 305, 30, 50], nets: ['fuse'],
    what: 'Local bypass capacitors for U1.',
    how: 'Supply fast bursts of current and filter noise right at the switch pins so it switches cleanly.' },
  { id: 'F1', name: 'F1 · Output fuse', r: [650, 140, 50, 30], nets: ['lo'],
    what: 'Fuse on the BCM low-side output (BCM_LO+).',
    how: 'Opens if the converter output is shorted, protecting the wiring and the downstream 24 V stage.' },
  { id: 'J6', name: 'J6 · BCM output connector', r: [598, 222, 145, 45], pins: [8, 1], nets: ['lo'],
    what: 'Low-voltage output of the Vicor BCM.',
    how: 'Carries BCM_LO+ and BCM_LO– to the 500 W converter stage, which regulates the bus to 24 V.' },
  { id: 'J1', name: 'J1 · Signal header', r: [405, 318, 45, 68], pins: [2, 3], nets: ['sense'],
    what: 'Sense and control header.',
    how: 'Routes the DC-DC voltage and current sense signals toward J10 and the LV Controller as analog voltages.' },
  { id: 'J10', name: 'J10 · BCM control header', r: [524, 306, 42, 90], pins: [2, 5], nets: ['sense', 'en'],
    what: 'Interface to the BCM control pins.',
    how: 'Connects the module\'s enable and telemetry pins to the rest of the board through the blue signal bus.' },
  { id: 'U2', name: 'U2 · Vicor BCM4414 bus converter', r: [562, 275, 225, 495], module: true, nets: ['hv', 'hvn', 'lo'],
    what: 'High-voltage, isolated, fixed-ratio bus converter module with a heat sink.',
    how: 'Converts the switched HV input with a fixed transformer ratio across an isolation barrier. The result is a safe intermediate bus that the next stage regulates down to 24 V.' },
  { id: 'RC', name: 'R10, C20, C21 · Config & decoupling', r: [836, 630, 44, 32], nets: ['p5', 'en'], mine: true,
    what: '20 kΩ PXFR resistor plus 100 nF and 1 µF capacitors on the 5 V supply.',
    how: 'R10 selects U7\'s power-transfer duty cycle from TI\'s table (20 kΩ → 93.3%). The capacitors keep the 5 V rail quiet.' },
  { id: 'U7', name: 'U7 · TPSI3052 isolated switch driver', r: [836, 688, 38, 52], ic: true, nets: ['gate', 'en', 'p5'], mine: true,
    what: 'TI isolated switch driver, which I added.',
    how: 'Sends power across its isolation barrier to drive Q1\'s gate, so the HV side needs no separate supply. VICOR_EN from the GLV side switches it on.' },
  { id: 'CG', name: 'C19, C22 · Gate-drive storage', r: [818, 726, 14, 44], nets: ['gate'], mine: true,
    what: '330 nF and 1 µF, 50 V capacitors on VDDH/VDDM.',
    how: 'Store the energy U7 transfers across the barrier so it can deliver fast gate current to Q1.' },
  { id: 'RGD', name: 'R9, R2, D1 · Gate-drive network', r: [840, 750, 46, 22], nets: ['gate'], mine: true,
    what: '0 Ω gate resistors (RGSRC/RGSNK) and an RB520CM-30 diode.',
    how: 'Limit ringing from parasitics and fast dv/dt, fine-tune how hard the gate is driven on and off, and reduce EMI.' },
  { id: 'Q1', name: 'Q1 · N-channel SiC MOSFET', r: [880, 812, 52, 108], ic: true, nets: ['hv', 'gate'], mine: true,
    what: 'IMBG120R053M2H, a 1200 V silicon-carbide MOSFET, which I added.',
    how: 'Sits between MC+_Fused and BCM_HI+. When U7 drives its gate, HV flows to the BCM. When the gate is off, the converter has no HV input.' },
  { id: 'J7', name: 'J7 · MC+ HV input', r: [884, 925, 38, 32], pins: [2, 2], nets: ['hv'],
    what: 'Fused HV positive input from the accumulator.',
    how: '600 V enters here and passes through Q1 before reaching the BCM.' },
  { id: 'J8', name: 'J8 · MC– HV return', r: [428, 925, 38, 32], pins: [2, 2], nets: ['hvn'],
    what: 'HV negative input.',
    how: 'The HV return path to the BCM\'s negative input.' },
  { id: 'J9', name: 'J9 / J5 · BCM HV pads', r: [572, 978, 215, 40], nets: ['hv', 'hvn'],
    what: 'High-current HV pads that feed the BCM.',
    how: 'Wide copper pours carry HV current into U2 with low resistance and little heating.' },
];

// layer t = top copper (red), b = bottom copper (blue); w = width
export const TRACES = [
  { n: 'en', l: 'b', p: '95,100 150,78 838,78 852,92 852,688' },
  { n: 'p5', l: 't', p: '108,90 150,60 858,60 870,72 870,630' },
  { n: 'sense', l: 'b', p: '95,200 520,200 545,225 545,306' },
  { n: 'fuse', l: 't', p: '95,262 160,262 160,290' },
  { n: 'fuse', l: 't', p: '95,337 135,337' },
  { n: 'sense', l: 'b', p: '450,335 524,335' }, { n: 'sense', l: 'b', p: '450,352 524,352' }, { n: 'sense', l: 'b', p: '450,369 524,369' },
  { n: 'en', l: 'b', p: '566,325 612,325 650,287 650,275', w: 5 },
  { n: 'sense', l: 'b', p: '566,342 620,342 664,298 664,275', w: 5 },
  { n: 'sense', l: 'b', p: '566,359 628,359 678,309 678,275', w: 5 },
  { n: 'lo', l: 't', p: '700,155 745,155 745,222', w: 6 },
  { n: 'lo', l: 't', p: '650,155 600,155 600,222', w: 6 },
  { n: 'gate', l: 't', p: '856,740 856,812', w: 5 },
  { n: 'hv', l: 't', p: '903,925 903,920', w: 12 },
  { n: 'hv', l: 't', p: '880,850 830,850 760,920 760,978', w: 24 },
  { n: 'hvn', l: 't', p: '466,941 610,941 610,978', w: 24 },
];

export const NET_NAMES = { en: 'VICOR_EN', p5: 'P5V', sense: 'sense bus', fuse: 'DCDC_FUSE', lo: 'BCM_LO+', hv: 'MC+ → BCM_HI+', hvn: 'MC–', gate: 'Q1 gate' };

export function buildBoard(svg) {
  const pad = (x, y, r = 5) => `<circle class="pad" cx="${x}" cy="${y}" r="${r}"/>`;
  let s = `<defs>
    <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="14" stroke="#3a2c5c" stroke-width="3"/></pattern>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <path class="outline" d="M48 32H100V48Q100 56 110 56H860Q868 56 868 48V32H930Q948 32 948 50V1150Q948 1165 930 1165H880V1110Q880 1080 850 1080H490Q460 1080 460 1110V1165H418Q400 1165 400 1150V460Q400 432 372 432H48Q28 432 28 412V52Q28 32 48 32Z"/>`;
  // mounting holes + GND pads
  for (const [x, y] of [[62, 64], [918, 64], [62, 400], [428, 640], [918, 640], [428, 1135], [918, 1135]]) s += `<circle class="mtg" cx="${x}" cy="${y}" r="20"/><circle class="mtg-in" cx="${x}" cy="${y}" r="9"/>`;
  for (const [x, y] of [[530, 233], [800, 233], [583, 440], [765, 440], [583, 705], [765, 705]]) s += `<circle class="gndpad" cx="${x}" cy="${y}" r="17"/>`;
  // logos + silkscreen
  s += `<g class="silk">
    <polygon points="196,98 228,138 246,112 264,138 296,98 270,116 246,92 222,116"/>
    <text x="304" y="132" class="mac">MAC</text>
    <polygon class="ghost" points="545,500 640,640 675,585 710,640 805,500 730,555 675,480 620,555"/>
    <g transform="translate(283 333)"><rect width="22" height="45"/><rect x="73" width="22" height="45"/><path d="M47 6l5 10 6-3-3 14 6-5 2 6-12 3v8h-8v-8l-12-3 2-6 6 5-3-14 6 3z"/></g>
    <rect x="462" y="625" width="33" height="245" class="lbl"/><text transform="translate(486 640) rotate(90)" class="vtxt">HV DCDC CONVERTER</text>
    <path class="warn" d="M445 990l22 38h-44z"/><path class="warn" d="M902 990l22 38h-44z"/>
  </g>`;
  // components (the HV zone first so traces draw over it), traces, then the rest
  const order = PARTS.map((p, i) => i).sort((a, b) => (PARTS[b].zone ? 1 : 0) - (PARTS[a].zone ? 1 : 0));
  let traced = false;
  order.forEach(i => {
    const p = PARTS[i];
    if (!p.zone && !traced) { traced = true; for (const t of TRACES) s += `<polyline class="tr ${t.l === 't' ? 'top' : 'bot'} n-${t.n}" data-n="${t.n}" points="${t.p}" stroke-width="${t.w || 3}"/>`; }
    const [x, y, w, h] = p.r;
    let g = `<g class="part${p.zone ? ' zone' : ''}${p.mine ? ' mine' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${p.name}">`;
    if (p.zone) g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="zone-fill"/>`;
    else if (p.module) g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="body module"/>`;
    else g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="body${p.ic ? ' ic' : ''}"/>`;
    if (p.pins) { const [c, r] = p.pins; for (let a = 0; a < c; a++) for (let b = 0; b < r; b++) g += pad(x + (w / c) * (a + .5), y + (h / r) * (b + .5), Math.min(w / c, h / r) * .28); }
    if (p.ic) for (let k = 0; k < 4; k++) { g += `<rect class="leg" x="${x - 6}" y="${y + 8 + k * (h - 16) / 3 - 2}" width="6" height="4"/><rect class="leg" x="${x + w}" y="${y + 8 + k * (h - 16) / 3 - 2}" width="6" height="4"/>`; }
    if (!p.zone) g += `<text class="ref" x="${x + w / 2}" y="${y - 7}">${p.id === 'C1' ? 'C1-3' : p.id === 'J9' ? 'J9 · J5' : p.id === 'RGD' ? 'R9 R2 D1' : p.id === 'CG' ? 'C19' : p.id === 'RC' ? 'R10' : p.id}</text>`;
    s += g + '</g>';
  });
  svg.innerHTML = s;
}

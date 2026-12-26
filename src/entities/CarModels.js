import * as THREE from 'three';

export const PAINT_COLORS = [
  { name: 'Crimson', hex: 0xd91e36 },
  { name: 'Cyber Cyan', hex: 0x00c8e6 },
  { name: 'Sunburst', hex: 0xf59e0b },
  { name: 'Midnight', hex: 0x2a38b8 },
  { name: 'Emerald', hex: 0x10b981 },
  { name: 'Pearl', hex: 0xe2e8f0 }
];

export const CAR_MODELS = {
  civic: {
    id: 'civic',
    type: 'CAR',
    name: 'Apex Hatch',
    desc: 'Nimble 90s street hatchback with balanced grip.',
    cost: 0,
    maxSpeed: 56,
    accel: 24,
    handling: 26,
    boostDuration: 2.6,
    width: 1.82,
    length: 4.05,
    style: 'hatch'
  },
  bike: {
    id: 'bike',
    type: 'BIKE',
    name: 'Akira Moto',
    desc: 'Razor-thin superbike built for weaving through tight gaps.',
    cost: 300,
    maxSpeed: 65,
    accel: 33,
    handling: 35,
    boostDuration: 2.5,
    width: 0.95,
    length: 2.5,
    style: 'bike'
  },
  turbo: {
    id: 'turbo',
    name: 'Testa 88',
    type: 'SUPERCAR',
    desc: 'Wedge-shaped synthwave icon with fierce top-end speed.',
    cost: 550,
    maxSpeed: 66,
    accel: 28,
    handling: 26,
    boostDuration: 3.0,
    width: 1.94,
    length: 4.35,
    style: 'wedge'
  },
  interceptor: {
    id: 'interceptor',
    type: 'MUSCLE',
    name: 'V8 Interceptor',
    desc: 'Supercharged muscle coupe with a massive hood blower.',
    cost: 950,
    maxSpeed: 69,
    accel: 30,
    handling: 24,
    boostDuration: 3.4,
    width: 2.02,
    length: 4.55,
    style: 'muscle'
  },
  bus: {
    id: 'bus',
    type: 'BUS',
    name: 'Metro Express',
    desc: 'Turbocharged transit bus. Huge presence and unstoppable overdrive.',
    cost: 1200,
    maxSpeed: 58,
    accel: 21,
    handling: 20,
    boostDuration: 4.2,
    width: 2.25,
    length: 7.4,
    style: 'bus'
  },
  truck: {
    id: 'truck',
    type: 'TRUCK',
    name: 'Titan Hauler',
    desc: 'Heavy-duty semi rig with twin chrome stacks and brutal torque.',
    cost: 1500,
    maxSpeed: 62,
    accel: 23,
    handling: 21,
    boostDuration: 4.0,
    width: 2.2,
    length: 5.8,
    style: 'rig'
  },
  proto: {
    id: 'proto',
    type: 'PROTO',
    name: 'Hyperion GT',
    desc: 'Le Mans prototype with teardrop canopy and razor-sharp cornering.',
    cost: 2200,
    maxSpeed: 76,
    accel: 36,
    handling: 32,
    boostDuration: 3.8,
    width: 1.98,
    length: 4.65,
    style: 'proto'
  }
};

export const CAR_ORDER = ['civic', 'bike', 'turbo', 'interceptor', 'bus', 'truck', 'proto'];

export function getCarSpec(id) {
  return CAR_MODELS[id] || CAR_MODELS.civic;
}

export function getVehiclePreviewSVG(style, hexColor = 0xd91e36) {
  const c = '#' + hexColor.toString(16).padStart(6, '0');
  const silhouettes = {
    hatch: `
      <rect x="26" y="42" width="128" height="24" rx="6" fill="${c}"/>
      <path d="M46 42 L62 24 L118 24 L140 42 Z" fill="#1e293b"/>
      <path d="M52 40 L65 27 L92 27 L92 40 Z" fill="#7dd3fc" opacity="0.8"/>
      <path d="M96 40 L96 27 L115 27 L132 40 Z" fill="#7dd3fc" opacity="0.8"/>
      <rect x="136" y="24" width="14" height="5" rx="2" fill="#0f172a"/>
      <circle cx="54" cy="66" r="12" fill="#0f172a"/><circle cx="54" cy="66" r="6" fill="#cbd5e1"/>
      <circle cx="128" cy="66" r="12" fill="#0f172a"/><circle cx="128" cy="66" r="6" fill="#cbd5e1"/>
    `,
    bike: `
      <path d="M44 58 L72 34 L112 36 L136 52 L116 62 L62 62 Z" fill="${c}"/>
      <path d="M106 36 L124 24 L132 34 Z" fill="#7dd3fc" opacity="0.85"/>
      <rect x="34" y="42" width="22" height="5" rx="2" transform="rotate(-18 34 42)" fill="#94a3b8"/>
      <circle cx="48" cy="64" r="14" fill="#0f172a"/><circle cx="48" cy="64" r="7" fill="#cbd5e1"/>
      <circle cx="132" cy="64" r="14" fill="#0f172a"/><circle cx="132" cy="64" r="7" fill="#cbd5e1"/>
    `,
    wedge: `
      <path d="M22 60 L34 42 L82 28 L128 36 L158 50 L158 62 L22 62 Z" fill="${c}"/>
      <path d="M74 42 L88 30 L122 36 L132 44 Z" fill="#7dd3fc" opacity="0.85"/>
      <rect x="20" y="32" width="16" height="5" rx="1" fill="#0f172a"/>
      <circle cx="52" cy="64" r="12" fill="#0f172a"/><circle cx="52" cy="64" r="6" fill="#cbd5e1"/>
      <circle cx="130" cy="64" r="12" fill="#0f172a"/><circle cx="130" cy="64" r="6" fill="#cbd5e1"/>
    `,
    muscle: `
      <rect x="20" y="40" width="140" height="24" rx="4" fill="${c}"/>
      <path d="M48 40 L62 24 L104 24 L118 40 Z" fill="#1e293b"/>
      <rect x="116" y="30" width="18" height="10" rx="2" fill="#94a3b8"/>
      <path d="M56 38 L66 27 L98 27 L108 38 Z" fill="#7dd3fc" opacity="0.8"/>
      <circle cx="48" cy="65" r="13" fill="#0f172a"/><circle cx="48" cy="65" r="6" fill="#cbd5e1"/>
      <circle cx="132" cy="65" r="13" fill="#0f172a"/><circle cx="132" cy="65" r="6" fill="#cbd5e1"/>
    `,
    bus: `
      <rect x="16" y="20" width="148" height="46" rx="6" fill="${c}"/>
      <rect x="24" y="26" width="130" height="16" rx="2" fill="#7dd3fc" opacity="0.85"/>
      <rect x="44" y="15" width="28" height="5" rx="2" fill="#cbd5e1"/>
      <rect x="104" y="15" width="28" height="5" rx="2" fill="#cbd5e1"/>
      <circle cx="46" cy="67" r="11" fill="#0f172a"/><circle cx="46" cy="67" r="5" fill="#cbd5e1"/>
      <circle cx="134" cy="67" r="11" fill="#0f172a"/><circle cx="134" cy="67" r="5" fill="#cbd5e1"/>
    `,
    rig: `
      <rect x="18" y="28" width="54" height="36" rx="3" fill="#e2e8f0"/>
      <rect x="74" y="22" width="66" height="42" rx="4" fill="${c}"/>
      <rect x="140" y="42" width="22" height="22" rx="3" fill="${c}"/>
      <rect x="116" y="26" width="22" height="14" rx="2" fill="#7dd3fc" opacity="0.85"/>
      <rect x="76" y="12" width="4" height="14" fill="#cbd5e1"/>
      <circle cx="40" cy="66" r="11" fill="#0f172a"/><circle cx="40" cy="66" r="5" fill="#cbd5e1"/>
      <circle cx="90" cy="66" r="11" fill="#0f172a"/><circle cx="90" cy="66" r="5" fill="#cbd5e1"/>
      <circle cx="144" cy="66" r="11" fill="#0f172a"/><circle cx="144" cy="66" r="5" fill="#cbd5e1"/>
    `,
    proto: `
      <path d="M18 58 L32 44 L76 38 L108 26 L142 42 L162 54 L162 62 L18 62 Z" fill="${c}"/>
      <path d="M72 42 L94 28 L120 34 L126 42 Z" fill="#7dd3fc" opacity="0.85"/>
      <rect x="18" y="28" width="14" height="16" fill="#0f172a"/>
      <circle cx="50" cy="64" r="12" fill="#0f172a"/><circle cx="50" cy="64" r="6" fill="#cbd5e1"/>
      <circle cx="134" cy="64" r="12" fill="#0f172a"/><circle cx="134" cy="64" r="6" fill="#cbd5e1"/>
    `
  };

  return `<svg viewBox="0 0 180 86" class="car-preview-svg" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="90" cy="76" rx="68" ry="5" fill="rgba(0,0,0,0.45)"/>
    ${silhouettes[style] || silhouettes.hatch}
  </svg>`;
}

export function buildCarMesh({ color = 0xd91e36, width = 1.85, length = 4.2, isTruck = false, isPlayer = false, style = 'sedan' } = {}) {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.22,
    metalness: 0.45,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.65, metalness: 0.2 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd0d7e2, roughness: 0.25, metalness: 0.85 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a2838,
    roughness: 0.08,
    metalness: 0.3,
    clearcoat: 1.0
  });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xff2244, emissive: 0xff1133, emissiveIntensity: 1.2 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xfff3b0, emissiveIntensity: 0.6 });

  const addWheel = (wx, wy, wz, radius = 0.36, thick = 0.28) => {
    const tireGeo = new THREE.CylinderGeometry(radius, radius, thick, 16);
    tireGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, thick + 0.02, 12);
    hubGeo.rotateZ(Math.PI / 2);
    const tire = new THREE.Mesh(tireGeo, darkMat);
    tire.position.set(wx, wy, wz);
    const hub = new THREE.Mesh(hubGeo, rimMat);
    hub.position.set(wx, wy, wz);
    group.add(tire, hub);
  };

  if (style === 'bike') {
    // Sleek superbike
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 1.65), bodyMat);
    frame.position.set(0, 0.68, 0.05);
    frame.castShadow = true;
    group.add(frame);

    const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.72), bodyMat);
    fairing.position.set(0, 0.82, -0.58);
    fairing.rotation.x = 0.35;
    group.add(fairing);

    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.08), glassMat);
    screen.position.set(0, 1.12, -0.68);
    screen.rotation.x = -0.45;
    group.add(screen);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.75), darkMat);
    seat.position.set(0, 0.92, 0.32);
    group.add(seat);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.08), rimMat);
    handle.position.set(0, 1.05, -0.42);
    group.add(handle);

    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.65, 8), rimMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0.24, 0.46, 0.72);
    group.add(exhaust);

    addWheel(0, 0.38, -0.82, 0.38, 0.22);
    addWheel(0, 0.38, 0.82, 0.38, 0.26);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), headMat);
    head.position.set(0, 0.82, -0.92);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.08), tailMat);
    tail.position.set(0, 0.84, 0.92);
    group.add(head, tail);
  } else if (style === 'bus') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, 2.2, length), bodyMat);
    body.position.set(0, 1.42, 0);
    body.castShadow = true;
    group.add(body);

    const winBand = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.72, length * 0.88), glassMat);
    winBand.position.set(0, 1.82, -0.1);
    group.add(winBand);

    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.92, 0.12), glassMat);
    frontGlass.position.set(0, 1.75, -length * 0.5 - 0.01);
    group.add(frontGlass);

    for (const az of [-1.4, 1.4]) {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 1.3), rimMat);
      ac.position.set(0, 2.62, az);
      group.add(ac);
    }

    addWheel(-width * 0.46, 0.42, -length * 0.32, 0.42, 0.32);
    addWheel(width * 0.46, 0.42, -length * 0.32, 0.42, 0.32);
    addWheel(-width * 0.46, 0.42, length * 0.3, 0.42, 0.32);
    addWheel(width * 0.46, 0.42, length * 0.3, 0.42, 0.32);
  } else if (style === 'rig' || isTruck) {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(width, 1.75, 2.1), bodyMat);
    cab.position.set(0, 1.15, -length * 0.32);
    cab.castShadow = true;
    group.add(cab);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 0.65, 0.12), glassMat);
    windshield.position.set(0, 1.52, -length * 0.32 - 1.02);
    group.add(windshield);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(width * 0.6, 0.6, 0.1), rimMat);
    grille.position.set(0, 0.72, -length * 0.32 - 1.03);
    group.add(grille);

    const stackGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.6, 8);
    for (const side of [-1, 1]) {
      const stack = new THREE.Mesh(stackGeo, rimMat);
      stack.position.set(side * (width * 0.45), 1.95, -length * 0.32 + 0.8);
      group.add(stack);
    }

    const cargoMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ef, roughness: 0.55, metalness: 0.1 });
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(width + 0.1, 2.2, length * 0.62), cargoMat);
    cargo.position.set(0, 1.48, length * 0.18);
    cargo.castShadow = true;
    group.add(cargo);

    addWheel(-width * 0.46, 0.42, -length * 0.34, 0.42, 0.32);
    addWheel(width * 0.46, 0.42, -length * 0.34, 0.42, 0.32);
    addWheel(-width * 0.46, 0.42, length * 0.28, 0.42, 0.32);
    addWheel(width * 0.46, 0.42, length * 0.28, 0.42, 0.32);
  } else if (style === 'van') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, 1.35, length), bodyMat);
    body.position.set(0, 0.96, 0);
    body.castShadow = true;
    group.add(body);

    const wind = new THREE.Mesh(new THREE.BoxGeometry(width * 0.84, 0.55, 0.14), glassMat);
    wind.position.set(0, 1.3, -length * 0.48);
    wind.rotation.x = 0.25;
    group.add(wind);

    addWheel(-width * 0.46, 0.38, -length * 0.32, 0.38, 0.28);
    addWheel(width * 0.46, 0.38, -length * 0.32, 0.38, 0.28);
    addWheel(-width * 0.46, 0.38, length * 0.32, 0.38, 0.28);
    addWheel(width * 0.46, 0.38, length * 0.32, 0.38, 0.28);
  } else {
    // Unique car silhouettes: hatch, wedge, muscle, proto, sedan
    const bodyH = (style === 'proto' || style === 'wedge') ? 0.5 : 0.64;
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(width, bodyH, length), bodyMat);
    chassis.position.y = 0.52;
    chassis.castShadow = true;
    group.add(chassis);

    const splitter = new THREE.Mesh(new THREE.BoxGeometry(width * 1.03, 0.13, 0.45), darkMat);
    splitter.position.set(0, 0.28, -length * 0.48);
    group.add(splitter);

    const cabW = style === 'proto' ? width * 0.68 : width * 0.8;
    const cabL = style === 'hatch' ? length * 0.56 : style === 'proto' ? length * 0.38 : length * 0.44;
    const cabH = style === 'proto' ? 0.42 : 0.5;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(cabW, cabH, cabL), glassMat);
    cabin.position.set(0, 0.52 + bodyH * 0.5 + cabH * 0.42, style === 'hatch' ? 0.32 : 0.1);
    cabin.castShadow = true;
    group.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(cabW * 0.92, 0.08, cabL * 0.78), bodyMat);
    roof.position.set(0, cabin.position.y + cabH * 0.5 + 0.02, cabin.position.z + 0.04);
    group.add(roof);

    if (style === 'muscle') {
      // Supercharger hood blower
      const blower = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.75), rimMat);
      blower.position.set(0, 0.92, -length * 0.22);
      group.add(blower);
    } else if (style === 'proto') {
      // Dorsal shark fin
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.95), bodyMat);
      fin.position.set(0, 1.05, 0.95);
      group.add(fin);
    }

    const mirrorGeo = new THREE.BoxGeometry(0.18, 0.1, 0.14);
    for (const side of [-1, 1]) {
      const mirror = new THREE.Mesh(mirrorGeo, bodyMat);
      mirror.position.set(side * (width * 0.5 + 0.06), 0.84, -length * 0.12);
      group.add(mirror);
    }

    const exhGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.22, 8);
    exhGeo.rotateX(Math.PI / 2);
    for (const side of [-1, 1]) {
      const exh = new THREE.Mesh(exhGeo, rimMat);
      exh.position.set(side * (width * 0.26), 0.28, length * 0.5 + 0.06);
      group.add(exh);
    }

    if (isPlayer || style === 'wedge' || style === 'proto') {
      const wingH = style === 'proto' ? 1.18 : 1.04;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(width * 0.98, 0.08, 0.36), darkMat);
      wing.position.set(0, wingH, length * 0.44);
      group.add(wing);

      const strutGeo = new THREE.BoxGeometry(0.08, 0.26, 0.16);
      for (const side of [-1, 1]) {
        const strut = new THREE.Mesh(strutGeo, darkMat);
        strut.position.set(side * (width * 0.28), wingH - 0.14, length * 0.44);
        group.add(strut);
      }
    }

    addWheel(-width * 0.47, 0.36, -length * 0.31);
    addWheel(width * 0.47, 0.36, -length * 0.31);
    addWheel(-width * 0.47, 0.36, length * 0.31);
    addWheel(width * 0.47, 0.36, length * 0.31);
  }

  if (style !== 'bike') {
    const lightGeo = new THREE.BoxGeometry(0.42, 0.14, 0.08);
    const tailY = style === 'bus' ? 0.85 : 0.62;
    const headY = style === 'bus' ? 0.78 : 0.54;
    for (const side of [-1, 1]) {
      const tail = new THREE.Mesh(lightGeo, tailMat);
      tail.position.set(side * (width * 0.33), tailY, length * 0.5 + 0.02);
      group.add(tail);

      const head = new THREE.Mesh(lightGeo, headMat);
      head.position.set(side * (width * 0.33), headY, -length * 0.5 - 0.02);
      group.add(head);
    }
  }

  group.userData.headMat = headMat;
  group.userData.tailMat = tailMat;

  if (isPlayer) {
    const beamGeo = new THREE.ConeGeometry(1.6, 16, 12, 1, true);
    beamGeo.rotateX(Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const beams = new THREE.Group();
    if (style === 'bike') {
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(0, 0.6, -length * 0.5 - 8.0);
      beams.add(beam);
    } else {
      for (const side of [-1, 1]) {
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.set(side * (width * 0.32), 0.45, -length * 0.5 - 8.0);
        beams.add(beam);
      }
    }
    group.add(beams);
    group.userData.beamMat = beamMat;
  }

  return group;
}

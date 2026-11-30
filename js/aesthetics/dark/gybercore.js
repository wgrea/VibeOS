// js/aesthetics/dark/gybercore.js
import * as THREE from 'three';

export function createGybercore() {
  const group = new THREE.Group();

  // 1. Iridescent Liquid-Chrome Material (Hyper-reflective Y2K Cyber-Sigil Metal)
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0e7ff,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.42,
    metalness: 0.96,
    roughness: 0.05,
    iridescence: 1.0,
    iridescenceIOR: 1.85,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const jewelMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xec4899,
    emissiveIntensity: 1.25,
    roughness: 0.12,
    metalness: 0.2,
  });

  // Sculpted 3D Liquid-Chrome Y2K Cyber-Sigil Star Emblem
  const sigilGroup = new THREE.Group();

  // Sharp 4-pointed Y2K star silhouette extruded with chrome bevels
  const starShape = new THREE.Shape();
  starShape.moveTo(0, 0.62);
  starShape.quadraticCurveTo(0.06, 0.12, 0.56, 0);
  starShape.quadraticCurveTo(0.06, -0.12, 0, -0.62);
  starShape.quadraticCurveTo(-0.06, -0.12, -0.56, 0);
  starShape.quadraticCurveTo(-0.06, 0.12, 0, 0.62);

  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.045,
  });
  starGeo.center();

  const mainStar = new THREE.Mesh(starGeo, chromeMat);
  sigilGroup.add(mainStar);

  // Diagonal secondary cyber-spikes
  const miniStar = new THREE.Mesh(starGeo, chromeMat);
  miniStar.scale.set(0.62, 0.62, 0.85);
  miniStar.rotation.z = Math.PI / 4;
  sigilGroup.add(miniStar);

  // Sweeping horizontal Y2K tribal/cyber-sigil wing blades
  const bladeCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 0.02, 0.02),
    new THREE.Vector3(-0.46, 0.18, 0.06),
    new THREE.Vector3(-0.74, 0.04, 0.0),
    new THREE.Vector3(-0.52, -0.14, -0.04),
  ]);
  const bladeL = new THREE.Mesh(
    new THREE.TubeGeometry(bladeCurveL, 28, 0.032, 10, false),
    chromeMat
  );
  const bladeR = bladeL.clone();
  bladeR.scale.x = -1;
  sigilGroup.add(bladeL, bladeR);

  // Glowing magenta plasma core gem embedded in the center of the sigil
  const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), jewelMat);
  centerGem.scale.set(0.85, 1.15, 0.75);
  sigilGroup.add(centerGem);

  group.add(sigilGroup);

  // 2. Electric Magenta & Cyan Interlocking Plasma Rings
  const magentaRingMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xec4899,
    emissiveIntensity: 0.9,
    roughness: 0.15,
    metalness: 0.4,
  });

  const cyanRingMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.9,
    roughness: 0.15,
    metalness: 0.4,
  });

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.024, 16, 80),
    magentaRingMat
  );
  ring1.rotation.set(Math.PI / 3, 0.25, 0);
  group.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.08, 0.02, 16, 80),
    cyanRingMat
  );
  ring2.rotation.set(-Math.PI / 3.5, -0.4, 0.3);
  group.add(ring2);

  // 3. Clean Hyper-Violet Vector Lattice Shell
  const shellGeo = new THREE.DodecahedronGeometry(1.3, 0);
  const shellEdges = new THREE.EdgesGeometry(shellGeo);
  const vectorShell = new THREE.LineSegments(
    shellEdges,
    new THREE.LineBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.55,
    })
  );
  group.add(vectorShell);

  // 4. Orbiting Neon Cyber-Sigil Diamonds (Magenta, Cyan, & Acid Lime)
  const prismColors = [0xec4899, 0x22d3ee, 0xa3e635];
  const prismGeo = new THREE.ConeGeometry(0.075, 0.24, 4);
  const prisms = [];
  const prismCount = 9;

  for (let i = 0; i < prismCount; i++) {
    const color = prismColors[i % prismColors.length];
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });

    const prism = new THREE.Mesh(prismGeo, mat);
    const angle = (i / prismCount) * Math.PI * 2;
    const radius = 1.42;
    const baseY = Math.sin(i * 1.8) * 0.35;

    prism.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
    prism.rotation.z = Math.PI;
    group.add(prism);

    prisms.push({ mesh: prism, angle, radius, baseY, speed: 0.75 });
  }

  return {
    group,
    description:
      'An evolved, maximalist offshoot of Cybercore that amplifies Y2K futurism with liquid-chrome cyber-sigil star emblems, hyper-saturated neon plasma rings, and high-energy digital surrealism.',
    background: 'radial-gradient(circle at 50% 35%, #3b0764 0%, #17082e 52%, #05020d 100%)',
    update(t, bounce, spring) {
      // Liquid-chrome cyber-sigil emblem floats and rotates smoothly
      sigilGroup.rotation.y = Math.sin(t * 0.8) * 0.55 + t * 0.35;
      sigilGroup.rotation.z = Math.sin(t * 1.1) * 0.08;
      sigilGroup.position.y = Math.sin(t * 2.1) * 0.05;

      // Center plasma gem pulses
      centerGem.rotation.y = -t * 1.8;
      centerGem.scale.setScalar(1 + Math.sin(t * 4.5) * 0.14);

      // High-energy dual gyroscopic plasma rings
      ring1.rotation.x = Math.PI / 3 + Math.sin(t * 0.9) * 0.35;
      ring1.rotation.y = t * 0.95;

      ring2.rotation.y = -t * 0.85;
      ring2.rotation.z = 0.3 + Math.cos(t * 0.75) * 0.35;

      // Outer dodecahedron vector lattice counter-rotation
      vectorShell.rotation.y = -t * 0.3;
      vectorShell.rotation.x = t * 0.2;

      // Orbiting neon cyber-sigil prisms
      prisms.forEach((p, idx) => {
        const a = p.angle + t * p.speed;
        p.mesh.position.x = Math.cos(a) * p.radius;
        p.mesh.position.z = Math.sin(a) * p.radius;
        p.mesh.position.y = p.baseY + Math.sin(t * 2.8 + idx) * 0.09;
        p.mesh.rotation.y = t * 2.2;
      });

      group.scale.setScalar(1 + spring * 0.28);
    },
  };
}

import * as THREE from 'three';

export interface FrameAssemblyRefs {
  group: THREE.Group;
  brackets: THREE.Mesh[];
  accentMaterial: THREE.MeshStandardMaterial;
  glassPlate: THREE.Mesh;
}

export interface FormatStackRefs {
  group: THREE.Group;
  layers: THREE.Group[];
  ringMesh: THREE.Mesh;
  ringMaterial: THREE.MeshStandardMaterial;
}

export interface VoxelFieldRefs {
  mesh: THREE.InstancedMesh;
  seeds: Array<{
    baseX: number;
    baseY: number;
    baseZ: number;
    scale: number;
    phase: number;
    speed: number;
    rotSpeedX: number;
    rotSpeedY: number;
  }>;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  return shape;
}

function createHollowFrameShape(
  outerW: number,
  outerH: number,
  border: number,
  radius: number
): THREE.Shape {
  const outer = createRoundedRectShape(outerW, outerH, radius);
  const innerW = outerW - border * 2;
  const innerH = outerH - border * 2;
  const innerR = Math.max(0.04, radius - border * 0.5);
  const x = -innerW / 2;
  const y = -innerH / 2;

  const hole = new THREE.Path();
  hole.moveTo(x + innerR, y);
  hole.lineTo(x + innerW - innerR, y);
  hole.quadraticCurveTo(x + innerW, y, x + innerW, y + innerR);
  hole.lineTo(x + innerW, y + innerH - innerR);
  hole.quadraticCurveTo(x + innerW, y + innerH, x + innerW - innerR, y + innerH);
  hole.lineTo(x + innerR, y + innerH);
  hole.quadraticCurveTo(x, y + innerH, x, y + innerH - innerR);
  hole.lineTo(x, y + innerR);
  hole.quadraticCurveTo(x, y, x + innerR, y);

  outer.holes.push(hole);
  return outer;
}

function createCornerBracketGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const arm = 0.42;
  const thick = 0.085;
  shape.moveTo(0, 0);
  shape.lineTo(arm, 0);
  shape.lineTo(arm, thick);
  shape.lineTo(thick, thick);
  shape.lineTo(thick, arm);
  shape.lineTo(0, arm);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createLandscapePreviewTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  // Clean architectural studio sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, '#EFF6FF');
  grad.addColorStop(0.55, '#DBEAFE');
  grad.addColorStop(1, '#BFDBFE');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  // Subtle rule-of-thirds photography grid
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo((512 * i) / 3, 0);
    ctx.lineTo((512 * i) / 3, 384);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, (384 * i) / 3);
    ctx.lineTo(512, (384 * i) / 3);
    ctx.stroke();
  }

  // Sun disc
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(372, 108, 36, 0, Math.PI * 2);
  ctx.fill();

  // Layered geometric mountain silhouettes
  ctx.fillStyle = '#93C5FD';
  ctx.beginPath();
  ctx.moveTo(0, 384);
  ctx.lineTo(130, 200);
  ctx.lineTo(260, 290);
  ctx.lineTo(390, 175);
  ctx.lineTo(512, 265);
  ctx.lineTo(512, 384);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.moveTo(0, 384);
  ctx.lineTo(168, 224);
  ctx.lineTo(298, 315);
  ctx.lineTo(426, 218);
  ctx.lineTo(512, 295);
  ctx.lineTo(512, 384);
  ctx.closePath();
  ctx.fill();

  // Dimension ruler ticks along bottom edge
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  for (let x = 24; x < 490; x += 24) {
    const h = x % 72 === 0 ? 14 : 8;
    ctx.fillRect(x, 384 - h, 2, h);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function createFormatLayerTexture(
  variant: 'jpg' | 'png' | 'webp',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'png') {
    // Crisp transparency checkerboard texture
    const tile = 24;
    for (let y = 0; y < 384; y += tile) {
      for (let x = 0; x < 384; x += tile) {
        ctx.fillStyle = ((x / tile + y / tile) % 2 === 0) ? '#FFFFFF' : '#E2E8F0';
        ctx.fillRect(x, y, tile, tile);
      }
    }
    // Crisp alpha vector icon overlay
    ctx.fillStyle = 'rgba(37, 99, 235, 0.88)';
    ctx.beginPath();
    ctx.arc(192, 178, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(14, 165, 233, 0.72)';
    ctx.beginPath();
    ctx.arc(236, 212, 54, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === 'webp') {
    // Clean modern tonal spectrum bars
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 384, 384);
    const barColors = ['#2563EB', '#3B82F6', '#0EA5E9', '#10B981', '#6366F1'];
    barColors.forEach((col, i) => {
      ctx.fillStyle = col;
      const barH = 120 + ((i * 37) % 110);
      ctx.fillRect(46 + i * 60, 290 - barH, 40, barH);
    });
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 336, 336);
  } else {
    // Crisp JPG precision framing & histogram bars
    const grad = ctx.createLinearGradient(0, 0, 384, 384);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(1, '#EFF6FF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 384, 384);

    ctx.strokeStyle = 'rgba(37, 99, 235, 0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, 316, 316);

    ctx.fillStyle = '#2563EB';
    ctx.fillRect(66, 250, 252, 22);
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(66, 212, 184, 22);
    ctx.fillStyle = '#DBEAFE';
    ctx.fillRect(66, 174, 220, 22);
  }

  // Subtle corner format label
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(variant.toUpperCase(), 38, 72);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

/**
 * Composite 8-part procedural 3D Image Frame & Crop Aperture Assembly
 */
export function buildImageFrameAssembly(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): FrameAssemblyRefs {
  const group = new THREE.Group();

  // 1. Primary Silhouette: Beveled anodized aluminum outer frame
  const frameShape = createHollowFrameShape(2.55, 1.98, 0.19, 0.2);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  frameGeo.center();
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.24,
    metalness: 0.72,
  });
  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  frameMesh.castShadow = !isSoftwareGl;
  frameMesh.receiveShadow = !isSoftwareGl;
  group.add(frameMesh);

  // 2. Secondary Read: Matte ceramic rear backing plate
  const backGeo = new THREE.BoxGeometry(2.3, 1.74, 0.06);
  const backMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.84,
    metalness: 0.04,
  });
  const backMesh = new THREE.Mesh(backGeo, backMat);
  backMesh.position.z = -0.06;
  group.add(backMesh);

  // 3. Procedural Image Canvas Inset
  const artTexture = createLandscapePreviewTexture(maxAnisotropy);
  const artGeo = new THREE.PlaneGeometry(2.14, 1.58);
  const artMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: artTexture,
    roughness: 0.45,
    metalness: 0.04,
  });
  const artMesh = new THREE.Mesh(artGeo, artMat);
  artMesh.position.z = 0.01;
  group.add(artMesh);

  // 4. Accent Detail: 4 Articulated Metallic Corner Crop L-Brackets
  const bracketGeo = createCornerBracketGeometry();
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.24,
    metalness: 0.62,
  });

  const cornerAngles = [
    { x: -1, y: -1, rz: 0 },
    { x: 1, y: -1, rz: Math.PI / 2 },
    { x: 1, y: 1, rz: Math.PI },
    { x: -1, y: 1, rz: -Math.PI / 2 },
  ];

  const brackets: THREE.Mesh[] = cornerAngles.map((corner) => {
    const mesh = new THREE.Mesh(bracketGeo, accentMaterial);
    mesh.rotation.z = corner.rz;
    mesh.position.set(corner.x * 1.18, corner.y * 0.9, 0.18);
    mesh.userData = { signX: corner.x, signY: corner.y };
    mesh.castShadow = !isSoftwareGl;
    group.add(mesh);
    return mesh;
  });

  // 5. Floating Optical Glass Aperture Plate
  const glassShape = createRoundedRectShape(2.12, 1.56, 0.12);
  const glassGeo = new THREE.ShapeGeometry(glassShape);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeff6ff,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const glassPlate = new THREE.Mesh(glassGeo, glassMat);
  glassPlate.position.z = 0.28;
  glassPlate.renderOrder = 4;
  group.add(glassPlate);

  // 6. Precision Dimension Calibration Bar below frame
  const barGeo = new THREE.CapsuleGeometry(0.045, 1.15, 6, 12);
  barGeo.rotateZ(Math.PI / 2);
  const barMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.35,
    metalness: 0.78,
  });
  const barMesh = new THREE.Mesh(barGeo, barMat);
  barMesh.position.set(0, -1.24, 0.04);
  group.add(barMesh);

  return { group, brackets, accentMaterial, glassPlate };
}

/**
 * Composite 7-part procedural 3D Multi-Layer Format & Compression Stack Assembly
 */
export function buildFormatStackAssembly(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): FormatStackRefs {
  const group = new THREE.Group();

  const plateShape = createRoundedRectShape(1.68, 1.68, 0.22);
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  plateGeo.center();

  const variants: Array<{
    key: 'jpg' | 'png' | 'webp';
    roughness: number;
    metalness: number;
    edgeColor: number;
  }> = [
    { key: 'jpg', roughness: 0.76, metalness: 0.12, edgeColor: 0xcbd5e1 },
    { key: 'png', roughness: 0.44, metalness: 0.28, edgeColor: 0x93c5fd },
    { key: 'webp', roughness: 0.18, metalness: 0.45, edgeColor: 0x60a5fa },
  ];

  const faceGeo = new THREE.PlaneGeometry(1.42, 1.42);
  const layers: THREE.Group[] = [];

  variants.forEach((v, index) => {
    const layerGroup = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: v.edgeColor,
      roughness: v.roughness,
      metalness: v.metalness,
    });
    const bodyMesh = new THREE.Mesh(plateGeo, bodyMat);
    bodyMesh.castShadow = !isSoftwareGl;
    bodyMesh.receiveShadow = !isSoftwareGl;
    layerGroup.add(bodyMesh);

    const tex = createFormatLayerTexture(v.key, maxAnisotropy);
    const faceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex,
      roughness: Math.min(0.85, v.roughness + 0.1),
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const faceMesh = new THREE.Mesh(faceGeo, faceMat);
    faceMesh.position.z = 0.068;
    layerGroup.add(faceMesh);

    layerGroup.position.z = (index - 1) * 0.42;
    group.add(layerGroup);
    layers.push(layerGroup);
  });

  // Brushed metallic alignment guide rods
  const rodGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.48, 14);
  rodGeo.rotateX(Math.PI / 2);
  const rodMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.2,
    metalness: 0.88,
  });
  const rodLeft = new THREE.Mesh(rodGeo, rodMat);
  rodLeft.position.set(-0.98, 0.56, 0);
  const rodRight = new THREE.Mesh(rodGeo, rodMat);
  rodRight.position.set(0.98, -0.56, 0);
  group.add(rodLeft, rodRight);

  // Floating precision compression ring orbiting the stack
  const ringGeo = new THREE.TorusGeometry(1.24, 0.038, 16, 48);
  const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.26,
    metalness: 0.65,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMaterial);
  ringMesh.rotation.x = Math.PI * 0.16;
  ringMesh.rotation.y = -Math.PI * 0.12;
  group.add(ringMesh);

  return { group, layers, ringMesh, ringMaterial };
}

/**
 * Ambient InstancedMesh architectural pixel voxels flanking the outer hero margins
 */
export function buildPixelVoxelField(): VoxelFieldRefs {
  const count = 28;
  const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.32,
    metalness: 0.35,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const palette = [
    new THREE.Color(0x2563eb),
    new THREE.Color(0x3b82f6),
    new THREE.Color(0x93c5fd),
    new THREE.Color(0xcbd5e1),
    new THREE.Color(0x0ea5e9),
  ];

  const seeds: VoxelFieldRefs['seeds'] = [];
  const dummy = new THREE.Object3D();

  // Deterministic pseudo-random distribution strictly in left/right outer margins (never blocking headline)
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const t = Math.floor(i / 2) / (count / 2);
    const angle = t * Math.PI * 2 + side * 0.7;

    const baseX = side * (3.6 + ((i * 0.618) % 1) * 3.1);
    const baseY = (Math.sin(angle * 1.7) * 2.15) + (((i * 0.31) % 1) - 0.5) * 0.6;
    const baseZ = -2.8 + (((i * 0.47) % 1) * 2.4);
    const scale = 0.72 + ((i * 0.29) % 0.65);

    seeds.push({
      baseX,
      baseY,
      baseZ,
      scale,
      phase: i * 0.65,
      speed: 0.45 + (i % 5) * 0.12,
      rotSpeedX: 0.25 + (i % 4) * 0.14,
      rotSpeedY: 0.35 + (i % 3) * 0.16,
    });

    dummy.position.set(baseX, baseY, baseZ);
    dummy.scale.setScalar(scale);
    dummy.rotation.set(i * 0.4, i * 0.6, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, palette[i % palette.length]);
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();

  return { mesh, seeds };
}

export function disposeSceneResources(scene: THREE.Scene) {
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
      obj.geometry.dispose();
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of materials) {
        if (!m) continue;
        const std = m as THREE.MeshStandardMaterial;
        std.map?.dispose();
        std.normalMap?.dispose();
        std.roughnessMap?.dispose();
        m.dispose();
      }
    }
  });
}

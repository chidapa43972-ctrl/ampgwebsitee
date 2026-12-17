import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  EyeOff,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { getSiteTexts } from '../../i18n/translations';
import type { Language, SeatingSection } from '../../types/cms';

interface ThreeVenueSceneProps {
  sections: SeatingSection[];
  selectedSectionId: string | null;
  onSelectSection: (sectionId: string) => void;
  lang: Language;
}

// Module-scope reusable math helpers (zero GC inside render/animation frames)
const _pointer = new THREE.Vector2();
const _targetCamPos = new THREE.Vector3(0, 18, 24);
const _targetLookAt = new THREE.Vector3(0, 0.5, 4.0);
const _defaultCamPos = new THREE.Vector3(0, 18, 24);
const _defaultLookAt = new THREE.Vector3(0, 0.5, 4.0);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createStageScreenTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#DCEEFF');
    grad.addColorStop(0.5, '#F5F9FC');
    grad.addColorStop(1, '#DDF3E9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(120, 151, 178, 0.28)';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    ctx.fillStyle = '#34495E';
    ctx.font = '600 44px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ALMOND PROGRESS', canvas.width / 2, 165);

    ctx.fillStyle = '#7897B2';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('1st FAN MEETING IN THAILAND · STAGE', canvas.width / 2, 222);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createZoneLabelTexture(label: string, maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(8, 8, 496, 144, 24);
    ctx.fill();
    ctx.strokeStyle = '#7897B2';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#34495E';
    ctx.font = '600 54px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 82);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function ThreeVenueScene({
  sections,
  selectedSectionId,
  onSelectSection,
  lang,
}: ThreeVenueSceneProps) {
  const { cms } = useAppContext();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelectSection);
  onSelectRef.current = onSelectSection;

  const selectedIdRef = useRef<string | null>(selectedSectionId);
  selectedIdRef.current = selectedSectionId;

  const [dockOpen, setDockOpen] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  const controlsApiRef = useRef<{
    zoomBy: (factor: number) => void;
    rotateBy: (deltaAzimuth: number) => void;
    panBy: (dx: number, dz: number) => void;
    resetView: () => void;
    focusSection: (id: string) => void;
  } | null>(null);

  // Sync external section selection into 3D highlight & camera focus
  useEffect(() => {
    if (selectedSectionId && controlsApiRef.current) {
      controlsApiRef.current.focusSection(selectedSectionId);
    }
  }, [selectedSectionId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f9fc);
    scene.fog = new THREE.Fog(0xf5f9fc, 34, 72);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.2, 140);
    camera.position.copy(_defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.minDistance = 8;
    controls.maxDistance = 38;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.target.copy(_defaultLookAt);
    controls.update();

    // 3-point warm/cool architectural lighting
    const hemiLight = new THREE.HemisphereLight(0xdceeff, 0xd8e4ec, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ec, 1.35);
    keyLight.position.set(12, 22, 14);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 60;
      keyLight.shadow.camera.left = -18;
      keyLight.shadow.camera.right = 18;
      keyLight.shadow.camera.top = 18;
      keyLight.shadow.camera.bottom = -18;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa7d7c5, 0.55);
    rimLight.position.set(-14, 12, -16);
    scene.add(rimLight);

    // Track disposable resources
    const disposables: { dispose: () => void }[] = [envTexture];

    // Hall Floor & Subtle Perimeter Architecture
    const floorGeo = new THREE.PlaneGeometry(54, 54);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xeef4f9,
      roughness: 0.85,
      metalness: 0.05,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);
    disposables.push(floorGeo, floorMat);

    const hallPadGeo = new THREE.BoxGeometry(17.2, 0.14, 26.8);
    const hallPadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.08,
    });
    const hallPad = new THREE.Mesh(hallPadGeo, hallPadMat);
    hallPad.position.set(0, 0.07, 4.0);
    hallPad.receiveShadow = !isSoftwareGl;
    scene.add(hallPad);
    disposables.push(hallPadGeo, hallPadMat);

    const gridHelper = new THREE.GridHelper(34, 34, 0xdceeff, 0xe7eff6);
    gridHelper.position.y = 0.02;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.55;
    scene.add(gridHelper);

    // COMPOSITE STAGE GROUP (Main Stage + Thrust Catwalk + Center A Platform)
    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, 0.14, -5.6);

    const stageDeckGeo = new THREE.BoxGeometry(11.6, 0.9, 3.8);
    const stageDeckMat = new THREE.MeshStandardMaterial({
      color: 0x6296c2,
      roughness: 0.42,
      metalness: 0.18,
    });
    const stageDeck = new THREE.Mesh(stageDeckGeo, stageDeckMat);
    stageDeck.position.set(0, 0.45, 0);
    stageDeck.castShadow = !isSoftwareGl;
    stageDeck.receiveShadow = !isSoftwareGl;
    stageGroup.add(stageDeck);

    // Stage front trim edge (bright sky blue)
    const stageTrimGeo = new THREE.BoxGeometry(11.7, 0.14, 3.9);
    const stageTrimMat = new THREE.MeshStandardMaterial({
      color: 0x99d6b8,
      roughness: 0.25,
      metalness: 0.45,
    });
    const stageTrim = new THREE.Mesh(stageTrimGeo, stageTrimMat);
    stageTrim.position.set(0, 0.88, 0);
    stageGroup.add(stageTrim);

    // Narrow thrust catwalk between Zone A2 and A3
    const thrustGeo = new THREE.BoxGeometry(1.3, 0.78, 5.4);
    const thrustMesh = new THREE.Mesh(thrustGeo, stageDeckMat);
    thrustMesh.position.set(0, 0.39, 4.3);
    thrustMesh.castShadow = !isSoftwareGl;
    thrustMesh.receiveShadow = !isSoftwareGl;
    stageGroup.add(thrustMesh);

    const thrustTrimGeo = new THREE.BoxGeometry(1.4, 0.12, 5.48);
    const thrustTrimMat = new THREE.MeshStandardMaterial({
      color: 0xa7d7c5,
      roughness: 0.3,
      metalness: 0.5,
    });
    const thrustTrim = new THREE.Mesh(thrustTrimGeo, thrustTrimMat);
    thrustTrim.position.set(0, 0.76, 4.3);
    stageGroup.add(thrustTrim);

    // Center A-Stage mini platform at tip of thrust
    const centerTipGeo = new THREE.BoxGeometry(2.1, 0.78, 1.45);
    const centerTip = new THREE.Mesh(centerTipGeo, stageDeckMat);
    centerTip.position.set(0, 0.39, 6.7);
    centerTip.castShadow = !isSoftwareGl;
    centerTip.receiveShadow = !isSoftwareGl;
    stageGroup.add(centerTip);

    const centerTipTrimGeo = new THREE.BoxGeometry(2.2, 0.12, 1.55);
    const centerTipTrim = new THREE.Mesh(centerTipTrimGeo, thrustTrimMat);
    centerTipTrim.position.set(0, 0.76, 6.7);
    stageGroup.add(centerTipTrim);

    // LED Stage Backdrop Screen
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const screenTexture = createStageScreenTexture(maxAniso);
    const screenFrameGeo = new THREE.BoxGeometry(10.2, 3.6, 0.32);
    const screenFrameMat = new THREE.MeshStandardMaterial({
      color: 0x5584ab,
      roughness: 0.38,
      metalness: 0.45,
    });
    const screenFrame = new THREE.Mesh(screenFrameGeo, screenFrameMat);
    screenFrame.position.set(0, 2.7, -1.4);
    stageGroup.add(screenFrame);

    const screenFaceGeo = new THREE.PlaneGeometry(9.6, 3.1);
    const screenFaceMat = new THREE.MeshStandardMaterial({
      map: screenTexture,
      roughness: 0.2,
      metalness: 0.05,
      emissive: new THREE.Color(0xdceeff),
      emissiveIntensity: 0.2,
    });
    const screenFace = new THREE.Mesh(screenFaceGeo, screenFaceMat);
    screenFace.position.set(0, 2.7, -1.23);
    stageGroup.add(screenFace);

    // Side Speaker / Truss Wings
    const wingGeo = new THREE.BoxGeometry(0.85, 3.5, 0.8);
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x7897b2,
      roughness: 0.35,
      metalness: 0.65,
    });
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(-5.6, 2.65, -1.1);
    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.set(5.6, 2.65, -1.1);
    stageGroup.add(leftWing, rightWing);

    // Overhead Light Truss Bar
    const trussGeo = new THREE.BoxGeometry(12.2, 0.24, 0.4);
    const trussMesh = new THREE.Mesh(trussGeo, screenFrameMat);
    trussMesh.position.set(0, 4.7, -1.1);
    stageGroup.add(trussMesh);

    scene.add(stageGroup);

    // CONTROL Booth centered between E2 & E3
    const controlGeo = new THREE.BoxGeometry(2.2, 1.25, 2.6);
    const controlMat = new THREE.MeshStandardMaterial({
      color: 0x8b8f94,
      roughness: 0.6,
      metalness: 0.25,
    });
    const controlMesh = new THREE.Mesh(controlGeo, controlMat);
    controlMesh.position.set(0, 0.14 + 0.625, 12.9);
    controlMesh.castShadow = !isSoftwareGl;
    controlMesh.receiveShadow = !isSoftwareGl;
    scene.add(controlMesh);

    const controlLabelTex = createZoneLabelTexture('CONTROL', maxAniso);
    const controlLabelGeo = new THREE.PlaneGeometry(1.9, 0.56);
    const controlLabelMat = new THREE.MeshBasicMaterial({
      map: controlLabelTex,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const controlLabelMesh = new THREE.Mesh(controlLabelGeo, controlLabelMat);
    controlLabelMesh.position.set(0, 0.14 + 1.27, 12.9);
    controlLabelMesh.rotation.x = -Math.PI / 2;
    scene.add(controlLabelMesh);

    disposables.push(
      stageDeckGeo,
      stageDeckMat,
      stageTrimGeo,
      stageTrimMat,
      thrustGeo,
      thrustTrimGeo,
      thrustTrimMat,
      centerTipGeo,
      centerTipTrimGeo,
      screenTexture,
      screenFrameGeo,
      screenFrameMat,
      screenFaceGeo,
      screenFaceMat,
      wingGeo,
      wingMat,
      trussGeo,
      controlGeo,
      controlMat,
      controlLabelTex,
      controlLabelGeo,
      controlLabelMat
    );

    // SEATING ZONES (clickable composite groups)
    const clickableMeshes: THREE.Mesh[] = [];
    const zoneEntries = new Map<
      string,
      {
        section: SeatingSection;
        deckMesh: THREE.Mesh;
        deckMat: THREE.MeshStandardMaterial;
        baseColor: THREE.Color;
        group: THREE.Group;
      }
    >();

    sections.forEach((sec) => {
      const zoneGroup = new THREE.Group();
      zoneGroup.position.set(sec.posX, 0.14, sec.posZ);
      zoneGroup.rotation.y = sec.rotY;

      // Riser pedestal
      const baseGeo = new THREE.BoxGeometry(sec.width, sec.height, sec.depth);
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0xf5f9fc,
        roughness: 0.75,
        metalness: 0.1,
      });
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.y = sec.height / 2;
      baseMesh.castShadow = !isSoftwareGl;
      baseMesh.receiveShadow = !isSoftwareGl;
      zoneGroup.add(baseMesh);

      // Colored interactive top deck
      const baseColor = new THREE.Color(sec.colorHex || '#7897B2');
      const deckGeo = new THREE.BoxGeometry(sec.width - 0.16, 0.14, sec.depth - 0.16);
      const deckMat = new THREE.MeshStandardMaterial({
        color: baseColor.clone(),
        roughness: 0.38,
        metalness: 0.18,
      });
      const deckMesh = new THREE.Mesh(deckGeo, deckMat);
      deckMesh.position.y = sec.height + 0.07;
      deckMesh.layers.set(1);
      deckMesh.userData.sectionId = sec.id;
      clickableMeshes.push(deckMesh);
      zoneGroup.add(deckMesh);

      // Crisp floating label sign scaled inside each zone's footprint
      const labelTex = createZoneLabelTexture(sec.code, maxAniso);
      const labelW = Math.min(2.0, Math.max(1.0, sec.width - 0.25));
      const labelH = Math.min(0.68, Math.max(0.45, sec.depth - 0.25));
      const labelGeo = new THREE.PlaneGeometry(labelW, labelH);
      const labelMat = new THREE.MeshBasicMaterial({
        map: labelTex,
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.position.set(0, sec.height + 0.16, 0);
      labelMesh.rotation.x = -Math.PI / 2;
      zoneGroup.add(labelMesh);

      scene.add(zoneGroup);
      zoneEntries.set(sec.id, {
        section: sec,
        deckMesh,
        deckMat,
        baseColor,
        group: zoneGroup,
      });

      disposables.push(baseGeo, baseMat, deckGeo, deckMat, labelTex, labelGeo, labelMat);
    });

    // State for hover, selection, and smooth camera transition
    let hoveredId: string | null = null;
    let transitioning = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function applyZoneMaterials() {
      zoneEntries.forEach((entry, id) => {
        const isSelected = selectedIdRef.current === id;
        const isHovered = hoveredId === id;
        if (isSelected) {
          entry.deckMat.color.setHex(0x63a6d8);
          entry.deckMat.emissive.setHex(0x9ee0c4);
          entry.deckMat.emissiveIntensity = 0.35;
        } else if (isHovered) {
          entry.deckMat.color.copy(entry.baseColor).offsetHSL(0, 0.05, 0.08);
          entry.deckMat.emissive.setHex(0xdceeff);
          entry.deckMat.emissiveIntensity = 0.2;
        } else {
          entry.deckMat.color.copy(entry.baseColor);
          entry.deckMat.emissive.setHex(0x000000);
          entry.deckMat.emissiveIntensity = 0;
        }
      });
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        if (transitioning) {
          const factor = 1 - Math.exp(-7 * delta);
          camera.position.lerp(_targetCamPos, factor);
          controls.target.lerp(_targetLookAt, factor);
          if (
            camera.position.distanceTo(_targetCamPos) < 0.04 &&
            controls.target.distanceTo(_targetLookAt) < 0.04
          ) {
            camera.position.copy(_targetCamPos);
            controls.target.copy(_targetLookAt);
            transitioning = false;
          } else {
            renderDirty = true;
          }
        }

        controls.update();
        applyZoneMaterials();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      transitioning = false;
    });

    // Raycaster on Layer 1 clickable zone decks
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let lastHoverCheck = 0;
    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      const nextHovered = hits.length > 0 ? String(hits[0].object.userData.sectionId || '') : null;
      if (nextHovered !== hoveredId) {
        hoveredId = nextHovered;
        renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
        requestRender();
      }
    };

    let downPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 6) return; // Dragged camera, not a click
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitId = String(hits[0].object.userData.sectionId || '');
        if (hitId) {
          onSelectRef.current(hitId);
          requestRender();
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Expose camera manipulation controls to bottom HUD dock
    controlsApiRef.current = {
      zoomBy: (factor: number) => {
        transitioning = false;
        const offset = camera.position.clone().sub(controls.target);
        const nextLen = THREE.MathUtils.clamp(offset.length() * factor, 8, 38);
        offset.setLength(nextLen);
        camera.position.copy(controls.target).add(offset);
        requestRender();
      },
      rotateBy: (deltaAzimuth: number) => {
        transitioning = false;
        const offset = camera.position.clone().sub(controls.target);
        offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, deltaAzimuth);
        camera.position.copy(controls.target).add(offset);
        requestRender();
      },
      panBy: (dx: number, dz: number) => {
        transitioning = false;
        controls.target.x = THREE.MathUtils.clamp(controls.target.x + dx, -10, 10);
        controls.target.z = THREE.MathUtils.clamp(controls.target.z + dz, -6, 14);
        camera.position.x += dx;
        camera.position.z += dz;
        requestRender();
      },
      resetView: () => {
        _targetCamPos.copy(_defaultCamPos);
        _targetLookAt.copy(_defaultLookAt);
        transitioning = true;
        requestRender();
      },
      focusSection: (id: string) => {
        const entry = zoneEntries.get(id);
        if (!entry) return;
        const sec = entry.section;
        _targetLookAt.set(sec.posX * 0.65, sec.height, sec.posZ * 0.75);
        _targetCamPos.set(sec.posX * 0.75, 11.5 + sec.height, sec.posZ + 11.5);
        transitioning = true;
        requestRender();
      },
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      controlsApiRef.current = null;
    };
  }, [sections]);

  const t = getSiteTexts(cms.translations, lang).fanMeeting;

  return (
    <div className="relative w-full h-[500px] sm:h-[580px] rounded-3xl overflow-hidden border border-[#DCEEFF] bg-[#F5F9FC]">
      {/* Dedicated isolated WebGL canvas mount */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal Top-Left Unofficial Reference Marker */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <div className="px-3.5 py-2 rounded-xl bg-[#FFFFFF]/95 border border-[#DCEEFF] text-xs font-medium text-[#34495E] shadow-xs">
          {t.unofficialBadge}
        </div>
      </div>

      {/* Fallback if WebGL context unavailable */}
      {contextLost && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#F5F9FC] p-6 text-center space-y-2">
          <p className="text-sm font-semibold text-[#34495E]">{t.previewUnavailableTitle}</p>
          <p className="text-xs text-[#8294A5]">{t.previewUnavailableBody}</p>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (never covers center viewport, no backdrop-blur) */}
      <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-10 w-[94%] sm:w-auto max-w-[94vw] flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 min-h-[38px] rounded-xl bg-[#FFFFFF]/95 border border-[#DCEEFF] text-xs font-medium text-[#34495E] shadow-xs hover:bg-[#DCEEFF]/60 active:scale-[0.97] transition-all cursor-pointer"
        >
          {dockOpen ? <EyeOff className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>{dockOpen ? t.hideControls : t.showControls}</span>
        </button>

        {dockOpen && (
          <div className="bg-[#FFFFFF]/95 border border-[#DCEEFF] rounded-2xl p-2 shadow-sm flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => controlsApiRef.current?.zoomBy(0.84)}
              aria-label={t.zoomIn}
              title={t.zoomIn}
              className="min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-xl hover:bg-[#DCEEFF]/70 active:scale-[0.96] text-xs font-medium text-[#34495E] inline-flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <ZoomIn className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">{t.zoomIn}</span>
            </button>
            <button
              type="button"
              onClick={() => controlsApiRef.current?.zoomBy(1.18)}
              aria-label={t.zoomOut}
              title={t.zoomOut}
              className="min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-xl hover:bg-[#DCEEFF]/70 active:scale-[0.96] text-xs font-medium text-[#34495E] inline-flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <ZoomOut className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">{t.zoomOut}</span>
            </button>
            <button
              type="button"
              onClick={() => controlsApiRef.current?.rotateBy(-0.35)}
              aria-label={t.rotateLeft}
              title={t.rotateLeft}
              className="min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-xl hover:bg-[#DCEEFF]/70 active:scale-[0.96] text-xs font-medium text-[#34495E] inline-flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">{t.rotateLeft}</span>
            </button>
            <button
              type="button"
              onClick={() => controlsApiRef.current?.rotateBy(0.35)}
              aria-label={t.rotateRight}
              title={t.rotateRight}
              className="min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-xl hover:bg-[#DCEEFF]/70 active:scale-[0.96] text-xs font-medium text-[#34495E] inline-flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <RotateCw className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">{t.rotateRight}</span>
            </button>
            <button
              type="button"
              onClick={() => controlsApiRef.current?.panBy(0, -1.5)}
              aria-label="Pan Forward"
              className="min-h-[40px] min-w-[40px] p-1.5 rounded-xl hover:bg-[#DCEEFF]/70 active:scale-[0.96] text-[#34495E] inline-flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronUp className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => controlsApiRef.current?.panBy(0, 1.5)}
              aria-label="Pan Back"
              className="min-h-[40px] min-w-[40px] p-1.5 rounded-xl hover:bg-[#DCEEFF]/70 active:scale-[0.96] text-[#34495E] inline-flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronDown className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => controlsApiRef.current?.resetView()}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#DCEEFF]/75 hover:bg-[#DCEEFF] active:scale-[0.96] text-xs font-medium text-[#34495E] transition-all cursor-pointer"
            >
              {t.resetCamera}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

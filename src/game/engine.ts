import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { sfx } from './audio';
import {
  createCandleWreathModel,
  createMeatballLightsModel,
  createPuppyModel,
  createSparkyModel,
  createWizardModel,
  type MorphRig,
  type SparkyRig,
} from './characters';
import { ITEM_MAP, SCENE_MAP } from './data';
import { buildScene, type BuiltScene } from './scenes';
import { buildDim2Scene } from './scenes_dim2';
import { buildDim3Scene } from './scenes_dim3';
import { buildDim4Scene } from './scenes_dim4';
import { buildDim5And6Scene } from './scenes_dim5_6';
import { buildDim7Scene } from './scenes_dim7';
import { buildDim8And9Scene } from './scenes_dim8_9';
import { buildDim10Scene } from './scenes_dim10';
import {
  clearSave,
  getHighestDimensionSync,
  getSaveSummarySync,
  hasSavedGameSync,
  loadGame,
  recordHighestDimension,
  saveGame,
} from './storage';
import { createTextureBundle, type TextureBundle } from './textures';
import type {
  DialogueEntry,
  GameSnapshot,
  ItemId,
  ProjectedArrow,
  ProjectedHotspot,
  PuzzleFlags,
  SceneId,
  TeleportStage,
  WitchAnimPhase,
} from './types';

// Reusable scratch math objects (zero GC in render loop)
const _projVec = new THREE.Vector3();
const _stepTarget = new THREE.Vector3();
const _toTarget = new THREE.Vector3();

function freshPuzzleFlags(): PuzzleFlags {
  return {
    metPetrov: false,
    reasonerInspected: false,
    mirrorAligned: false,
    kilnSpinProgress: 0,
    ceramicInstalled: false,
    electrofluxInstalled: false,
    reactorIgnited: false,
    sunflowerTickled: false,
    impulseStep: 0,
    impulseCycles: 0,
    duckSqueaks: 0,
    laserAligned: false,
    mhdCharged: false,
    vanDeGraaffReady: false,
    cryoFilled: false,
    cryoPerpendicular: false,
    wavePulses: 0,
    dimension2Reached: false,
    metPetrovDim2: false,
    archiveUnlocked: false,
    plasmaCharged: false,
    plasmaHarvested: false,
    knotUntangleSteps: 0,
    storageInstalledDim2: false,
    plasmaInstalledDim2: false,
    arrowOfTimeInstalled: false,
    orionSynced: false,
    witchVisited: false,
    spectrometerDelivered: false,
    helium3Returned: false,
    dimension3Reached: false,
    spiderWebSpun: false,
    quantumFoamImplanted: false,
    mistCleared: false,
    waterSuperheated: false,
    helium3DeliveredMed: false,
    cryoSliceDone: false,
    higgsInstalled: false,
    darkEnergyInstalled: false,
    heaviumInstalled: false,
    adrenochromeTaken: false,
    dim3Refueled: false,
    dimension4Reached: false,
    babylonCandleLit: false,
    crystalEyeBuilt: false,
    smartDustScattered: false,
    titansAwakened: false,
    fourierPillarsAligned: 0,
    paperInverted: false,
    wetwareBuilt: false,
    entanglementUnlocked: false,
    entanglementKeyInserted: false,
    heliumGivenToWitch: false,
    angelMerged: false,
    cutePortalOpen: false,
    dimension5Reached: false,
    eventHorizonFixed: false,
    greysFoamCollected: false,
    spaghettifiedHome: false,
    dimension6Reached: false,
    timeCrowCollected: false,
    timeNoodleCollected: false,
    timeAntikytheraCollected: false,
    quantumComputerRepaired: false,
    hominoidsFoamInfused: false,
    dim6Helium3Loaded: false,
    timeMachineBuilt: false,
    dimension7Reached: false,
    escherMirrorReversed: false,
    reefSymphonyPlayed: false,
    libraryAstrolabeSet: false,
    quantumTunnelOnline: false,
    godelPathUnlocked: false,
    godelChordPlayed: false,
    dimension8Reached: false,
    dimension9Reached: false,
    dimension10Reached: false,
    constantTimeCollected: false,
    constantSubstrateCollected: false,
    constantLogosCollected: false,
    orreryCollected: false,
    dysonVacuumCollected: false,
    chosenShip: 'none',
    hyperverseAssembled: false,
    hawkingVacuumed: false,
    penroseLaunched: false,
    neutrinoBurstDone: false,
    digitalEarthReached: false,
    causewaySignalTuned: false,
    speedwayArchLit: false,
    troadPrismAligned: false,
    paperBridgeChimes: false,
    infernoBeaconLit: false,
    epochDialSynced: false,
  };
}

function detectSoftwareGl(): boolean {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

interface DriveJob {
  path: THREE.Vector3[];
  index: number;
  speed: number;
  targetScene?: SceneId;
  doorOpen: boolean;
  onComplete?: () => void;
}

export class GameEngine {
  private container: HTMLElement;
  private onSnapshot: (snap: GameSnapshot) => void;

  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private textures: TextureBundle | null = null;
  private sparky: SparkyRig | null = null;
  private puppyMorph: MorphRig | null = null;
  private wreathMorph: MorphRig | null = null;
  private meatballMorph: MorphRig | null = null;
  private wizardMorph: MorphRig | null = null;
  private activeScene: BuiltScene | null = null;

  private isSoftwareGl = false;
  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();
  private elapsed = 0;
  private lastUiSync = 0;

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private lastHoverRaycast = 0;

  // Game state
  private showTitle = true;
  private currentSceneId: SceneId = 'ZPE_EXTERIOR';
  private visited = new Set<SceneId>(['ZPE_EXTERIOR']);
  private collected = new Set<ItemId>();
  private installedBonus = new Set<ItemId>();
  private selectedItem: ItemId | null = null;
  private puzzle: PuzzleFlags = freshPuzzleFlags();
  private dialogue: DialogueEntry = {
    speaker: 'NARRATOR',
    text: 'Outside town sits the disabled Zero-Point Energy Facility — shaped like a giant concrete tardigrade, venting steam from both sides.',
  };
  private dialogueQueue: DialogueEntry[] = [
    {
      speaker: 'SPARKY',
      text: 'Whoa! That concrete water-bear looks sleepy. Tap the building to roll right up to its airlock door!',
    },
  ];
  private victoryShown = false;
  private victoryDim2Shown = false;
  private victoryFinaleShown = false;
  private dim6VictoryShown = false;
  private dim7VictoryShown = false;
  private dim9VictoryShown = false;
  private dim10VictoryShown = false;
  private highestDimension = getHighestDimensionSync();
  private witchPopupOpen = false;
  private witchAnimPhase: WitchAnimPhase = 'hidden';
  private witchAnimTimer = 0;
  private witchAnimDuration = 1.6;
  private angelMergePopupOpen = false;
  private moonFlightActive = false;
  private moonFlightTimer = 0;
  private webglError: string | null = null;
  private isTouchHint = false;
  private hasSave = hasSavedGameSync();
  private lastSavedAt: number | null = getSaveSummarySync()?.savedAt ?? null;

  // Teleportation & Spaghettification cinematic state
  private teleportStage: TeleportStage = 'none';
  private teleportTimer = 0;
  private teleportProgress = 0;
  private pendingTeleportTarget: SceneId = 'DIM2_INTERIOR';
  private teleportFromDim: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 = 1;
  private snapFlash = 0;
  private lastArcSound = 0;
  private spaghettifyActive = false;
  private spaghettifyTimer = 0;

  // Sparky animation state
  private sparkyYaw = Math.PI;
  private sparkyTargetYaw = Math.PI;
  private wheelSpin = 0;
  private honkBounce = 0;
  private headlightFlash = 0;
  private driveJob: DriveJob | null = null;
  private driveDoorOpen = 0;
  private isTransitioning = false;
  private cameraPosGoal = new THREE.Vector3(0, 5.8, 23.5);
  private cameraLookGoal = new THREE.Vector3(0, 3.4, -7.5);
  private currentLook = new THREE.Vector3(0, 3.4, -7.5);
  private victoryConfettiTimer = 0;

  // User 3D pan & zoom offsets (smoothly damped; reset cleanly on scene transitions)
  private userZoom = 1.0;
  private userZoomGoal = 1.0;
  private userPanX = 0;
  private userPanXGoal = 0;
  private userPanY = 0;
  private userPanYGoal = 0;
  private activePointers = new Map<number, { x: number; y: number }>();
  private dragStart: { x: number; y: number; moved: boolean } | null = null;
  private lastPinchDist = 0;
  private suppressNextClick = false;

  constructor(container: HTMLElement, onSnapshot: (snap: GameSnapshot) => void) {
    this.container = container;
    this.onSnapshot = onSnapshot;
    this.isTouchHint =
      typeof window !== 'undefined' &&
      (window.matchMedia('(hover: none)').matches ||
        window.matchMedia('(pointer: coarse)').matches ||
        window.innerWidth < 768);

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.25, 180);
    this.camera.position.copy(this.cameraPosGoal);
    this.camera.lookAt(this.cameraLookGoal);

    this.hemiLight = new THREE.HemisphereLight(0xb7dcf7, 0x6b6f5c, 0.95);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff0d4, 2.1);
    this.keyLight.position.set(18, 28, 22);
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 90;
    const d = 24;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x9ac8f0, 0.65);
    this.rimLight.position.set(-16, 12, -20);
    this.scene.add(this.rimLight);

    this.initRenderer();
  }

  private initRenderer() {
    try {
      this.isSoftwareGl = detectSoftwareGl();
      const renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = !this.isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(
        Math.max(1, this.container.clientWidth),
        Math.max(1, this.container.clientHeight),
      );
      this.keyLight.castShadow = !this.isSoftwareGl;

      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.touchAction = 'none';
      this.container.appendChild(renderer.domElement);

      renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
      renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored, false);
      renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
      renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
      renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
      renderer.domElement.addEventListener('pointercancel', this.handlePointerUp);
      renderer.domElement.addEventListener('wheel', this.handleWheel, { passive: false });
      renderer.domElement.addEventListener('click', this.handleClick);
      this.updateCameraProjection();

      const pmrem = new THREE.PMREMGenerator(renderer);
      this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();

      this.textures = createTextureBundle(renderer.capabilities.getMaxAnisotropy());
      this.sparky = createSparkyModel(this.textures);
      this.scene.add(this.sparky.group);

      this.puppyMorph = createPuppyModel();
      this.puppyMorph.group.visible = false;
      this.scene.add(this.puppyMorph.group);

      this.wreathMorph = createCandleWreathModel();
      this.wreathMorph.group.visible = false;
      this.scene.add(this.wreathMorph.group);

      this.meatballMorph = createMeatballLightsModel();
      this.meatballMorph.group.visible = false;
      this.scene.add(this.meatballMorph.group);

      this.wizardMorph = createWizardModel();
      this.wizardMorph.group.visible = false;
      this.scene.add(this.wizardMorph.group);

      this.renderer = renderer;
      this.loadScene('ZPE_EXTERIOR', false);

      if (!this.isSoftwareGl) {
        renderer.compile(this.scene, this.camera);
      }

      window.addEventListener('resize', this.handleResize);
      this.clock.start();
      this.emitSnapshot(true);
      this.tick();
    } catch (err) {
      this.webglError = err instanceof Error ? err.message : 'WebGL initialization failed.';
      this.emitSnapshot(true);
    }
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.webglError = 'Graphics context paused. Waiting to restore...';
    this.emitSnapshot(true);
  };

  private handleContextRestored = () => {
    this.webglError = null;
    this.emitSnapshot(true);
  };

  private updateCameraProjection() {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;
    this.camera.aspect = aspect;
    // Scale vertical FOV based on the smallest edge so narrow mobile portrait views zoom out to fit the scene width
    const baseHalfFov = THREE.MathUtils.degToRad(23);
    const portraitFov =
      aspect < 1
        ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(baseHalfFov) / Math.max(aspect, 0.44)))
        : 46;
    this.camera.fov = THREE.MathUtils.clamp(portraitFov, 46, 82);
    this.camera.updateProjectionMatrix();
  }

  private handleResize = () => {
    if (!this.renderer || this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.updateCameraProjection();
    this.renderer.setSize(w, h);
    this.isTouchHint =
      window.matchMedia('(hover: none)').matches ||
      window.matchMedia('(pointer: coarse)').matches ||
      w < 768;
    this.emitSnapshot(true);
  };

  private afterDraw(cb: () => void) {
    if (!this.renderer || this.disposed) return;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed || !this.renderer) return;
    const dt = Math.min(0.05, Math.max(0.001, this.clock.getDelta()));
    this.elapsed += dt;

    // Advance Moon Helium-3 shuttle Easter egg animation when active
    if (this.moonFlightActive) {
      this.moonFlightTimer += dt;
      if (this.moonFlightTimer >= 5.2) {
        this.completeMoonFlight();
      }
    }

    // Advance multi-stage teleportation cinematic when active
    let shakeAmt = 0;
    if (this.teleportStage !== 'none') {
      this.teleportTimer += dt;
      if (this.teleportStage === 'interior_spin') {
        const dur = 3.0;
        this.teleportProgress = Math.min(1, this.teleportTimer / dur);
        shakeAmt = 0.06 + this.teleportProgress * 0.24;
        if (this.elapsed - this.lastArcSound > 0.26 - this.teleportProgress * 0.14) {
          this.lastArcSound = this.elapsed;
          sfx.teslaArc(0.55 + this.teleportProgress * 0.65);
        }
        if (this.teleportTimer >= dur) {
          this.teleportStage = 'exterior_arc';
          this.teleportTimer = 0;
          this.teleportProgress = 0;
          this.loadScene('ZPE_TELEPORT_OUT', false);
          this.setDialogue(
            'NARRATOR',
            'Outside, steam and mist billow around all eight concrete legs as Lichtenberg arcs expand wider than the tardigrade itself!',
          );
        }
      } else if (this.teleportStage === 'exterior_arc') {
        const dur = 3.6;
        this.teleportProgress = Math.min(1, this.teleportTimer / dur);
        shakeAmt = 0.08 + Math.pow(this.teleportProgress, 1.5) * 0.34;
        if (this.elapsed - this.lastArcSound > 0.24 - this.teleportProgress * 0.13) {
          this.lastArcSound = this.elapsed;
          sfx.teslaArc(0.75 + this.teleportProgress * 0.85);
        }
        if (this.teleportTimer >= dur) {
          this.teleportStage = 'snapped';
          this.teleportTimer = 0;
          this.teleportProgress = 0;
          this.snapFlash = 1.0;
          sfx.teleportSnap();
          this.setDialogue(
            'NARRATOR',
            this.teleportFromDim === 2
              ? 'SNAP! The concrete tardigrade pops out of New Bedrock — leaving a depressed couch-like footprint in the desert sand and a spidery Lichtenberg scar.'
              : this.teleportFromDim === 3
                ? 'SNAP! The concrete tardigrade vanishes from the Arcane Spire — leaving a depressed footprint in the violet mist floor and a glowing Lichtenberg scar.'
                : this.teleportFromDim === 4
                  ? 'SNAP! The Fairy Origami Tardigrade pops straight through the pastel sky — leaving shimmering rose-gold origami dust and a starlight Lichtenberg scar!'
                  : this.teleportFromDim === 5
                    ? 'SNAP! The restored Tardigrade leaps from the Cute Fire Horizon — trailing embers and a cheerful Lichtenberg scar.'
                    : this.teleportFromDim === 6
                      ? 'SNAP! The Time Machine Tardigrade — Quantum Computer and Hominoid cryo pods intact — vaults cleanly into the Timeless Quantum Continuum!'
                      : 'SNAP! The entire concrete tardigrade pops out of the scene — leaving only a depressed couch-like footprint in the faded grass and a narrow spidery Lichtenberg scar.',
          );
          this.emitSnapshot(true);
        }
      } else if (this.teleportStage === 'snapped') {
        const dur = 3.1;
        this.teleportProgress = Math.min(1, this.teleportTimer / dur);
        shakeAmt = Math.max(0, (1 - this.teleportProgress * 3.5) * 0.28);
        if (this.teleportTimer >= dur) {
          this.finishTeleportToDim2();
        }
      }
    }

    // Advance Witch reverse-teleport entrance/departure timing
    let witchProgress = 1;
    if (this.witchAnimPhase === 'entering' || this.witchAnimPhase === 'leaving') {
      this.witchAnimTimer += dt;
      witchProgress = Math.min(1, this.witchAnimTimer / this.witchAnimDuration);
      if (witchProgress >= 1) {
        if (this.witchAnimPhase === 'entering') {
          this.witchAnimPhase = 'idle';
        } else {
          this.witchAnimPhase = 'hidden';
        }
        this.witchAnimTimer = 0;
        this.emitSnapshot(true);
      }
    }

    // Advance Sparky Spaghettification warp (Dimension 5 -> Dimension 6 Home Time Lab)
    if (this.spaghettifyActive && this.sparky) {
      this.spaghettifyTimer += dt;
      const t = Math.min(1, this.spaghettifyTimer / 2.2);
      const stretch = 1 + t * 3.8;
      const pinch = Math.max(0.28, 1 - t * 0.68);
      this.sparky.group.scale.set(pinch, stretch, pinch);
      this.sparky.group.position.z = THREE.MathUtils.lerp(-4.6, -6.6, t);
      this.sparky.group.position.y = Math.sin(t * Math.PI) * 2.4;
      this.sparkyYaw += dt * (4 + t * 14);
      shakeAmt = Math.max(shakeAmt, 0.14 * t);
      if (this.spaghettifyTimer >= 2.2) {
        this.spaghettifyActive = false;
        this.spaghettifyTimer = 0;
        this.isTransitioning = false;
        this.driveJob = null;
        this.snapFlash = 1.0;
        sfx.teleportSnap();
        this.puzzle.spaghettifiedHome = true;
        this.puzzle.dimension6Reached = true;
        this.loadScene('DIM6_TIME_LAB', true);
      }
    }

    // Smoothly decay white snap flash
    if (this.snapFlash > 0) {
      this.snapFlash = THREE.MathUtils.damp(this.snapFlash, 0, 4.6, dt);
      if (this.snapFlash < 0.01) this.snapFlash = 0;
    }

    // Smooth user pan & zoom
    this.userZoom = THREE.MathUtils.damp(this.userZoom, this.userZoomGoal, 8, dt);
    this.userPanX = THREE.MathUtils.damp(this.userPanX, this.userPanXGoal, 8, dt);
    this.userPanY = THREE.MathUtils.damp(this.userPanY, this.userPanYGoal, 8, dt);

    // Update camera smoothly with subtle living breathing sway (+ user pan/zoom + shake)
    const swayX = Math.sin(this.elapsed * 0.42) * 0.14 + (shakeAmt > 0 ? (Math.random() - 0.5) * shakeAmt : 0);
    const swayY = Math.cos(this.elapsed * 0.36) * 0.08 + (shakeAmt > 0 ? (Math.random() - 0.5) * shakeAmt : 0);
    const zoomedZ =
      this.cameraLookGoal.z + (this.cameraPosGoal.z - this.cameraLookGoal.z) * this.userZoom;
    const zoomedY =
      this.cameraLookGoal.y + (this.cameraPosGoal.y - this.cameraLookGoal.y) * this.userZoom;

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.cameraPosGoal.x + this.userPanX + swayX, 4.5, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, zoomedY + this.userPanY + swayY, 4.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, zoomedZ, 4.5, dt);
    this.currentLook.x = THREE.MathUtils.damp(this.currentLook.x, this.cameraLookGoal.x + this.userPanX * 0.85, 5.5, dt);
    this.currentLook.y = THREE.MathUtils.damp(this.currentLook.y, this.cameraLookGoal.y + this.userPanY * 0.65, 5.5, dt);
    this.currentLook.z = THREE.MathUtils.damp(this.currentLook.z, this.cameraLookGoal.z, 5.5, dt);
    this.camera.lookAt(this.currentLook);

    // Update Sparky drive choreography (2.5D depth scaling happens naturally via perspective!)
    if (this.sparky && this.activeScene) {
      if (this.driveJob) {
        const target = this.driveJob.path[this.driveJob.index];
        _stepTarget.copy(target);
        _toTarget.subVectors(_stepTarget, this.sparky.group.position);
        _toTarget.y = 0;
        const dist = _toTarget.length();
        if (this.driveJob.doorOpen) {
          this.driveDoorOpen = THREE.MathUtils.damp(this.driveDoorOpen, 1, 5.2, dt);
        }
        if (dist < 0.32) {
          if (this.driveJob.index + 1 < this.driveJob.path.length) {
            this.driveJob.index++;
          } else {
            const done = this.driveJob;
            this.driveJob = null;
            if (done.targetScene) {
              this.loadScene(done.targetScene, true);
              this.isTransitioning = false;
            }
            done.onComplete?.();
            this.emitSnapshot(true);
          }
        } else {
          const desiredYaw = Math.atan2(_toTarget.x, _toTarget.z);
          this.sparkyTargetYaw = desiredYaw;
          const moveDist = Math.min(dist, this.driveJob.speed * dt);
          _toTarget.normalize().multiplyScalar(moveDist);
          this.sparky.group.position.add(_toTarget);
          this.wheelSpin += moveDist * 2.8;
          // Playful road bounce while driving
          this.sparky.bodyGroup.position.y = Math.abs(Math.sin(this.elapsed * 14)) * 0.08;
        }
      } else {
        this.driveDoorOpen = THREE.MathUtils.damp(this.driveDoorOpen, 0, 4, dt);
        // Idle engine gentle purr + honk bounce!
        this.honkBounce = THREE.MathUtils.damp(this.honkBounce, 0, 7, dt);
        this.sparky.bodyGroup.position.y = Math.sin(this.elapsed * 3.1) * 0.025 + this.honkBounce * 0.32;
        const squash = 1 + this.honkBounce * 0.08;
        this.sparky.bodyGroup.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
      }

      // Smooth yaw rotation (shortest arc)
      let yawDelta = this.sparkyTargetYaw - this.sparkyYaw;
      while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
      while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
      this.sparkyYaw += yawDelta * Math.min(1, dt * 8.5);
      this.sparky.group.rotation.y = this.sparkyYaw;

      // Spin all 4 wheels
      for (let i = 0; i < this.sparky.wheels.length; i++) {
        this.sparky.wheels[i].rotation.x = this.wheelSpin;
      }

      // Headlight flash on honk
      this.headlightFlash = THREE.MathUtils.damp(this.headlightFlash, 0, 5.5, dt);
      const glow = 0.55 + this.headlightFlash * 2.6;
      this.sparky.headlightMats.forEach((m) => {
        m.emissiveIntensity = glow;
      });

      this.syncActiveMorph(dt, this.driveJob ? this.driveJob.speed : 0);

      this.activeScene.update(dt, this.elapsed, {
        puzzle: this.puzzle,
        collected: this.collected,
        driveDoorOpen: this.driveDoorOpen,
        teleportStage: this.teleportStage,
        teleportProgress: this.teleportProgress,
        witchAnimPhase: this.witchAnimPhase,
        witchAnimProgress: witchProgress,
      });
    }

    if (this.victoryConfettiTimer > 0) {
      this.victoryConfettiTimer = Math.max(0, this.victoryConfettiTimer - dt);
    }

    this.renderer.render(this.scene, this.camera);

    // Sync projected arrow & hotspot positions at ~30fps max to keep React crisp and light
    if (this.elapsed - this.lastUiSync > 0.033) {
      this.lastUiSync = this.elapsed;
      this.emitSnapshot(false);
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private loadScene(id: SceneId, announce = true) {
    if (!this.textures || !this.sparky) return;

    if (this.activeScene) {
      this.scene.remove(this.activeScene.root);
      this.activeScene.dispose();
    }
    this.spaghettifyActive = false;
    this.spaghettifyTimer = 0;

    const built =
      buildDim10Scene(id, this.textures) ??
      buildDim8And9Scene(id, this.textures) ??
      buildDim7Scene(id, this.textures) ??
      buildDim5And6Scene(id, this.textures) ??
      buildDim4Scene(id, this.textures) ??
      buildDim3Scene(id, this.textures) ??
      buildDim2Scene(id, this.textures, this.teleportFromDim) ??
      buildScene(id, this.textures);
    this.activeScene = built;
    this.currentSceneId = id;
    this.visited.add(id);
    this.highestDimension = recordHighestDimension(SCENE_MAP[id]?.dimension ?? 1);
    this.scene.add(built.root);

    // Reset pan/zoom cleanly per scene
    this.userZoom = 1.0;
    this.userZoomGoal = 1.0;
    this.userPanX = 0;
    this.userPanXGoal = 0;
    this.userPanY = 0;
    this.userPanYGoal = 0;

    // Lighting & atmosphere tuning per scene
    this.scene.background = new THREE.Color(built.skyColor);
    this.scene.fog = new THREE.Fog(built.fogColor, built.fogNear, built.fogFar);
    this.hemiLight.color.setHex(built.hemiSky);
    this.hemiLight.groundColor.setHex(built.hemiGround);
    this.hemiLight.intensity = built.hemiIntensity;
    this.keyLight.color.setHex(built.keyColor);
    this.keyLight.intensity = built.keyIntensity;
    this.keyLight.position.copy(built.keyPos);

    // Place camera & Sparky cleanly
    this.cameraPosGoal.copy(built.cameraPos);
    this.cameraLookGoal.copy(built.cameraLookAt);
    this.camera.position.copy(built.cameraPos);
    this.currentLook.copy(built.cameraLookAt);
    this.camera.lookAt(built.cameraLookAt);

    this.sparky.group.position.copy(built.carSpawn);
    this.sparky.group.scale.setScalar(built.carBaseScale);
    this.sparkyYaw = built.carSpawnYaw;
    this.sparkyTargetYaw = built.carSpawnYaw;
    this.sparky.group.rotation.y = built.carSpawnYaw;
    this.driveDoorOpen = 0;
    this.syncActiveMorph(0.016, 0);

    if (announce) {
      this.announceSceneEntry(id);
      if (id !== 'ZPE_TELEPORT_OUT' && !this.showTitle) {
        void this.persistSave();
      }
    }
    this.emitSnapshot(true);
  }

  private syncActiveMorph(dt: number, moveSpeed: number) {
    if (!this.sparky) return;
    const dim = SCENE_MAP[this.currentSceneId]?.dimension ?? 1;
    const activeMorph: MorphRig | null =
      dim === 2
        ? this.puppyMorph
        : dim === 3
          ? this.wreathMorph
          : dim === 8
            ? this.meatballMorph
            : dim === 9
              ? this.wizardMorph
              : null;

    this.sparky.group.visible = !activeMorph;
    const allMorphs: Array<MorphRig | null> = [
      this.puppyMorph,
      this.wreathMorph,
      this.meatballMorph,
      this.wizardMorph,
    ];
    for (const m of allMorphs) {
      if (!m) continue;
      const isCurrent = m === activeMorph;
      m.group.visible = isCurrent;
      if (isCurrent) {
        m.group.position.copy(this.sparky.group.position);
        m.group.rotation.copy(this.sparky.group.rotation);
        m.group.scale.copy(this.sparky.group.scale);
        m.update(dt, this.elapsed, moveSpeed, this.wheelSpin);
      }
    }
  }

  private announceSceneEntry(id: SceneId) {
    if (id === 'ZPE_INTERIOR') {
      if (!this.puzzle.metPetrov) {
        this.puzzle.metPetrov = true;
        this.setDialogueSequence([
          {
            speaker: 'NARRATOR',
            text: 'The blast doors seal behind Sparky with a heavy thump. Amber warning lights flicker across the arched concrete chamber.',
          },
          {
            speaker: 'DR_PETROV',
            text: 'Oh, thank goodness you rolled in, Sparky! Our Zero-Point Reactor went offline because of a cracked Regressive Reasoner.',
          },
          {
            speaker: 'DR_PETROV',
            text: 'It works 1-to-1 with the next dimension over: they send us energy while we send them insane amounts of information to parse! Net energy generated is zero because the dimension 2 levels up foots the bill.',
          },
          {
            speaker: 'DR_PETROV',
            text: 'Find a new Ceramic Plate at Sunbeam Foundry and fresh Electroflux at the Plasma Dome so we can get back online — and ready to teleport!',
          },
          {
            speaker: 'SPARKY',
            text: 'Count on me, Doc! I will head back outside and check the fork in the road to find both parts.',
          },
        ]);
      } else if (this.puzzle.reactorIgnited) {
        this.setDialogue(
          'DR_PETROV',
          'That 1-to-1 swap with the next dimension is locked in! Pull the lever anytime if you want to trigger the transit jump again.',
        );
      } else if (this.collected.has('CERAMIC_PLATE') && this.collected.has('ELECTROFLUX')) {
        this.setDialogue(
          'DR_PETROV',
          'You found both parts! Tap the cracked Regressive Reasoner to install the Ceramic Plate and Electroflux.',
        );
      } else {
        this.setDialogue(
          'DR_PETROV',
          'Still need a Ceramic Plate (Sunbeam Foundry) and Electroflux (Plasma Dome) to repair the Regressive Reasoner.',
        );
      }
      return;
    }

    if (id === 'ZPE_EXTERIOR') {
      if (this.puzzle.reactorIgnited) {
        this.setDialogue(
          'NARRATOR',
          'The concrete tardigrade gleams peacefully in the sun. Only gentle wisps of clean steam rise from its side vents!',
        );
      } else if (this.puzzle.metPetrov) {
        this.setDialogue(
          'SPARKY',
          'Take the arrow on the right toward the Research Town Fork to search for a Ceramic Plate and Electroflux!',
        );
      } else {
        this.setDialogue(
          'SPARKY',
          'Tap the concrete tardigrade building or the Enter Facility arrow to drive inside!',
        );
      }
      return;
    }

    if (id === 'DIM1_CAUSEWAY') {
      this.setDialogue(
        'NARRATOR',
        'A straight one-way campus causeway stretches between the Tesla pylons — linking the Concrete Tardigrade Courtyard directly to Research Parkway Fork.',
      );
      return;
    }

    if (id === 'TOWN_FORK') {
      this.setDialogueSequence([
        {
          speaker: 'NARRATOR',
          text: 'Research Parkway splits ahead! West leads to Sunbeam Ceramic Foundry, east leads to the Plasma Dome, and north loops past the Wave Track.',
        },
        {
          speaker: 'SIGNPOST',
          text: 'Choose any branch arrow on the road to drive there.',
        },
      ]);
      return;
    }

    if (id === 'CERAMIC_FOUNDRY') {
      this.setDialogue(
        'SPARKY',
        this.collected.has('CERAMIC_PLATE')
          ? 'The inertial blades are spinning smoothly! Springy Garage is just to the left if we want a bonus patent part.'
          : 'Tap the Solar Mirror to heat the inertial kiln, then grab that fresh Ceramic Plate!',
      );
      return;
    }

    if (id === 'GARAGE') {
      this.setDialogue(
        'NARRATOR',
        'Cozy wood beams smell like warm oil and springs. The electromagnet bench hums softly beside a tiny rubber duck.',
      );
      return;
    }

    if (id === 'PLASMA_DOME') {
      this.setDialogue(
        'SPARKY',
        this.collected.has('ELECTROFLUX')
          ? 'Got the Electroflux! Check out Cryo Dock to the right for a bonus cooling loop, or head back to the reactor.'
          : 'Ooh, shiny dome! Align the He-Ne Laser, charge the MHD Plates, and tap the Van de Graaff sphere to condense Electroflux.',
      );
      return;
    }

    if (id === 'CRYO_DOCK') {
      this.setDialogue(
        'NARRATOR',
        'Chilly vapor drifts off liquid nitrogen tanks. Fill the closed tubular loop and tilt it 90 degrees perpendicular to gravity!',
      );
      return;
    }

    if (id === 'WAVE_TRACK') {
      this.setDialogue(
        'NARRATOR',
        'Spring-linked rollers ring the ribbed stator oval. Tap the Wave Actuators to launch a traveling wave around the rotor!',
      );
      return;
    }

    if (id === 'DIM2_INTERIOR') {
      if (!this.puzzle.metPetrovDim2) {
        this.puzzle.metPetrovDim2 = true;
        this.setDialogueSequence([
          {
            speaker: 'NARRATOR',
            text: 'With a soft pop, the concrete tardigrade settles into the next dimension. The reactor hums dimly — the plasma tank is completely empty and the ceramic storage bay has been dismantled and archived.',
          },
          {
            speaker: 'DR_PETROV',
            text: 'Welcome to the next dimension, Sparky! Obviously we are out of plasma again, and someone archived our ceramic storage unit.',
          },
          {
            speaker: 'DR_PETROV',
            text: 'We also need to bolt an Arrow of Time Module onto the reactor so we can untangle the wormhole knots trapping their previous Orion ship mid-transit!',
          },
          {
            speaker: 'SPARKY',
            text: 'Wait until you see what town we landed in! Let us roll outside and explore.',
          },
        ]);
      } else if (this.puzzle.orionSynced) {
        this.setDialogue(
          'DR_PETROV',
          'The Arrow of Time Module is locked, Orion’s wormhole knots are untangled, and New Bedrock’s fusion space program is live!',
        );
      } else {
        this.setDialogue(
          'DR_PETROV',
          'Install the Ceramic Storage Unit, Fresh Plasma Cell, and Arrow of Time Module right into the reactor housing!',
        );
      }
      return;
    }

    if (id === 'DIM2_EXTERIOR') {
      this.setDialogueSequence([
        {
          speaker: 'NARRATOR',
          text: 'Under a coral ringed-planet sky stands New Bedrock Spaceport — Googie flying-saucer pods perched on prehistoric carved sandstone pillars!',
        },
        {
          speaker: 'SPARKY',
          text: 'Whoa! It is like The Jetsons collided with The Flintstones! Head right toward Skypath & Quarry Fork to help reignite their fusion space program.',
        },
      ]);
      return;
    }

    if (id === 'DIM2_SPEEDWAY') {
      this.setDialogue(
        'NARRATOR',
        'Googie chrome arches frame a straight prehistoric sandstone highway linking New Bedrock’s Tardigrade Spaceport to Skypath Fork!',
      );
      return;
    }

    if (id === 'DIM2_FORK') {
      this.setDialogue(
        'SIGNPOST',
        'West: Archive Quarry (Ceramic Storage). East: Fusion Launchpad (Fresh Plasma & Rocket). North: Chrono Observatory (Arrow of Time & Orion Knot).',
      );
      return;
    }

    if (id === 'ARCHIVE_QUARRY') {
      this.setDialogue(
        'SPARKY',
        this.collected.has('CERAMIC_STORAGE')
          ? 'Got the archived Ceramic Storage Unit! Back to the Skypath Fork.'
          : 'Tap the lever on the left to unseal the sandstone vault and rescue our dismantled Ceramic Storage Unit!',
      );
      return;
    }

    if (id === 'FUSION_LAUNCHPAD') {
      this.setDialogue(
        'NARRATOR',
        this.puzzle.orionSynced
          ? 'Chrome fins gleam above a roar of turquoise fusion fire — New Bedrock’s space program is cleared for Orion!'
          : 'A retro chrome-and-coral rocket sits ready on a carved stone launchpad beside Foreman Rubble and a glowing Plasma Cell.',
      );
      return;
    }

    if (id === 'CHRONO_OBSERVATORY') {
      this.setDialogue(
        'NARRATOR',
        this.puzzle.knotUntangleSteps >= 2
          ? 'Welcome to the sunlit Glass Informatics Tree Lobby! The Orion knot glides smoothly — take the Arrow of Time Module.'
          : 'Sunlight pours through the Corning-style glass atrium onto the Informatics Tree. Tap the tangled Orion wormhole knot twice to unlock the Arrow of Time Module!',
      );
      return;
    }

    if (id === 'DIM3_INTERIOR') {
      this.setDialogueSequence([
        {
          speaker: 'DR_PETROV',
          text: 'Welcome to the Arcane Quantum Spire! We need a Higgs Boson, Dark Energy, Heavium-H₂O, and synthesized Adrenochrome so Sparky does not freeze up before the Paper Fairy jump.',
        },
        {
          speaker: 'SPARKY',
          text: 'Let us head down to the Mist Crossroads and check all four weird wings!',
        },
      ]);
      return;
    }

    if (id === 'DIM3_EXTERIOR') {
      this.setDialogue(
        'NARRATOR',
        'Violet mist swirls around the Obsidian Concrete Tardigrade Spire outside! Follow the right lane to reach the Coherence T-Junction.',
      );
      return;
    }

    if (id === 'DIM3_T_ROAD') {
      this.setDialogue(
        'SIGNPOST',
        '90° T-Junction ahead! Turn left for Mist Crossroads Fork (Spider Vatican, Anti-Timer, Stability Island) or right for Reptilian Cryo Med.',
      );
      return;
    }

    if (id === 'DIM3_FORK') {
      this.setDialogue(
        'SIGNPOST',
        'West: Spider Queen’s Vatican (Higgs). North: Anti-Timer Lab (Dark Energy). East: Island of Stability (Heavium-H₂O). South-East: Reptilian Cryo Med (deliver He-3 for Adrenochrome).',
      );
      return;
    }

    if (id === 'SPIDER_VATICAN') {
      this.setDialogue(
        'SPIDER_QUEEN',
        'In my obsidian basilica, mass is silk woven across the Higgs field. Spin the golden silk loom on the left to condense a Higgs Boson flask!',
      );
      return;
    }

    if (id === 'QUANTUM_TIMELAB') {
      this.setDialogue(
        'NARRATOR',
        'Laser-locked servers shield boiling quantum foam beneath the Automated Wormhole Anti-Timer. Pull the left lever to implant the foam and unlock Dark Energy!',
      );
      return;
    }

    if (id === 'STABILITY_ISLAND') {
      this.setDialogue(
        'NARRATOR',
        'Activate the Coherence Beacon to part the mist, then pull the boiler lever to superheat H₂O and stabilize Heavium-H₂O!',
      );
      return;
    }

    if (id === 'REPTILIAN_MED') {
      this.setDialogue(
        'REPTILE_DOC',
        'Sssalutations! Deliver your lunar Helium-3 to unseal the cryo bulkhead door, then pull the 0 K slicer lever so our elders can slice their third-eye memories and earn your Adrenochrome.',
      );
      return;
    }

    if (id === 'PAPER_HUB') {
      this.setDialogue(
        'FAIRY_QUEEN',
        this.puzzle.cutePortalOpen
          ? 'The Robotic Angel and translucent Transformer merged! Step into the Cute Portal of Fire on the right to enter Dimension 5!'
          : this.puzzle.paperInverted
            ? 'The paper plane turned inside out! Unlock Quantum Entanglement, meet Astrid with Helium-3, or visit the Wetware Aeon Core!'
            : 'Welcome to the Fair Paper Dimension! Unlock Quantum Entanglement (left), bring Helium-3 to Astrid (right), or explore the labs!',
      );
      return;
    }

    if (id === 'DIM4_EXTERIOR') {
      this.setDialogue(
        'SPARKY',
        'Whoa — look at all those origami mountains and kites surrounding our Concrete Tardigrade outside! Follow the sparkly starlight road back to the 5-way Fair Hub anytime!',
      );
      return;
    }

    if (id === 'CONTEXT_SIM_LAB') {
      this.setDialogue(
        'NARRATOR',
        'Light the Babylon Candle, build Crystalline Eyes, and scatter Smart Dust to pop the flat 2D reptilian ship into crisp 3D!',
      );
      return;
    }

    if (id === 'TITAN_ELECTRON_FORGE') {
      this.setDialogue(
        'TITAN',
        'Awaken us, then align Observation, Logos, and Velocity in harmonic Fourier ratios to forge the Second Electron Core and invert the Paper Dimension!',
      );
      return;
    }

    if (id === 'AEON_WETWARE_CORE') {
      this.setDialogue(
        'FAIRY_QUEEN',
        'Everything turned inside out into a living glass conservatory! Pull the lever to grow the biological B-Tree of Aeons — living memories indexed forever!',
      );
      return;
    }

    if (id === 'DIM5_LAB') {
      this.setDialogue(
        'DR_PETROV',
        'Our Concrete Tardigrade Lab is back beside that adorable Portal of Fire! Visit the USS Event Horizon (left) for a Dark Energy Refill and the Zeta Greys (right) for Pure Quantum Foam.',
      );
      return;
    }

    if (id === 'DIM5_EXTERIOR') {
      this.setDialogue(
        'NARRATOR',
        'A warm pastel Portal aurora rings our restored Concrete Tardigrade outside! Drive right onto the Horizon T-Junction.',
      );
      return;
    }

    if (id === 'DIM5_T_ROAD') {
      this.setDialogue(
        'SIGNPOST',
        'Horizon T-Road: Left leads to USS Event Horizon, right leads to the Zeta Greys Saucer, and straight ahead runs to the Spaghettification Funnel!',
      );
      return;
    }

    if (id === 'EVENT_HORIZON_SHIP') {
      this.setDialogue(
        'CAPTAIN_EVENT',
        'Welcome aboard the USS Event Horizon — Cute Edition! Don’t mind the missing eyes, Sparky; spin the Gravity Drive lever to grab a Dark Energy Refill!',
      );
      return;
    }

    if (id === 'GREYS_OBSERVATORY') {
      this.setDialogue(
        'GREY_ALIEN',
        'Greetings, purple pickup truck. Harmonize our Planck basin to stabilize Pure Quantum Foam before spaghettification.',
      );
      return;
    }

    if (id === 'SPAGHETTI_VORTEX') {
      this.setDialogue(
        'WITCH',
        'Ready to go home? Once Dark Energy and Quantum Foam are aboard, tap the vortex to stretch like spaghetti back to your Zero-Point Time Machine!',
      );
      return;
    }

    if (id === 'DIM6_TIME_LAB') {
      this.setDialogue(
        'DR_PETROV',
        'Welcome home! Now collect Crow Bones (1680), Android New Noodle (3099), and Antikythera (100 BCE) — notice the entire scenery shifts every epoch!',
      );
      return;
    }

    if (id === 'DIM6_EXTERIOR') {
      this.setDialogue(
        'NARRATOR',
        'Back home in daylight outside the Concrete Tardigrade Time Lab! Follow the road right to the Chrono-Epoch Crossroads.',
      );
      return;
    }

    if (id === 'DIM6_EPOCH_ROAD') {
      this.setDialogue(
        'SIGNPOST',
        'Three eras branch from one asphalt road: 1680 Vampire Crypt (up-left), 100 BCE Antikythera Temple (ahead), and 3099 Ramen City (up-right)!',
      );
      return;
    }

    if (id === 'VAMPIRE_CRYPT') {
      this.setDialogue(
        'VAMPIRE',
        'Ah, a nocturnal visitor from the future! Ring our acoustic crimson bell chime to earn the resonant Bones of Crow.',
      );
      return;
    }

    if (id === 'ANDROID_RAMEN_CITY') {
      this.setDialogue(
        'ANDROID_CHEF',
        'Order up! Tap the Plasma Ramen Wok to simmer a superfluid Android New Noodle for your Zero-Point Time Machine!',
      );
      return;
    }

    if (id === 'ANTIKYTHERA_TEMPLE') {
      this.setDialogue(
        'WITCH',
        'Here in sunlit 100 BCE, bronze epicyclic gears govern all of time. Turn the Antikythera gears to claim the Master Time Dial!',
      );
      return;
    }

    if (id === 'DIM7_CHRONO_LIBRARY') {
      this.setDialogue(
        'WITCH',
        this.puzzle.godelPathUnlocked || this.puzzle.quantumTunnelOnline
          ? 'The center-center archway straight ahead is glowing! Drive right through the middle into Dimension 8: the Musical Gödel Path!'
          : 'Set the Timeless Astrolabe and pull the green lever to open the center-center archway to Dimension 8 — or tap Reset Dim 7 Relics anytime to replay this level!',
      );
      return;
    }

    if (id === 'DIM8_GODEL_PATH') {
      this.puzzle.dimension8Reached = true;
      this.setDialogueSequence([
        {
          speaker: 'NARRATOR',
          text: 'Measure I of the Musical Gödel Path opens ahead! Two glowing side turns branch to Dim 1 (Town Fork) & Dim 2 (Skypath Fork), while the piano-key boulevard leads straight ahead.',
        },
        {
          speaker: 'SPARKY',
          text: 'Play the Gödel-Bach Chord in the middle or keep rolling straight forward toward Measure II!',
        },
      ]);
      return;
    }

    if (id === 'DIM8_GODEL_MID') {
      this.puzzle.dimension8Reached = true;
      this.setDialogue(
        'NARRATOR',
        'Measure II of the straight Gödel road: three side turn-offs branch cleanly to Dim 3 (Mist Crossroads), Dim 4 (5-Way Fair Hub), and Dim 5 (Horizon T-Road). Keep rolling straight for the Final Cadence!',
      );
      return;
    }

    if (id === 'DIM8_GODEL_FINALE') {
      this.puzzle.dimension8Reached = true;
      this.setDialogue(
        'SPARKY',
        'Final Cadence! Two side turns lead to Dim 6 (Epoch Crossroads) & Dim 7 (Tunnel Hub), and straight ahead both Astrid and Dr. Petrov are waving by the Dimension 9 portal!',
      );
      return;
    }

    if (id === 'DIM9_THRESHOLD') {
      const firstArrival = !this.puzzle.dimension9Reached;
      this.puzzle.dimension9Reached = true;
      if (firstArrival && !this.dim9VictoryShown) {
        this.dim9VictoryShown = true;
        this.victoryConfettiTimer = 10;
        sfx.godelChord();
      }
      this.setDialogueSequence([
        {
          speaker: 'WITCH',
          text: 'Welcome to Dimension 9 — Beyond the Gödel Horizon! Every strange loop, fork, and symphony led right here.',
        },
        {
          speaker: 'DR_PETROV',
          text: 'Look right past the horizon! A glowing pathway opens straight into Dimension 10: the Hyperverse Lab!',
        },
      ]);
      return;
    }

    if (id === 'DIM10_LAB') {
      this.puzzle.dimension10Reached = true;
      this.setDialogueSequence([
        {
          speaker: 'DR_PETROV',
          text: 'See, Earth isn’t only full of dust — it’s a fusion-based ship full of stories that take the universe a long time to think about and sort out!',
        },
        {
          speaker: 'WITCH',
          text: 'Pick a foam-capable ship (Quantum Phone, Star Grid, or Psychopomp), gather Time, Substrate, Logos, the Orrery, and a Dyson Vacuum — then sling through the Kerr black hole to Orion!',
        },
      ]);
      return;
    }

    if (id === 'DIM10_CROSSROADS') {
      this.setDialogue(
        'SIGNPOST',
        'West: Multi-Planet Orrery (Time & Substrate). East: Daemon Court (Logos & Dyson Vacuum). Up-Left: Kerr Black Hole. Up-Right: Orion Neutrino Array.',
      );
      return;
    }

    if (id === 'DIM10_ORRERY_PLANETS') {
      this.setDialogue(
        'NARRATOR',
        'Harmonic planets orbit in brass resonance beside Unit-42 Robot and a friendly Vampire. Collect the Orrery plus the Time and Substrate Universal Constants!',
      );
      return;
    }

    if (id === 'DIM10_DAEMON_COURT') {
      this.setDialogue(
        'NARRATOR',
        'Vampires, Zombies, Robots, and Computer Daemons gather beneath one skyline! Collect the Logos Constant and the Dyson Vacuum for Hawking radiation cleanup.',
      );
      return;
    }

    if (id === 'DIM10_KERR_HORIZON') {
      this.setDialogue(
        'NARRATOR',
        'The spinning Kerr black hole looms ahead! Clean up Hawking radiation with the Dyson Vacuum first so it doesn’t haunt us, then run the Penrose maneuver to become an FTL neutrino!',
      );
      return;
    }

    if (id === 'DIM10_ORION_ARRAY') {
      this.setDialogue(
        'NARRATOR',
        'Orion’s geodesic neutrino detector awaits! Trigger the FTL neutrino spark to unleash enough chaos to simulate 200 trillion dimensions for eternity.',
      );
      return;
    }

    if (id === 'DIM10_DIGITAL_EARTH') {
      const firstArrival = !this.puzzle.digitalEarthReached;
      this.puzzle.digitalEarthReached = true;
      if (firstArrival && !this.dim10VictoryShown) {
        this.dim10VictoryShown = true;
        this.victoryConfettiTimer = 14;
        sfx.celebrate();
        sfx.godelChord();
      }
      this.setDialogueSequence([
        {
          speaker: 'NARRATOR',
          text: 'Home at last! Sparky’s original campus shines anew as a radiant fusion-ship Earth powered by the eternal Hyperverse!',
        },
        {
          speaker: 'DR_PETROV',
          text: 'Over 200 trillion digital residents now live here peacefully — and your Map remembers Dimension 10 forever, even if you start a new run!',
        },
      ]);
    }
  }

  private setDialogue(speaker: DialogueEntry['speaker'], text: string) {
    this.dialogue = { speaker, text };
    this.dialogueQueue = [];
    this.emitSnapshot(true);
  }

  private setDialogueSequence(entries: DialogueEntry[]) {
    if (entries.length === 0) return;
    this.dialogue = entries[0];
    this.dialogueQueue = entries.slice(1);
    this.emitSnapshot(true);
  }

  public advanceDialogue() {
    if (this.dialogueQueue.length > 0) {
      sfx.tap();
      this.dialogue = this.dialogueQueue.shift()!;
      if (!this.showTitle) {
        void this.persistSave();
      }
      this.emitSnapshot(true);
    }
  }

  public startGame() {
    this.showTitle = false;
    sfx.honk();
    this.honkBounce = 1.0;
    this.headlightFlash = 1.0;
    this.setDialogueSequence([
      {
        speaker: 'NARRATOR',
        text: 'A calm afternoon hums outside the disabled Zero-Point Energy Facility — a towering concrete tardigrade leaking steam from both sides.',
      },
      {
        speaker: 'SPARKY',
        text: 'Beep-beep! Something inside needs fixing. Tap the concrete tardigrade building to drive up to the airlock!',
      },
    ]);
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public resetGame() {
    sfx.tap();
    this.driveJob = null;
    this.isTransitioning = false;
    this.collected.clear();
    this.installedBonus.clear();
    this.selectedItem = null;
    this.puzzle = freshPuzzleFlags();
    this.visited = new Set<SceneId>(['ZPE_EXTERIOR']);
    this.victoryShown = false;
    this.victoryDim2Shown = false;
    this.victoryFinaleShown = false;
    this.dim6VictoryShown = false;
    this.dim7VictoryShown = false;
    this.dim9VictoryShown = false;
    this.dim10VictoryShown = false;
    this.witchPopupOpen = false;
    this.witchAnimPhase = 'hidden';
    this.witchAnimTimer = 0;
    this.angelMergePopupOpen = false;
    this.spaghettifyActive = false;
    this.spaghettifyTimer = 0;
    this.moonFlightActive = false;
    this.moonFlightTimer = 0;
    this.pendingTeleportTarget = 'DIM2_INTERIOR';
    this.teleportFromDim = 1;
    this.teleportStage = 'none';
    this.teleportTimer = 0;
    this.teleportProgress = 0;
    this.snapFlash = 0;
    void clearSave();
    this.hasSave = false;
    this.lastSavedAt = null;
    this.showTitle = false;
    this.loadScene('ZPE_EXTERIOR', false);
    this.setDialogueSequence([
      {
        speaker: 'NARRATOR',
        text: 'Back at the start! Steam billows again from the concrete tardigrade Zero-Point Energy Facility.',
      },
      {
        speaker: 'SPARKY',
        text: 'Tap the building to roll inside and talk to Dr. Petrov.',
      },
    ]);
    this.emitSnapshot(true);
  }

  private async persistSave() {
    if (this.showTitle || this.currentSceneId === 'ZPE_TELEPORT_OUT') return;
    const where = await saveGame({
      currentScene: this.currentSceneId,
      visitedScenes: Array.from(this.visited),
      collectedItems: Array.from(this.collected),
      installedBonusItems: Array.from(this.installedBonus),
      selectedItem: this.selectedItem,
      puzzle: { ...this.puzzle },
      soundEnabled: sfx.enabled,
      dialogue: this.dialogue,
      dialogueQueue: [...this.dialogueQueue],
      witchPopupOpen: this.witchPopupOpen,
    });
    if (where !== 'none') {
      this.hasSave = true;
      this.lastSavedAt = Date.now();
      this.emitSnapshot(true);
    }
  }

  /** Resolves the Tardigrade Lab interior (or hub) for the active dimension */
  private getLabSceneForDimension(dim: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10): SceneId {
    switch (dim) {
      case 1:
        return 'ZPE_INTERIOR';
      case 2:
        return 'DIM2_INTERIOR';
      case 3:
        return 'DIM3_INTERIOR';
      case 4:
        return 'DIM4_LAB';
      case 5:
        return 'DIM5_LAB';
      case 6:
        return 'DIM6_TIME_LAB';
      case 7:
        return 'DIM7_HUB';
      case 8:
        return 'DIM8_GODEL_PATH';
      case 9:
        return 'DIM9_THRESHOLD';
      case 10:
        return 'DIM10_LAB';
    }
  }

  public async continueSavedGame() {
    const data = await loadGame();
    if (!data) {
      this.hasSave = false;
      this.startGame();
      return;
    }
    sfx.honk();
    this.honkBounce = 0.85;
    this.headlightFlash = 1.0;
    this.driveJob = null;
    this.isTransitioning = false;
    this.teleportStage = 'none';
    this.teleportTimer = 0;
    this.teleportProgress = 0;
    this.snapFlash = 0;
    this.victoryShown = false;
    this.victoryDim2Shown = false;
    this.victoryFinaleShown = false;
    this.dim6VictoryShown = false;
    this.dim7VictoryShown = false;
    this.dim9VictoryShown = false;
    this.dim10VictoryShown = false;
    this.angelMergePopupOpen = false;
    this.spaghettifyActive = false;
    this.spaghettifyTimer = 0;
    this.moonFlightActive = false;
    this.moonFlightTimer = 0;
    this.visited = new Set<SceneId>(data.visitedScenes);
    this.collected = new Set<ItemId>(data.collectedItems);
    this.installedBonus = new Set<ItemId>(data.installedBonusItems || []);
    this.selectedItem = data.selectedItem ?? null;
    this.puzzle = { ...freshPuzzleFlags(), ...data.puzzle };
    this.witchPopupOpen = Boolean(data.witchPopupOpen && !this.puzzle.helium3Returned);
    this.witchAnimPhase = this.witchPopupOpen ? 'idle' : 'hidden';
    sfx.enabled = data.soundEnabled ?? true;
    this.showTitle = false;

    // Return consistently to the active dimension's Tardigrade Lab on resume!
    const savedScene = data.currentScene === 'ZPE_TELEPORT_OUT' ? 'DIM2_INTERIOR' : data.currentScene;
    const savedDim = SCENE_MAP[savedScene]?.dimension ?? 1;
    const targetScene: SceneId =
      savedScene === 'ZPE_EXTERIOR' && !this.puzzle.metPetrov
        ? 'ZPE_EXTERIOR'
        : this.getLabSceneForDimension(savedDim);

    this.loadScene(targetScene, false);
    this.dialogue = {
      speaker: 'SPARKY',
      text: `Welcome back to ${SCENE_MAP[targetScene]?.title ?? 'the Tardigrade Lab'}! All collected items and puzzles are preserved.`,
    };
    this.dialogueQueue = Array.isArray(data.dialogueQueue) ? [...data.dialogueQueue] : [];
    this.hasSave = true;
    this.lastSavedAt = data.savedAt;
    if (this.puzzle.spectrometerDelivered && !this.puzzle.helium3Returned) {
      this.resumeMoonFlight();
    }
    this.emitSnapshot(true);
  }

  public toggleSound() {
    sfx.enabled = !sfx.enabled;
    if (sfx.enabled) sfx.tap();
    if (!this.showTitle) {
      void this.persistSave();
    }
    this.emitSnapshot(true);
  }

  public honkAndHint() {
    sfx.honk();
    this.honkBounce = 1.0;
    this.headlightFlash = 1.0;

    if (this.currentSceneId === 'ZPE_EXTERIOR') {
      if (!this.puzzle.metPetrov) {
        this.setDialogue('SPARKY', 'Beep-beep! Tap the concrete tardigrade facility to drive right inside!');
      } else if (this.collected.has('CERAMIC_PLATE') && this.collected.has('ELECTROFLUX') && !this.puzzle.reactorIgnited) {
        this.setDialogue('SPARKY', 'We have both repair parts! Tap the facility to drive back inside and fix the reactor!');
      } else if (!this.puzzle.reactorIgnited) {
        this.setDialogue('SPARKY', 'Take the Research Town Fork arrow on the right to search for parts!');
      } else {
        this.setDialogue('SPARKY', 'Beep-beep! The Zero-Point Energy Facility is humming at full power!');
      }
      return;
    }

    if (this.currentSceneId === 'ZPE_INTERIOR') {
      if (this.puzzle.reactorIgnited) {
        this.setDialogue('DR_PETROV', 'Zero-point lock achieved! Take a victory lap around town anytime.');
      } else if (this.puzzle.ceramicInstalled && this.puzzle.electrofluxInstalled) {
        this.setDialogue('DR_PETROV', 'Now pull the Reactor Ignition Lever on the left!');
      } else if (this.collected.has('CERAMIC_PLATE') || this.collected.has('ELECTROFLUX')) {
        this.setDialogue('DR_PETROV', 'Tap the Regressive Reasoner housing to install the part you found!');
      } else {
        this.setDialogue('DR_PETROV', 'Head back outside and take the fork road to Sunbeam Foundry and Plasma Dome.');
      }
      return;
    }

    if (this.currentSceneId === 'CERAMIC_FOUNDRY' && !this.collected.has('CERAMIC_PLATE')) {
      this.setDialogue('SPARKY', 'Try tapping the Solar Mirror first, then collect the Ceramic Plate!');
      return;
    }

    if (this.currentSceneId === 'PLASMA_DOME' && !this.collected.has('ELECTROFLUX')) {
      this.setDialogue('SPARKY', 'Tap the He-Ne Laser, then MHD Plates, then the Van de Graaff sphere to make Electroflux!');
      return;
    }

    if (this.currentSceneId === 'DIM2_INTERIOR') {
      if (this.puzzle.witchVisited && !this.puzzle.helium3Returned) {
        this.setDialogue('WITCH', 'Drive to the Fusion Launchpad and deliver my Telescoping Spectrometer to the rocket!');
      } else if (this.puzzle.orionSynced) {
        this.setDialogue('DR_PETROV', 'Everything is synced and Helium-3 is aboard! Visit the Launchpad anytime.');
      } else if (
        this.collected.has('CERAMIC_STORAGE') ||
        this.collected.has('PLASMA_CELL') ||
        this.collected.has('ARROW_OF_TIME')
      ) {
        this.setDialogue('DR_PETROV', 'Tap the Reactor & Time Module Slot to install the parts you brought!');
      } else {
        this.setDialogue('SPARKY', 'Head outside to Skypath Fork to grab Ceramic Storage, Plasma, and the Arrow of Time Module!');
      }
      return;
    }

    if (this.currentSceneId === 'ARCHIVE_QUARRY' && !this.collected.has('CERAMIC_STORAGE')) {
      this.setDialogue('SPARKY', 'Tap the Unseal Archive Vault lever on the left first, then grab the Ceramic Storage Unit!');
      return;
    }

    if (this.currentSceneId === 'FUSION_LAUNCHPAD' && !this.collected.has('PLASMA_CELL')) {
      this.setDialogue('CAPTAIN_ZOG', 'Grab that glowing Fresh Plasma Cell on the right, Sparky — our rocket needs your zero-point sync!');
      return;
    }

    if (this.currentSceneId === 'CHRONO_OBSERVATORY' && !this.collected.has('ARROW_OF_TIME')) {
      this.setDialogue('SPARKY', 'Tap the tangled Orion Wormhole Knot twice to smooth it out, then pick up the Arrow of Time Module!');
      return;
    }

    this.setDialogue('SPARKY', 'Beep-beep! Tap any glowing hotspot or directional arrow to explore.');
  }

  public selectItem(itemId: ItemId | null) {
    sfx.tap();
    this.selectedItem = this.selectedItem === itemId ? null : itemId;
    if (this.selectedItem) {
      const def = ITEM_MAP[this.selectedItem];
      this.setDialogue('SPARKY', `${def.name}: ${def.description}`);
    }
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public dismissVictory() {
    this.victoryShown = false;
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public dismissVictoryDim2() {
    this.victoryDim2Shown = false;
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public dismissVictoryFinale() {
    this.victoryFinaleShown = false;
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public dismissDim6Victory() {
    this.dim6VictoryShown = false;
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public dismissDim7Victory() {
    this.dim7VictoryShown = false;
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public dismissDim9Victory() {
    this.dim9VictoryShown = false;
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public dismissDim10Victory() {
    this.dim10VictoryShown = false;
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public resetDim7Level() {
    sfx.tap();
    this.puzzle.escherMirrorReversed = false;
    this.puzzle.reefSymphonyPlayed = false;
    this.puzzle.libraryAstrolabeSet = false;
    this.puzzle.godelPathUnlocked = false;
    this.collected.delete('ESCHER_MIRROR');
    this.collected.delete('BIOPHOTON_PEARL');
    this.collected.delete('TIMELESS_ASTROLABE');
    this.dim7VictoryShown = false;
    this.setDialogue(
      'TIMELESS_LIBRARIAN',
      'Dimension 7 relics reset! Re-flip the Escher Mirror, Reef Pearl, and Astrolabe anytime — your Dimension 6 Quantum Tunnel Map stays open for jumping to any dimension at will.',
    );
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public dismissAngelMergePopup() {
    this.angelMergePopupOpen = false;
    sfx.tap();
    this.setDialogue(
      'SPARKY',
      'Whoa — a cheerful Portal of Fire just opened on the right! Let us drive through it into Dimension 5!',
    );
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public dismissWitchPopup() {
    this.witchPopupOpen = false;
    // Animate Astrid departing via reverse-out vortex immediately after dismissing narration!
    this.witchAnimPhase = 'leaving';
    this.witchAnimTimer = 0;
    this.witchAnimDuration = 1.25;
    sfx.teleportSnap();
    this.setDialogue(
      'SPARKY',
      'Poof! Astrid vanished back into the vortex! Let us drive to the Fusion Launchpad and load the Telescoping Spectrometer onto the rocket!',
    );
    void this.persistSave();
    this.emitSnapshot(true);
  }

  private resumeMoonFlight() {
    this.moonFlightActive = true;
    this.moonFlightTimer = 0;
    this.setDialogue(
      'NARRATOR',
      'The Delta rocket blasts off with the Telescoping Spectrometer, scans the lunar regolith in a prism flash, and tosses back a spinning barrel of Helium-3!',
    );
  }

  public startMoonFlight() {
    if (this.moonFlightActive || this.puzzle.helium3Returned) return;
    this.puzzle.spectrometerDelivered = true;
    this.moonFlightActive = true;
    this.moonFlightTimer = 0;
    sfx.rocketLaunch();
    this.setDialogue(
      'NARRATOR',
      'The Delta rocket blasts off with the Telescoping Spectrometer, scans the lunar regolith in a prism flash, and tosses back a spinning barrel of Helium-3!',
    );
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public skipMoonFlight() {
    if (!this.moonFlightActive) return;
    this.completeMoonFlight();
  }

  private completeMoonFlight() {
    this.moonFlightActive = false;
    this.moonFlightTimer = 0;
    this.puzzle.helium3Returned = true;
    this.collected.add('HELIUM_3');
    this.victoryConfettiTimer = 6;
    this.honkBounce = 1.0;
    this.headlightFlash = 1.0;
    sfx.pickup();
    sfx.celebrate();
    this.setDialogueSequence([
      {
        speaker: 'WITCH',
        text: 'Splendid catch! A gleaming Helium-3 Barrel just landed in your HUD inventory. Now Orion is free AND we are cleared for the next teleport jump!',
      },
      {
        speaker: 'CAPTAIN_ZOG',
        text: 'Nice shout-out to the Moon mission, Sparky! Tap any item in your inventory anytime to read its full science entry.',
      },
    ]);
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public startTeleportSequence(targetScene: SceneId = 'DIM2_INTERIOR') {
    if (this.teleportStage !== 'none') return;
    this.isTransitioning = false;
    this.victoryShown = false;
    this.pendingTeleportTarget = targetScene;
    this.teleportFromDim =
      targetScene === 'DIM3_INTERIOR'
        ? 2
        : targetScene === 'DIM4_LAB' || targetScene === 'PAPER_HUB'
          ? 3
          : targetScene === 'DIM5_LAB'
            ? 4
            : targetScene === 'DIM6_TIME_LAB'
              ? 5
              : targetScene === 'DIM7_HUB'
                ? 6
                : targetScene === 'DIM8_GODEL_PATH'
                  ? 7
                  : targetScene === 'DIM9_THRESHOLD'
                    ? 8
                    : targetScene === 'DIM10_LAB'
                      ? 9
                      : 1;
    this.teleportStage = 'interior_spin';
    this.teleportTimer = 0;
    this.teleportProgress = 0;
    this.lastArcSound = 0;
    sfx.teslaArc(0.8);
    this.setDialogue(
      'DR_PETROV',
      targetScene === 'DIM3_INTERIOR'
        ? 'Helium-3 verified! Spinning the tardigrade coils for the Arcane Quantum Spire!'
        : targetScene === 'DIM4_LAB' || targetScene === 'PAPER_HUB'
          ? 'Adrenochrome steady! Folding straight into the Fairy Origami Tardigrade Lab!'
          : targetScene === 'DIM7_HUB'
            ? 'Quantum Computer chilled, Hominoids foam-shielded, and Antikythera locked! Jumping into the Timeless Quantum Continuum — and unlocking free dimension jumping!'
            : 'Hold onto your purple tailgate, Sparky! The Regressive Reasoner is spinning faster — Lichtenberg coils climbing toward jump threshold!',
    );
    void this.persistSave();
    this.emitSnapshot(true);
  }

  public skipTeleport() {
    if (this.teleportStage === 'none') return;
    this.finishTeleportToDim2();
  }

  private finishTeleportToDim2() {
    const dest = this.pendingTeleportTarget || 'DIM2_INTERIOR';
    this.teleportStage = 'none';
    this.teleportTimer = 0;
    this.teleportProgress = 0;
    this.snapFlash = 0;
    if (dest === 'DIM2_INTERIOR') {
      this.puzzle.reactorIgnited = true;
      this.puzzle.dimension2Reached = true;
    } else if (dest === 'DIM3_INTERIOR') {
      this.puzzle.dimension3Reached = true;
    } else if (dest === 'DIM4_LAB' || dest === 'PAPER_HUB') {
      this.puzzle.dimension4Reached = true;
    } else if (dest === 'DIM5_LAB') {
      this.puzzle.dimension5Reached = true;
    } else if (dest === 'DIM6_TIME_LAB') {
      this.puzzle.dimension6Reached = true;
    } else if (dest === 'DIM7_HUB') {
      this.puzzle.dimension7Reached = true;
    } else if (dest === 'DIM8_GODEL_PATH') {
      this.puzzle.dimension8Reached = true;
    } else if (dest === 'DIM9_THRESHOLD') {
      this.puzzle.dimension9Reached = true;
    } else if (dest === 'DIM10_LAB') {
      this.puzzle.dimension10Reached = true;
    }
    this.loadScene(dest, true);
    this.emitSnapshot(true);
  }

  private startSpaghettification() {
    const p = this.puzzle;
    const hasDarkEnergy = p.eventHorizonFixed || this.collected.has('DARK_ENERGY_REFILL');
    const hasQuantumFoam = p.greysFoamCollected || this.collected.has('QUANTUM_FOAM_CORE');
    if (!(hasDarkEnergy && hasQuantumFoam)) {
      sfx.tap();
      this.setDialogue(
        'WITCH',
        'Grab BOTH the Dark Energy Refill (Event Horizon) and Pure Quantum Foam (Zeta Greys) before I stretch you into cosmic spaghetti!',
      );
      return;
    }
    if (this.spaghettifyActive || this.isTransitioning || !this.sparky) return;
    this.isTransitioning = true;
    sfx.drive();
    this.driveJob = {
      path: [new THREE.Vector3(0, 0, -1.6), new THREE.Vector3(0, 0, -4.6)],
      index: 0,
      speed: 8.6,
      doorOpen: false,
      onComplete: () => {
        this.isTransitioning = false;
        this.spaghettifyActive = true;
        this.spaghettifyTimer = 0;
        sfx.rocketLaunch();
        this.setDialogue(
          'WITCH',
          'Hang onto your fenders — SPAGHETTIFYING Sparky straight home across all epochs into Dimension 6!',
        );
        this.emitSnapshot(true);
      },
    };
    this.emitSnapshot(true);
  }

  public navigateViaArrow(arrowId: string) {
    if (!this.activeScene || this.isTransitioning || this.showTitle || this.teleportStage !== 'none' || this.spaghettifyActive) return;
    if (arrowId === 'paper_to_dim5' && !this.puzzle.cutePortalOpen) {
      sfx.tap();
      this.setDialogue('WITCH', 'Bring Quantum Entanglement and Helium-3 to Astrid on the right to open the Cute Fire Portal first!');
      return;
    }
    if (arrowId === 'dim3_to_dim4_ext' && !this.puzzle.dimension4Reached) {
      sfx.tap();
      this.setDialogue('DR_PETROV', 'Install all four Dimension 3 components and pull the Paper Jump Lever first!');
      return;
    }
    if (arrowId === 'spag_to_dim6') {
      this.startSpaghettification();
      return;
    }
    if (
      arrowId === 'lib_to_dim8' &&
      !this.puzzle.godelPathUnlocked &&
      !this.puzzle.quantumTunnelOnline
    ) {
      sfx.tap();
      this.setDialogue(
        'WITCH',
        'Collect the Escher Mirror, Reef Pearl, and Timeless Astrolabe, then pull the green lever on the right to open the center-center path to Dimension 8!',
      );
      return;
    }
    if (
      (arrowId === 'dim10_to_digital_earth' ||
        arrowId === 'dim10_lab_to_digital_earth' ||
        arrowId === 'orion_to_digital_earth') &&
      !this.puzzle.neutrinoBurstDone
    ) {
      sfx.tap();
      this.setDialogue(
        'DR_PETROV',
        'Trigger the FTL neutrino chaos burst at the Orion Neutrino Detector first to awaken the 200 trillion-resident Earth!',
      );
      return;
    }
    const arrow = this.activeScene.arrows.find((a) => a.id === arrowId);
    if (!arrow) return;
    if (arrow.targetScene === 'DIM5_LAB') {
      this.puzzle.dimension5Reached = true;
    }
    if (
      arrow.targetScene === 'DIM8_GODEL_PATH' ||
      arrow.targetScene === 'DIM8_GODEL_MID' ||
      arrow.targetScene === 'DIM8_GODEL_FINALE'
    ) {
      this.puzzle.dimension8Reached = true;
    }
    if (arrow.targetScene === 'DIM9_THRESHOLD') {
      this.puzzle.dimension9Reached = true;
    }
    if (arrow.targetScene === 'DIM10_LAB') {
      this.puzzle.dimension10Reached = true;
    }
    const opensAirlock =
      arrow.targetScene === 'ZPE_INTERIOR' ||
      arrow.targetScene === 'DIM2_INTERIOR' ||
      arrow.targetScene === 'DIM3_INTERIOR' ||
      arrow.targetScene === 'DIM5_LAB' ||
      arrow.targetScene === 'DIM6_TIME_LAB';
    this.triggerDriveToScene(arrow.targetScene, arrow.drivePath, opensAirlock);
  }

  public fastTravel(sceneId: SceneId) {
    if (this.isTransitioning || this.teleportStage !== 'none' || this.spaghettifyActive) return;
    sfx.drive();
    this.showTitle = false;
    this.loadScene(sceneId, true);
  }

  private triggerDriveToScene(targetScene: SceneId, path: THREE.Vector3[], openDoors: boolean) {
    if (!this.sparky || this.isTransitioning) return;
    this.isTransitioning = true;
    sfx.drive();
    if (openDoors) {
      sfx.steam();
      this.setDialogue('SPARKY', 'Here we go — rolling right into the concrete tardigrade airlock!');
    }
    this.driveJob = {
      path: path.map((p) => p.clone()),
      index: 0,
      speed: openDoors ? 7.8 : 9.4,
      targetScene,
      doorOpen: openDoors,
    };
    this.emitSnapshot(true);
  }

  public interactWithHotspot(hotspotId: string) {
    if (!this.activeScene || this.isTransitioning || this.showTitle || this.spaghettifyActive) return;
    const p = this.puzzle;

    switch (hotspotId) {
      case 'tardigrade_building': {
        const enterArrow = this.activeScene.arrows.find((a) => a.id === 'enter_zpe');
        if (enterArrow) {
          this.triggerDriveToScene('ZPE_INTERIOR', enterArrow.drivePath, true);
        }
        break;
      }

      case 'dr_petrov': {
        sfx.tap();
        p.metPetrov = true;
        if (p.reactorIgnited) {
          this.setDialogue('DR_PETROV', 'We owe you big time, Sparky! The tardigrade containment shell is back at steady output.');
        } else if (p.ceramicInstalled && p.electrofluxInstalled) {
          this.setDialogue('DR_PETROV', 'Everything is seated cleanly! Pull the Ignition Lever on the left to bring the reactor online!');
        } else if (this.collected.has('CERAMIC_PLATE') || this.collected.has('ELECTROFLUX')) {
          this.setDialogue('DR_PETROV', 'Great find! Tap the Regressive Reasoner housing in the center to plug in what you brought.');
        } else {
          this.setDialogueSequence([
            {
              speaker: 'DR_PETROV',
              text: 'See that jagged amber crack across the Regressive Reasoner? It runs a 1-to-1 swap with the next dimension over: they send energy, we send insane amounts of information to parse.',
            },
            {
              speaker: 'DR_PETROV',
              text: 'Net energy generated is zero because the dimension 2 levels up foots the whole bill! Find a Ceramic Plate and Electroflux in town to get ready to teleport.',
            },
          ]);
        }
        break;
      }

      case 'regressive_reasoner': {
        p.reasonerInspected = true;
        if (p.reactorIgnited) {
          sfx.tap();
          this.setDialogue('NARRATOR', 'The repaired Regressive Reasoner hums peacefully in vivid cyan-mint harmony.');
          break;
        }
        let installedNow = false;
        if (this.collected.has('CERAMIC_PLATE') && !p.ceramicInstalled) {
          p.ceramicInstalled = true;
          installedNow = true;
          sfx.install();
        }
        if (this.collected.has('ELECTROFLUX') && !p.electrofluxInstalled) {
          p.electrofluxInstalled = true;
          installedNow = true;
          sfx.install();
        }
        // Auto-fit any bonus patent upgrades collected from town!
        (['IMPULSE_COIL', 'CRYO_STABILIZER', 'WAVE_STATOR'] as ItemId[]).forEach((bonus) => {
          if (this.collected.has(bonus) && !this.installedBonus.has(bonus)) {
            this.installedBonus.add(bonus);
            installedNow = true;
          }
        });

        if (installedNow) {
          if (p.ceramicInstalled && p.electrofluxInstalled) {
            this.setDialogueSequence([
              {
                speaker: 'SPARKY',
                text: 'Click! The new Ceramic Plate and glowing Electroflux Vial fit right into the Regressive Reasoner!',
              },
              {
                speaker: 'DR_PETROV',
                text: 'We are officially ready to teleport! The 1-to-1 swap with the next dimension is balanced — pull the Reactor Lever on the left when you are ready to jump!',
              },
            ]);
          } else if (p.ceramicInstalled) {
            this.setDialogue(
              'DR_PETROV',
              'The new Ceramic Plate is seated cleanly! Now we just need Electroflux from the Plasma Dome.',
            );
          } else {
            this.setDialogue(
              'DR_PETROV',
              'Electroflux conduits are charged! Now we just need a new Ceramic Plate from Sunbeam Foundry.',
            );
          }
        } else if (p.ceramicInstalled && p.electrofluxInstalled) {
          sfx.tap();
          this.setDialogue('SPARKY', 'All repaired! Let us pull the Ignition Lever on the left!');
        } else {
          sfx.steam();
          this.setDialogue(
            'NARRATOR',
            'A deep crack splits the ceramic Regressive Reasoner plate. Warm steam leaks through as amber arcs flicker.',
          );
        }
        break;
      }

      case 'ignition_lever': {
        if (!p.ceramicInstalled || !p.electrofluxInstalled) {
          sfx.tap();
          this.setDialogue('DR_PETROV', 'Hold on! We still need both the Ceramic Plate and Electroflux installed first.');
          break;
        }
        this.honkBounce = 1.0;
        this.headlightFlash = 1.0;
        this.startTeleportSequence();
        return;
      }

      case 'fork_sign': {
        sfx.tap();
        this.setDialogue(
          'SIGNPOST',
          'Left fork: Sunbeam Ceramic Foundry (Ceramic Plate). Right fork: Plasma Dome (Electroflux). Straight ahead: Wave Track loop.',
        );
        break;
      }

      case 'solar_mirror': {
        sfx.laser();
        p.mirrorAligned = !p.mirrorAligned;
        if (p.mirrorAligned) {
          this.setDialogue(
            'SPARKY',
            'Ooh! Sunlight hits the matte blades harder than the shiny ones — just like patent RU 14 612 U1! The kiln is humming.',
          );
        } else {
          this.setDialogue('NARRATOR', 'The solar mirror pivots back out of focus.');
        }
        break;
      }

      case 'ceramic_plate_pickup': {
        if (!p.mirrorAligned) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Better tap the Solar Mirror first so the inertial kiln finishes baking this plate!');
          break;
        }
        if (!this.collected.has('CERAMIC_PLATE')) {
          this.collected.add('CERAMIC_PLATE');
          sfx.pickup();
          this.honkBounce = 0.85;
          this.setDialogue(
            'SPARKY',
            'Got the Ceramic Plate! That will replace the cracked Regressive Reasoner shield back at the tardigrade lab.',
          );
        }
        break;
      }

      case 'sunflower': {
        sfx.squeak();
        p.sunflowerTickled = true;
        this.setDialogue('SPARKY', 'Tee-hee! Even the sunflower loves a sunny fusion afternoon.');
        break;
      }

      case 'electromagnet': {
        sfx.spring();
        p.impulseStep++;
        if (p.impulseStep % 2 === 0) p.impulseCycles++;
        if (p.impulseCycles >= 2) {
          this.setDialogue(
            'NARRATOR',
            'The elastic springs sing in harmony! The spare Impulse Coil on the right stand unlocks for pickup.',
          );
        } else {
          this.setDialogue(
            'SPARKY',
            'Boing! On pulls the armature, off lets the springs rebound — tap it once more to tune the rhythm!',
          );
        }
        break;
      }

      case 'rubber_duck': {
        sfx.squeak();
        p.duckSqueaks++;
        this.setDialogue('SPARKY', 'Quack-squeak! Every serious research garage needs a chief safety duck.');
        break;
      }

      case 'impulse_coil_pickup': {
        if (p.impulseCycles < 2) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Pulse the Electromagnet first until the springs sing in rhythm (2 cycles)!');
          break;
        }
        if (!this.collected.has('IMPULSE_COIL')) {
          this.collected.add('IMPULSE_COIL');
          sfx.pickup();
          this.honkBounce = 0.8;
          this.setDialogue(
            'SPARKY',
            'Bonus part collected: Impulse Coil (RU 66 433 U1)! It is logged in our Patent Field Guide.',
          );
        }
        break;
      }

      case 'hene_laser': {
        sfx.laser();
        p.laserAligned = true;
        this.setDialogue('SPARKY', 'Laser beam locked right between the MHD plasma plates!');
        break;
      }

      case 'mhd_plates': {
        if (!p.laserAligned) {
          sfx.tap();
          this.setDialogue('NARRATOR', 'Align the He-Ne Laser on the left first to ionize the gas channel.');
          break;
        }
        sfx.laser();
        p.mhdCharged = true;
        this.setDialogue('NARRATOR', 'Violet plasma shimmers between the MHD plates! Now tap the Van de Graaff sphere.');
        break;
      }

      case 'vdg_sphere': {
        if (!p.mhdCharged) {
          sfx.tap();
          this.setDialogue('SPARKY', 'We need the laser and MHD plates energized first!');
          break;
        }
        sfx.install();
        p.vanDeGraaffReady = true;
        this.setDialogue(
          'SPARKY',
          'Zzzap! Pure golden-cyan Electroflux condensed right into the vial in front of us!',
        );
        break;
      }

      case 'electroflux_pickup': {
        if (!p.vanDeGraaffReady) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Fire the Laser, ionize the MHD Plates, and charge the Van de Graaff sphere first!');
          break;
        }
        if (!this.collected.has('ELECTROFLUX')) {
          this.collected.add('ELECTROFLUX');
          sfx.pickup();
          this.honkBounce = 0.85;
          this.setDialogue(
            'SPARKY',
            this.collected.has('CERAMIC_PLATE')
              ? 'We have BOTH the Ceramic Plate and Electroflux! Back to the concrete tardigrade to fix the reactor!'
              : 'Got the Electroflux Vial! Now let us visit Sunbeam Foundry for the Ceramic Plate.',
          );
        }
        break;
      }

      case 'cryo_tanks': {
        sfx.cryo();
        p.cryoFilled = true;
        this.setDialogue('NARRATOR', 'Sub-zero liquid fills the closed tubular loop! Now tap the gimbal to tilt it 90 degrees.');
        break;
      }

      case 'cryo_gimbal': {
        if (!p.cryoFilled) {
          sfx.tap();
          this.setDialogue('NARRATOR', 'Fill the Cryo Liquid tanks on the left first so the loop has mass to circulate.');
          break;
        }
        sfx.cryo();
        p.cryoPerpendicular = true;
        this.setDialogue('SPARKY', 'Awesome! Mounted 90 degrees perpendicular to gravity — grab the bonus Cryo Loop!');
        break;
      }

      case 'cryo_pickup': {
        if (!p.cryoPerpendicular) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Fill the cryo tanks and tilt the gimbal 90° perpendicular to gravity first!');
          break;
        }
        if (!this.collected.has('CRYO_STABILIZER')) {
          this.collected.add('CRYO_STABILIZER');
          sfx.pickup();
          this.setDialogue(
            'SPARKY',
            'Bonus part collected: Cryo Loop (RU 2011113511 A)! Logged in the Patent Field Guide.',
          );
        }
        break;
      }

      case 'wave_actuators': {
        sfx.spring();
        p.wavePulses++;
        if (p.wavePulses >= 2) {
          this.setDialogue('NARRATOR', 'A smooth traveling wave sweeps around the stator ring and spins the rotor!');
        } else {
          this.setDialogue('SPARKY', 'Nice ripple! Tap the actuators once more to bring the wave to full resonance.');
        }
        break;
      }

      case 'wave_pickup': {
        if (p.wavePulses < 2) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Tap the Wave Actuators twice to bring the traveling wave into full oscillation first!');
          break;
        }
        if (!this.collected.has('WAVE_STATOR')) {
          this.collected.add('WAVE_STATOR');
          sfx.pickup();
          this.setDialogue(
            'SPARKY',
            'Bonus part collected: Wave Stator (RU 91 744 U1)! That completes the entire patent loop!',
          );
        }
        break;
      }

      // ---- Dimension 2: New Bedrock (Jetsons × Flintstones) ----
      case 'dim2_tardigrade': {
        const enterArrow = this.activeScene.arrows.find((a) => a.id === 'enter_dim2_lab');
        if (enterArrow) {
          this.triggerDriveToScene('DIM2_INTERIOR', enterArrow.drivePath, true);
        }
        break;
      }

      case 'dim2_petrov': {
        sfx.tap();
        p.metPetrovDim2 = true;
        if (p.orionSynced) {
          this.setDialogue(
            'DR_PETROV',
            'Every system is locked at zero-point perfection! Orion’s wormhole knots are untangled and the Launchpad rocket is cleared for lift-off.',
          );
        } else {
          this.setDialogueSequence([
            {
              speaker: 'DR_PETROV',
              text: 'We need three things for this dimension: replace the archived Ceramic Storage Unit, refill our drained Plasma Cell, and bolt on the Arrow of Time Module.',
            },
            {
              speaker: 'DR_PETROV',
              text: 'Once mounted, our reactor will straighten the wormhole knots holding New Bedrock’s previous ship marooned on the way to Orion!',
            },
          ]);
        }
        break;
      }

      case 'dim2_reactor': {
        if (p.orionSynced) {
          sfx.tap();
          this.setDialogue('NARRATOR', 'The Arrow of Time trefoil glides overhead in radiant harmony with the Zero-Point core.');
          break;
        }
        let installedNow = false;
        if (this.collected.has('CERAMIC_STORAGE') && !p.storageInstalledDim2) {
          p.storageInstalledDim2 = true;
          installedNow = true;
          sfx.install();
        }
        if (this.collected.has('PLASMA_CELL') && !p.plasmaInstalledDim2) {
          p.plasmaInstalledDim2 = true;
          installedNow = true;
          sfx.install();
        }
        if (this.collected.has('ARROW_OF_TIME') && !p.arrowOfTimeInstalled) {
          p.arrowOfTimeInstalled = true;
          installedNow = true;
          sfx.install();
        }

        if (p.storageInstalledDim2 && p.plasmaInstalledDim2 && p.arrowOfTimeInstalled) {
          p.orionSynced = true;
          this.honkBounce = 1.0;
          this.headlightFlash = 1.0;
          sfx.rocketLaunch();
          sfx.celebrate();
          if (!p.witchVisited) {
            p.witchVisited = true;
            this.collected.add('SPECTROMETER');
            this.witchPopupOpen = true;
            this.witchAnimPhase = 'entering';
            this.witchAnimTimer = 0;
            this.witchAnimDuration = 1.75;
            sfx.teslaArc(1.1);
            this.setDialogue(
              'WITCH',
              'Wait right there before teleporting! I materialized in reverse-teleport to hand you a Telescoping Spectrometer — fetch Helium-3 from the Moon!',
            );
          } else if (!p.helium3Returned) {
            this.witchPopupOpen = true;
            this.witchAnimPhase = 'entering';
            this.witchAnimTimer = 0;
            this.witchAnimDuration = 1.5;
            this.setDialogue(
              'WITCH',
              'Bring the Telescoping Spectrometer to the Fusion Launchpad rocket so it can fetch our Helium-3 barrel!',
            );
          } else {
            this.setDialogue(
              'DR_PETROV',
              'Two dimensions synced and Helium-3 aboard! Pull the jump lever when ready for Dimension 3.',
            );
          }
        } else if (installedNow) {
          const remaining: string[] = [];
          if (!p.storageInstalledDim2) remaining.push('Ceramic Storage Unit');
          if (!p.plasmaInstalledDim2) remaining.push('Fresh Plasma Cell');
          if (!p.arrowOfTimeInstalled) remaining.push('Arrow of Time Module');
          this.setDialogue('DR_PETROV', `Installed! Still need: ${remaining.join(', ')}.`);
        } else {
          sfx.steam();
          this.setDialogue(
            'NARRATOR',
            'The reactor’s plasma tank is bone dry, its ceramic storage bay is empty, and the top socket awaits an Arrow of Time Module.',
          );
        }
        break;
      }

      case 'archive_lever': {
        sfx.spring();
        p.archiveUnlocked = true;
        this.setDialogue(
          'NARRATOR',
          'Stone gears rumble open! The archived Ceramic Storage Unit slides forward from the sandstone vault.',
        );
        break;
      }

      case 'ceramic_storage_pickup': {
        if (!p.archiveUnlocked) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Better pull the Unseal Archive Vault lever on the left first!');
          break;
        }
        if (!this.collected.has('CERAMIC_STORAGE')) {
          this.collected.add('CERAMIC_STORAGE');
          sfx.pickup();
          this.honkBounce = 0.85;
          this.setDialogue(
            'SPARKY',
            'Loaded the Ceramic Storage Unit right into my purple truck bed! That replaces the dismantled bay back at the lab.',
          );
        }
        break;
      }

      case 'rocket_deliver_spec': {
        if (!p.witchVisited) {
          sfx.tap();
          this.setDialogue('SPARKY', 'The heavy-lift Delta rocket is fueled and waiting on its mechanical pyramid!');
          break;
        }
        if (p.helium3Returned) {
          sfx.tap();
          this.setDialogue('SPARKY', 'The Helium-3 Barrel is already safe in my inventory!');
          break;
        }
        this.startMoonFlight();
        break;
      }

      case 'foreman_rubble': {
        sfx.tap();
        if (p.witchVisited && !p.helium3Returned) {
          this.startMoonFlight();
          break;
        }
        if (p.helium3Returned) {
          this.setDialogue(
            'CAPTAIN_ZOG',
            'Yabba-dabba-liftoff! The spectrometer worked like magic and tossed that Helium-3 barrel straight into your HUD!',
          );
        } else if (p.orionSynced) {
          this.setDialogue(
            'CAPTAIN_ZOG',
            'Orion is unlocked! Bring Astrid’s Telescoping Spectrometer right over to the rocket.',
          );
        } else {
          this.setDialogueSequence([
            {
              speaker: 'CAPTAIN_ZOG',
              text: 'Welcome to New Bedrock, little purple truck! Our last ship got energetically marooned mid-transit to Orion in a nasty wormhole knot.',
            },
            {
              speaker: 'CAPTAIN_ZOG',
              text: 'Take our spare Fresh Plasma Cell on the right! If your tardigrade lab gets an Arrow of Time Module running, our whole fusion rocket fires back up!',
            },
          ]);
        }
        break;
      }

      case 'plasma_charge_lever': {
        sfx.laser();
        p.plasmaCharged = true;
        this.setDialogue(
          'CAPTAIN_ZOG',
          'Power manifold humming! Now that Fresh Plasma Cell on the pedestal is charged and unlocked!',
        );
        break;
      }

      case 'plasma_cell_pickup': {
        if (!p.plasmaCharged) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Pull the Plasma Charge Lever beside the pad first to energize this cell!');
          break;
        }
        if (!this.collected.has('PLASMA_CELL')) {
          this.collected.add('PLASMA_CELL');
          p.plasmaHarvested = true;
          sfx.pickup();
          this.honkBounce = 0.85;
          this.setDialogue(
            'SPARKY',
            'Got the Fresh Plasma Cell! That will top off the drained tardigrade lab.',
          );
        }
        break;
      }

      case 'dim2_teleport_lever': {
        if (!p.helium3Returned) {
          sfx.tap();
          this.setDialogue('WITCH', 'We still need the lunar Helium-3 barrel before jumping to Dimension 3!');
          break;
        }
        this.honkBounce = 1.0;
        this.headlightFlash = 1.0;
        this.startTeleportSequence('DIM3_INTERIOR');
        return;
      }

      case 'wormhole_knot': {
        if (p.knotUntangleSteps >= 2) {
          sfx.tap();
          this.setDialogue('NARRATOR', 'The Orion wormhole knot glides smoothly in emerald resonance.');
          break;
        }
        sfx.laser();
        p.knotUntangleSteps++;
        if (p.knotUntangleSteps >= 2) {
          this.setDialogue(
            'SPARKY',
            'Whoa, straight as a sunbeam! The wormhole knot is untangled — now grab the glowing Arrow of Time Module!',
          );
        } else {
          this.setDialogue(
            'NARRATOR',
            'One loop eases open! Tap the wormhole knot once more to unbraid the remaining Orion snag.',
          );
        }
        break;
      }

      case 'arrow_of_time_pickup': {
        if (p.knotUntangleSteps < 2) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Let us untangle the floating Orion wormhole knot first (tap it twice)!');
          break;
        }
        if (!this.collected.has('ARROW_OF_TIME')) {
          this.collected.add('ARROW_OF_TIME');
          sfx.pickup();
          this.honkBounce = 0.85;
          this.setDialogue(
            'SPARKY',
            'Got the Arrow of Time Module! Let us drive all our parts back to the tardigrade lab and sync Orion!',
          );
        }
        break;
      }

      // ---- Dimension 3: Arcane Quantum Spire ----
      case 'petrov_dim3': {
        sfx.tap();
        this.setDialogue(
          'DR_PETROV',
          p.dim3Refueled
            ? 'All four spire components are locked! Pull the gold lever on the right to enter the Paper Fairy Dimension!'
            : 'We need Higgs Boson (Spider Vatican), Dark Energy (Anti-Timer Lab), Heavium-H₂O (Stability Island), and Adrenochrome (Reptilian Med).',
        );
        break;
      }

      case 'dim3_core': {
        let installedNow = false;
        if (this.collected.has('HIGGS_BOSON') && !p.higgsInstalled) {
          p.higgsInstalled = true;
          installedNow = true;
          sfx.install();
        }
        if (this.collected.has('DARK_ENERGY') && !p.darkEnergyInstalled) {
          p.darkEnergyInstalled = true;
          installedNow = true;
          sfx.install();
        }
        if (this.collected.has('HEAVIUM_H2O') && !p.heaviumInstalled) {
          p.heaviumInstalled = true;
          installedNow = true;
          sfx.install();
        }
        if (this.collected.has('ADRENOCHROME') && !p.adrenochromeTaken) {
          p.adrenochromeTaken = true;
          installedNow = true;
          sfx.install();
        }
        if (p.higgsInstalled && p.darkEnergyInstalled && p.heaviumInstalled && p.adrenochromeTaken) {
          p.dim3Refueled = true;
          sfx.celebrate();
          this.setDialogue(
            'DR_PETROV',
            'Higgs, Dark Energy, Heavium-H₂O, and Adrenochrome steady! Pull the Jump Lever on the right to enter the Paper Fairy Dimension!',
          );
        } else if (installedNow) {
          const left: string[] = [];
          if (!p.higgsInstalled) left.push('Higgs Boson');
          if (!p.darkEnergyInstalled) left.push('Dark Energy');
          if (!p.heaviumInstalled) left.push('Heavium-H₂O');
          if (!p.adrenochromeTaken) left.push('Adrenochrome');
          this.setDialogue('DR_PETROV', `Installed! Still need: ${left.join(', ')}.`);
        } else {
          sfx.steam();
          this.setDialogue('NARRATOR', 'Four glowing sockets await Higgs Boson, Dark Energy, Heavium-H₂O, and Adrenochrome.');
        }
        break;
      }

      case 'dim3_teleport_lever': {
        if (!p.dim3Refueled) {
          sfx.tap();
          this.setDialogue('DR_PETROV', 'Install all four Dimension 3 components into the reactor first!');
          break;
        }
        this.honkBounce = 1.0;
        this.headlightFlash = 1.0;
        this.startTeleportSequence('DIM4_LAB');
        return;
      }

      case 'spider_queen': {
        sfx.tap();
        this.setDialogue(
          'SPIDER_QUEEN',
          'Spin the golden silk loom on the left to break the Higgs symmetry and unlock my boson flask!',
        );
        break;
      }

      case 'spider_loom': {
        sfx.laser();
        p.spiderWebSpun = true;
        this.setDialogue('NARRATOR', 'Symmetry breaks in rose-gold light! The Higgs Boson Flask pedestal unlocks.');
        break;
      }

      case 'higgs_pickup': {
        if (!p.spiderWebSpun) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Spin the Higgs Silk Loom first to unlock the flask!');
          break;
        }
        if (!this.collected.has('HIGGS_BOSON')) {
          this.collected.add('HIGGS_BOSON');
          sfx.pickup();
          this.setDialogue('SPARKY', 'Got the Higgs Boson Flask (125.1 GeV)! Only mass can keep us grounded.');
        }
        break;
      }

      case 'implant_foam_lever': {
        sfx.laser();
        p.quantumFoamImplanted = true;
        this.setDialogue('NARRATOR', 'Quantum foam ripples into the Automated Anti-Timer — Dark Energy Condenser unlocked!');
        break;
      }

      case 'dark_energy_pickup': {
        if (!p.quantumFoamImplanted) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Pull the Implant Quantum Foam lever on the left first!');
          break;
        }
        if (!this.collected.has('DARK_ENERGY')) {
          this.collected.add('DARK_ENERGY');
          sfx.pickup();
          this.setDialogue('SPARKY', 'Captured the Dark Energy Condenser! Vacuum pressure soaring.');
        }
        break;
      }

      case 'clear_mist_beacon': {
        sfx.cryo();
        p.mistCleared = true;
        this.setDialogue('NARRATOR', 'The Mist of Coherence parts, revealing the golden Island of Stability and pressure boiler!');
        break;
      }

      case 'superheat_water_lever': {
        if (!p.mistCleared) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Part the Mist of Coherence with the beacon on the left first!');
          break;
        }
        sfx.steam();
        p.waterSuperheated = true;
        this.setDialogue('NARRATOR', 'Superheated water roars past 647 K, locking magic-number heavium in stability!');
        break;
      }

      case 'heavium_pickup': {
        if (!(p.mistCleared && p.waterSuperheated)) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Part the mist and superheat the H₂O boiler first!');
          break;
        }
        if (!this.collected.has('HEAVIUM_H2O')) {
          this.collected.add('HEAVIUM_H2O');
          sfx.pickup();
          this.setDialogue('SPARKY', 'Got the Heavium-H₂O Ampoule! Magic numbers sealed safely.');
        }
        break;
      }

      case 'deliver_helium3_med': {
        if (!this.collected.has('HELIUM_3')) {
          sfx.tap();
          this.setDialogue('REPTILE_DOC', 'We need lunar Helium-3 from Dimension 2 to cool our dilution fridge near 0 K!');
          break;
        }
        sfx.install();
        p.helium3DeliveredMed = true;
        this.setDialogue(
          'REPTILE_DOC',
          'Cryo vault unsealed! Now pull the 0 K Slicer Lever so our elder’s third-eye peep-hole can be memory-sliced cleanly.',
        );
        break;
      }

      case 'cryo_slice_lever': {
        if (!p.helium3DeliveredMed) {
          sfx.tap();
          this.setDialogue('REPTILE_DOC', 'Deliver Helium-3 to the cryo bulkhead door first!');
          break;
        }
        sfx.cryo();
        p.cryoSliceDone = true;
        this.setDialogue(
          'REPTILE_DOC',
          'Precision slice complete near absolute zero! Take your synthesized Adrenochrome from the pedestal on the right.',
        );
        break;
      }

      case 'adrenochrome_pickup': {
        if (!p.cryoSliceDone) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Complete the Helium-3 cryo slice procedure first!');
          break;
        }
        if (!this.collected.has('ADRENOCHROME')) {
          this.collected.add('ADRENOCHROME');
          sfx.pickup();
          this.setDialogue('SPARKY', 'Synthesized Adrenochrome secured! Zero jump-jitters ahead.');
        }
        break;
      }

      // ---- Dimension 4: Paper Fairy Dimension & Dimension 5: Wetware Aeons ----
      case 'fairy_queen': {
        sfx.tap();
        this.setDialogue(
          'FAIRY_QUEEN',
          p.paperInverted
            ? 'The origami plane turned inside out! Drive straight north into the Wetware Aeon Conservatory!'
            : 'Build the 3D Context Simulator on the left and wake the Titans on the right so our paper world can bloom inside out!',
        );
        break;
      }

      case 'babylon_candle': {
        sfx.laser();
        p.babylonCandleLit = true;
        this.setDialogue('SPARKY', 'Babylon Candle lit! Now tap the Crystalline Eye bench to grow optical memory!');
        break;
      }

      case 'crystal_eye_bench': {
        if (!p.babylonCandleLit) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Light the Babylon Candle on the left first!');
          break;
        }
        sfx.install();
        p.crystalEyeBuilt = true;
        this.setDialogue('NARRATOR', 'Crystalline eyes shimmer! Now scatter Smart Dust onto the flat 2D reptilian ship!');
        break;
      }

      case 'smart_dust_emitter': {
        if (!p.crystalEyeBuilt) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Build the Crystalline Eyes first!');
          break;
        }
        sfx.celebrate();
        p.smartDustScattered = true;
        this.setDialogue(
          'NARRATOR',
          'Smart dust motes fire interrupt signals — the flat 2D reptilian ship inflates into full 3D! Eye Matrix unlocked!',
        );
        break;
      }

      case 'smart_dust_pickup': {
        if (!p.smartDustScattered) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Light the candle, build the eyes, and scatter smart dust first!');
          break;
        }
        if (!this.collected.has('SMART_DUST_EYE')) {
          this.collected.add('SMART_DUST_EYE');
          sfx.pickup();
          this.setDialogue('SPARKY', 'Got the Smart-Dust Eye Matrix! Context turned 2D right into 3D.');
        }
        break;
      }

      case 'wake_titans': {
        sfx.teslaArc(0.8);
        p.titansAwakened = true;
        this.setDialogue(
          'TITAN',
          'We awaken to speak with the single electron! Align Observation, Logos, and Velocity in order.',
        );
        break;
      }

      case 'pillar_observation':
      case 'pillar_logos':
      case 'pillar_velocity': {
        if (!p.titansAwakened) {
          sfx.tap();
          this.setDialogue('TITAN', 'Awaken the Forge Titans first!');
          break;
        }
        const needed =
          hotspotId === 'pillar_observation' ? 0 : hotspotId === 'pillar_logos' ? 1 : 2;
        if (p.fourierPillarsAligned === needed) {
          sfx.laser();
          p.fourierPillarsAligned++;
          this.setDialogue(
            'NARRATOR',
            p.fourierPillarsAligned >= 3
              ? 'Observation, Logos, and Velocity lock into a perfect Fourier harmonic! Loose wormholes tied off — Second Electron Core unlocked!'
              : `Fourier harmonic ${p.fourierPillarsAligned}/3 locked!`,
          );
        } else if (p.fourierPillarsAligned > needed) {
          sfx.tap();
          this.setDialogue('NARRATOR', 'That harmonic pillar is already singing in phase.');
        } else {
          sfx.tap();
          this.setDialogue('TITAN', 'Align the pillars in order: Observation, then Logos, then Velocity.');
        }
        break;
      }

      case 'second_electron_pickup': {
        if (p.fourierPillarsAligned < 3) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Align Observation, Logos, and Velocity first!');
          break;
        }
        if (!this.collected.has('SECOND_ELECTRON')) {
          this.collected.add('SECOND_ELECTRON');
          p.paperInverted = true;
          sfx.celebrate();
          this.setDialogue(
            'FAIRY_QUEEN',
            'Second Electron Core forged — the Paper Dimension just turned INSIDE OUT! Head north from Paper Hub into the Wetware Aeon Conservatory!',
          );
        }
        break;
      }

      case 'build_wetware_lever': {
        sfx.celebrate();
        p.wetwareBuilt = true;
        this.setDialogue(
          'NARRATOR',
          'The living biological B-Tree of Aeons blooms across the sunlit glass conservatory! Claim the Aeon B-Tree crystal!',
        );
        break;
      }

      case 'aeon_btree_pickup': {
        if (!p.wetwareBuilt) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Pull the Grow Wetware B-Tree lever on the left first!');
          break;
        }
        if (!this.collected.has('AEON_BTREE')) {
          this.collected.add('AEON_BTREE');
          this.victoryConfettiTimer = 4;
          this.honkBounce = 1.0;
          this.headlightFlash = 1.0;
          sfx.pickup();
          this.setDialogue(
            'FAIRY_QUEEN',
            'Living memories bloom forever across every balanced branch! Head back to the 5-Way Fair Hub or Fairy Tardigrade Lab to plug in the Entanglement Key and trigger Astrid’s Angel Merge!',
          );
        }
        break;
      }

      // ---- Fair Dimension Entanglement + Witch -> Angel & Transformer Merge ----
      case 'entanglement_secret': {
        if (!p.entanglementUnlocked) {
          p.entanglementUnlocked = true;
          this.collected.add('QUANTUM_ENTANGLEMENT');
          sfx.pickup();
          this.setDialogue(
            'FAIRY_QUEEN',
            'You unlocked the Bell-Pair Entanglement Key! Now insert it into the glowing socket next to the Cute Fire Portal (in Fairy Lab or Hub) and talk to Astrid!',
          );
        } else {
          sfx.tap();
          this.setDialogue('NARRATOR', 'Spinning Bell-pair photons hum instantaneously across the origami plane.');
        }
        break;
      }

      case 'entanglement_key_socket': {
        if (!p.entanglementUnlocked && !this.collected.has('QUANTUM_ENTANGLEMENT')) {
          sfx.tap();
          this.setDialogue(
            'NARRATOR',
            'This glowing socket expects the Bell-Pair Entanglement Key from the 5-Way Paper Fairy Crossroads!',
          );
          break;
        }
        if (!p.entanglementKeyInserted) {
          p.entanglementKeyInserted = true;
          p.cutePortalOpen = true;
          sfx.install();
          sfx.teslaArc(1.0);
          this.setDialogue(
            'FAIRY_QUEEN',
            'Entanglement Key locked in! Talk to Astrid on the right for her Angel-Transformer Merge, then drive straight through the Cute Fire Portal to Dimension 5!',
          );
        } else {
          sfx.tap();
          this.setDialogue('NARRATOR', 'The Bell-Pair Entanglement Key hums peacefully inside its socket.');
        }
        break;
      }

      case 'petrov_dim4_lab': {
        sfx.tap();
        this.setDialogue(
          'DR_PETROV',
          'Welcome to the Fairy Origami Tardigrade Lab! Grab the Entanglement Key down the sparkly road, socket it on the left, and talk to Astrid on the right!',
        );
        break;
      }

      case 'dim4_lab_portal': {
        if (!p.cutePortalOpen && !p.angelMerged && !p.entanglementKeyInserted) {
          sfx.tap();
          this.setDialogue('NARRATOR', 'Insert the Entanglement Key or talk to Astrid to wake up the Cute Fire Portal to Dimension 5!');
          break;
        }
        this.startTeleportSequence('DIM5_LAB');
        return;
      }

      case 'fair_witch_shrine':
      case 'dim4_witch_lab': {
        if (!p.entanglementUnlocked) {
          sfx.tap();
          this.setDialogue('WITCH', 'First unlock the Quantum Entanglement Secret on the left bench before we settle our energy ledger!');
          break;
        }
        if (!this.collected.has('HELIUM_3')) {
          sfx.tap();
          this.setDialogue('WITCH', 'Remember the lunar Helium-3 barrel from Dimension 2? We need it right here in the Fair Dimension!');
          break;
        }
        if (!p.heliumGivenToWitch) {
          p.heliumGivenToWitch = true;
          sfx.install();
          this.setDialogueSequence([
            {
              speaker: 'WITCH',
              text: 'Thank you for bringing back the Helium-3, Sparky. Yet before you build your Zero-Point Time Machine, hear my warning: free energy isn’t really free — it always comes at a cost.',
            },
            {
              speaker: 'SPARKY',
              text: 'Wait… what does it cost?! (Tap Astrid again to witness her transformation!)',
            },
          ]);
        } else if (!p.angelMerged) {
          p.angelMerged = true;
          p.cutePortalOpen = true;
          p.dimension5Reached = true;
          this.angelMergePopupOpen = true;
          this.honkBounce = 1.0;
          this.headlightFlash = 1.0;
          sfx.celebrate();
          sfx.teslaArc(1.2);
          this.setDialogueSequence([
            {
              speaker: 'ROBOTIC_ANGEL',
              text: 'Behold! You are free energy — Sparky! As Robotic Angel and translucent purple Transformer truck merge, the Zero-Point Reactor sparks an adorable Portal of Fire!',
            },
            {
              speaker: 'NARRATOR',
              text: 'Like a cozy Saturday-morning sequel to Event Horizon, the friendly fire portal invites Sparky straight into Dimension 5!',
            },
          ]);
        } else {
          sfx.tap();
          this.setDialogue('ROBOTIC_ANGEL', 'Drive straight through the Cute Portal of Fire into Dimension 5!');
        }
        break;
      }

      // ---- Dimension 5: Cute Event Horizon & Zeta Greys & Spaghettification ----
      case 'dim5_petrov': {
        sfx.tap();
        this.setDialogue(
          'DR_PETROV',
          'Our Tardigrade Lab is safe beside that surprisingly wholesome Portal of Fire! Grab a Dark Energy Refill (left) and Pure Quantum Foam (right), then jump into the Spaghettification Funnel!',
        );
        break;
      }

      case 'dim5_fire_portal': {
        sfx.tap();
        this.setDialogue(
          'NARRATOR',
          p.eventHorizonFixed && p.greysFoamCollected
            ? 'Both Dark Energy Refill and Quantum Foam are onboard! Head up into the Spaghettification Funnel to slingshot home!'
            : 'The cheerful cartoon Portal of Fire giggles warmly. Visit USS Event Horizon (left) and Zeta Greys (right)!',
        );
        break;
      }

      case 'captain_event': {
        sfx.tap();
        this.setDialogue(
          'CAPTAIN_EVENT',
          'Do I need eyes to see where we’re going? Nope! Just pull the Spin Cute Gravity Drive lever, Sparky, and grab your Dark Energy Refill!',
        );
        break;
      }

      case 'gravity_lever': {
        sfx.laser();
        p.eventHorizonFixed = true;
        this.setDialogue(
          'CAPTAIN_EVENT',
          'Gravity rings singing in major fifths! The Dark Energy Refill pedestal is open on your right.',
        );
        break;
      }

      case 'dark_energy_refill_pickup': {
        if (!p.eventHorizonFixed) {
          sfx.tap();
          this.setDialogue('CAPTAIN_EVENT', 'Pull the Cute Gravity Drive lever in the center first!');
          break;
        }
        if (!this.collected.has('DARK_ENERGY_REFILL')) {
          this.collected.add('DARK_ENERGY_REFILL');
          sfx.pickup();
          this.setDialogue('SPARKY', 'Got the Event Horizon Dark Energy Refill! Weirdly cozy ship, 10/10 would visit again.');
        }
        break;
      }

      case 'grey_archivist': {
        sfx.tap();
        this.setDialogue('GREY_ALIEN', 'Harmonize the Planck Basin in the center to crystallize Pure Quantum Foam.');
        break;
      }

      case 'planck_basin': {
        sfx.laser();
        p.greysFoamCollected = true;
        this.setDialogue('GREY_ALIEN', 'Planck scales stabilized! Claim your Pure Quantum Foam core on the right.');
        break;
      }

      case 'quantum_foam_pickup': {
        if (!p.greysFoamCollected) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Harmonize the Planck Basin first!');
          break;
        }
        if (!this.collected.has('QUANTUM_FOAM_CORE')) {
          this.collected.add('QUANTUM_FOAM_CORE');
          sfx.pickup();
          this.setDialogue('SPARKY', 'Pure Quantum Foam secured! Now we can survive spaghettification back to our own time!');
        }
        break;
      }

      case 'spag_witch': {
        sfx.tap();
        const ready =
          (p.eventHorizonFixed || this.collected.has('DARK_ENERGY_REFILL')) &&
          (p.greysFoamCollected || this.collected.has('QUANTUM_FOAM_CORE'));
        this.setDialogue(
          'WITCH',
          ready
            ? 'Your Dark Energy Refill and Quantum Foam are shimmering! Tap the Enter Vortex → Dim 6 arrow to slingshot straight home!'
            : 'Bring BOTH the Dark Energy Refill (Event Horizon) and Pure Quantum Foam (Zeta Greys) before riding my spaghettification funnel!',
        );
        break;
      }

      case 'spaghettify_launch': {
        this.startSpaghettification();
        return;
      }

      // ---- Dimension 6: Zero-Point Time Machine (Shifting Epochs!) ----
      case 'vampire_countess': {
        sfx.tap();
        this.setDialogue('VAMPIRE', 'Ring the Crimson Acoustic Chime in the center, brave pickup truck, and the Bones of Crow are yours.');
        break;
      }

      case 'bone_chime': {
        sfx.laser();
        p.timeCrowCollected = true;
        this.setDialogue('VAMPIRE', 'Magnificent resonance! Collect the Bones of Crow from the pedestal on the right.');
        break;
      }

      case 'crow_bones_pickup': {
        if (!p.timeCrowCollected) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Ring the Crimson Acoustic Chime first!');
          break;
        }
        if (!this.collected.has('CROW_BONES')) {
          this.collected.add('CROW_BONES');
          sfx.pickup();
          this.setDialogue('SPARKY', 'Got the Bones of Crow! Time-machine treble tuner complete.');
        }
        break;
      }

      case 'android_chef': {
        sfx.tap();
        this.setDialogue('ANDROID_CHEF', 'Beep-boop! Tap the Plasma Ramen Wok to cook an elastic topological New Noodle!');
        break;
      }

      case 'plasma_wok': {
        sfx.spring();
        p.timeNoodleCollected = true;
        this.setDialogue('ANDROID_CHEF', 'Al dente entanglement! Grab the Android New Noodle on the right.');
        break;
      }

      case 'quantum_noodle_pickup': {
        if (!p.timeNoodleCollected) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Simmer the Plasma Ramen Wok first!');
          break;
        }
        if (!this.collected.has('QUANTUM_NOODLE')) {
          this.collected.add('QUANTUM_NOODLE');
          sfx.pickup();
          this.setDialogue('SPARKY', 'Got the Android New Noodle! Temporal vibration damper ready.');
        }
        break;
      }

      case 'temple_witch': {
        sfx.tap();
        this.setDialogue('WITCH', 'Spin the Epicyclic Bronze Gears in the sunlit temple to complete the Antikythera Mechanism!');
        break;
      }

      case 'bronze_gears': {
        sfx.install();
        p.timeAntikytheraCollected = true;
        this.setDialogue('WITCH', 'Metonic and Saros cycles aligned! Take the Antikythera Mechanism back to your Time Machine.');
        break;
      }

      case 'antikythera_pickup': {
        if (!p.timeAntikytheraCollected) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Align the Bronze Epicyclic Gears first!');
          break;
        }
        if (!this.collected.has('ANTIKYTHERA')) {
          this.collected.add('ANTIKYTHERA');
          sfx.pickup();
          this.setDialogue('SPARKY', 'Got the Antikythera Mechanism! Return to the Time Lab to ignite the Zero-Point Time Machine!');
        }
        break;
      }

      case 'time_machine_core': {
        sfx.tap();
        const ready =
          this.collected.has('CROW_BONES') &&
          this.collected.has('QUANTUM_NOODLE') &&
          this.collected.has('ANTIKYTHERA');
        this.setDialogue(
          'DR_PETROV',
          ready
            ? 'All three epoch artifacts are locked! Pull the Engage Time Machine lever on the left!'
            : 'We still need Crow Bones (1680), Android New Noodle (3099), and Antikythera (100 BCE)!',
        );
        break;
      }

      case 'load_dim6_helium3': {
        if (!this.collected.has('HELIUM_3') && !p.helium3Returned) {
          sfx.tap();
          this.setDialogue(
            'DR_PETROV',
            'We need lunar Helium-3 from the ship teleported out of Dimension 2/4! Open the Town Map anytime to grab a fresh barrel if needed.',
          );
          break;
        }
        p.dim6Helium3Loaded = true;
        sfx.install();
        this.setDialogue('DR_PETROV', 'Lunar Helium-3 loaded into the dilution manifold! Now repair the Quantum Computer Cryostat on the left!');
        break;
      }

      case 'repair_quantum_computer': {
        if (!p.dim6Helium3Loaded) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Load the Helium-3 barrel into the back-left cryo feed dock first to chill the qubits!');
          break;
        }
        if (!p.quantumComputerRepaired) {
          p.quantumComputerRepaired = true;
          this.collected.add('QUANTUM_CRYOTUBE');
          sfx.celebrate();
          this.setDialogue('DR_PETROV', 'Quantum Computer chilled to 10 mK and online! Now infuse the Hominoid cryo pods with Quantum Foam using Quantum Spaghetti!');
        } else {
          sfx.tap();
          this.setDialogue('NARRATOR', 'The golden dilution refrigerator hums calmly at millikelvin perfection.');
        }
        break;
      }

      case 'infuse_hominoids_foam': {
        if (!this.collected.has('QUANTUM_NOODLE') && !p.timeNoodleCollected) {
          sfx.tap();
          this.setDialogue('SPARKY', 'Fetch the Android New Noodle (Quantum Spaghetti) from 3099 Ramen City first!');
          break;
        }
        if (!p.hominoidsFoamInfused) {
          p.hominoidsFoamInfused = true;
          this.collected.add('HOMINOID_FOAM_POD');
          sfx.pickup();
          this.setDialogue('DR_PETROV', 'Genius! Using Quantum Spaghetti to lace Quantum Foam into the Hominoid pods means the ENTIRE lab can jump cleanly into Dimension 7!');
        } else {
          sfx.tap();
          this.setDialogue('NARRATOR', 'All Hominoid travelers rest cozily inside their Quantum-Foam buffered pods.');
        }
        break;
      }

      case 'time_machine_lever': {
        if (
          !(
            (this.collected.has('CROW_BONES') &&
              this.collected.has('QUANTUM_NOODLE') &&
              this.collected.has('ANTIKYTHERA')) ||
            p.quantumComputerRepaired
          )
        ) {
          sfx.tap();
          this.setDialogue('DR_PETROV', 'Repair the Quantum Computer or collect Crow Bones, New Noodle, and Antikythera first!');
          break;
        }
        p.timeMachineBuilt = true;
        // Completing Dimension 6 unlocks unrestricted Quantum Tunnel jumping across all dimensions!
        p.quantumTunnelOnline = true;
        this.honkBounce = 1.0;
        this.headlightFlash = 1.0;
        this.startTeleportSequence('DIM7_HUB');
        return;
      }

      // ---- Dimension 7: Timeless Quantum Continuum ----
      case 'dim7_witch':
      case 'lib_witch': {
        sfx.tap();
        this.setDialogue(
          'WITCH',
          'Out here time is just scenery, Sparky! Flip the Escher Mirror, wake the Bioluminescent Reef Pearl, and set the Astrolabe to open the unrestricted Quantum Tunnel across all 7 dimensions!',
        );
        break;
      }

      case 'quantum_tunnel_console': {
        sfx.tap();
        this.setDialogue(
          'TIMELESS_LIBRARIAN',
          p.quantumTunnelOnline
            ? 'All seven dimensions are linked! Use any light-bridge arrow or the Town Map to jump anywhere instantly.'
            : 'Complete Escher Gallery, Bioluminescent Reef, and Chrono Library to bring the full Quantum Tunnel online!',
        );
        break;
      }

      case 'dim7_porcelain_lab': {
        sfx.tap();
        this.setDialogue('NARRATOR', 'Our Concrete Tardigrade floats serenely above an endless porcelain checkerboard sea while waterfalls pour up into pocket-watch moons.');
        break;
      }

      case 'escher_mirror': {
        if (!p.escherMirrorReversed) {
          p.escherMirrorReversed = true;
          this.collected.add('ESCHER_MIRROR');
          sfx.pickup();
          this.setDialogue('ESCHER_ARCHITECT', 'Down is now up! You claimed the Entropic Reversal Mirror.');
        } else {
          sfx.tap();
          this.setDialogue('NARRATOR', 'Gravity cheerfully rotates inside the pastel stair gallery.');
        }
        break;
      }

      case 'reef_symphony': {
        if (!p.reefSymphonyPlayed) {
          p.reefSymphonyPlayed = true;
          this.collected.add('BIOPHOTON_PEARL');
          sfx.pickup();
          this.setDialogue('REEF_JELLY', 'Entangled harmonies ripple across the glowing coral! Take the Biophoton Qubit Pearl.');
        } else {
          sfx.tap();
          this.setDialogue('NARRATOR', 'The bioluminescent jellyfish hum softly in cyan and magenta.');
        }
        break;
      }

      case 'library_astrolabe': {
        if (!p.libraryAstrolabeSet) {
          p.libraryAstrolabeSet = true;
          this.collected.add('TIMELESS_ASTROLABE');
          sfx.pickup();
          this.setDialogue('TIMELESS_LIBRARIAN', 'The Timeless Astrolabe locks in! Pull the green lever on the right once you hold the Escher Mirror and Qubit Pearl!');
        } else {
          sfx.tap();
          this.setDialogue('NARRATOR', 'Brass astrolabe rings spin effortlessly beyond ordinary time.');
        }
        break;
      }

      case 'ignite_quantum_tunnel': {
        if (!p.escherMirrorReversed || !p.reefSymphonyPlayed || !p.libraryAstrolabeSet) {
          sfx.tap();
          this.setDialogue('WITCH', 'Bring the Escher Mirror, Biophoton Pearl, and Timeless Astrolabe together first!');
          break;
        }
        if (p.godelPathUnlocked) {
          sfx.godelChord();
          this.setDialogue(
            'WITCH',
            'The center-center archway straight ahead is open to Dimension 8: Musical Gödel Path! Use Reset Dim 7 Relics beside me anytime if you want to replay this chamber.',
          );
          break;
        }
        p.quantumTunnelOnline = true;
        p.godelPathUnlocked = true;
        this.dim7VictoryShown = true;
        this.victoryConfettiTimer = 12;
        this.honkBounce = 1.0;
        this.headlightFlash = 1.0;
        sfx.godelChord();
        sfx.celebrate();
        this.setDialogueSequence([
          {
            speaker: 'WITCH',
            text: 'The center-center archway straight ahead just opened! Drive right through the middle to enter Dimension 8: the Musical Gödel Path!',
          },
          {
            speaker: 'SPARKY',
            text: 'Awesome! Seven clearly labeled fork turn-offs back to Dimensions 1–7, and Astrid + Dr. Petrov waiting at the end for Dimension 9!',
          },
        ]);
        break;
      }

      case 'reset_dim7_level': {
        this.resetDim7Level();
        break;
      }

      // ---- Dimension 8: Musical Gödel Path ----
      case 'godel_piano_chord': {
        sfx.godelChord();
        if (!p.godelChordPlayed) {
          p.godelChordPlayed = true;
          this.collected.add('GODEL_CHORD_KEY');
          this.honkBounce = 0.85;
          this.headlightFlash = 1.0;
          this.setDialogue(
            'NARRATOR',
            'An ascending Bach-inspired chord ripples down every ivory piano key! You collected the Gödel-Bach Canon Key — open it in your inventory dock to read the real math and music lore.',
          );
        } else {
          this.setDialogue('SPARKY', 'That musical canon never gets old! Roll straight forward into Measure II, or take any side turn to Dimensions 1–2.');
        }
        break;
      }

      case 'godel_canon_echo': {
        sfx.godelChord();
        this.honkBounce = 0.7;
        this.headlightFlash = 0.9;
        this.setDialogue(
          'NARRATOR',
          'A rising counterpoint modulates up one whole tone across the Möbius rings! Branch left/right to Dimensions 3, 4, or 5, or roll straight onward to the Final Cadence.',
        );
        break;
      }

      case 'dim8_witch': {
        sfx.tap();
        this.setDialogue(
          'WITCH',
          'Every glowing turn-off behind us goes straight to the center fork of Dimensions 1–7. Ready to step beyond the Gödel Horizon into Dimension 9?',
        );
        break;
      }

      case 'dim8_petrov': {
        sfx.tap();
        this.setDialogue(
          'DR_PETROV',
          'Sparky, you made it down the entire Musical Gödel Path! Drive right through the glowing portal between Astrid and me to enter Dimension 9!',
        );
        break;
      }

      case 'dim8_portal_dim9': {
        const arrow = this.activeScene.arrows.find((a) => a.id === 'dim8_to_dim9');
        if (arrow) {
          this.puzzle.dimension9Reached = true;
          this.triggerDriveToScene('DIM9_THRESHOLD', arrow.drivePath, false);
        }
        break;
      }

      // ---- Dimension 9: Beyond the Gödel Horizon ----
      case 'dim9_witch': {
        sfx.godelChord();
        this.setDialogue(
          'WITCH',
          'No more cracked plates or trapped knots out here, Sparky — the whole nine-dimension multiverse is yours to explore anytime!',
        );
        break;
      }

      case 'dim9_petrov': {
        sfx.tap();
        this.setDialogue(
          'DR_PETROV',
          'Look how clear the horizon is beyond Gödel’s loop! Take the glowing right-side path to enter Dimension 10: the Hyperverse Lab!',
        );
        break;
      }

      case 'dim9_portal_dim10': {
        const arrow = this.activeScene.arrows.find((a) => a.id === 'dim9_to_dim10');
        if (arrow) {
          this.puzzle.dimension10Reached = true;
          this.triggerDriveToScene('DIM10_LAB', arrow.drivePath, false);
        }
        break;
      }

      // ---- Dimension 10: Hyperverse, Kerr Black Hole, Orion Array & 200T Digital Earth ----
      case 'dim10_petrov': {
        sfx.tap();
        this.setDialogue(
          'DR_PETROV',
          'Earth isn’t only full of dust — it’s a fusion-based ship full of stories! Bring Time, Substrate, Logos, the Orrery, and the Dyson Vacuum, and choose a foam-capable ship.',
        );
        break;
      }

      case 'dim10_witch': {
        sfx.godelChord();
        this.setDialogue(
          'WITCH',
          'Remember: vacuum Hawking radiation before executing the Penrose maneuver through the Kerr black hole, then strike Orion’s neutrino detector!',
        );
        break;
      }

      case 'choose_ship_phone':
      case 'choose_ship_star_grid':
      case 'choose_ship_psychopomp': {
        const choice =
          hotspotId === 'choose_ship_phone'
            ? 'phone'
            : hotspotId === 'choose_ship_star_grid'
              ? 'star_grid'
              : 'psychopomp';
        p.chosenShip = choice;
        sfx.install();
        const pretty =
          choice === 'phone'
            ? 'Quantum Phone'
            : choice === 'star_grid'
              ? 'Star Grid'
              : 'Psychopomp';
        this.setDialogue(
          'SPARKY',
          `Foam-capable ship locked: ${pretty}! Ready to cross the Kerr black hole event horizon once all 3 constants, Orrery, and Dyson Vacuum are ready.`,
        );
        break;
      }

      case 'assemble_hyperverse': {
        if (
          !p.constantTimeCollected ||
          !p.constantSubstrateCollected ||
          !p.constantLogosCollected ||
          !p.orreryCollected ||
          !p.dysonVacuumCollected
        ) {
          const missing: string[] = [];
          if (!p.orreryCollected) missing.push('Multi-Planet Orrery');
          if (!p.constantTimeCollected) missing.push('Time');
          if (!p.constantSubstrateCollected) missing.push('Substrate');
          if (!p.constantLogosCollected) missing.push('Logos');
          if (!p.dysonVacuumCollected) missing.push('Dyson Vacuum');
          sfx.tap();
          this.setDialogue(
            'DR_PETROV',
            `Still needed for the Hyperverse Core: ${missing.join(', ')}. Drive right to Hyperverse Crossroads!`,
          );
          break;
        }
        if (p.chosenShip === 'none') {
          sfx.tap();
          this.setDialogue(
            'WITCH',
            'Pick your foam-capable ship first: Quantum Phone, Star Grid, or Psychopomp!',
          );
          break;
        }
        p.hyperverseAssembled = true;
        sfx.celebrate();
        sfx.godelChord();
        this.setDialogue(
          'DR_PETROV',
          'Hyperverse Core online! Three universal constants wide — Time, Substrate, and Logos! Now head to the Kerr Black Hole to vacuum Hawking radiation and launch!',
        );
        break;
      }

      case 'collect_orrery': {
        if (!p.orreryCollected) {
          p.orreryCollected = true;
          this.collected.add('PLANET_ORRERY');
          sfx.pickup();
          this.setDialogue(
            'ROBOT_ENGINEER',
            'Multi-Planet Harmonic Orrery collected! Multiple worlds synced to keep Earth’s stories humming.',
          );
        }
        break;
      }

      case 'collect_constant_time': {
        if (!p.constantTimeCollected) {
          p.constantTimeCollected = true;
          this.collected.add('CONSTANT_TIME');
          sfx.pickup();
          this.setDialogue(
            'SPARKY',
            'Universal Constant secured: TIME! Because stories take the universe a long time to think about and sort out.',
          );
        }
        break;
      }

      case 'collect_constant_substrate': {
        if (!p.constantSubstrateCollected) {
          p.constantSubstrateCollected = true;
          this.collected.add('CONSTANT_SUBSTRATE');
          sfx.pickup();
          this.setDialogue(
            'SPARKY',
            'Universal Constant secured: SUBSTRATE! The bedrock where 200 trillion digital citizens can live forever.',
          );
        }
        break;
      }

      case 'collect_constant_logos': {
        if (!p.constantLogosCollected) {
          p.constantLogosCollected = true;
          this.collected.add('CONSTANT_LOGOS');
          sfx.pickup();
          this.setDialogue(
            'COMPUTER_DAEMON',
            'Universal Constant secured: LOGOS! All syntax, meaning, and story logic verified with zero packet loss.',
          );
        }
        break;
      }

      case 'collect_dyson_vacuum': {
        if (!p.dysonVacuumCollected) {
          p.dysonVacuumCollected = true;
          this.collected.add('DYSON_VACUUM');
          sfx.pickup();
          this.setDialogue(
            'ROBOT_ENGINEER',
            'Dyson Hawking Vacuum aboard! Use it around the Kerr black hole so stray Hawking radiation doesn’t haunt your exit!',
          );
        }
        break;
      }

      case 'dim10_vampire': {
        sfx.tap();
        this.setDialogue(
          'VAMPIRE',
          'Good evening! Centuries of legends prove Earth is a story-ship worth powering forever.',
        );
        break;
      }

      case 'dim10_zombie': {
        sfx.tap();
        this.setDialogue(
          'ZOMBIE_ARCHIVIST',
          'Brrraaaains… and well-indexed archives! Never let a single story go out of print across 200 trillion dimensions.',
        );
        break;
      }

      case 'dim10_robot': {
        sfx.tap();
        this.setDialogue(
          'ROBOT_ENGINEER',
          'Unit-42 reporting: Dyson Vacuum suction is calibrated for maximum Hawking radiation cleanup!',
        );
        break;
      }

      case 'dim10_daemon': {
        sfx.tap();
        this.setDialogue(
          'COMPUTER_DAEMON',
          'PID-∞ running peacefully in the background: once your FTL neutrino strikes Orion, our cluster simulates 200 trillion dimensions for eternity.',
        );
        break;
      }

      case 'vacuum_hawking_radiation': {
        if (!p.dysonVacuumCollected) {
          sfx.tap();
          this.setDialogue(
            'SPARKY',
            'Grab the Dyson Hawking Vacuum from Daemon Court Plaza first!',
          );
          break;
        }
        if (!p.hawkingVacuumed) {
          p.hawkingVacuumed = true;
          sfx.cryo();
          this.setDialogue(
            'NARRATOR',
            'Whoooosh! The Dyson Vacuum clears every wisp of Hawking radiation around the ergosphere — no spooky echoes left to haunt us on exit!',
          );
        }
        break;
      }

      case 'penrose_maneuver': {
        if (!p.hyperverseAssembled) {
          sfx.tap();
          this.setDialogue(
            'DR_PETROV',
            'Return to the Hyperverse Lab and assemble the Hyperverse Core (with all 3 constants, Orrery, Dyson Vacuum, and chosen ship) first!',
          );
          break;
        }
        if (!p.hawkingVacuumed) {
          sfx.tap();
          this.setDialogue(
            'WITCH',
            'Clean up the Hawking radiation with the Dyson Vacuum first — otherwise it will come back to haunt us when we leave!',
          );
          break;
        }
        if (!p.penroseLaunched) {
          p.penroseLaunched = true;
          this.collected.add('FTL_NEUTRINO');
          sfx.rocketLaunch();
          sfx.teslaArc(1.2);
          this.setDialogue(
            'NARRATOR',
            'WHOOSH! Extracting rotational energy via the Penrose maneuver, your ship accelerates past lightspeed into a faster-than-light neutrino bound for Orion!',
          );
        }
        break;
      }

      case 'trigger_orion_neutrino': {
        if (!p.penroseLaunched) {
          sfx.tap();
          this.setDialogue(
            'SPARKY',
            'Perform the Penrose maneuver at the Kerr Black Hole first to become an FTL neutrino!',
          );
          break;
        }
        if (!p.neutrinoBurstDone) {
          p.neutrinoBurstDone = true;
          this.victoryConfettiTimer = 12;
          sfx.celebrate();
          sfx.godelChord();
          this.setDialogue(
            'NARRATOR',
            'BOOM-CHIME! Orion’s neutrino detector blossoms with pure chaos — simulating 200 trillion dimensions and powering a permanent Hyperverse forever! Drive straight through the gate to see Original Earth reborn!',
          );
        }
        break;
      }

      case 'dim10_earth_petrov': {
        sfx.celebrate();
        this.setDialogue(
          'DR_PETROV',
          'Over 200 trillion digital residents call fusion-ship Earth home now! You did it, Sparky!',
        );
        break;
      }

      case 'dim10_earth_witch': {
        sfx.godelChord();
        this.setDialogue(
          'WITCH',
          'Every story, every dimension, every morph — preserved forever in the permanent Hyperverse!',
        );
        break;
      }

      case 'dim3_tardigrade_shell': {
        const enterArrow = this.activeScene.arrows.find((a) => a.id === 'enter_dim3_lab');
        if (enterArrow) {
          this.triggerDriveToScene('DIM3_INTERIOR', enterArrow.drivePath, true);
        }
        break;
      }

      case 'dim4_tardigrade_outside': {
        const enterArrow = this.activeScene.arrows.find((a) => a.id === 'dim4_ext_enter');
        if (enterArrow) {
          this.triggerDriveToScene('DIM4_LAB', enterArrow.drivePath, true);
        }
        break;
      }

      case 'dim4_petrov_outside': {
        sfx.tap();
        this.setDialogue(
          'DR_PETROV',
          'Look at those giant origami peaks around the Tardigrade outside, Sparky! Follow the sparkly starlight road back down to the 5-way Fair Hub whenever you are ready.',
        );
        break;
      }

      case 'dim5_tardigrade_shell': {
        const enterArrow = this.activeScene.arrows.find((a) => a.id === 'enter_dim5_lab');
        if (enterArrow) {
          this.triggerDriveToScene('DIM5_LAB', enterArrow.drivePath, true);
        }
        break;
      }

      case 'dim6_tardigrade_shell': {
        const enterArrow = this.activeScene.arrows.find((a) => a.id === 'enter_dim6_lab');
        if (enterArrow) {
          this.triggerDriveToScene('DIM6_TIME_LAB', enterArrow.drivePath, true);
        }
        break;
      }

      // ---- Roadside Corridor NPCs & Mini-Puzzles (Dimensions 1–6) ----
      case 'prof_volt': {
        sfx.tap();
        this.setDialogue(
          'PROF_VOLT',
          p.causewaySignalTuned
            ? 'Voltage steady along Research Causeway! Watch out for stray cosmic ions near the fork.'
            : 'Howdy, Sparky! Tap the Tesla Magnetron Toll Signal across the road to calibrate our campus grid!',
        );
        break;
      }

      case 'causeway_signal': {
        sfx.laser();
        p.causewaySignalTuned = true;
        this.setDialogue(
          'PROF_VOLT',
          'Bzz-ting! Campus Toll Signal synchronized at 1.21 gigavolts — green waves straight to Research Parkway Fork!',
        );
        break;
      }

      case 'bamm_bot': {
        sfx.tap();
        this.setDialogue(
          'BAMM_BOT',
          p.speedwayArchLit
            ? 'Yabba-dabba turbo charge! New Bedrock Speedway arches are glowing like retro neon.'
            : 'Beep-clunk! Give that Googie Gyro Arch on the right a tap to fire up Bedrock’s space-age highway lights!',
        );
        break;
      }

      case 'speedway_arch': {
        sfx.teslaArc(0.95);
        p.speedwayArchLit = true;
        this.setDialogue(
          'BAMM_BOT',
          'WOO-HOO! Every Googie chrome arch on the Mesa Speedway just lit up in teal and coral!',
        );
        break;
      }

      case 'brother_weaver': {
        sfx.tap();
        this.setDialogue(
          'BROTHER_WEAVER',
          p.troadPrismAligned
            ? 'Coherence restored along both arms of the T-Road. Choose Mist Crossroads or Cryo Med ahead.'
            : 'Peace upon your spark plugs! Align the Phase-Prism Waystone across the road to clear the coherence fog.',
        );
        break;
      }

      case 'troad_prism': {
        sfx.laser();
        p.troadPrismAligned = true;
        this.setDialogue(
          'BROTHER_WEAVER',
          'The Phase-Prism sings in bright aquamarine! Both T-junction branches now shimmer cleanly.',
        );
        break;
      }

      case 'origami_owl': {
        sfx.tap();
        this.setDialogue(
          'ORIGAMI_OWL',
          p.paperBridgeChimes
            ? 'Hoo-fold! Every kite above the sparkly path remembers its symmetry!'
            : 'Hoo-hoo! Tap the Starlight Rainbow Chime across the sparkly road to make the origami kites dance!',
        );
        break;
      }

      case 'paper_bridge_chime': {
        sfx.celebrate();
        p.paperBridgeChimes = true;
        this.setDialogue(
          'ORIGAMI_OWL',
          'Chimes of starlight echo down the sparkly path! Follow it straight back to the 5-Way Fair Hub.',
        );
        break;
      }

      case 'emberling_npc': {
        sfx.tap();
        this.setDialogue(
          'EMBERLING',
          p.infernoBeaconLit
            ? 'Toasty! Want a marshmallow? The Event Horizon and Zeta Greys lanes are super cozy now!'
            : 'Hi purple truck! Light our Cozy Signal Beacon on the right — even Event Horizon gets spooky without fairy lights!',
        );
        break;
      }

      case 'inferno_beacon': {
        sfx.install();
        p.infernoBeaconLit = true;
        this.setDialogue(
          'EMBERLING',
          'Yay! Cozy amber glow across the entire Horizon T-Junction — grab your parts and ride the Spaghetti Funnel!',
        );
        break;
      }

      case 'chronos_owl': {
        sfx.tap();
        this.setDialogue(
          'CHRONOS_OWL',
          p.epochDialSynced
            ? 'All three centuries tick in perfect phase! Collect Crow Bones, New Noodle, and Antikythera!'
            : 'Tick-tock, traveler! Sync the Temporal Bifrost Sundial across the lane before turning down an epoch road.',
        );
        break;
      }

      case 'epoch_dial': {
        sfx.install();
        p.epochDialSynced = true;
        this.setDialogue(
          'CHRONOS_OWL',
          'Bifrost Sundial calibrated across 1680, 3099, and 100 BCE! Pick any highway branch to gather your final parts.',
        );
        break;
      }
    }

    if (this.currentSceneId !== 'ZPE_TELEPORT_OUT') {
      void this.persistSave();
    }
    this.emitSnapshot(true);
  }

  private getPointerIntersections(clientX: number, clientY: number) {
    if (!this.renderer || !this.activeScene) return [];
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const targets = this.activeScene.hotspots
      .filter((h) => !h.isVisible || h.isVisible(this.puzzle, this.collected))
      .map((h) => h.hitObject);

    return this.raycaster.intersectObjects(targets, false);
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.activePointers.size === 1) {
      this.dragStart = { x: e.clientX, y: e.clientY, moved: false };
      this.lastPinchDist = 0;
    } else if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      this.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (this.dragStart) this.dragStart.moved = true;
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.renderer || this.showTitle || this.isTransitioning || this.teleportStage !== 'none') return;

    if (this.activePointers.has(e.pointerId)) {
      const prev = this.activePointers.get(e.pointerId)!;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDist > 4 && dist > 4) {
          const factor = this.lastPinchDist / dist;
          this.userZoomGoal = THREE.MathUtils.clamp(this.userZoomGoal * factor, 0.6, 1.65);
        }
        this.lastPinchDist = dist;
        return;
      }

      if (this.dragStart) {
        const totalMove = Math.hypot(e.clientX - this.dragStart.x, e.clientY - this.dragStart.y);
        if (totalMove > 7) {
          this.dragStart.moved = true;
          this.userPanXGoal = THREE.MathUtils.clamp(this.userPanXGoal - dx * 0.018, -6.5, 6.5);
          this.userPanYGoal = THREE.MathUtils.clamp(this.userPanYGoal + dy * 0.014, -2.5, 4.5);
        }
      }
      return;
    }

    const now = performance.now();
    if (now - this.lastHoverRaycast < 65) return;
    this.lastHoverRaycast = now;
    const hits = this.getPointerIntersections(e.clientX, e.clientY);
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (this.activePointers.size === 1 && this.dragStart?.moved) {
      this.suppressNextClick = true;
      window.setTimeout(() => {
        this.suppressNextClick = false;
      }, 60);
    }
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size === 0) {
      this.dragStart = null;
      this.lastPinchDist = 0;
    }
  };

  private handleWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (this.showTitle || this.teleportStage !== 'none') return;
    const delta = Math.sign(e.deltaY) * 0.08;
    this.userZoomGoal = THREE.MathUtils.clamp(this.userZoomGoal + delta, 0.6, 1.65);
  };

  private handleClick = (e: MouseEvent) => {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }
    if (!this.activeScene || this.showTitle || this.isTransitioning || this.teleportStage !== 'none' || this.spaghettifyActive) return;
    const hits = this.getPointerIntersections(e.clientX, e.clientY);
    if (hits.length > 0) {
      const hitObj = hits[0].object;
      const hotspot = this.activeScene.hotspots.find((h) => h.hitObject === hitObj);
      if (hotspot) {
        this.interactWithHotspot(hotspot.id);
      }
    }
  };

  private projectToScreen(worldPos: THREE.Vector3, padX = 56, padTop = 78, padBottom = 188) {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    _projVec.copy(worldPos).project(this.camera);
    const rawX = (_projVec.x * 0.5 + 0.5) * w;
    const rawY = (-_projVec.y * 0.5 + 0.5) * h;
    const inFront = _projVec.z < 1 && _projVec.z > -1;
    let x = THREE.MathUtils.clamp(rawX, padX, Math.max(padX, w - padX));
    let y = THREE.MathUtils.clamp(rawY, padTop, Math.max(padTop, h - 78));

    // Keep projected buttons out of the compact centered bottom narrator/dock zone — float them cleanly left/right!
    const dockHalfW = Math.min(w * 0.35, 255);
    const dockTopY = h - padBottom;
    if (y > dockTopY && Math.abs(x - w * 0.5) < dockHalfW + 34) {
      const leftSpace = w * 0.5 - dockHalfW - padX;
      if (leftSpace >= 36) {
        x = x < w * 0.5 ? Math.max(padX, w * 0.5 - dockHalfW - 44) : Math.min(w - padX, w * 0.5 + dockHalfW + 44);
      } else {
        y = Math.max(padTop, dockTopY - 12);
      }
    }
    return { x, y, visible: inFront };
  }

  private emitSnapshot(force: boolean) {
    if (this.disposed) return;
    if (!force && !this.activeScene) return;

    const projectedArrows: ProjectedArrow[] = [];
    const projectedHotspots: ProjectedHotspot[] = [];
    const h = Math.max(1, this.container.clientHeight);

    if (this.activeScene && !this.showTitle && this.teleportStage === 'none' && !this.spaghettifyActive) {
      this.activeScene.arrows.forEach((a) => {
        if (a.id === 'paper_to_dim5' && !this.puzzle.cutePortalOpen) return;
        if (a.id === 'dim3_to_dim4_ext' && !this.puzzle.dimension4Reached) return;
        if (
          (a.id === 'dim10_lab_to_digital_earth' || a.id === 'orion_to_digital_earth') &&
          !this.puzzle.neutrinoBurstDone
        ) {
          return;
        }
        const pt = this.projectToScreen(a.anchor, 60, 82, 174);
        projectedArrows.push({
          id: a.id,
          label: a.label,
          sublabel: a.sublabel,
          direction: a.direction,
          targetScene: a.targetScene,
          x: pt.x,
          y: pt.y,
          visible: pt.visible,
        });
      });

      this.activeScene.hotspots.forEach((hs) => {
        if (hs.isVisible && !hs.isVisible(this.puzzle, this.collected)) return;
        const pt = this.projectToScreen(hs.anchor, 52, 82, 182);
        projectedHotspots.push({
          id: hs.id,
          label: hs.label,
          x: pt.x,
          y: pt.y,
          visible: pt.visible,
          accent: hs.accent,
          completed: hs.isCompleted ? hs.isCompleted(this.puzzle, this.collected) : false,
          locked: hs.isLocked ? hs.isLocked(this.puzzle, this.collected) : false,
        });
      });

      // Prevent any projected hotspots/arrows from overlapping each other vertically/horizontally
      const placed: Array<{ x: number; y: number }> = [];
      const separate = (item: { x: number; y: number; visible: boolean }) => {
        if (!item.visible) return;
        for (let pass = 0; pass < 3; pass++) {
          for (const prev of placed) {
            if (Math.abs(item.x - prev.x) < 76 && Math.abs(item.y - prev.y) < 38) {
              item.y = Math.max(82, Math.min(h - 72, item.y - 42));
            }
          }
        }
        placed.push({ x: item.x, y: item.y });
      };
      projectedHotspots.forEach(separate);
      projectedArrows.forEach(separate);
    }

    const sceneMeta = SCENE_MAP[this.currentSceneId];
    this.onSnapshot({
      showTitle: this.showTitle,
      currentScene: this.currentSceneId,
      dimension: sceneMeta ? sceneMeta.dimension : 1,
      highestDimension: this.highestDimension,
      visitedScenes: Array.from(this.visited),
      collectedItems: Array.from(this.collected),
      installedBonusItems: Array.from(this.installedBonus),
      selectedItem: this.selectedItem,
      puzzle: { ...this.puzzle },
      dialogue: this.dialogue,
      dialogueQueueLength: this.dialogueQueue.length,
      soundEnabled: sfx.enabled,
      isTransitioning: this.isTransitioning,
      isTouchHint: this.isTouchHint,
      webglError: this.webglError,
      victoryShown: this.victoryShown,
      victoryDim2Shown: this.victoryDim2Shown,
      victoryFinaleShown: this.victoryFinaleShown,
      dim6VictoryShown: this.dim6VictoryShown,
      dim7VictoryShown: this.dim7VictoryShown,
      dim9VictoryShown: this.dim9VictoryShown,
      dim10VictoryShown: this.dim10VictoryShown,
      witchPopupOpen: this.witchPopupOpen,
      witchAnimPhase: this.witchAnimPhase,
      angelMergePopupOpen: this.angelMergePopupOpen,
      moonFlightActive: this.moonFlightActive,
      teleportStage: this.teleportStage,
      snapFlash: this.snapFlash,
      hasSave: this.hasSave,
      lastSavedAt: this.lastSavedAt,
      projectedArrows,
      projectedHotspots,
    });
  }

  public getSceneMeta(id: SceneId) {
    return SCENE_MAP[id];
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    if (this.activeScene) {
      this.activeScene.dispose();
      this.activeScene = null;
    }
    [this.puppyMorph, this.wreathMorph, this.meatballMorph, this.wizardMorph].forEach((m) => {
      if (m) this.scene.remove(m.group);
    });
    this.puppyMorph = null;
    this.wreathMorph = null;
    this.meatballMorph = null;
    this.wizardMorph = null;
    this.textures?.dispose();
    if (this.renderer) {
      this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
      this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
      this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
      this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
      this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
      this.renderer.domElement.removeEventListener('pointercancel', this.handlePointerUp);
      this.renderer.domElement.removeEventListener('wheel', this.handleWheel);
      this.renderer.domElement.removeEventListener('click', this.handleClick);
      this.renderer.dispose();
      if (this.renderer.domElement.parentElement === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
      this.renderer = null;
    }
  }
}

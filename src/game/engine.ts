import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { sfx } from './audio';
import { createSparkyModel, type SparkyRig } from './characters';
import { ITEM_MAP, SCENE_MAP } from './data';
import { buildScene, type BuiltScene } from './scenes';
import { buildDim2Scene } from './scenes_dim2';
import {
  clearSave,
  getSaveSummarySync,
  hasSavedGameSync,
  loadGame,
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
    plasmaHarvested: false,
    knotUntangleSteps: 0,
    storageInstalledDim2: false,
    plasmaInstalledDim2: false,
    arrowOfTimeInstalled: false,
    orionSynced: false,
    witchVisited: false,
    spectrometerDelivered: false,
    helium3Returned: false,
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
  private witchPopupOpen = false;
  private moonFlightActive = false;
  private moonFlightTimer = 0;
  private webglError: string | null = null;
  private isTouchHint = false;
  private hasSave = hasSavedGameSync();
  private lastSavedAt: number | null = getSaveSummarySync()?.savedAt ?? null;
  private saveNotice: string | null = null;
  private saveNoticeTimer = 0;

  // Teleportation cinematic state
  private teleportStage: TeleportStage = 'none';
  private teleportTimer = 0;
  private teleportProgress = 0;
  private snapFlash = 0;
  private lastArcSound = 0;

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
      renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
      renderer.domElement.addEventListener('click', this.handleClick);

      const pmrem = new THREE.PMREMGenerator(renderer);
      this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();

      this.textures = createTextureBundle(renderer.capabilities.getMaxAnisotropy());
      this.sparky = createSparkyModel(this.textures);
      this.scene.add(this.sparky.group);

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

  private handleResize = () => {
    if (!this.renderer || this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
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

    // Auto-clear transient save toast
    if (this.saveNoticeTimer > 0) {
      this.saveNoticeTimer -= dt;
      if (this.saveNoticeTimer <= 0) {
        this.saveNoticeTimer = 0;
        this.saveNotice = null;
        this.emitSnapshot(true);
      }
    }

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
            'SNAP! The entire concrete tardigrade pops out of the scene — leaving only a depressed couch-like footprint in the faded grass and a narrow spidery Lichtenberg scar.',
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

    // Smoothly decay white snap flash
    if (this.snapFlash > 0) {
      this.snapFlash = THREE.MathUtils.damp(this.snapFlash, 0, 4.6, dt);
      if (this.snapFlash < 0.01) this.snapFlash = 0;
    }

    // Update camera smoothly with subtle living breathing sway (+ cinematic shake)
    const swayX = Math.sin(this.elapsed * 0.42) * 0.14 + (shakeAmt > 0 ? (Math.random() - 0.5) * shakeAmt : 0);
    const swayY = Math.cos(this.elapsed * 0.36) * 0.08 + (shakeAmt > 0 ? (Math.random() - 0.5) * shakeAmt : 0);
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.cameraPosGoal.x + swayX, 3.5, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.cameraPosGoal.y + swayY, 3.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.cameraPosGoal.z, 3.5, dt);
    this.currentLook.x = THREE.MathUtils.damp(this.currentLook.x, this.cameraLookGoal.x, 4.5, dt);
    this.currentLook.y = THREE.MathUtils.damp(this.currentLook.y, this.cameraLookGoal.y, 4.5, dt);
    this.currentLook.z = THREE.MathUtils.damp(this.currentLook.z, this.cameraLookGoal.z, 4.5, dt);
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

      this.activeScene.update(dt, this.elapsed, {
        puzzle: this.puzzle,
        collected: this.collected,
        driveDoorOpen: this.driveDoorOpen,
        teleportStage: this.teleportStage,
        teleportProgress: this.teleportProgress,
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

    const built = buildDim2Scene(id, this.textures) ?? buildScene(id, this.textures);
    this.activeScene = built;
    this.currentSceneId = id;
    this.visited.add(id);
    this.scene.add(built.root);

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

    if (announce) {
      this.announceSceneEntry(id);
      if (id !== 'ZPE_TELEPORT_OUT' && !this.showTitle) {
        void this.persistSave(false);
      }
    }
    this.emitSnapshot(true);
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
          ? 'The Orion wormhole knot glides in smooth emerald resonance! Take the Arrow of Time Module back to the tardigrade lab.'
          : 'A tangled trefoil wormhole knot floats overhead — that is what energetically marooned New Bedrock’s previous ship mid-transit to Orion!',
      );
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
    this.witchPopupOpen = false;
    this.moonFlightActive = false;
    this.moonFlightTimer = 0;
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

  private async persistSave(showNotice: boolean) {
    if (this.currentSceneId === 'ZPE_TELEPORT_OUT') return;
    const where = await saveGame({
      currentScene: this.currentSceneId,
      visitedScenes: Array.from(this.visited),
      collectedItems: Array.from(this.collected),
      installedBonusItems: Array.from(this.installedBonus),
      selectedItem: this.selectedItem,
      puzzle: { ...this.puzzle },
      soundEnabled: sfx.enabled,
      dialogue: this.dialogue,
    });
    if (where !== 'none') {
      this.hasSave = true;
      this.lastSavedAt = Date.now();
      if (showNotice) {
        this.saveNotice = where === 'idb' ? 'Progress saved' : 'Saved locally';
        this.saveNoticeTimer = 2.0;
      }
      this.emitSnapshot(true);
    }
  }

  public async saveNow() {
    sfx.tap();
    await this.persistSave(true);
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
    this.visited = new Set<SceneId>(data.visitedScenes);
    this.collected = new Set<ItemId>(data.collectedItems);
    this.installedBonus = new Set<ItemId>(data.installedBonusItems || []);
    this.selectedItem = data.selectedItem ?? null;
    this.puzzle = { ...freshPuzzleFlags(), ...data.puzzle };
    sfx.enabled = data.soundEnabled ?? true;
    this.showTitle = false;
    const targetScene: SceneId =
      data.currentScene === 'ZPE_TELEPORT_OUT' ? 'DIM2_INTERIOR' : data.currentScene;
    this.loadScene(targetScene, false);
    this.setDialogue(
      data.dialogue?.speaker || 'SPARKY',
      data.dialogue?.text || 'Welcome back! Right where we left off.',
    );
    this.hasSave = true;
    this.lastSavedAt = data.savedAt;
    this.saveNotice = 'Loaded save';
    this.saveNoticeTimer = 2.0;
    this.emitSnapshot(true);
  }

  public toggleSound() {
    sfx.enabled = !sfx.enabled;
    if (sfx.enabled) sfx.tap();
    if (!this.showTitle) {
      void this.persistSave(false);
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
    this.emitSnapshot(true);
  }

  public dismissVictory() {
    this.victoryShown = false;
    this.emitSnapshot(true);
  }

  public dismissVictoryDim2() {
    this.victoryDim2Shown = false;
    this.emitSnapshot(true);
  }

  public dismissWitchPopup() {
    this.witchPopupOpen = false;
    sfx.tap();
    this.setDialogue(
      'SPARKY',
      'Ooh, a Telescoping Spectrometer! Let us drive to the Fusion Launchpad and load it onto the rocket for a quick Helium-3 Moon run!',
    );
    void this.persistSave(false);
    this.emitSnapshot(true);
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
    this.victoryDim2Shown = true;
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
    void this.persistSave(false);
    this.emitSnapshot(true);
  }

  public startTeleportSequence() {
    if (this.teleportStage !== 'none') return;
    this.isTransitioning = false;
    this.victoryShown = false;
    this.teleportStage = 'interior_spin';
    this.teleportTimer = 0;
    this.teleportProgress = 0;
    this.lastArcSound = 0;
    sfx.teslaArc(0.8);
    this.setDialogue(
      'DR_PETROV',
      'Hold onto your purple tailgate, Sparky! The Regressive Reasoner is spinning faster — Lichtenberg coils climbing toward jump threshold!',
    );
    this.emitSnapshot(true);
  }

  public skipTeleport() {
    if (this.teleportStage === 'none') return;
    this.finishTeleportToDim2();
  }

  private finishTeleportToDim2() {
    this.teleportStage = 'none';
    this.teleportTimer = 0;
    this.teleportProgress = 0;
    this.snapFlash = 0;
    this.puzzle.reactorIgnited = true;
    this.puzzle.dimension2Reached = true;
    this.loadScene('DIM2_INTERIOR', true);
    this.emitSnapshot(true);
  }

  public navigateViaArrow(arrowId: string) {
    if (!this.activeScene || this.isTransitioning || this.showTitle || this.teleportStage !== 'none') return;
    const arrow = this.activeScene.arrows.find((a) => a.id === arrowId);
    if (!arrow) return;
    this.triggerDriveToScene(arrow.targetScene, arrow.drivePath, arrow.targetScene === 'ZPE_INTERIOR' || arrow.targetScene === 'DIM2_INTERIOR');
  }

  public fastTravel(sceneId: SceneId) {
    if (this.isTransitioning || this.teleportStage !== 'none') return;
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
    if (!this.activeScene || this.isTransitioning || this.showTitle) return;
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
            this.setDialogue(
              'WITCH',
              'Wait right there before teleporting! I need Helium-3 from the Moon — take this Telescoping Spectrometer to the Launchpad rocket!',
            );
          } else if (!p.helium3Returned) {
            this.witchPopupOpen = true;
            this.setDialogue(
              'WITCH',
              'Bring the Telescoping Spectrometer to the Fusion Launchpad rocket so it can fetch our Helium-3 barrel!',
            );
          } else {
            this.victoryDim2Shown = true;
            this.setDialogue(
              'DR_PETROV',
              'Two dimensions synced and Helium-3 aboard! Zero net energy wasted.',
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

      case 'plasma_cell_pickup': {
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
    }

    if (this.currentSceneId !== 'ZPE_TELEPORT_OUT') {
      void this.persistSave(false);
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

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.renderer || this.showTitle || this.isTransitioning || this.teleportStage !== 'none') return;
    const now = performance.now();
    if (now - this.lastHoverRaycast < 65) return;
    this.lastHoverRaycast = now;
    const hits = this.getPointerIntersections(e.clientX, e.clientY);
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
  };

  private handleClick = (e: MouseEvent) => {
    if (!this.activeScene || this.showTitle || this.isTransitioning || this.teleportStage !== 'none') return;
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
    const x = THREE.MathUtils.clamp(rawX, padX, Math.max(padX, w - padX));
    const y = THREE.MathUtils.clamp(rawY, padTop, Math.max(padTop, h - padBottom));
    return { x, y, visible: inFront };
  }

  private emitSnapshot(force: boolean) {
    if (this.disposed) return;
    if (!force && !this.activeScene) return;

    const projectedArrows: ProjectedArrow[] = [];
    const projectedHotspots: ProjectedHotspot[] = [];

    if (this.activeScene && !this.showTitle && this.teleportStage === 'none') {
      this.activeScene.arrows.forEach((a) => {
        const pt = this.projectToScreen(a.anchor, 64, 86, 178);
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

      this.activeScene.hotspots.forEach((h) => {
        if (h.isVisible && !h.isVisible(this.puzzle, this.collected)) return;
        const pt = this.projectToScreen(h.anchor, 52, 86, 198);
        projectedHotspots.push({
          id: h.id,
          label: h.label,
          x: pt.x,
          y: pt.y,
          visible: pt.visible,
          accent: h.accent,
          completed: h.isCompleted ? h.isCompleted(this.puzzle, this.collected) : false,
        });
      });
    }

    const sceneMeta = SCENE_MAP[this.currentSceneId];
    this.onSnapshot({
      showTitle: this.showTitle,
      currentScene: this.currentSceneId,
      dimension: sceneMeta ? sceneMeta.dimension : 1,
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
      witchPopupOpen: this.witchPopupOpen,
      moonFlightActive: this.moonFlightActive,
      teleportStage: this.teleportStage,
      snapFlash: this.snapFlash,
      hasSave: this.hasSave,
      lastSavedAt: this.lastSavedAt,
      saveNotice: this.saveNotice,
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
    this.textures?.dispose();
    if (this.renderer) {
      this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
      this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
      this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
      this.renderer.domElement.removeEventListener('click', this.handleClick);
      this.renderer.dispose();
      if (this.renderer.domElement.parentElement === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
      this.renderer = null;
    }
  }
}

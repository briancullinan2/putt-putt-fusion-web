import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { sfx } from './audio';
import { createSparkyModel, type SparkyRig } from './characters';
import { ITEM_MAP, SCENE_MAP } from './data';
import { buildScene, type BuiltScene } from './scenes';
import { createTextureBundle, type TextureBundle } from './textures';
import type {
  DialogueEntry,
  GameSnapshot,
  ItemId,
  ProjectedArrow,
  ProjectedHotspot,
  PuzzleFlags,
  SceneId,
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
  private webglError: string | null = null;
  private isTouchHint = false;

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

    // Update camera smoothly with subtle living breathing sway
    const swayX = Math.sin(this.elapsed * 0.42) * 0.14;
    const swayY = Math.cos(this.elapsed * 0.36) * 0.08;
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

    const built = buildScene(id, this.textures);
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
            text: 'Oh, thank goodness you rolled in, Sparky! Our Zero-Point Reactor is disabled because of a cracked Regressive Reasoner.',
          },
          {
            speaker: 'DR_PETROV',
            text: 'To repair it, we need a new Ceramic Plate from Sunbeam Foundry and a fresh vial of Electroflux from the Plasma Dome across town.',
          },
          {
            speaker: 'SPARKY',
            text: 'Count on me, Doc! I will head back outside and check the fork in the road to find both parts.',
          },
        ]);
      } else if (this.puzzle.reactorIgnited) {
        this.setDialogue('DR_PETROV', 'Listen to that smooth zero-point hum! The whole town has clean power again.');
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

  public toggleSound() {
    sfx.enabled = !sfx.enabled;
    if (sfx.enabled) sfx.tap();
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

  public navigateViaArrow(arrowId: string) {
    if (!this.activeScene || this.isTransitioning || this.showTitle) return;
    const arrow = this.activeScene.arrows.find((a) => a.id === arrowId);
    if (!arrow) return;
    this.triggerDriveToScene(arrow.targetScene, arrow.drivePath, arrow.targetScene === 'ZPE_INTERIOR');
  }

  public fastTravel(sceneId: SceneId) {
    if (this.isTransitioning) return;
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
              text: 'See that jagged amber crack across the Regressive Reasoner? That is why our Zero-Point Reactor shut down.',
            },
            {
              speaker: 'DR_PETROV',
              text: 'Find a new Ceramic Plate at Sunbeam Foundry and Electroflux at the Plasma Dome, then bring both right back here!',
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
                text: 'Brilliant work! Now tap the glowing Reactor Ignition Lever on the left to power everything up!',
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
        if (!p.reactorIgnited) {
          p.reactorIgnited = true;
          this.victoryShown = true;
          this.victoryConfettiTimer = 5;
          sfx.celebrate();
          this.honkBounce = 1.0;
          this.headlightFlash = 1.0;
          this.setDialogueSequence([
            {
              speaker: 'NARRATOR',
              text: 'The Zero-Point Vacuum Magnetron roars softly to life! Cool cyan-mint light floods the ribbed tardigrade chamber.',
            },
            {
              speaker: 'DR_PETROV',
              text: 'You did it, Sparky! The Regressive Reasoner is locked at 100% harmonic stability!',
            },
          ]);
        }
        break;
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
    if (!this.renderer || this.showTitle || this.isTransitioning) return;
    const now = performance.now();
    if (now - this.lastHoverRaycast < 65) return;
    this.lastHoverRaycast = now;
    const hits = this.getPointerIntersections(e.clientX, e.clientY);
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
  };

  private handleClick = (e: MouseEvent) => {
    if (!this.activeScene || this.showTitle || this.isTransitioning) return;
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

    if (this.activeScene && !this.showTitle) {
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

    this.onSnapshot({
      showTitle: this.showTitle,
      currentScene: this.currentSceneId,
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

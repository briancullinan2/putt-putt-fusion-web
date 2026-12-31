export type SceneId =
  | 'ZPE_EXTERIOR'
  | 'ZPE_INTERIOR'
  | 'ZPE_TELEPORT_OUT'
  | 'TOWN_FORK'
  | 'CERAMIC_FOUNDRY'
  | 'GARAGE'
  | 'PLASMA_DOME'
  | 'CRYO_DOCK'
  | 'WAVE_TRACK'
  | 'DIM2_INTERIOR'
  | 'DIM2_EXTERIOR'
  | 'DIM2_FORK'
  | 'ARCHIVE_QUARRY'
  | 'FUSION_LAUNCHPAD'
  | 'CHRONO_OBSERVATORY';

export type ItemId =
  | 'CERAMIC_PLATE'
  | 'ELECTROFLUX'
  | 'IMPULSE_COIL'
  | 'WAVE_STATOR'
  | 'CRYO_STABILIZER'
  | 'CERAMIC_STORAGE'
  | 'PLASMA_CELL'
  | 'ARROW_OF_TIME'
  | 'SPECTROMETER'
  | 'HELIUM_3';

export type SpeakerId = 'NARRATOR' | 'SPARKY' | 'DR_PETROV' | 'SIGNPOST' | 'CAPTAIN_ZOG' | 'WITCH';

export type ArrowDirection = 'left' | 'right' | 'up' | 'down' | 'up-left' | 'up-right' | 'enter';

export interface DialogueEntry {
  speaker: SpeakerId;
  text: string;
}

export interface ItemDef {
  id: ItemId;
  name: string;
  shortName: string;
  dimension: 1 | 2;
  requiredForCore: boolean;
  foundAtScene: SceneId;
  patentNumber: string;
  color: string;
  description: string;
}

export interface PatentEntry {
  patentNumber: string;
  title: string;
  year: string;
  sceneId: SceneId;
  howItWorks: string;
  keyParts: string[];
  accent: string;
}

export interface SceneDef {
  id: SceneId;
  title: string;
  shortLabel: string;
  sectorLabel: string;
  patentLabel: string;
  dimension: 1 | 2;
  isInterior: boolean;
  hiddenFromMap?: boolean;
  mapX: number;
  mapY: number;
  neighbors: SceneId[];
  summary: string;
}

export interface ProjectedArrow {
  id: string;
  label: string;
  sublabel?: string;
  direction: ArrowDirection;
  targetScene: SceneId;
  x: number;
  y: number;
  visible: boolean;
}

export interface ProjectedHotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  visible: boolean;
  accent?: string;
  completed?: boolean;
}

export interface PuzzleFlags {
  metPetrov: boolean;
  reasonerInspected: boolean;
  mirrorAligned: boolean;
  kilnSpinProgress: number;
  ceramicInstalled: boolean;
  electrofluxInstalled: boolean;
  reactorIgnited: boolean;
  sunflowerTickled: boolean;
  impulseStep: number;
  impulseCycles: number;
  duckSqueaks: number;
  laserAligned: boolean;
  mhdCharged: boolean;
  vanDeGraaffReady: boolean;
  cryoFilled: boolean;
  cryoPerpendicular: boolean;
  wavePulses: number;
  // Act II: Next Dimension (Jetsons × Flintstones)
  dimension2Reached: boolean;
  metPetrovDim2: boolean;
  archiveUnlocked: boolean;
  plasmaHarvested: boolean;
  knotUntangleSteps: number;
  storageInstalledDim2: boolean;
  plasmaInstalledDim2: boolean;
  arrowOfTimeInstalled: boolean;
  orionSynced: boolean;
  witchVisited: boolean;
  spectrometerDelivered: boolean;
  helium3Returned: boolean;
}

export type TeleportStage = 'none' | 'interior_spin' | 'exterior_arc' | 'snapped' | 'arrived';

export interface GameSnapshot {
  showTitle: boolean;
  currentScene: SceneId;
  dimension: 1 | 2;
  visitedScenes: SceneId[];
  collectedItems: ItemId[];
  installedBonusItems: ItemId[];
  selectedItem: ItemId | null;
  puzzle: PuzzleFlags;
  dialogue: DialogueEntry;
  dialogueQueueLength: number;
  soundEnabled: boolean;
  isTransitioning: boolean;
  isTouchHint: boolean;
  webglError: string | null;
  victoryShown: boolean;
  victoryDim2Shown: boolean;
  witchPopupOpen: boolean;
  moonFlightActive: boolean;
  teleportStage: TeleportStage;
  snapFlash: number; // 0..1 white flash right as the building pops out!
  hasSave: boolean;
  lastSavedAt: number | null;
  saveNotice: string | null;
  projectedArrows: ProjectedArrow[];
  projectedHotspots: ProjectedHotspot[];
}

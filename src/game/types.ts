export type SceneId =
  | 'ZPE_EXTERIOR'
  | 'ZPE_INTERIOR'
  | 'TOWN_FORK'
  | 'CERAMIC_FOUNDRY'
  | 'GARAGE'
  | 'PLASMA_DOME'
  | 'CRYO_DOCK'
  | 'WAVE_TRACK';

export type ItemId =
  | 'CERAMIC_PLATE'
  | 'ELECTROFLUX'
  | 'IMPULSE_COIL'
  | 'WAVE_STATOR'
  | 'CRYO_STABILIZER';

export type SpeakerId = 'NARRATOR' | 'SPARKY' | 'DR_PETROV' | 'SIGNPOST';

export type ArrowDirection = 'left' | 'right' | 'up' | 'down' | 'up-left' | 'up-right' | 'enter';

export interface DialogueEntry {
  speaker: SpeakerId;
  text: string;
}

export interface ItemDef {
  id: ItemId;
  name: string;
  shortName: string;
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
  isInterior: boolean;
  mapX: number; // 0..100 percent for town map modal
  mapY: number; // 0..100 percent for town map modal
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
}

export interface GameSnapshot {
  showTitle: boolean;
  currentScene: SceneId;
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
  projectedArrows: ProjectedArrow[];
  projectedHotspots: ProjectedHotspot[];
}

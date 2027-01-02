export type SceneId =
  | 'ZPE_EXTERIOR'
  | 'ZPE_INTERIOR'
  | 'ZPE_TELEPORT_OUT'
  | 'DIM1_CAUSEWAY'
  | 'TOWN_FORK'
  | 'CERAMIC_FOUNDRY'
  | 'GARAGE'
  | 'PLASMA_DOME'
  | 'CRYO_DOCK'
  | 'WAVE_TRACK'
  | 'DIM2_INTERIOR'
  | 'DIM2_EXTERIOR'
  | 'DIM2_SPEEDWAY'
  | 'DIM2_FORK'
  | 'ARCHIVE_QUARRY'
  | 'FUSION_LAUNCHPAD'
  | 'CHRONO_OBSERVATORY'
  // Dimension 3: Arcane Quantum Spire
  | 'DIM3_INTERIOR'
  | 'DIM3_EXTERIOR'
  | 'DIM3_T_ROAD'
  | 'DIM3_FORK'
  | 'SPIDER_VATICAN'
  | 'QUANTUM_TIMELAB'
  | 'STABILITY_ISLAND'
  | 'REPTILIAN_MED'
  // Dimension 4: Paper Fairy Dimension & Fair Merge (Proper Fairy Lab + 5-Way Hub + Sparkly Lab Path)
  | 'DIM4_LAB'
  | 'PAPER_HUB'
  | 'DIM4_EXTERIOR'
  | 'CONTEXT_SIM_LAB'
  | 'TITAN_ELECTRON_FORGE'
  | 'AEON_WETWARE_CORE'
  // Dimension 5: Cute Event Horizon & Tardigrade Lab Restored
  | 'DIM5_LAB'
  | 'DIM5_EXTERIOR'
  | 'DIM5_T_ROAD'
  | 'EVENT_HORIZON_SHIP'
  | 'GREYS_OBSERVATORY'
  | 'SPAGHETTI_VORTEX'
  // Dimension 6: Zero-Point Time Machine & Quantum Computer / Hominoids
  | 'DIM6_TIME_LAB'
  | 'DIM6_EXTERIOR'
  | 'DIM6_EPOCH_ROAD'
  | 'VAMPIRE_CRYPT'
  | 'ANDROID_RAMEN_CITY'
  | 'ANTIKYTHERA_TEMPLE'
  // Dimension 7: Timeless Quantum Continuum (Time Irrelevant, Drastically Varied Realms + All-Dimension Tunnel Hub)
  | 'DIM7_HUB'
  | 'DIM7_EXTERIOR'
  | 'DIM7_ESCHER_GALLERY'
  | 'DIM7_SYNTH_REEF'
  | 'DIM7_CHRONO_LIBRARY'
  // Dimension 8: Musical Gödel Path (Split into 3 straight-progression road segments with 2 + 3 + 2 fork splits)
  | 'DIM8_GODEL_PATH'
  | 'DIM8_GODEL_MID'
  | 'DIM8_GODEL_FINALE'
  // Dimension 9: Beyond the Gödel Horizon
  | 'DIM9_THRESHOLD'
  // Dimension 10: Hyperverse Construction, Kerr Black Hole, Orion Neutrino Detector & 200T Digital Earth
  | 'DIM10_LAB'
  | 'DIM10_CROSSROADS'
  | 'DIM10_ORRERY_PLANETS'
  | 'DIM10_DAEMON_COURT'
  | 'DIM10_KERR_HORIZON'
  | 'DIM10_ORION_ARRAY'
  | 'DIM10_DIGITAL_EARTH';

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
  | 'HELIUM_3'
  // Dimension 3
  | 'HIGGS_BOSON'
  | 'DARK_ENERGY'
  | 'HEAVIUM_H2O'
  | 'ADRENOCHROME'
  // Dimension 4 & Fair Merge
  | 'SMART_DUST_EYE'
  | 'SECOND_ELECTRON'
  | 'AEON_BTREE'
  | 'QUANTUM_ENTANGLEMENT'
  // Dimension 5: Cute Event Horizon Sector
  | 'DARK_ENERGY_REFILL'
  | 'QUANTUM_FOAM_CORE'
  // Dimension 6: Zero-Point Time Machine & Quantum Computer
  | 'CROW_BONES'
  | 'QUANTUM_NOODLE'
  | 'ANTIKYTHERA'
  | 'QUANTUM_CRYOTUBE'
  | 'HOMINOID_FOAM_POD'
  // Dimension 7: Timeless Continuum
  | 'ESCHER_MIRROR'
  | 'BIOPHOTON_PEARL'
  | 'TIMELESS_ASTROLABE'
  // Dimension 8: Musical Gödel Path
  | 'GODEL_CHORD_KEY'
  // Dimension 10: Hyperverse Construction
  | 'CONSTANT_TIME'
  | 'CONSTANT_SUBSTRATE'
  | 'CONSTANT_LOGOS'
  | 'PLANET_ORRERY'
  | 'DYSON_VACUUM'
  | 'FTL_NEUTRINO';

export type SpeakerId =
  | 'NARRATOR'
  | 'SPARKY'
  | 'DR_PETROV'
  | 'SIGNPOST'
  | 'CAPTAIN_ZOG'
  | 'WITCH'
  | 'SPIDER_QUEEN'
  | 'REPTILE_DOC'
  | 'FAIRY_QUEEN'
  | 'TITAN'
  | 'ROBOTIC_ANGEL'
  | 'CAPTAIN_EVENT'
  | 'GREY_ALIEN'
  | 'VAMPIRE'
  | 'ANDROID_CHEF'
  | 'PROF_VOLT'
  | 'BAMM_BOT'
  | 'BROTHER_WEAVER'
  | 'ORIGAMI_OWL'
  | 'EMBERLING'
  | 'CHRONOS_OWL'
  | 'ESCHER_ARCHITECT'
  | 'REEF_JELLY'
  | 'TIMELESS_LIBRARIAN'
  | 'ZOMBIE_ARCHIVIST'
  | 'ROBOT_ENGINEER'
  | 'COMPUTER_DAEMON';

export type ArrowDirection = 'left' | 'right' | 'up' | 'down' | 'up-left' | 'up-right' | 'enter';

export interface DialogueEntry {
  speaker: SpeakerId;
  text: string;
}

export interface ItemDef {
  id: ItemId;
  name: string;
  shortName: string;
  dimension: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  requiredForCore: boolean;
  foundAtScene: SceneId;
  patentNumber: string;
  color: string;
  sprite?: string;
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
  dimension: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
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
  locked?: boolean;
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
  plasmaCharged: boolean;
  plasmaHarvested: boolean;
  knotUntangleSteps: number;
  storageInstalledDim2: boolean;
  plasmaInstalledDim2: boolean;
  arrowOfTimeInstalled: boolean;
  orionSynced: boolean;
  witchVisited: boolean;
  spectrometerDelivered: boolean;
  helium3Returned: boolean;
  // Act III: Dimension 3 (Arcane Quantum Spire)
  dimension3Reached: boolean;
  spiderWebSpun: boolean;
  quantumFoamImplanted: boolean;
  mistCleared: boolean;
  waterSuperheated: boolean;
  helium3DeliveredMed: boolean;
  cryoSliceDone: boolean;
  higgsInstalled: boolean;
  darkEnergyInstalled: boolean;
  heaviumInstalled: boolean;
  adrenochromeTaken: boolean;
  dim3Refueled: boolean;
  // Act IV: Paper Fairy Dimension & Fair Merge
  dimension4Reached: boolean;
  babylonCandleLit: boolean;
  crystalEyeBuilt: boolean;
  smartDustScattered: boolean;
  titansAwakened: boolean;
  fourierPillarsAligned: number;
  paperInverted: boolean;
  wetwareBuilt: boolean;
  entanglementUnlocked: boolean;
  entanglementKeyInserted: boolean;
  heliumGivenToWitch: boolean;
  angelMerged: boolean;
  cutePortalOpen: boolean;
  // Act V: Cute Event Horizon Sector & Spaghettification
  dimension5Reached: boolean;
  eventHorizonFixed: boolean;
  greysFoamCollected: boolean;
  spaghettifiedHome: boolean;
  // Act VI: Zero-Point Time Machine + Quantum Computer + Hominoid Foam Transport
  dimension6Reached: boolean;
  timeCrowCollected: boolean;
  timeNoodleCollected: boolean;
  timeAntikytheraCollected: boolean;
  quantumComputerRepaired: boolean;
  hominoidsFoamInfused: boolean;
  dim6Helium3Loaded: boolean;
  timeMachineBuilt: boolean;
  // Act VII: Timeless Quantum Continuum & Unrestricted Quantum Tunnel Network
  dimension7Reached: boolean;
  escherMirrorReversed: boolean;
  reefSymphonyPlayed: boolean;
  libraryAstrolabeSet: boolean;
  quantumTunnelOnline: boolean;
  // Act VIII & IX: Musical Gödel Path & Dimension 9 Threshold
  godelPathUnlocked: boolean;
  godelChordPlayed: boolean;
  dimension8Reached: boolean;
  dimension9Reached: boolean;
  // Act X: Hyperverse, Kerr Black Hole, Orion Neutrino Detector & 200T Digital Earth
  dimension10Reached: boolean;
  constantTimeCollected: boolean;
  constantSubstrateCollected: boolean;
  constantLogosCollected: boolean;
  orreryCollected: boolean;
  dysonVacuumCollected: boolean;
  chosenShip: 'none' | 'phone' | 'star_grid' | 'psychopomp';
  hyperverseAssembled: boolean;
  hawkingVacuumed: boolean;
  penroseLaunched: boolean;
  neutrinoBurstDone: boolean;
  digitalEarthReached: boolean;
  // Interactive Roadside Corridor Mini-Puzzles (Dimensions 1–6)
  causewaySignalTuned: boolean;
  speedwayArchLit: boolean;
  troadPrismAligned: boolean;
  paperBridgeChimes: boolean;
  infernoBeaconLit: boolean;
  epochDialSynced: boolean;
}

export type TeleportStage = 'none' | 'interior_spin' | 'exterior_arc' | 'snapped' | 'arrived';
export type WitchAnimPhase = 'hidden' | 'entering' | 'idle' | 'leaving';

export interface GameSnapshot {
  showTitle: boolean;
  currentScene: SceneId;
  dimension: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  highestDimension: number;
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
  victoryFinaleShown: boolean;
  dim6VictoryShown: boolean;
  dim7VictoryShown: boolean;
  dim9VictoryShown: boolean;
  dim10VictoryShown: boolean;
  witchPopupOpen: boolean;
  witchAnimPhase: WitchAnimPhase;
  angelMergePopupOpen: boolean;
  moonFlightActive: boolean;
  teleportStage: TeleportStage;
  snapFlash: number; // 0..1 white flash right as the building pops out!
  hasSave: boolean;
  lastSavedAt: number | null;
  projectedArrows: ProjectedArrow[];
  projectedHotspots: ProjectedHotspot[];
}

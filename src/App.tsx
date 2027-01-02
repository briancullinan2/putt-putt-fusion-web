/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dim6VictoryBanner,
  Dim7VictoryBanner,
  Dim9VictoryBanner,
  Dim10VictoryBanner,
  NarrationAndDock,
  PatentGuideModal,
  SceneMarkersLayer,
  TeleportOverlay,
  TitleOverlay,
  TopHudBar,
  TownMapModal,
  VictoryBanner,
} from './components/HudOverlays';
import {
  AngelMergeModal,
  ItemWikiModal,
  MoonFlightOverlay,
  WitchPopupModal,
} from './components/ScienceModals';
import { GameEngine } from './game/engine';
import type { GameSnapshot, ItemId } from './game/types';

const INITIAL_SNAPSHOT: GameSnapshot = {
  showTitle: true,
  currentScene: 'ZPE_EXTERIOR',
  dimension: 1,
  highestDimension: 1,
  visitedScenes: ['ZPE_EXTERIOR'],
  collectedItems: [],
  installedBonusItems: [],
  selectedItem: null,
  puzzle: {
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
  },
  dialogue: {
    speaker: 'NARRATOR',
    text: 'Outside town sits the disabled Zero-Point Energy Facility — shaped like a giant concrete tardigrade, venting steam from both sides.',
  },
  dialogueQueueLength: 1,
  soundEnabled: true,
  isTransitioning: false,
  isTouchHint: false,
  webglError: null,
  victoryShown: false,
  victoryDim2Shown: false,
  victoryFinaleShown: false,
  dim6VictoryShown: false,
  dim7VictoryShown: false,
  dim9VictoryShown: false,
  dim10VictoryShown: false,
  witchPopupOpen: false,
  witchAnimPhase: 'hidden',
  angelMergePopupOpen: false,
  moonFlightActive: false,
  teleportStage: 'none',
  snapFlash: 0,
  hasSave: false,
  lastSavedAt: null,
  projectedArrows: [],
  projectedHotspots: [],
};

export default function App() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const lastTapRef = useRef(0);

  const [snap, setSnap] = useState<GameSnapshot>(INITIAL_SNAPSHOT);
  const [mapOpen, setMapOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [wikiItem, setWikiItem] = useState<ItemId | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [fullscreenZen, setFullscreenZen] = useState(false);
  const [fsHintVisible, setFsHintVisible] = useState(false);

  const exitFullscreenMode = useCallback(() => {
    setFullscreenZen(false);
    setFsHintVisible(false);
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);

  const toggleFullscreenMode = useCallback(() => {
    if (fullscreenZen) {
      exitFullscreenMode();
      return;
    }
    setFullscreenZen(true);
    setFsHintVisible(true);
    const el = rootRef.current;
    if (el && typeof el.requestFullscreen === 'function' && !document.fullscreenElement) {
      void el.requestFullscreen().catch(() => {});
    }
  }, [fullscreenZen, exitFullscreenMode]);

  useEffect(() => {
    if (!fsHintVisible) return;
    const t = window.setTimeout(() => setFsHintVisible(false), 3200);
    return () => window.clearTimeout(t);
  }, [fsHintVisible]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new GameEngine(container, (next) => {
      setSnap(next);
    });
    engineRef.current = engine;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'f' || e.key === 'F') {
        setFullscreenZen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setMapOpen(false);
        setGuideOpen(false);
        setWikiItem(null);
        exitFullscreenMode();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      engine.dispose();
      engineRef.current = null;
    };
  }, [exitFullscreenMode]);

  // Rapid double-tap anywhere restores toolbars when in Fullscreen Zen mode
  const handleGlobalPointerDown = () => {
    if (!fullscreenZen) return;
    const now = performance.now();
    if (now - lastTapRef.current < 340) {
      lastTapRef.current = 0;
      exitFullscreenMode();
    } else {
      lastTapRef.current = now;
    }
  };

  // Android WebView Back-button contract (kept compatible with MainActivity.kt)
  useEffect(() => {
    const win = window as unknown as { __sparkyHandleBack?: () => boolean };
    win.__sparkyHandleBack = () => {
      if (fullscreenZen) {
        exitFullscreenMode();
        return true;
      }
      if (wikiItem) {
        setWikiItem(null);
        return true;
      }
      if (snap.angelMergePopupOpen) {
        engineRef.current?.dismissAngelMergePopup();
        return true;
      }
      if (snap.witchPopupOpen) {
        engineRef.current?.dismissWitchPopup();
        return true;
      }
      if (mapOpen) {
        setMapOpen(false);
        return true;
      }
      if (guideOpen) {
        setGuideOpen(false);
        return true;
      }
      if (snap.victoryShown) {
        engineRef.current?.dismissVictory();
        return true;
      }
      if (snap.victoryDim2Shown) {
        engineRef.current?.dismissVictoryDim2();
        return true;
      }
      if (snap.victoryFinaleShown) {
        engineRef.current?.dismissVictoryFinale();
        return true;
      }
      if (snap.dim6VictoryShown) {
        engineRef.current?.dismissDim6Victory();
        return true;
      }
      if (snap.dim7VictoryShown) {
        engineRef.current?.dismissDim7Victory();
        return true;
      }
      if (snap.dim9VictoryShown) {
        engineRef.current?.dismissDim9Victory();
        return true;
      }
      if (snap.dim10VictoryShown) {
        engineRef.current?.dismissDim10Victory();
        return true;
      }
      return false;
    };
    return () => {
      delete win.__sparkyHandleBack;
    };
  }, [
    fullscreenZen,
    exitFullscreenMode,
    mapOpen,
    guideOpen,
    wikiItem,
    snap.witchPopupOpen,
    snap.angelMergePopupOpen,
    snap.victoryShown,
    snap.victoryDim2Shown,
    snap.victoryFinaleShown,
    snap.dim6VictoryShown,
    snap.dim7VictoryShown,
    snap.dim9VictoryShown,
    snap.dim10VictoryShown,
  ]);

  return (
    <div
      ref={rootRef}
      onPointerDownCapture={handleGlobalPointerDown}
      className="relative w-full h-full overflow-hidden bg-[#0e223d] select-none"
    >
      {/* Dedicated WebGL Mount Container (never unmounts on React UI state changes) */}
      <div ref={mountRef} className="absolute inset-0 z-0" />

      {/* Graceful fallback if WebGL is unavailable */}
      {snap.webglError && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0e223d] p-6 text-center">
          <div className="max-w-md rounded-2xl bg-[#152d4e] border border-[#e0b86b]/60 p-6">
            <h2 className="font-display text-xl font-bold text-[#ffd54f]">
              3D Graphics Unavailable
            </h2>
            <p className="mt-2 text-sm text-[#d6e6f5]">{snap.webglError}</p>
          </div>
        </div>
      )}

      {/* Top Minimal HUD Bar (hidden during Fullscreen Zen mode until rapid double-tap) */}
      {!snap.showTitle && !fullscreenZen && (
        <div className="pointer-events-none fixed top-0 left-0 right-0 z-20">
          <TopHudBar
            snap={snap}
            isFullscreen={fullscreenZen}
            onOpenMap={() => {
              setGuideOpen(false);
              setMapOpen(true);
            }}
            onOpenGuide={() => {
              setMapOpen(false);
              setGuideOpen(true);
            }}
            onToggleSound={() => engineRef.current?.toggleSound()}
            onToggleFullscreen={toggleFullscreenMode}
            onHonk={() => engineRef.current?.honkAndHint()}
            onReset={() => engineRef.current?.resetGame()}
          />
        </div>
      )}

      {/* Subtle corner notice when entering Fullscreen Zen mode */}
      {fullscreenZen && fsHintVisible && (
        <div className="pointer-events-none fixed top-3 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-[#0e223d]/90 border border-[#80f0ff]/60 text-[11px] font-medium text-[#e0f7fa] shadow-lg">
          Fullscreen mode — double-tap anywhere (or Esc) to restore toolbars
        </div>
      )}

      {/* World-Projected Arrows & Hotspot Tags */}
      <SceneMarkersLayer
        snap={snap}
        onNavigateArrow={(arrowId) => engineRef.current?.navigateViaArrow(arrowId)}
        onTapHotspot={(hotspotId) => engineRef.current?.interactWithHotspot(hotspotId)}
      />

      {/* Narrow Narration Box + Collapsible Inventory Dock (hidden in Fullscreen Zen mode) */}
      {!fullscreenZen && (
        <NarrationAndDock
          snap={snap}
          dockCollapsed={dockCollapsed}
          onToggleDock={() => setDockCollapsed((c) => !c)}
          onAdvanceDialogue={() => engineRef.current?.advanceDialogue()}
          onSelectItem={(itemId) => {
            setWikiItem(itemId);
            if (snap.collectedItems.includes(itemId)) {
              engineRef.current?.selectItem(itemId);
            }
          }}
        />
      )}

      {/* Live Title Overlay */}
      {snap.showTitle && (
        <TitleOverlay
          hasSave={snap.hasSave}
          onStart={() => engineRef.current?.startGame()}
          onContinue={() => void engineRef.current?.continueSavedGame()}
        />
      )}

      {/* Modals */}
      {mapOpen && (
        <TownMapModal
          snap={snap}
          onClose={() => setMapOpen(false)}
          onTravel={(sceneId) => engineRef.current?.fastTravel(sceneId)}
        />
      )}

      {guideOpen && (
        <PatentGuideModal snap={snap} onClose={() => setGuideOpen(false)} />
      )}

      {/* Teleportation Snap Flash & Skip Sequence Button */}
      <TeleportOverlay
        snap={snap}
        onSkip={() => engineRef.current?.skipTeleport()}
      />

      {snap.victoryShown && (
        <VictoryBanner
          onContinue={() => engineRef.current?.dismissVictory()}
        />
      )}

      {snap.dim6VictoryShown && (
        <Dim6VictoryBanner
          onContinue={() => engineRef.current?.dismissDim6Victory()}
          onReplay={() => engineRef.current?.resetGame()}
        />
      )}

      {snap.dim7VictoryShown && (
        <Dim7VictoryBanner
          onContinue={() => engineRef.current?.dismissDim7Victory()}
          onReplay={() => engineRef.current?.resetGame()}
        />
      )}

      {snap.dim9VictoryShown && (
        <Dim9VictoryBanner
          onContinue={() => engineRef.current?.dismissDim9Victory()}
          onReplay={() => engineRef.current?.resetGame()}
        />
      )}

      {snap.dim10VictoryShown && (
        <Dim10VictoryBanner
          onContinue={() => engineRef.current?.dismissDim10Victory()}
          onReplay={() => engineRef.current?.resetGame()}
        />
      )}

      {snap.witchPopupOpen && (
        <WitchPopupModal
          onAccept={() => engineRef.current?.dismissWitchPopup()}
        />
      )}

      {snap.angelMergePopupOpen && (
        <AngelMergeModal
          onContinue={() => engineRef.current?.dismissAngelMergePopup()}
        />
      )}

      {snap.moonFlightActive && (
        <MoonFlightOverlay
          onSkip={() => engineRef.current?.skipMoonFlight()}
        />
      )}

      {wikiItem && (
        <ItemWikiModal
          itemId={wikiItem}
          owned={snap.collectedItems.includes(wikiItem)}
          onClose={() => setWikiItem(null)}
        />
      )}
    </div>
  );
}

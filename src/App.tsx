/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useRef, useState } from 'react';
import {
  NarrationAndDock,
  PatentGuideModal,
  SceneMarkersLayer,
  TeleportOverlay,
  TitleOverlay,
  TopHudBar,
  TownMapModal,
  VictoryBanner,
  VictoryDim2Banner,
  VictoryFinaleBanner,
} from './components/HudOverlays';
import {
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
  witchPopupOpen: false,
  moonFlightActive: false,
  teleportStage: 'none',
  snapFlash: 0,
  hasSave: false,
  lastSavedAt: null,
  projectedArrows: [],
  projectedHotspots: [],
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [snap, setSnap] = useState<GameSnapshot>(INITIAL_SNAPSHOT);
  const [mapOpen, setMapOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [wikiItem, setWikiItem] = useState<ItemId | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);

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
      } else if (e.key === 'Escape') {
        setMapOpen(false);
        setGuideOpen(false);
        setWikiItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Android WebView Back-button contract (kept compatible with MainActivity.kt)
  useEffect(() => {
    const win = window as unknown as { __sparkyHandleBack?: () => boolean };
    win.__sparkyHandleBack = () => {
      if (wikiItem) {
        setWikiItem(null);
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
      return false;
    };
    return () => {
      delete win.__sparkyHandleBack;
    };
  }, [mapOpen, guideOpen, wikiItem, snap.witchPopupOpen, snap.victoryShown, snap.victoryDim2Shown, snap.victoryFinaleShown]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0e223d]">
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

      {/* Top Minimal HUD Bar */}
      {!snap.showTitle && (
        <div className="pointer-events-none fixed top-0 left-0 right-0 z-20">
          <TopHudBar
            snap={snap}
            onOpenMap={() => {
              setGuideOpen(false);
              setMapOpen(true);
            }}
            onOpenGuide={() => {
              setMapOpen(false);
              setGuideOpen(true);
            }}
            onToggleSound={() => engineRef.current?.toggleSound()}
            onHonk={() => engineRef.current?.honkAndHint()}
            onReset={() => engineRef.current?.resetGame()}
          />
        </div>
      )}

      {/* World-Projected Arrows & Hotspot Tags */}
      <SceneMarkersLayer
        snap={snap}
        onNavigateArrow={(arrowId) => engineRef.current?.navigateViaArrow(arrowId)}
        onTapHotspot={(hotspotId) => engineRef.current?.interactWithHotspot(hotspotId)}
      />

      {/* Narration / Dialogue Box + Collapsible Inventory Dock */}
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
          onReplay={() => engineRef.current?.resetGame()}
        />
      )}

      {snap.victoryDim2Shown && (
        <VictoryDim2Banner
          onContinue={() => engineRef.current?.dismissVictoryDim2()}
          onReplay={() => engineRef.current?.resetGame()}
        />
      )}

      {snap.victoryFinaleShown && (
        <VictoryFinaleBanner
          onContinue={() => engineRef.current?.dismissVictoryFinale()}
          onReplay={() => engineRef.current?.resetGame()}
        />
      )}

      {snap.witchPopupOpen && (
        <WitchPopupModal
          onAccept={() => engineRef.current?.dismissWitchPopup()}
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

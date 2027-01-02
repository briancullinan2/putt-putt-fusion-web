import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  DoorOpen,
  Lock,
  Map as MapIcon,
  Maximize2,
  Megaphone,
  Minimize2,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ITEMS, PATENTS, SCENES, SCENE_MAP, SPEAKER_META } from '../game/data';
import type { ArrowDirection, GameSnapshot, ItemId, SceneId } from '../game/types';

const CONCEPT_PLATES = [
  {
    src: './assets/aistudio/1796492711598_050b1fd8.jpg',
    title: 'Retrocausal Gate, Wormhole Ribbons & Pyramid Launch',
    caption: 'Heavy-lift Delta rocket rising past the singularity ring and mechanical pyramid.',
  },
  {
    src: './assets/aistudio/1797203143533_fc59340c.jpg',
    title: 'Geodesic Galaxy Observatory',
    caption: 'Spiral galaxy dome, holographic sphere, and fractured dimensional shards.',
  },
  {
    src: './assets/aistudio/1797307725337_e49dc171.jpg',
    title: 'Neural Eye Chamber & Ice Memory Cubes',
    caption: 'Central optical orb linked to cryogenic vaults and glowing glyph cubes.',
  },
  {
    src: './assets/aistudio/1797392308384_ef8cda42.jpg',
    title: 'Cosmological Anomaly: Nested Universe Model',
    caption: 'Parent universe data entering the concentric purple-gold boundary ring.',
  },
  {
    src: './assets/aistudio/1797382109426_713c4663.jpg',
    title: 'Hyperverse Wardenclyffe Tesla Tower',
    caption: 'Lattice coil dome crackling against swirling quantum foam and lightning.',
  },
  {
    src: './assets/aistudio/1797435672050_7c371a56.jpg',
    title: 'Crystalline Wormhole Star Tunnel',
    caption: 'Folded spacetime filament core radiating purple and cyan causal beams.',
  },
  {
    src: './assets/aistudio/watermarked_img_57085487759997141-12f856e9dd237e4d_c3c9661b.jpg',
    title: 'Optical Spectrometer Lab Bench',
    caption: 'Multi-laser prismatic calibration crystal splitting light into spectral fingerprints.',
  },
  {
    src: './assets/aistudio/informatics_glass_lobby.jpg',
    title: 'Sunlit Glass Informatics Tree Lobby',
    caption: 'Corning-inspired glass atrium housing the crystalline branching Informatics Tree and Orion knot gallery.',
  },
  {
    src: './assets/aistudio/watermarked_img_12249562814931476-350888e78508a21c_c2775a25.jpg',
    title: 'Glass Atrium Skywalk & Memory Panes',
    caption: 'Multi-level translucent walkways orbiting the suspended memory tree display.',
  },
  {
    src: './assets/aistudio/5ORmG3f9ZidSXLi8cCPUgo9vAetBVyIVu-10957d2e1ab0d858_73a911f9.jpg',
    title: 'Luminous Informatics Network Tree',
    caption: 'Deep-space branching memory graph visualizing balanced multi-way B-tree nodes.',
  },
  {
    src: './assets/aistudio/watermarked_img_17725590384759030-9c0ace82106c705e_5ff5b40c.jpg',
    title: 'Quantum Foam Shield & Server Array',
    caption: 'Laser-aligned data racks projecting a holographic shield over boiling Planck-scale foam.',
  },
  {
    src: './assets/aistudio/Gemini_Generated_Image_le4qc5le4q-bad8e970f6f01e31_164e5fb5.jpg',
    title: 'Geodesic Observatory Bridge',
    caption: 'Orbital glass command bridge framing a spherical optical data matrix and spiral galaxy.',
  },
  {
    src: './assets/aistudio/watermarked_img_18233112898421303-13a9a61f3287796b_403be876.jpg',
    title: 'Paper Fairy Vector Field & Origami Polyhedra',
    caption: 'Folded geometric kites floating across an iridescent cellular-automata plane.',
  },
  {
    src: './assets/aistudio/witch_entrance_vortex.jpg',
    title: 'Astrid Reverse-Teleport Vortex Entrance',
    caption: 'Inward converging cosmic sparks as Astrid the Lunar Witch materializes inside the Tardigrade Lab.',
  },
  {
    src: './assets/aistudio/angel_transformer_portal.jpg',
    title: 'Robotic Angel + Purple Transformer Merge & Cute Fire Portal',
    caption: 'Astrid reveals "You are free energy" as chrome angel wings fuse with the translucent purple pickup beside a cheerful fire portal.',
  },
];

function ArrowIcon({ direction }: { direction: ArrowDirection }) {
  const cls = 'w-5 h-5 stroke-[2.6]';
  switch (direction) {
    case 'left':
      return <ArrowLeft className={cls} />;
    case 'right':
      return <ArrowRight className={cls} />;
    case 'up':
      return <ArrowUp className={cls} />;
    case 'down':
      return <ArrowDown className={cls} />;
    case 'up-left':
      return <ArrowUpLeft className={cls} />;
    case 'up-right':
      return <ArrowUpRight className={cls} />;
    case 'enter':
      return <DoorOpen className={cls} />;
  }
}

export function TopHudBar({
  snap,
  isFullscreen,
  onOpenMap,
  onOpenGuide,
  onToggleSound,
  onToggleFullscreen,
  onHonk,
  onReset,
}: {
  snap: GameSnapshot;
  isFullscreen: boolean;
  onOpenMap: () => void;
  onOpenGuide: () => void;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
  onHonk: () => void;
  onReset: () => void;
}) {
  const meta = SCENE_MAP[snap.currentScene];
  return (
    <header className="pointer-events-auto flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 py-2 bg-[#0e223d]/90 border-b border-[#8d6e32]/55">
      <div className="min-w-0">
        <h1 className="font-display text-sm sm:text-lg font-semibold leading-tight text-[#ffd54f] truncate">
          {meta.title}
        </h1>
        <p className="font-mono-tech text-[10px] sm:text-[11px] leading-tight text-[#b9d4ee] truncate">
          {meta.sectorLabel} · {meta.patentLabel}
        </p>
      </div>

      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onHonk}
          title="Honk horn for a hint"
          aria-label="Honk horn for a hint"
          className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#ff6e40] hover:bg-[#ff855e] text-[#1a1f28] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Megaphone className="w-4 h-4" />
          <span className="hidden sm:inline">Honk</span>
        </button>

        <button
          type="button"
          onClick={onOpenMap}
          title={
            snap.puzzle.timeMachineBuilt ||
            snap.puzzle.quantumComputerRepaired ||
            snap.puzzle.quantumTunnelOnline
              ? 'Quantum Tunnel Map — jump freely to any dimension (1–10)'
              : 'Open town map'
          }
          aria-label="Open town map"
          className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-[#fff8eb] border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            snap.puzzle.timeMachineBuilt ||
            snap.puzzle.quantumComputerRepaired ||
            snap.puzzle.quantumTunnelOnline
              ? 'bg-[#1a4061] hover:bg-[#24537c] border-[#80f0ff]/75'
              : 'bg-[#1a3559] hover:bg-[#244675] border-[#8d6e32]/50'
          }`}
        >
          <MapIcon className="w-4 h-4 text-[#80f0ff]" />
          <span className="hidden sm:inline">Map</span>
        </button>

        <button
          type="button"
          onClick={onOpenGuide}
          title="Open Patent Field Guide"
          aria-label="Open Patent Field Guide"
          className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-[#fff8eb] border border-[#8d6e32]/50 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="w-4 h-4 text-[#ffd54f]" />
          <span className="hidden sm:inline">Guide</span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          title={snap.soundEnabled ? 'Mute sound' : 'Enable sound'}
          aria-label={snap.soundEnabled ? 'Mute sound' : 'Enable sound'}
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-[#fff8eb] border border-[#8d6e32]/50 transition-colors shrink-0 cursor-pointer"
        >
          {snap.soundEnabled ? (
            <Volume2 className="w-4 h-4 text-[#69f0ae]" />
          ) : (
            <VolumeX className="w-4 h-4 text-[#9cb3cc]" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title="Fullscreen mode (double-tap screen to restore toolbars)"
          aria-label="Toggle fullscreen view"
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-[#fff8eb] border border-[#8d6e32]/50 transition-colors shrink-0 cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4 text-[#80f0ff]" />
          ) : (
            <Maximize2 className="w-4 h-4 text-[#80f0ff]" />
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          title="Restart adventure"
          aria-label="Restart adventure"
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-[#fff8eb] border border-[#8d6e32]/50 transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 text-[#e0b86b]" />
        </button>
      </div>
    </header>
  );
}

export function SceneMarkersLayer({
  snap,
  onNavigateArrow,
  onTapHotspot,
}: {
  snap: GameSnapshot;
  onNavigateArrow: (arrowId: string) => void;
  onTapHotspot: (hotspotId: string) => void;
}) {
  if (snap.showTitle || snap.isTransitioning || snap.teleportStage !== 'none') return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
      {/* Interactive Scene Hotspot Tags */}
      {snap.projectedHotspots.map((hs) =>
        hs.visible ? (
          <button
            key={hs.id}
            type="button"
            onClick={() => onTapHotspot(hs.id)}
            style={{
              transform: `translate(${Math.round(hs.x)}px, ${Math.round(hs.y)}px) translate(-50%, -50%)`,
            }}
            className="nav-arrow-btn pointer-events-auto absolute top-0 left-0 flex flex-col items-center group cursor-pointer focus-visible:outline-none"
          >
            <span
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide shadow-md transition-transform group-hover:scale-105 whitespace-nowrap"
              style={{
                backgroundColor: hs.completed
                  ? 'rgba(20, 51, 61, 0.92)'
                  : hs.locked
                    ? 'rgba(42, 30, 20, 0.92)'
                    : 'rgba(14, 34, 61, 0.92)',
                color: hs.completed ? '#69f0ae' : hs.locked ? '#ffb74d' : hs.accent || '#ffd54f',
                border: `1.5px solid ${hs.completed ? '#69f0ae' : hs.locked ? '#ffb74d' : hs.accent || '#ffd54f'}`,
              }}
            >
              {hs.completed ? (
                <Check className="w-3 h-3" />
              ) : hs.locked ? (
                <Lock className="w-3 h-3" />
              ) : null}
              <span>{hs.label}</span>
            </span>
          </button>
        ) : null,
      )}

      {/* Scene-Embedded Navigational Arrows (hover popups on desktop, always visible on mobile) */}
      {snap.projectedArrows.map((arrow) =>
        arrow.visible ? (
          <button
            key={arrow.id}
            type="button"
            onClick={() => onNavigateArrow(arrow.id)}
            aria-label={arrow.label}
            style={{
              transform: `translate(${Math.round(arrow.x)}px, ${Math.round(arrow.y)}px) translate(-50%, -50%)`,
            }}
            className={`nav-arrow-btn ${snap.isTouchHint ? 'force-label' : ''} pointer-events-auto absolute top-0 left-0 flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none`}
          >
            <span className="nav-arrow-label flex flex-col items-center px-2.5 py-1 rounded-md bg-[#0e223d]/95 border border-[#e0b86b]/75 text-center shadow-lg whitespace-nowrap">
              <span className="font-display text-xs font-semibold text-[#ffd54f] leading-tight">
                {arrow.label}
              </span>
              {arrow.sublabel && (
                <span className="text-[10px] text-[#c7ddf2] leading-tight">
                  {arrow.sublabel}
                </span>
              )}
            </span>

            <span className="nav-arrow-bob flex items-center justify-center w-12 h-12 rounded-full bg-[#ffd54f] hover:bg-[#ffe17a] text-[#142030] border-2 border-[#0e223d] shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-transform active:scale-95">
              <ArrowIcon direction={arrow.direction} />
            </span>
          </button>
        ) : null,
      )}
    </div>
  );
}

export function NarrationAndDock({
  snap,
  dockCollapsed,
  onToggleDock,
  onAdvanceDialogue,
  onSelectItem,
}: {
  snap: GameSnapshot;
  dockCollapsed: boolean;
  onToggleDock: () => void;
  onAdvanceDialogue: () => void;
  onSelectItem: (id: ItemId) => void;
}) {
  if (snap.showTitle) return null;

  const speaker = SPEAKER_META[snap.dialogue.speaker];
  const hasMore = snap.dialogueQueueLength > 0;
  const visibleItems = ITEMS.filter((it) => it.dimension === snap.dimension);
  const coreCount =
    (snap.collectedItems.includes('CERAMIC_PLATE') ? 1 : 0) +
    (snap.collectedItems.includes('ELECTROFLUX') ? 1 : 0);
  const bonusCount = snap.collectedItems.filter(
    (id) =>
      id === 'IMPULSE_COIL' || id === 'CRYO_STABILIZER' || id === 'WAVE_STATOR',
  ).length;
  const dim2Count =
    (snap.collectedItems.includes('CERAMIC_STORAGE') ? 1 : 0) +
    (snap.collectedItems.includes('PLASMA_CELL') ? 1 : 0) +
    (snap.collectedItems.includes('ARROW_OF_TIME') ? 1 : 0);
  const dim3Count =
    (snap.collectedItems.includes('HIGGS_BOSON') ? 1 : 0) +
    (snap.collectedItems.includes('DARK_ENERGY') ? 1 : 0) +
    (snap.collectedItems.includes('HEAVIUM_H2O') ? 1 : 0) +
    (snap.collectedItems.includes('ADRENOCHROME') ? 1 : 0);
  const dim4Count =
    (snap.collectedItems.includes('SMART_DUST_EYE') ? 1 : 0) +
    (snap.collectedItems.includes('SECOND_ELECTRON') ? 1 : 0) +
    (snap.collectedItems.includes('AEON_BTREE') ? 1 : 0);
  const dim5Count =
    (snap.collectedItems.includes('DARK_ENERGY_REFILL') ? 1 : 0) +
    (snap.collectedItems.includes('QUANTUM_FOAM_CORE') ? 1 : 0);
  const dim6Count =
    (snap.collectedItems.includes('CROW_BONES') ? 1 : 0) +
    (snap.collectedItems.includes('QUANTUM_NOODLE') ? 1 : 0) +
    (snap.collectedItems.includes('ANTIKYTHERA') ? 1 : 0);
  const dim7Count =
    (snap.collectedItems.includes('ESCHER_MIRROR') ? 1 : 0) +
    (snap.collectedItems.includes('BIOPHOTON_PEARL') ? 1 : 0) +
    (snap.collectedItems.includes('TIMELESS_ASTROLABE') ? 1 : 0);
  const dim10Count =
    (snap.puzzle.orreryCollected ? 1 : 0) +
    (snap.puzzle.constantTimeCollected ? 1 : 0) +
    (snap.puzzle.constantSubstrateCollected ? 1 : 0) +
    (snap.puzzle.constantLogosCollected ? 1 : 0) +
    (snap.puzzle.dysonVacuumCollected ? 1 : 0) +
    (snap.puzzle.penroseLaunched ? 1 : 0);

  return (
    <div className="pointer-events-none fixed bottom-2.5 left-1/2 -translate-x-1/2 z-20 w-[min(70vw,500px)] flex flex-col items-center gap-1.5">
      {/* Compact Narration & Car Dialogue Box positioned centrally so scene buttons float clear to either side */}
      <button
        type="button"
        onClick={onAdvanceDialogue}
        className={`pointer-events-auto w-full text-left px-3.5 py-2 rounded-xl bg-[#0e223d]/93 border transition-colors shadow-[0_8px_24px_rgba(0,0,0,0.42)] ${
          hasMore
            ? 'border-[#ffd54f]/80 hover:border-[#ffe57f] cursor-pointer'
            : 'border-[#8d6e32]/65 cursor-default'
        }`}
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <span
                className="font-display text-[11px] sm:text-xs font-semibold tracking-wide"
                style={{ color: speaker.color }}
              >
                {speaker.label}
              </span>
              {hasMore && (
                <span className="font-mono-tech text-[10px] text-[#ffd54f]">
                  {snap.dialogueQueueLength} more
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm leading-snug text-[#fff8eb] font-medium">
              {snap.dialogue.text}
            </p>
          </div>

          {hasMore && (
            <span className="shrink-0 mt-0.5 inline-flex items-center gap-0.5 px-2 py-1 rounded-md bg-[#ffd54f] text-[#152030] text-[10px] font-bold whitespace-nowrap">
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
      </button>

      {/* Collapsible Bottom Dock Toggle + Inventory HUD */}
      <div className="pointer-events-auto flex flex-col items-center w-full">
        <button
          type="button"
          onClick={onToggleDock}
          className="inline-flex items-center gap-1 px-3 py-0.5 rounded-t-lg bg-[#0e223d]/92 border border-b-0 border-[#8d6e32]/60 text-[10px] sm:text-[11px] font-semibold text-[#d7e6f5] hover:text-[#ffd54f] transition-colors cursor-pointer"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{dockCollapsed ? 'Show Inventory' : 'Hide HUD'}</span>
        </button>

        {!dockCollapsed && snap.teleportStage === 'none' && (
          <div className="w-full px-2.5 py-1.5 rounded-xl bg-[#0e223d]/94 border border-[#8d6e32]/65 shadow-[0_8px_28px_rgba(0,0,0,0.48)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0">
              {visibleItems.map((item) => {
                const owned = snap.collectedItems.includes(item.id);
                const selected = snap.selectedItem === item.id;
                const installed =
                  (item.id === 'CERAMIC_PLATE' && snap.puzzle.ceramicInstalled) ||
                  (item.id === 'ELECTROFLUX' && snap.puzzle.electrofluxInstalled) ||
                  (item.id === 'CERAMIC_STORAGE' && snap.puzzle.storageInstalledDim2) ||
                  (item.id === 'PLASMA_CELL' && snap.puzzle.plasmaInstalledDim2) ||
                  (item.id === 'ARROW_OF_TIME' && snap.puzzle.arrowOfTimeInstalled) ||
                  (item.id === 'SPECTROMETER' && snap.puzzle.spectrometerDelivered) ||
                  (item.id === 'HELIUM_3' && snap.puzzle.helium3Returned) ||
                  (item.id === 'HIGGS_BOSON' && snap.puzzle.higgsInstalled) ||
                  (item.id === 'DARK_ENERGY' && snap.puzzle.darkEnergyInstalled) ||
                  (item.id === 'HEAVIUM_H2O' && snap.puzzle.heaviumInstalled) ||
                  (item.id === 'ADRENOCHROME' && snap.puzzle.adrenochromeTaken) ||
                  (item.id === 'AEON_BTREE' && snap.puzzle.wetwareBuilt) ||
                  (item.id === 'QUANTUM_ENTANGLEMENT' && snap.puzzle.entanglementKeyInserted) ||
                  (item.id === 'QUANTUM_CRYOTUBE' && snap.puzzle.quantumComputerRepaired) ||
                  (item.id === 'HOMINOID_FOAM_POD' && snap.puzzle.hominoidsFoamInfused) ||
                  (item.id === 'ESCHER_MIRROR' && snap.puzzle.escherMirrorReversed) ||
                  (item.id === 'BIOPHOTON_PEARL' && snap.puzzle.reefSymphonyPlayed) ||
                  (item.id === 'TIMELESS_ASTROLABE' && snap.puzzle.libraryAstrolabeSet) ||
                  (item.id === 'GODEL_CHORD_KEY' && snap.puzzle.godelChordPlayed) ||
                  (item.id === 'PLANET_ORRERY' && snap.puzzle.orreryCollected) ||
                  (item.id === 'CONSTANT_TIME' && snap.puzzle.constantTimeCollected) ||
                  (item.id === 'CONSTANT_SUBSTRATE' && snap.puzzle.constantSubstrateCollected) ||
                  (item.id === 'CONSTANT_LOGOS' && snap.puzzle.constantLogosCollected) ||
                  (item.id === 'DYSON_VACUUM' && snap.puzzle.dysonVacuumCollected) ||
                  (item.id === 'FTL_NEUTRINO' && snap.puzzle.neutrinoBurstDone) ||
                  snap.installedBonusItems.includes(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectItem(item.id)}
                    title={`Open science encyclopedia: ${item.name}`}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      owned
                        ? selected
                          ? 'bg-[#2a4d78] text-[#fff8eb] border border-[#ffd54f]'
                          : 'bg-[#1a3559] hover:bg-[#244675] text-[#fff8eb] border border-[#8d6e32]/55'
                        : 'bg-[#10243d]/80 hover:bg-[#1a3559] text-[#9eb6ce] border border-[#2a415c]/80'
                    }`}
                  >
                    {item.sprite ? (
                      <img
                        src={item.sprite}
                        alt=""
                        className={`w-4 h-4 rounded-sm object-cover shrink-0 border border-white/25 ${
                          owned ? 'opacity-100' : 'opacity-45 grayscale'
                        }`}
                      />
                    ) : (
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: owned ? item.color : '#334b66',
                        }}
                      />
                    )}
                    <span>{item.shortName}</span>
                    {installed ? (
                      <Check className="w-3 h-3 text-[#69f0ae]" />
                    ) : !item.requiredForCore ? (
                      <span className="text-[9px] text-[#9eb6ce]">info</span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-mono-tech text-[#cfe1f2] shrink-0 justify-end">
              {snap.dimension === 1 ? (
                <span>{snap.puzzle.reactorIgnited ? 'Online' : `${coreCount}/2 · ${bonusCount}/3`}</span>
              ) : snap.dimension === 2 ? (
                <span>
                  {snap.puzzle.helium3Returned
                    ? '³He Ready'
                    : snap.puzzle.orionSynced
                      ? 'Orion Synced'
                      : `${dim2Count}/3 parts`}
                </span>
              ) : snap.dimension === 3 ? (
                <span>{snap.puzzle.dim3Refueled ? 'Ready' : `${dim3Count}/4 parts`}</span>
              ) : snap.dimension === 4 ? (
                <span>{snap.puzzle.cutePortalOpen ? 'Fire Portal' : `${dim4Count}/3 cores`}</span>
              ) : snap.dimension === 5 ? (
                <span>{snap.puzzle.spaghettifiedHome ? 'Home!' : `${dim5Count}/2 Horizon`}</span>
              ) : snap.dimension === 6 ? (
                <span>
                  {snap.puzzle.quantumComputerRepaired ? 'Q-Core Ready' : `${dim6Count}/3 Epochs`}
                </span>
              ) : snap.dimension === 7 ? (
                <span>
                  {snap.puzzle.godelPathUnlocked || snap.puzzle.quantumTunnelOnline
                    ? 'Dim 8 Open'
                    : `${dim7Count}/3 Relics`}
                </span>
              ) : snap.dimension === 8 ? (
                <span>{snap.puzzle.godelChordPlayed ? 'Canon Ready' : '7 Forks → Dim 9'}</span>
              ) : snap.dimension === 9 ? (
                <span>Dim 9 Horizon</span>
              ) : (
                <span>
                  {snap.puzzle.neutrinoBurstDone
                    ? '200T Earth!'
                    : snap.puzzle.hyperverseAssembled
                      ? 'Kerr Launch'
                      : `${dim10Count}/6 Hyperverse`}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TitleOverlay({
  hasSave,
  onStart,
  onContinue,
}: {
  hasSave: boolean;
  onStart: () => void;
  onContinue: () => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-between py-10 px-6 bg-gradient-to-b from-[#0e223d]/45 via-transparent to-[#0e223d]/75">
      <div className="text-center max-w-xl">
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#ffd54f] drop-shadow-[0_4px_12px_rgba(14,34,61,0.9)]">
          Putt-Putt Fusion
        </h1>
        <p className="mt-2 text-sm sm:text-base font-semibold text-[#fff8eb] drop-shadow-[0_2px_8px_rgba(14,34,61,0.9)]">
          Explore the concrete tardigrade lab and research town to repair the Zero-Point Reactor.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {hasSave && (
          <button
            type="button"
            onClick={onContinue}
            className="pointer-events-auto px-8 py-3.5 rounded-xl bg-[#ffd54f] hover:bg-[#ffe17a] active:scale-95 text-[#141c24] font-display text-lg font-bold shadow-[0_10px_28px_rgba(0,0,0,0.45)] border-2 border-[#0e223d] transition-transform cursor-pointer"
          >
            Continue Adventure
          </button>
        )}
        <button
          type="button"
          onClick={onStart}
          className="pointer-events-auto px-9 py-3.5 rounded-xl bg-[#ff6e40] hover:bg-[#ff855c] active:scale-95 text-[#141c24] font-display text-xl font-bold shadow-[0_10px_28px_rgba(0,0,0,0.45)] border-2 border-[#fff3dc] transition-transform cursor-pointer"
        >
          {hasSave ? 'New Game' : 'Start Adventure'}
        </button>
      </div>
    </div>
  );
}

export function TownMapModal({
  snap,
  onClose,
  onTravel,
}: {
  snap: GameSnapshot;
  onClose: () => void;
  onTravel: (sceneId: SceneId) => void;
}) {
  const dim1Scenes = SCENES.filter((s) => !s.hiddenFromMap && s.dimension === 1);
  const dim2Scenes = SCENES.filter((s) => !s.hiddenFromMap && s.dimension === 2);
  const dim3Scenes = SCENES.filter((s) => !s.hiddenFromMap && s.dimension === 3);
  const dim4Scenes = SCENES.filter((s) => !s.hiddenFromMap && s.dimension === 4);
  const dim5Scenes = SCENES.filter((s) => !s.hiddenFromMap && s.dimension === 5);
  const dim6Scenes = SCENES.filter((s) => !s.hiddenFromMap && s.dimension === 6);
  const dim7Scenes = SCENES.filter((s) => !s.hiddenFromMap && s.dimension === 7);
  const dim8Scenes = SCENES.filter((s) => !s.hiddenFromMap && s.dimension === 8);
  const dim9Scenes = SCENES.filter((s) => !s.hiddenFromMap && s.dimension === 9);
  const dim10Scenes = SCENES.filter((s) => !s.hiddenFromMap && s.dimension === 10);
  const highest = Math.max(1, snap.highestDimension || 1);
  // Unrestricted jumping between all dimensions unlocks as soon as Dimension 6 is completed!
  const showAll =
    snap.puzzle.timeMachineBuilt ||
    snap.puzzle.quantumComputerRepaired ||
    snap.puzzle.quantumTunnelOnline ||
    snap.puzzle.dimension7Reached ||
    snap.puzzle.dimension8Reached ||
    snap.puzzle.dimension9Reached ||
    snap.puzzle.dimension10Reached ||
    highest >= 7;

  const renderGroup = (title: string, accent: string, scenes: typeof SCENES) => (
    <div key={title} className="space-y-2">
      <h3 className="font-mono-tech text-[11px] uppercase tracking-wider px-1" style={{ color: accent }}>
        {title}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {scenes.map((s) => {
          const active = snap.currentScene === s.id;
          const visited = snap.visitedScenes.includes(s.id);
          const itemsHere = ITEMS.filter((i) => i.foundAtScene === s.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                onTravel(s.id);
                onClose();
              }}
              className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#214672] border-[#ffd54f]'
                  : 'bg-[#152d4e] hover:bg-[#1e3d68] border-[#8d6e32]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-semibold text-[#fff8eb]">
                  {s.title}
                </span>
                {active && (
                  <span className="font-mono-tech text-[10px] text-[#ffd54f]">Here</span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[#b9d4ee] leading-snug">{s.summary}</p>
              <div className="mt-1.5 flex items-center gap-2 text-[11px] font-mono-tech text-[#8db2d6]">
                <span>{visited ? 'Visited' : 'Unvisited'}</span>
                {itemsHere.map((it) => {
                  const got = snap.collectedItems.includes(it.id);
                  return (
                    <span key={it.id} style={{ color: got ? '#69f0ae' : it.color }}>
                      · {it.shortName}{got ? ' (found)' : ''}
                    </span>
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Research Town Map"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#0e223d] border border-[#e0b86b]/70 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#8d6e32]/50">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#ffd54f]">
              {showAll ? 'Quantum Tunnel Network (Dimensions 1–10)' : 'Interdimensional Town Map'}
            </h2>
            <p className="text-xs text-[#b9d4ee]">
              Highest Achieved: <span className="text-[#ffe082] font-semibold">Dimension {highest}</span>
              {' · '}
              {showAll
                ? 'Jump freely to any dimension, fork, or realm (saved even after New Game reset).'
                : 'Tap any building or junction to drive straight there.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close map"
            className="w-9 h-9 rounded-lg bg-[#1a3559] hover:bg-[#244675] flex items-center justify-center text-[#fff8eb] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 p-4 max-h-[68vh] overflow-y-auto">
          {renderGroup('Dimension 1 · Earth Campus', '#69F0AE', dim1Scenes)}
          {(showAll || highest >= 2 || snap.puzzle.dimension2Reached) &&
            renderGroup('Dimension 2 · New Bedrock (Jetsons × Flintstones)', '#FFAB91', dim2Scenes)}
          {(showAll || highest >= 3 || snap.puzzle.dimension3Reached) &&
            renderGroup('Dimension 3 · Arcane Quantum Spire', '#F48FB1', dim3Scenes)}
          {(showAll || highest >= 4 || snap.puzzle.dimension4Reached) &&
            renderGroup('Dimension 4 · Fairy Origami Lab & 5-Way Hub', '#B9F6CA', dim4Scenes)}
          {(showAll || highest >= 5 || snap.puzzle.dimension5Reached) &&
            renderGroup('Dimension 5 · Cute Event Horizon & Restored Tardigrade', '#FF8A65', dim5Scenes)}
          {(showAll || highest >= 6 || snap.puzzle.dimension6Reached) &&
            renderGroup('Dimension 6 · Time Machine, Quantum Computer & Hominoids', '#FFD54F', dim6Scenes)}
          {(showAll || highest >= 7 || snap.puzzle.dimension7Reached) &&
            renderGroup('Dimension 7 · Timeless Quantum Continuum', '#80F0FF', dim7Scenes)}
          {(showAll || highest >= 8 || snap.puzzle.dimension8Reached || snap.puzzle.godelPathUnlocked) &&
            renderGroup('Dimension 8 · Musical Gödel Path (7 Fork Turn-Offs)', '#FFE082', dim8Scenes)}
          {(showAll || highest >= 9 || snap.puzzle.dimension9Reached) &&
            renderGroup('Dimension 9 · Beyond the Gödel Horizon', '#F48FB1', dim9Scenes)}
          {(highest >= 10 || snap.puzzle.dimension10Reached) &&
            renderGroup('Dimension 10 · Hyperverse, Kerr Hole & 200T Digital Earth', '#69F0AE', dim10Scenes)}
        </div>
      </div>
    </div>
  );
}

export function PatentGuideModal({
  snap,
  onClose,
}: {
  snap: GameSnapshot;
  onClose: () => void;
}) {
  const [activeArt, setActiveArt] = useState<(typeof CONCEPT_PLATES)[number] | null>(null);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Patent Field Guide"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#0e223d] border border-[#e0b86b]/70 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#8d6e32]/50">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#ffd54f]">
              Patent Field Guide & Visual Plates
            </h2>
            <p className="text-xs text-[#b9d4ee]">
              Engineering concepts and reference visuals powering both dimensions.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="w-9 h-9 rounded-lg bg-[#1a3559] hover:bg-[#244675] flex items-center justify-center text-[#fff8eb] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 p-4 max-h-[70vh] overflow-y-auto">
          {/* Reference Art Plates */}
          <div>
            <h3 className="font-mono-tech text-[11px] uppercase tracking-wider text-[#ce93d8] mb-2">
              Visual Reference Plates (Tap to Expand)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {CONCEPT_PLATES.map((plate) => (
                <button
                  key={plate.src}
                  type="button"
                  onClick={() => setActiveArt(plate)}
                  className="text-left rounded-xl overflow-hidden bg-[#152d4e] border border-[#8d6e32]/40 hover:border-[#ffd54f] transition-colors cursor-pointer"
                >
                  <img
                    src={plate.src}
                    alt={plate.title}
                    className="w-full h-24 object-cover"
                    loading="lazy"
                  />
                  <div className="px-2.5 py-1.5">
                    <div className="text-[11px] font-semibold text-[#fff8eb] truncate">
                      {plate.title}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {PATENTS.map((pt) => {
              const visited = snap.visitedScenes.includes(pt.sceneId);
              return (
                <div
                  key={pt.patentNumber}
                  className="p-3.5 rounded-xl bg-[#152d4e] border border-[#8d6e32]/35"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-[#fff8eb]">
                      {pt.title}
                    </span>
                    <span className="font-mono-tech text-[11px]" style={{ color: pt.accent }}>
                      {pt.patentNumber} · {pt.year}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#d6e6f5] leading-relaxed">{pt.howItWorks}</p>
                  <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-[11px] text-[#9eb9d4]">
                    <span>{SCENE_MAP[pt.sceneId].shortLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{visited ? 'Discovered' : 'Explore town'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pt.keyParts.join(', ')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {activeArt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setActiveArt(null)}
        >
          <div
            className="max-w-4xl w-full rounded-2xl bg-[#0e223d] border border-[#ffd54f]/70 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeArt.src}
              alt={activeArt.title}
              className="w-full max-h-[70vh] object-contain bg-black"
            />
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <h4 className="font-display text-sm font-semibold text-[#ffd54f]">
                  {activeArt.title}
                </h4>
                <p className="text-xs text-[#d6e6f5]">{activeArt.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveArt(null)}
                className="px-3 py-1.5 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-xs font-semibold text-[#fff8eb] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function VictoryBanner({
  onContinue,
}: {
  onContinue: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#0e223d] border-2 border-[#69f0ae] p-6 text-center shadow-2xl">
        <div className="mx-auto w-12 h-12 rounded-full bg-[#69f0ae]/20 flex items-center justify-center mb-3">
          <Sparkles className="w-6 h-6 text-[#69f0ae]" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#ffd54f]">
          Zero-Point Reactor Online!
        </h2>
        <p className="mt-2 text-sm text-[#e1edf8] leading-relaxed">
          You repaired the cracked Regressive Reasoner with a new Ceramic Plate and Electroflux Vial.
          The concrete tardigrade facility is humming cleanly!
        </p>
        <div className="mt-5 flex items-center justify-center">
          <button
            type="button"
            onClick={onContinue}
            className="px-6 py-2.5 rounded-lg bg-[#69f0ae] hover:bg-[#8cf7c2] text-[#0e223d] text-sm font-bold cursor-pointer"
          >
            Continue Adventure
          </button>
        </div>
      </div>
    </div>
  );
}

export function TeleportOverlay({
  snap,
  onSkip,
}: {
  snap: GameSnapshot;
  onSkip: () => void;
}) {
  return (
    <>
      {snap.snapFlash > 0.01 && (
        <div
          className="pointer-events-none fixed inset-0 z-30 bg-white"
          style={{ opacity: Math.min(1, snap.snapFlash) }}
        />
      )}
      {snap.teleportStage !== 'none' && (
        <div className="pointer-events-none fixed top-16 right-4 z-30">
          <button
            type="button"
            onClick={onSkip}
            className="pointer-events-auto px-3 py-1.5 rounded-lg bg-[#0e223d]/88 hover:bg-[#1a3559] text-[#d7e6f5] border border-[#8d6e32]/60 text-xs font-semibold cursor-pointer transition-colors"
          >
            Skip Sequence
          </button>
        </div>
      )}
    </>
  );
}

export function VictoryDim2Banner({
  onContinue,
}: {
  onContinue: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#0e223d] border-2 border-[#ce93d8] p-6 text-center shadow-2xl">
        <div className="mx-auto w-12 h-12 rounded-full bg-[#ce93d8]/20 flex items-center justify-center mb-3">
          <Sparkles className="w-6 h-6 text-[#ce93d8]" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#ffd54f]">
          Orion Sync &amp; Helium-3 Ready!
        </h2>
        <p className="mt-2 text-sm text-[#e1edf8] leading-relaxed">
          The Orion wormhole knots are untangled and the lunar Helium-3 barrel is safe in your HUD.
          Head back to the Tardigrade Lab to jump into Dimension 3!
        </p>
        <div className="mt-5 flex items-center justify-center">
          <button
            type="button"
            onClick={onContinue}
            className="px-6 py-2.5 rounded-lg bg-[#ce93d8] hover:bg-[#e1b4ea] text-[#0e223d] text-sm font-bold cursor-pointer"
          >
            Continue to Teleport
          </button>
        </div>
      </div>
    </div>
  );
}

export function VictoryFinaleBanner({
  onContinue,
}: {
  onContinue: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#0e223d] border-2 border-[#b9f6ca] p-6 text-center shadow-2xl">
        <div className="mx-auto w-12 h-12 rounded-full bg-[#b9f6ca]/20 flex items-center justify-center mb-3">
          <Sparkles className="w-6 h-6 text-[#b9f6ca]" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#ffd54f]">
          Aeon Wetware B-Tree Grown!
        </h2>
        <p className="mt-2 text-sm text-[#e1edf8] leading-relaxed">
          Living memories are anchored across the balanced Aeon B-Tree! Return to Paper Hub and talk
          to Astrid with Quantum Entanglement + Helium-3 to open Dimension 5&apos;s Cute Fire Portal.
        </p>
        <div className="mt-5 flex items-center justify-center">
          <button
            type="button"
            onClick={onContinue}
            className="px-6 py-2.5 rounded-lg bg-[#b9f6ca] hover:bg-[#d2fbe0] text-[#0e223d] text-sm font-bold cursor-pointer"
          >
            Continue Adventure
          </button>
        </div>
      </div>
    </div>
  );
}

export function Dim6VictoryBanner({
  onContinue,
  onReplay,
}: {
  onContinue: () => void;
  onReplay: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#0e223d] border-2 border-[#ffd54f] p-6 text-center shadow-2xl">
        <div className="mx-auto w-12 h-12 rounded-full bg-[#ffd54f]/20 flex items-center justify-center mb-3">
          <Sparkles className="w-6 h-6 text-[#ffd54f]" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#ffd54f]">
          Zero-Point Time Machine Complete!
        </h2>
        <p className="mt-2 text-sm text-[#e1edf8] leading-relaxed">
          With Bones of Crow (1680), Android New Noodle (3099), and the Witch&apos;s Antikythera
          Mechanism (100 BCE) united inside the Concrete Tardigrade Lab, Sparky can travel to any
          epoch in all of existence!
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onContinue}
            className="px-5 py-2.5 rounded-lg bg-[#ffd54f] hover:bg-[#ffe17a] text-[#0e223d] text-sm font-bold cursor-pointer"
          >
            Shift Epochs Anytime
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="px-4 py-2.5 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-[#d6e6f5] text-xs font-semibold border border-[#8d6e32]/50 cursor-pointer"
          >
            Restart New Run
          </button>
        </div>
      </div>
    </div>
  );
}

export function Dim7VictoryBanner({
  onContinue,
  onReplay,
}: {
  onContinue: () => void;
  onReplay: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/72 p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#0e223d] border-2 border-[#80f0ff] p-6 text-center shadow-2xl">
        <div className="mx-auto w-12 h-12 rounded-full bg-[#80f0ff]/20 flex items-center justify-center mb-3">
          <Sparkles className="w-6 h-6 text-[#80f0ff]" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#ffd54f]">
          Center Path to Dimension 8 Opened!
        </h2>
        <p className="mt-2 text-sm text-[#e1edf8] leading-relaxed">
          Drive straight through the center-center archway in the Infinite Clocktower Library to
          enter Dimension 8: the Musical Gödel Path — with seven labeled fork turn-offs back to
          Dimensions 1–7 and Astrid &amp; Dr. Petrov ahead!
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onContinue}
            className="px-5 py-2.5 rounded-lg bg-[#64ffda] hover:bg-[#84ffe1] text-[#0e223d] text-sm font-bold cursor-pointer"
          >
            Enter Center Path
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="px-4 py-2.5 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-[#d6e6f5] text-xs font-semibold border border-[#8d6e32]/50 cursor-pointer"
          >
            Restart New Run
          </button>
        </div>
      </div>
    </div>
  );
}

export function Dim9VictoryBanner({
  onContinue,
  onReplay,
}: {
  onContinue: () => void;
  onReplay: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/72 p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#0e223d] border-2 border-[#ffe082] p-6 text-center shadow-2xl">
        <div className="mx-auto w-12 h-12 rounded-full bg-[#ffe082]/20 flex items-center justify-center mb-3">
          <Sparkles className="w-6 h-6 text-[#ffe082]" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#ffd54f]">
          Beyond the Gödel Horizon · Dimension 9!
        </h2>
        <p className="mt-2 text-sm text-[#e1edf8] leading-relaxed">
          You drove down the Musical Gödel Path past all seven dimension forks to reunite with
          Astrid and Dr. Petrov at the luminous Horizon Observatory. Jump freely between all nine
          dimensions anytime from the Map!
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onContinue}
            className="px-5 py-2.5 rounded-lg bg-[#ffe082] hover:bg-[#ffecb3] text-[#0e223d] text-sm font-bold cursor-pointer"
          >
            Explore All 9 Dimensions
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="px-4 py-2.5 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-[#d6e6f5] text-xs font-semibold border border-[#8d6e32]/50 cursor-pointer"
          >
            Restart New Run
          </button>
        </div>
      </div>
    </div>
  );
}

export function Dim10VictoryBanner({
  onContinue,
  onReplay,
}: {
  onContinue: () => void;
  onReplay: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/74 p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#0e223d] border-2 border-[#69f0ae] p-6 text-center shadow-2xl">
        <div className="mx-auto w-12 h-12 rounded-full bg-[#69f0ae]/20 flex items-center justify-center mb-3">
          <Sparkles className="w-6 h-6 text-[#69f0ae]" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#ffd54f]">
          200 Trillion Digital Residents · Hyperverse Complete!
        </h2>
        <p className="mt-2 text-sm text-[#e1edf8] leading-relaxed">
          Your FTL neutrino struck Orion&apos;s detector, simulating 200 trillion dimensions for
          eternity! Sparky&apos;s original fusion-ship Earth shines again, and your Map permanently
          remembers Dimension 10 even if you start a new run.
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onContinue}
            className="px-5 py-2.5 rounded-lg bg-[#69f0ae] hover:bg-[#8cf7c2] text-[#0e223d] text-sm font-bold cursor-pointer"
          >
            Explore All 10 Dimensions
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="px-4 py-2.5 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-[#d6e6f5] text-xs font-semibold border border-[#8d6e32]/50 cursor-pointer"
          >
            New Run (Keep Map)
          </button>
        </div>
      </div>
    </div>
  );
}



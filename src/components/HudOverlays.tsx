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
  Map as MapIcon,
  Megaphone,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ITEMS, PATENTS, SCENES, SCENE_MAP, SPEAKER_META } from '../game/data';
import type { ArrowDirection, GameSnapshot, ItemId, SceneId } from '../game/types';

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
  onOpenMap,
  onOpenGuide,
  onToggleSound,
  onHonk,
  onReset,
}: {
  snap: GameSnapshot;
  onOpenMap: () => void;
  onOpenGuide: () => void;
  onToggleSound: () => void;
  onHonk: () => void;
  onReset: () => void;
}) {
  const meta = SCENE_MAP[snap.currentScene];
  return (
    <header className="pointer-events-auto flex items-center justify-between gap-3 px-4 py-2.5 bg-[#0e223d]/90 border-b border-[#8d6e32]/55">
      <div className="min-w-0">
        <h1 className="font-display text-base sm:text-lg font-semibold leading-tight text-[#ffd54f] truncate">
          {meta.title}
        </h1>
        <p className="font-mono-tech text-[11px] leading-tight text-[#b9d4ee] truncate">
          {meta.sectorLabel} · {meta.patentLabel}
        </p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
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
          title="Open town map"
          aria-label="Open town map"
          className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-[#fff8eb] border border-[#8d6e32]/50 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MapIcon className="w-4 h-4 text-[#81d4fa]" />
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
  if (snap.showTitle || snap.isTransitioning) return null;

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
                backgroundColor: hs.completed ? 'rgba(20, 51, 61, 0.92)' : 'rgba(14, 34, 61, 0.92)',
                color: hs.completed ? '#69f0ae' : hs.accent || '#ffd54f',
                border: `1.5px solid ${hs.completed ? '#69f0ae' : hs.accent || '#ffd54f'}`,
              }}
            >
              {hs.completed && <Check className="w-3 h-3" />}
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
  const coreCount =
    (snap.collectedItems.includes('CERAMIC_PLATE') ? 1 : 0) +
    (snap.collectedItems.includes('ELECTROFLUX') ? 1 : 0);
  const bonusCount = snap.collectedItems.filter(
    (id) => id !== 'CERAMIC_PLATE' && id !== 'ELECTROFLUX',
  ).length;

  return (
    <div className="pointer-events-none fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(94vw,760px)] flex flex-col items-center gap-2">
      {/* Narration & Car Dialogue Box positioned above HUD near middle of screen */}
      <button
        type="button"
        onClick={onAdvanceDialogue}
        className={`pointer-events-auto w-full text-left px-4 py-2.5 rounded-xl bg-[#0e223d]/93 border transition-colors shadow-[0_8px_24px_rgba(0,0,0,0.42)] ${
          hasMore
            ? 'border-[#ffd54f]/80 hover:border-[#ffe57f] cursor-pointer'
            : 'border-[#8d6e32]/65 cursor-default'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <span
                className="font-display text-xs font-semibold tracking-wide"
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
            <p className="text-sm leading-snug text-[#fff8eb] font-medium">
              {snap.dialogue.text}
            </p>
          </div>

          {hasMore && (
            <span className="shrink-0 mt-1 inline-flex items-center gap-0.5 px-2 py-1 rounded-md bg-[#ffd54f] text-[#152030] text-[11px] font-bold whitespace-nowrap">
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
          className="inline-flex items-center gap-1 px-3 py-1 rounded-t-lg bg-[#0e223d]/92 border border-b-0 border-[#8d6e32]/60 text-[11px] font-semibold text-[#d7e6f5] hover:text-[#ffd54f] transition-colors cursor-pointer"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{dockCollapsed ? 'Show Inventory' : 'Hide HUD'}</span>
        </button>

        {!dockCollapsed && (
          <div className="w-full px-3 py-2 rounded-xl bg-[#0e223d]/94 border border-[#8d6e32]/65 shadow-[0_8px_28px_rgba(0,0,0,0.48)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
              {ITEMS.map((item) => {
                const owned = snap.collectedItems.includes(item.id);
                const selected = snap.selectedItem === item.id;
                const installed =
                  (item.id === 'CERAMIC_PLATE' && snap.puzzle.ceramicInstalled) ||
                  (item.id === 'ELECTROFLUX' && snap.puzzle.electrofluxInstalled) ||
                  snap.installedBonusItems.includes(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!owned}
                    onClick={() => onSelectItem(item.id)}
                    title={owned ? `${item.name} — ${item.description}` : `${item.name} (${item.patentNumber})`}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      owned
                        ? selected
                          ? 'bg-[#2a4d78] text-[#fff8eb] border border-[#ffd54f] cursor-pointer'
                          : 'bg-[#1a3559] hover:bg-[#244675] text-[#fff8eb] border border-[#8d6e32]/55 cursor-pointer'
                        : 'bg-[#10243d]/70 text-[#728aa3] border border-[#2a415c]/60 cursor-default'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: owned ? item.color : '#334b66',
                      }}
                    />
                    <span>{item.shortName}</span>
                    {installed ? (
                      <Check className="w-3 h-3 text-[#69f0ae]" />
                    ) : !item.requiredForCore ? (
                      <span className="text-[10px] text-[#9eb6ce]">opt</span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono-tech text-[#cfe1f2] shrink-0 justify-end">
              <span>{snap.puzzle.reactorIgnited ? 'Online' : `${coreCount}/2 core`}</span>
              <span aria-hidden="true">·</span>
              <span>{bonusCount}/3 bonus</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TitleOverlay({
  onStart,
}: {
  onStart: () => void;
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

      <button
        type="button"
        onClick={onStart}
        className="pointer-events-auto px-9 py-3.5 rounded-xl bg-[#ff6e40] hover:bg-[#ff855c] active:scale-95 text-[#141c24] font-display text-xl font-bold shadow-[0_10px_28px_rgba(0,0,0,0.45)] border-2 border-[#fff3dc] transition-transform cursor-pointer"
      >
        Start Adventure
      </button>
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
              Research Town Map
            </h2>
            <p className="text-xs text-[#b9d4ee]">
              Tap any building or junction to drive straight there.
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 max-h-[68vh] overflow-y-auto">
          {SCENES.map((s) => {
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
              Patent Field Guide
            </h2>
            <p className="text-xs text-[#b9d4ee]">
              Six retro engineering concepts powering Sparky's town of research facilities.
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

        <div className="space-y-2.5 p-4 max-h-[68vh] overflow-y-auto">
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
  );
}

export function VictoryBanner({
  onContinue,
  onReplay,
}: {
  onContinue: () => void;
  onReplay: () => void;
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
          The concrete tardigrade facility is humming peacefully again!
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onContinue}
            className="px-4 py-2.5 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-[#fff8eb] text-sm font-semibold border border-[#8d6e32]/60 cursor-pointer"
          >
            Keep Exploring
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="px-5 py-2.5 rounded-lg bg-[#ff6e40] hover:bg-[#ff855c] text-[#141c24] text-sm font-bold cursor-pointer"
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}

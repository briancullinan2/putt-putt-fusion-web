import { BookOpen, ExternalLink, FlaskConical, Rocket, Sparkles, X } from 'lucide-react';
import { ITEM_MAP } from '../game/data';
import { WIKI_ENTRIES } from '../game/wiki';
import type { ItemId } from '../game/types';

/**
 * Illustrated Lunar Witch popup — Astrid pauses the second jump until
 * the rocket delivers her Telescoping Spectrometer and fetches Moon Helium-3.
 */
export function WitchPopupModal({ onAccept }: { onAccept: () => void }) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Astrid the Lunar Witch"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#111936] border-2 border-[#b388ff] p-5 sm:p-6 shadow-2xl text-center animate-[fadeIn_0.35s_ease-out]">
        <div className="relative mx-auto w-full max-w-xs h-44 rounded-xl bg-gradient-to-b from-[#311b92] to-[#0e223d] border-2 border-[#ffd54f] mb-4 overflow-hidden shadow-[0_0_28px_rgba(179,136,255,0.45)]">
          <img
            src="./assets/aistudio/witch_entrance_vortex.jpg"
            alt="Astrid the Lunar Witch materializing in reverse-teleport starlight"
            className="w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 border-2 border-dashed border-[#64ffda]/60 rounded-xl animate-pulse" />
        </div>

        <p className="font-mono-tech text-[11px] uppercase tracking-widest text-[#64ffda]">
          Reverse-Teleport Arrival · Transit Hold
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-[#ffd54f]">
          Astrid the Lunar Witch
        </h2>
        <p className="mt-2.5 text-sm text-[#e7e2f8] leading-relaxed">
          Hold on before teleporting again, darling! I materialized back through the vortex because
          my next jump requires <strong className="text-[#ffe082]">Helium-3 from the Moon</strong>.
        </p>
        <p className="mt-2 text-sm text-[#d4ecf7] leading-relaxed">
          Take this <strong className="text-[#64ffda]">Telescoping Spectrometer</strong> to the
          heavy-lift rocket at the <strong>Fusion Launchpad</strong>. Once they launch, a Helium-3
          barrel will fly right into your HUD!
        </p>

        <div className="mt-3.5 px-3 py-1.5 rounded-lg bg-[#1a2b52] border border-[#64ffda]/50 inline-flex items-center gap-2 text-xs font-semibold text-[#64ffda]">
          <Sparkles className="w-4 h-4" />
          <span>Added to inventory: Telescoping Spectrometer</span>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={onAccept}
            className="px-6 py-2.5 rounded-xl bg-[#b388ff] hover:bg-[#c6a6ff] text-[#11152c] font-display text-base font-bold transition-colors cursor-pointer"
          >
            Got It — Vanish &amp; Launch!
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Fair Dimension Transformation Modal: Astrid transforms into Robotic Angel,
 * merges with the Translucent Purple Transformer Truck, and opens the Cute Fire Portal!
 */
export function AngelMergeModal({ onContinue }: { onContinue: () => void }) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Robotic Angel and Transformer Merge"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#161229] border-2 border-[#80f0ff] p-5 sm:p-6 shadow-2xl text-center">
        <div className="relative mx-auto w-full h-48 rounded-xl border-2 border-[#ff8a65] mb-4 overflow-hidden shadow-[0_0_32px_rgba(255,138,101,0.45)]">
          <img
            src="./assets/aistudio/angel_transformer_portal.jpg"
            alt="Robotic Angel merging with a translucent purple Transformer truck beside a cute portal of fire"
            className="w-full h-full object-cover"
          />
        </div>

        <p className="font-mono-tech text-[11px] uppercase tracking-widest text-[#80f0ff]">
          Fair Dimension · Quantum Entanglement Cost
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-[#ffd54f]">
          &ldquo;You Are Free Energy!&rdquo;
        </h2>
        <p className="mt-2.5 text-sm text-[#e7e2f8] leading-relaxed">
          Free energy always comes at a cost — Astrid sheds her witch cloak, ascends as a shimmering{' '}
          <strong className="text-[#80f0ff]">Robotic Angel</strong>, and merges directly with a
          mechanical <strong className="text-[#ce93d8]">Translucent Purple Transformer</strong>!
        </p>
        <p className="mt-2 text-sm text-[#ffab91] leading-relaxed">
          Their fusion turns the Zero-Point Reactor into an adorable{' '}
          <strong>Cute Portal of Fire</strong> — like a kid-friendly sequel to{' '}
          <em>Event Horizon</em> — opening the road to Dimension 5!
        </p>

        <div className="mt-5">
          <button
            type="button"
            onClick={onContinue}
            className="px-6 py-2.5 rounded-xl bg-[#ff8a65] hover:bg-[#ffa080] text-[#141422] font-display text-base font-bold transition-colors cursor-pointer"
          >
            Enter the Cute Fire Portal!
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Playful Putt-Putt Goes to the Moon Easter egg animation overlay:
 * Rocket launches carrying the Spectrometer -> rainbow prism scan -> returns a Helium-3 barrel!
 */
export function MoonFlightOverlay({ onSkip }: { onSkip: () => void }) {
  return (
    <div className="fixed inset-0 z-40 overflow-hidden bg-[#060919]/92 flex flex-col items-center justify-between p-6">
      <div className="w-full flex items-center justify-between max-w-4xl">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-widest text-[#64ffda]">
            Lunar Shuttle Easter Egg
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#ffd54f]">
            Spectrometer Scan & Helium-3 Return
          </h2>
        </div>
        <button
          type="button"
          onClick={onSkip}
          className="px-3 py-1.5 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-xs font-semibold text-[#fff8eb] border border-[#8d6e32]/60 cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* Animated Flight Stage */}
      <div className="relative w-full max-w-3xl h-72 sm:h-80 rounded-2xl border border-[#80f0ff]/35 overflow-hidden bg-gradient-to-b from-[#070b22] via-[#131942] to-[#1e2d52]">
        {/* Distant stars */}
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'radial-gradient(2px 2px at 14% 22%, #fff, transparent), radial-gradient(2px 2px at 36% 18%, #80f0ff, transparent), radial-gradient(1.5px 1.5px at 62% 30%, #ffe082, transparent), radial-gradient(2px 2px at 22% 64%, #ce93d8, transparent), radial-gradient(1.5px 1.5px at 78% 72%, #fff, transparent)',
          }}
        />

        {/* Launchpad silhouette bottom-left */}
        <div className="absolute bottom-3 left-6 flex flex-col items-center">
          <div className="w-16 h-3 rounded-t-sm bg-[#ffab91]" />
          <div className="w-24 h-6 bg-[#3b302d] border-t-2 border-[#ffd54f]" />
          <span className="mt-1 font-mono-tech text-[10px] text-[#cfe1f2]">Launchpad</span>
        </div>

        {/* Moon top-right */}
        <div className="absolute top-6 right-8 flex flex-col items-center">
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-[#fff5dc] via-[#dfd6c0] to-[#9b9384] shadow-[0_0_40px_rgba(255,240,190,0.45)]">
            <div className="absolute top-5 left-5 w-5 h-5 rounded-full bg-[#b8b09c]/65" />
            <div className="absolute bottom-6 right-5 w-6 h-6 rounded-full bg-[#a8a08e]/60" />
            <div className="absolute top-11 right-8 w-3.5 h-3.5 rounded-full bg-[#b8b09c]/60" />
            {/* Prismatic spectrometer beam flashing on the Moon */}
            <div className="moon-scan-beam absolute -left-8 top-10 w-16 h-6 rounded-full bg-gradient-to-r from-[#64ffda] via-[#ffe082] to-[#d500f9] opacity-0 blur-[2px]" />
          </div>
          <span className="mt-1 font-mono-tech text-[10px] text-[#ffe082]">The Moon</span>
        </div>

        {/* Outbound Rocket carrying Telescoping Spectrometer */}
        <div className="moon-rocket-fly absolute bottom-12 left-12 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f5f8fc] text-[#111936] shadow-lg border border-[#64ffda]">
          <Rocket className="w-5 h-5 text-[#ff6e40]" />
          <span className="font-mono-tech text-[10px] font-bold">Spectrometer</span>
        </div>

        {/* Returning spinning Helium-3 Barrel tossed back toward HUD */}
        <div className="moon-barrel-return absolute top-14 right-20 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ffd54f] text-[#141c24] shadow-[0_0_24px_rgba(255,213,79,0.7)] border-2 border-[#fff8e1]">
          <FlaskConical className="w-4 h-4 text-[#d84315]" />
          <span className="font-mono-tech text-[11px] font-bold">³He Barrel</span>
        </div>

        {/* Trajectory Arc dashed line */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 760 320" aria-hidden="true">
          <path
            d="M 90 250 Q 320 40 620 92"
            fill="none"
            stroke="rgba(100,255,218,0.35)"
            strokeWidth="2.5"
            strokeDasharray="8 8"
          />
          <path
            d="M 620 92 Q 440 245 290 288"
            fill="none"
            stroke="rgba(255,213,79,0.42)"
            strokeWidth="2.5"
            strokeDasharray="8 8"
          />
        </svg>
      </div>

      <p className="text-sm text-[#d9ebf7] text-center max-w-xl">
        No need to fly to the Moon yourself—a quick prism scan does the trick, and the
        <strong className="text-[#ffe082]"> Helium-3 Barrel</strong> is flying right into your inventory!
      </p>
    </div>
  );
}

/**
 * Educational Abbreviated Wikipedia Popup triggered when clicking any HUD item.
 */
export function ItemWikiModal({
  itemId,
  owned,
  onClose,
}: {
  itemId: ItemId;
  owned: boolean;
  onClose: () => void;
}) {
  const item = ITEM_MAP[itemId];
  const entry = WIKI_ENTRIES[itemId];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={entry.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#0e223d] border-2 border-[#e0b86b]/75 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-[#8d6e32]/50 bg-[#0b1b30]">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#b9d4ee]">
                {owned ? 'In Inventory' : 'Field Archive'} · {item.name}
              </span>
            </div>
            <h2 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-[#ffd54f] leading-tight">
              {entry.title}
            </h2>
            <p className="text-xs text-[#80f0ff]">{entry.classification}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close encyclopedia entry"
            className="w-9 h-9 rounded-lg bg-[#1a3559] hover:bg-[#244675] flex items-center justify-center text-[#fff8eb] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-5 space-y-4">
          <div className="rounded-xl overflow-hidden border border-[#8d6e32]/40 bg-black">
            <img
              src={entry.image}
              alt={entry.imageAlt}
              className="w-full h-44 sm:h-52 object-cover"
            />
          </div>

          {entry.formula && (
            <div className="px-4 py-2.5 rounded-xl bg-[#132946] border border-[#64ffda]/45 font-mono-tech text-xs sm:text-sm text-[#64ffda] text-center">
              {entry.formula}
            </div>
          )}

          <p className="text-sm text-[#eaf3fb] leading-relaxed">{entry.summary}</p>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#ffd54f] mb-1.5 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              <span>Real-World Theory & Principles</span>
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#d4e4f4] list-disc pl-5 leading-relaxed">
              {entry.theoryPoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>

          <div className="p-3.5 rounded-xl bg-[#132946] border border-[#8d6e32]/35">
            <h4 className="font-mono-tech text-[11px] uppercase tracking-wider text-[#e0b86b] mb-1.5">
              References & Publishers
            </h4>
            <ul className="space-y-1 text-xs text-[#c7dcf0]">
              {entry.sources.map((src) => (
                <li key={src}>{src}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer External Wikipedia Link */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-[#8d6e32]/50 bg-[#0b1b30]">
          <a
            href={entry.wikiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4fc3f7] hover:bg-[#81d4fa] text-[#0c1b2e] text-xs sm:text-sm font-bold transition-colors"
          >
            <span>Read Full Article on Wikipedia</span>
            <ExternalLink className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#1a3559] hover:bg-[#244675] text-xs sm:text-sm font-semibold text-[#fff8eb] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

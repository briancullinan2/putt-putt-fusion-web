# CHANGES.md — Android & Web Sync Notes (Putt-Putt Fusion)

This web edition upgrades **Sparky's Fusion** (`https://github.com/briancullinan2/putt-putt-fusion`) from a 2D Canvas bundle (`app/src/main/assets/web/game.js`) to a **Three.js 2.5D/3D adventure** while keeping shared story data, patent catalog, branding palette, and WebView lifecycle hooks aligned so both repos can sync cleanly.

## 1. Repository Structure & Sync Strategy

The root web workspace uses standard Vite + React + TypeScript layout without disturbing existing configuration files:

- `src/game/types.ts` — Shared immutable types (`SceneId`, `ItemId`, `SpeakerId`, `DialogueEntry`, `GameSnapshot`).
- `src/game/data.ts` — Town map graph, core/bonus item definitions, and all **6 patent entries** carried over from the Android repo (`RU 2252335 C2`, `RU 14 612 U1`, `RU 66 433 U1`, `RU 2011 118 625 A`, `RU 2011113511 A`, `RU 91 744 U1`).
- `src/game/audio.ts` — Zero-asset Web Audio API synthesizer (honk, drive rumble, steam hiss, squeaky duck, laser, spring bounce, cryo hiss, pickup, install, celebration fanfare).
- `src/game/textures.ts` — Procedural `CanvasTexture` library (weathered concrete formwork + bump map, asphalt road, grass turf, industrial lab floor, hazard stripes, soft steam puff, contact shadow decal, Sparky's windshield eyes, cracked & repaired Regressive Reasoner plates, dynamic sign textures).
- `src/game/characters.ts` — Multi-part procedural Three.js models for **Sparky** (purple classic pickup truck with open bed, wooden side rails, tailgate, toolbox cargo, spinning wheels, headlight flash, squash bounce, and 3D spaghettification warp), **4 dimension morphs** (Dim 2 jumping **Puppy**, Dim 3 floating **Candle Wreath**, Dim 8 rolling **Meatball wrapped in string lights**, Dim 9 starry **Wizard** matching Astrid), **Dr. Marina Petrov**, animated **Witch Astrid** (reverse-teleport vortex entrance/exit), **Robotic Angel Astrid**, and the **Purple Translucent Transformer** truck.
- `src/game/scenes.ts`, `scenes_dim2.ts`, `scenes_dim3.ts`, `scenes_dim4.ts`, `scenes_dim5_6.ts`, `scenes_dim7.ts`, `scenes_dim8_9.ts`, `scenes_dim10.ts` — All **53 interconnected 3D scenes** spanning **Dimensions 1–10**: dedicated **Fairy Origami Tardigrade Lab** (`DIM4_LAB`), themed teleport skies (`ZPE_TELEPORT_OUT`), upgraded **Dim 6 Quantum Computer Cryostat + Helium-3 feed + Hominoid Foam Pods**, **Dimension 7 (Timeless Quantum Continuum)**, **Dimension 8 (Musical Gödel Path)** split across 3 straight-progression road segments with 2 + 3 + 2 side turn-offs, **Dimension 9 (`DIM9_THRESHOLD`)** with a glowing right-side pathway into **Dimension 10** (`DIM10_LAB`, `DIM10_CROSSROADS`, `DIM10_ORRERY_PLANETS`, `DIM10_DAEMON_COURT` with Vampires, Zombies, Robots & Computer Daemons, `DIM10_KERR_HORIZON` with Dyson Vacuum & Penrose maneuver, `DIM10_ORION_ARRAY` neutrino detector, and `DIM10_DIGITAL_EARTH` reborn with **200 trillion digital residents**).
- `src/game/engine.ts` — Three.js renderer controller (`GameEngine`), `isSoftwareGl` detection, `RoomEnvironment` IBL, smallest-edge adaptive mobile camera FOV (`46°–82°`), smooth touch/mouse pan + wheel/pinch zoom, pairwise HUD button separation around the narrator, **2.5D depth-drive choreography**, automatic per-dimension player morph syncing, silent auto-save, and persistent `highestDimension` (`localStorage` key `putt_putt_fusion_highest_dim_v1`) that survives New Game resets.
- `src/components/HudOverlays.tsx` & `src/components/ScienceModals.tsx` — Narrow centered narration dock with theoretical sprite thumbnails, Fullscreen Zen mode (double-tap / `Esc` / `F` restore), scene-projected directional arrows, Town Map booklet (displaying & unlocking up to the persisted highest dimension ever achieved across all **10 dimensions**), Patent Field Guide modals, illustrated mini-Wikipedia entries, Witch reverse-teleport modal, Robotic Angel / Transformer Merge modal, and `Dim10VictoryBanner`.

### Syncing Built Web Assets Back into Android

After running `npm run build`, copy the compiled bundle into the Android WebView asset folder:

```bash
rm -rf app/src/main/assets/web/*
cp -r dist/* app/src/main/assets/web/
```

`vite.config.ts` now sets `base: './'` so relative asset paths resolve cleanly under both Android `WebViewAssetLoader` and GitHub Pages subpaths.

### Hosting on GitHub Pages

Built static files are committed in both `dist/` (unignored in `.gitignore`) and `docs/` (with `.nojekyll`). To rebuild and update both folders:

```bash
npm run build:pages
```

In GitHub, open **Settings → Pages**, choose **Deploy from a branch**, and select **`main` / `/docs`**.

## 2. Required Android (`MainActivity.kt` & `AndroidManifest.xml`) Updates

1. **Enable Hardware Acceleration & WebGL2**:
   - Confirm `android:hardwareAccelerated="true"` is enabled on `<application>` / `MainActivity` in `app/src/main/AndroidManifest.xml`.
   - Ensure WebView renders with hardware layer acceleration (`setLayerType(View.LAYER_TYPE_HARDWARE, null)`).
2. **Update WebView Asset Routing (`shouldInterceptRequest`) for ES Modules**:
   - Vite builds emit `<script type="module">` bundles. Android `WebView` blocks ES module imports over raw `file://` URLs due to CORS restrictions.
   - Switch `MainActivity.kt` from `loadUrl("file:///android_asset/web/index.html")` to **`androidx.webkit.WebViewAssetLoader`**:
     ```kotlin
     val assetLoader = WebViewAssetLoader.Builder()
         .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(context))
         .build()
     ```
     Load `https://appassets.androidplatform.net/assets/web/index.html` and lock `shouldOverrideUrlLoading` to `appassets.androidplatform.net`.
3. **Preserve Existing Back-Button Contract**:
   - `src/App.tsx` still exposes `window.__sparkyHandleBack()` returning `true` when closing the Town Map modal, Patent Field Guide modal, or Victory banner. Keep the existing `BackHandler` evaluation in `MainActivity.kt`.
4. **Font Bundling (Offline Parity)**:
   - This web app loads `Fredoka`, `Nunito`, and `JetBrains Mono` from Google Fonts with clean system fallbacks. For strictly offline Android builds, re-attach the local `.ttf` files already checked into `app/src/main/res/font/` via `@font-face` in `src/index.css`.
5. **Safe-Area Insets & Touch Arrows**:
   - CSS media queries (`@media (hover: none), (pointer: coarse), (max-width: 767px)`) automatically keep directional arrow destination popups **always visible on mobile/touch** while showing them **on hover for desktop**.
   - Keep `WindowInsets.safeDrawing` padding on the Compose host `Box` so the top bar and collapsible bottom inventory dock clear notches and gesture bars.
6. **Enable `domStorageEnabled` (for Saved Progress)**:
   - This edition adds IndexedDB + `localStorage` auto-save (`src/game/storage.ts`). Enable `settings.domStorageEnabled = true` in `MainActivity.kt` so Android WebView preserves saves between launches.

## 3. Gameplay & Narrative Changes vs. Original Android Version

| Area | Original Android (`Sparky's Fusion`) | New Web / Three.js (`Putt-Putt Fusion`) |
| --- | --- | --- |
| Renderer | 2D HTML5 Canvas (`game.js`) | Three.js WebGL2 with `RoomEnvironment` IBL, ACES tone mapping, soft shadows (auto-guarded for software GL) |
| Opening Scene | `COURTYARD` (Sunbeam Courtyard) | `ZPE_EXTERIOR` (outside disabled **concrete tardigrade Zero-Point Energy Facility** with side steam vents) |
| Building Entry | Instant room switch | **2.5D perspective drive-in**: tapping the tardigrade opens its blast doors and drives Sparky deep into Z-space, shrinking naturally into the distance before switching to `ZPE_INTERIOR` |
| Core Story Quest | Collect 5 patent parts | Enter interior → meet **Dr. Marina Petrov** → learn the reactor failed due to a **cracked Regressive Reasoner** → find **Ceramic Plate** (Sunbeam Foundry) + **Electroflux** (Plasma Dome) → repair & pull Ignition Lever |
| Optional Content | Required 5 parts | `GARAGE` (**Impulse Coil**), `CRYO_DOCK` (**Cryo Loop**), and `WAVE_TRACK` (**Wave Stator**) remain playable bonus upgrades logged in the Patent Field Guide |
| Town Navigation | Left/Right carousel stepping | **Scene-embedded world-projected arrows** across varied road layouts: straight 1-way links (`DIM1_CAUSEWAY`, `DIM2_SPEEDWAY`), 90° T-junctions (`DIM3_T_ROAD`, `DIM5_T_ROAD`), Y-forks, exterior Tardigrade courtyards for every dimension, and Dimension 4's **5-way origami hub** with an animated **sparkly starlight path** back to `DIM4_EXTERIOR` |
| Narration UI | Fixed dialogue strip | Centered **Narration & Car Dialogue box** above the bottom HUD dock with multi-line conversation queue (`Next` button) |
| HUD Framing | Fixed top/bottom bars over 2D canvas | Full-viewport 3D canvas with road extending beneath HUD + **collapsible bottom inventory dock** (`H` shortcut / chevron toggle) |
| Zero-Point Lore & Jump | Single-dimension reactor repair | 1-to-1 swap with the next dimension over (they send energy, we send massive info to parse; net zero because the dimension 2 levels up foots the bill). Pulling the lever triggers a multi-stage Lichtenberg/Tesla teleport cinematic (`ZPE_TELEPORT_OUT`) ending in a SNAP flash leaving a depressed couch-like footprint and spidery scar in faded grass. |
| Act II (Dimension 2) | Not present | `src/game/scenes_dim2.ts` adds **New Bedrock** (`DIM2_INTERIOR`, `DIM2_EXTERIOR`, `DIM2_SPEEDWAY`, `DIM2_FORK`, `ARCHIVE_QUARRY`, `FUSION_LAUNCHPAD`, `CHRONO_OBSERVATORY`) — Jetsons × Flintstones retro-stone town styled with uploaded concept art (Nested Universe codec rings, mechanical pyramid Delta rocket + accretion ring, geodesic galaxy dome, neural eye orb, glowing ice memory cubes). |
| Save Persistence | None | `src/game/storage.ts` silently auto-saves at every scene, dialogue, popup, and puzzle step to **IndexedDB** with automatic **`localStorage`** fallback, paired with **Continue Adventure** on the title screen (no manual Save button cluttering the toolbar). |
| Universal Charge Locks & Mechanical Props | Pickups clickable immediately | Every pickup item across all dimensions now sits on an animated `createPickupPedestal` that stays amber-locked until its scene charging/oscillation/unknotting action completes. Doors use `createDetailedVaultDoor` (bulkhead wheels, hydraulic hinges, status bar) and levers use `createDetailedLever` (`OFF / PULL / ON` gauge, beacon lamp, knurled T-bar grip). |
| Knot Lobby (`CHRONO_OBSERVATORY`) | Dark dome | Rebuilt as a sunlit Corning-style **Glass Informatics Tree Lobby** using generated and uploaded atrium artwork. |
| Act III (Dimension 3: Arcane Quantum Spire) | Not present | `src/game/scenes_dim3.ts` adds `DIM3_INTERIOR`, `DIM3_EXTERIOR`, `DIM3_T_ROAD`, `DIM3_FORK`, `SPIDER_VATICAN` (Higgs Boson), `QUANTUM_TIMELAB` (Quantum Foam / Dark Energy), `STABILITY_ISLAND` (Mist of Coherence / Heavium-H₂O), and `REPTILIAN_MED` (deliver He-3 → 0 K third-eye slice → Adrenochrome). |
| Acts IV–V (Paper Fairy & Wetware Aeons) | Not present | `src/game/scenes_dim4.ts` adds `PAPER_HUB` (5-way crossroads + **Quantum Entanglement** Bell-pair orb + **Witch → Robotic Angel + Purple Translucent Transformer merge** opening the **Cute Fire Portal** + animated sparkly path down to `DIM4_EXTERIOR` outside the Tardigrade Lab), `CONTEXT_SIM_LAB`, `TITAN_ELECTRON_FORGE`, and `AEON_WETWARE_CORE`. |
| Acts VI–VII (Cute Event Horizon & Time Machine) | Not present | `src/game/scenes_dim5_6.ts` adds **Dimension 5** (`DIM5_LAB`, `DIM5_EXTERIOR`, `DIM5_T_ROAD`, `EVENT_HORIZON_SHIP`, `GREYS_OBSERVATORY`, `SPAGHETTI_VORTEX`) and **Dimension 6** (`DIM6_TIME_LAB`, `DIM6_EXTERIOR`, `DIM6_EPOCH_ROAD`, `VAMPIRE_CRYPT` 1680, `ANDROID_RAMEN_CITY` 3099, `ANTIKYTHERA_TEMPLE` 100 BCE), with a direct `Enter Vortex → Dim 6` arrow and animated spaghettification jump into `DIM6_TIME_LAB`. |
| Milestone Safety, Themed Teleport Exits & Roadside Corridors | Not present | Removed `"Play Again"` from intermediate milestone banners (`VictoryBanner`, `VictoryDim2Banner`, `VictoryFinaleBanner`) so only the true finale resets runs; matched `ZPE_TELEPORT_OUT` terrain, sky, scenery props, arcs, and crater scars to Dimensions 1, 2, or 3; enriched all 6 connecting roads (`DIM1_CAUSEWAY`, `DIM2_SPEEDWAY`, `DIM3_T_ROAD`, `DIM4_EXTERIOR`, `DIM5_T_ROAD`, `DIM6_EPOCH_ROAD`) with colorful multi-band ribbons, 16:9 panoramic backdrops, interactive roadside beings, and mini-puzzles. |
| Mobile Camera, Pan/Zoom & Fullscreen Zen | Fixed camera | Smallest-edge adaptive FOV (`46°–82°`), browser pinch-zoom lock (`touch-action: none`) paired with smooth 3D camera drag-pan + wheel/2-finger pinch zoom, relocated interior switches clear of `Go Outside`, pairwise HUD collision separation around the narrower narrator dock (`min(70vw, 500px)`), and a **Fullscreen** toggle with rapid double-tap restore. |

## 4. Verification Checklist for Android Update

- [ ] Add `androidx.webkit:webkit` dependency and configure `WebViewAssetLoader`.
- [ ] Run `npx vite build --base=./` and sync `dist/` into `app/src/main/assets/web/`.
- [ ] Enable `settings.domStorageEnabled = true` in `MainActivity.kt` for IndexedDB/`localStorage` saves.
- [ ] Verify WebGL2 renders the concrete tardigrade steam puffs at 60fps on device.
- [ ] Verify touch taps on the tardigrade trigger the 2.5D drive-in and enter `ZPE_INTERIOR`.
- [ ] Verify directional arrow popups remain visible on mobile without hover.
- [ ] Verify hardware Back button closes Map/Guide modals, Wiki modal, Witch popup, and all three Victory banners via `window.__sparkyHandleBack()`.
- [ ] Verify the multi-stage teleportation sequence (`Skip Sequence` + white flash) transitions cleanly into `DIM2_INTERIOR`, `DIM3_INTERIOR`, and `PAPER_HUB`.

import type { ItemId } from './types';

export interface WikiEntry {
  itemId: ItemId;
  title: string;
  classification: string;
  formula?: string;
  image: string;
  imageAlt: string;
  summary: string;
  theoryPoints: string[];
  sources: string[];
  wikiUrl: string;
  wikiLabel: string;
}

export const WIKI_ENTRIES: Record<ItemId, WikiEntry> = {
  CERAMIC_PLATE: {
    itemId: 'CERAMIC_PLATE',
    title: 'Technical Ceramics & Radiative Thermal Shields',
    classification: 'Materials Science · Silicon Carbide / Alumina (Al₂O₃ / SiC)',
    formula: 'j* = ε σ T⁴  (Stefan–Boltzmann Law)',
    image: './assets/aistudio/1797392308384_ef8cda42.jpg',
    imageAlt: 'Layered boundary shield diagram inspired by thermal/information containment',
    summary:
      'High-purity technical ceramics like sintered alumina and silicon carbide retain rigid mechanical strength above 1,500 °C while resisting plasma sputtering and thermal shock. Real fusion reactors (such as ITER) line inner blankets with refractory tiles to balance heat emission against structural stress.',
    theoryPoints: [
      'Matte dark surfaces exhibit higher emissivity (ε → 1) than polished reflectors, radiating and absorbing thermal energy far more efficiently.',
      'Differential radiant heating drives thermophoresis and radiometric torque (Crookes radiometer physics) when uneven heat meets low-pressure gas.',
      'Sintered grain boundaries prevent micro-cracks from propagating across high-gradient containment plates.',
    ],
    sources: [
      'W. D. Kingery et al., Introduction to Ceramics (Wiley)',
      'ITER Physics Basis, Nuclear Fusion (IOP Publishing)',
      'Stefan–Boltzmann Law — American Journal of Physics (AIP)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Technical_ceramic',
    wikiLabel: 'Technical ceramic — Wikipedia',
  },
  ELECTROFLUX: {
    itemId: 'ELECTROFLUX',
    title: 'Magnetohydrodynamic (MHD) Plasma & Dielectric Flux',
    classification: 'Plasma Physics · Lorentz Force & Ionized Fluids',
    formula: 'F = q (E + v × B)',
    image: './assets/aistudio/1797382109426_713c4663.jpg',
    imageAlt: 'High-voltage Tesla tower generating ionized plasma arcs and Lichtenberg discharges',
    summary:
      'When electric fields strip electrons from neutral gas inside a plasma chamber, the resulting ionized fluid couples strongly to magnetic fields. Magnetohydrodynamics (MHD) describes how moving conductive plasma generates electrical currents—or experiences thrust—without moving turbines.',
    theoryPoints: [
      'Lichtenberg figures trace branching dielectric breakdown paths whenever electric field strength exceeds a material’s breakdown voltage (~3 MV/m in air).',
      'He-Ne lasers (632.8 nm) and electrostatic generators (like Van de Graaff domes) help seed ionization and high-potential discharge.',
      'Net energy conservation strictly obeys the First Law of Thermodynamics: any open-looking energy gain requires an external reservoir or boundary exchange.',
    ],
    sources: [
      'H. Alfvén, Cosmical Electrodynamics (Oxford University Press)',
      'F. F. Chen, Introduction to Plasma Physics and Controlled Fusion (Springer)',
      'Physical Review Letters (American Physical Society)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Magnetohydrodynamics',
    wikiLabel: 'Magnetohydrodynamics — Wikipedia',
  },
  IMPULSE_COIL: {
    itemId: 'IMPULSE_COIL',
    title: 'Solenoid Electromagnets & Harmonic Oscillators',
    classification: 'Classical Mechanics & Electromagnetism · RL Circuits',
    formula: 'F = −k x  |  V = L (dI/dt)',
    image: './assets/aistudio/1797307725337_e49dc171.jpg',
    imageAlt: 'Energy coils and neural chamber conduits',
    summary:
      'Pulsed electromagnets store energy inside a magnetic field (U = ½ L I²) and convert it into brief linear impulses against restoring springs. Engineers use damped spring-mass oscillators to tune actuators, acoustic transducers, and vibration isolators.',
    theoryPoints: [
      'Hooke’s Law (F = −kx) stores mechanical energy during compression and returns it during elastic rebound.',
      'Switching current rapidly induces back-EMF (Faraday’s Law of Induction), shaping pulse rise and decay times.',
      'Over a full closed cycle without external work, net momentum of an isolated system remains strictly conserved (Newton’s Third Law).',
    ],
    sources: [
      'D. J. Griffiths, Introduction to Electrodynamics (Cambridge University Press)',
      'H. Goldstein, Classical Mechanics (Pearson)',
      'Rospatent Utility Model Archive (RU 66 433 U1)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Solenoid',
    wikiLabel: 'Solenoid — Wikipedia',
  },
  CRYO_STABILIZER: {
    itemId: 'CRYO_STABILIZER',
    title: 'Cryogenics, Liquid Nitrogen & Superfluid Loops',
    classification: 'Low-Temperature Physics · Thermal Management',
    formula: 'T(LN₂) = 77.36 K (−195.79 °C)',
    image: './assets/aistudio/1797307725337_e49dc171.jpg',
    imageAlt: 'Frosty blue cryogenic memory cubes in an industrial sci-fi vault',
    summary:
      'Cryogenic loops circulate sub-zero fluids such as liquid nitrogen (77 K) or liquid helium (4.2 K) to cool superconducting magnets, infrared optics, and quantum sensors. Reducing thermal noise stabilizes delicate electrical resistance and phase coherence.',
    theoryPoints: [
      'Closed-loop thermosiphons circulate fluid via density differences driven by gravity and localized heating.',
      'Below 2.17 K, helium-4 transitions into a superfluid exhibiting zero viscosity and dramatic fountain/film-creep effects.',
      'Cryogenic cooling suppresses Johnson–Nyquist thermal noise inside sensitive measurement electronics.',
    ],
    sources: [
      'J. G. Weisend II, Handbook of Cryogenic Engineering (CRC Press)',
      'Nature Physics (Springer Nature)',
      'NIST Cryogenic Materials Database',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Cryogenics',
    wikiLabel: 'Cryogenics — Wikipedia',
  },
  WAVE_STATOR: {
    itemId: 'WAVE_STATOR',
    title: 'Traveling-Wave Ultrasonic & Piezoelectric Motors',
    classification: 'Acoustics & Kinematics · Surface Wave Propulsion',
    formula: 'v_wave = f · λ',
    image: './assets/aistudio/1796492711598_050b1fd8.jpg',
    imageAlt: 'Flowing concentric harmonic wave ribbons wrapping around a propulsion core',
    summary:
      'Real traveling-wave motors deform a ringed elastic stator using phased actuators so microscopic elliptical surface ripples sweep around the track. A rotor pressed against the crests turns smoothly via friction with high torque at low speed and zero magnetic interference.',
    theoryPoints: [
      'Two standing waves offset by 90° in both space and time superpose to create a continuous traveling wave.',
      'Points on the vibrating surface trace retrograde ellipses, pushing contacting rollers opposite the wave propagation direction.',
      'Widely used in DSLR camera autofocus rings, MRI-compatible robotics, and precision spacecraft actuators.',
    ],
    sources: [
      'S. Ueha & Y. Tomikawa, Ultrasonic Motors: Theory and Applications (Oxford University Press)',
      'IEEE Transactions on Ultrasonics, Ferroelectrics, and Frequency Control',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Ultrasonic_motor',
    wikiLabel: 'Ultrasonic motor — Wikipedia',
  },
  CERAMIC_STORAGE: {
    itemId: 'CERAMIC_STORAGE',
    title: 'Dielectric Energy & Archival Ceramic Storage',
    classification: 'Condensed Matter & Information Storage',
    formula: 'C = ε₀ ε_r (A / d)',
    image: './assets/aistudio/1797392308384_ef8cda42.jpg',
    imageAlt: 'Nested cosmological boundary codec storing structured archival data',
    summary:
      'Ceramic capacitors and vitrified quartz memory archives exploit ultra-stable dielectric lattices that endure radiation, extreme temperature swings, and millennia without degradation. High-permittivity ceramics (such as barium titanate) pack enormous electric charge per unit volume.',
    theoryPoints: [
      'Relative permittivity (ε_r) scales capacitance directly by storing energy in aligned electric dipoles inside the crystal.',
      '5D optical glass/ceramic storage writes femtosecond nanostructures readable for billions of years at room temperature.',
      'Information storage carries a minimum thermodynamic heat cost governed by Landauer’s Principle: E ≥ k_B T ln(2) per erased bit.',
    ],
    sources: [
      'R. Landauer, IBM Journal of Research and Development (1961)',
      'J. Zhang et al., Physical Review Letters (Optical Data Storage)',
      'Elsevier Journal of the European Ceramic Society',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Landauer%27s_principle',
    wikiLabel: "Landauer's principle — Wikipedia",
  },
  PLASMA_CELL: {
    itemId: 'PLASMA_CELL',
    title: 'Confinement Plasma & Fusion Fuel Cells',
    classification: 'Nuclear Fusion · Lawson Criterion',
    formula: 'n T τ_E > 3 × 10²¹ m⁻³·keV·s  (D-T)',
    image: './assets/aistudio/1797382109426_713c4663.jpg',
    imageAlt: 'Contained electric plasma discharge glowing inside a field dome',
    summary:
      'Sustained nuclear fusion requires holding ultra-hot ionized gas (plasma) at tens of millions of Kelvin long enough for nuclei to overcome electrostatic repulsion and fuse. Magnetic tokamaks, stellarators, and inertial lasers compete to satisfy the Lawson criterion.',
    theoryPoints: [
      'The triple product n·T·τ_E combines particle density (n), temperature (T), and energy confinement time (τ_E).',
      'Plasma instabilities (kink, ballooning, edge-localized modes) require active feedback coils and precision diagnostics.',
      'Clean vacuum refueling prevents impurity cooling from quenching the plasma core.',
    ],
    sources: [
      'J. Wesson, Tokamaks (Oxford University Press)',
      'J. D. Lawson, Proceedings of the Physical Society B (1957)',
      'IAEA Nuclear Fusion Journal',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Lawson_criterion',
    wikiLabel: 'Lawson criterion — Wikipedia',
  },
  ARROW_OF_TIME: {
    itemId: 'ARROW_OF_TIME',
    title: 'The Arrow of Time, Entropy & Closed Timelike Curves',
    classification: 'Thermodynamics & General Relativity',
    formula: 'ΔS ≥ 0  |  S = k_B ln(Ω)',
    image: './assets/aistudio/1797435672050_7c371a56.jpg',
    imageAlt: 'Crystalline wormhole tunnel illustrating branching causal pathways',
    summary:
      'Coined by astrophysicist Arthur Eddington in 1927, the "arrow of time" asks why physics equations run identically forward and backward while everyday reality flows strictly from low entropy (ordered past) to high entropy (disordered future). General Relativity even admits theoretical wormhole topologies (Einstein–Rosen bridges) whose stability requires exotic matter.',
    theoryPoints: [
      'Boltzmann’s entropy equation links irreversibility to the overwhelming number of disordered microstates (Ω).',
      'Traversable wormholes (Morris & Thorne, 1988) require negative energy density to prevent gravitational pinch-off.',
      'Quantum entanglement and ER=EPR conjectures explore deep ties between spacetime geometry and information.',
    ],
    sources: [
      'A. S. Eddington, The Nature of the Physical World (Cambridge University Press, 1928)',
      'M. S. Morris & K. S. Thorne, American Journal of Physics (1988)',
      'S. Carroll, From Eternity to Here (Dutton / Penguin)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Arrow_of_time',
    wikiLabel: 'Arrow of time — Wikipedia',
  },
  SPECTROMETER: {
    itemId: 'SPECTROMETER',
    title: 'Astronomical Telescoping Spectrometers',
    classification: 'Optics & Astrophysics · Atomic Spectroscopy',
    formula: 'n λ = d sin(θ)  (Diffraction Grating)',
    image: './assets/aistudio/watermarked_img_57085487759997141-12f856e9dd237e4d_c3c9661b.jpg',
    imageAlt: 'Laser-assisted prismatic spectrometer decomposing light into rainbow bands',
    summary:
      'A telescoping spectrometer couples a telescope’s light-collecting optics with a prism or diffraction grating to split starlight and planetary reflections into distinct spectral lines. Every element absorbs and emits a unique wavelength fingerprint—letting astronomers assay lunar regolith, exoplanet skies, and distant stars without landing.',
    theoryPoints: [
      'Helium itself was first discovered in 1868 as a bright yellow spectral line (587.5 nm) in sunlight before being isolated on Earth.',
      'Absorption troughs (Fraunhofer lines) reveal both elemental composition and Doppler redshift/blueshift velocities.',
      'Spaceborne spectrometers such as Chandrayaan-1 M³ and LRO Diviner mapped volatiles across the lunar surface.',
    ],
    sources: [
      'J. B. Hearnshaw, Astronomical Spectrographs and Their History (Cambridge University Press)',
      'NASA Technical Reports Server (Lunar Reconnaissance Orbiter)',
      'Journal of the Optical Society of America (Optica)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Spectrometer',
    wikiLabel: 'Spectrometer — Wikipedia',
  },
  HELIUM_3: {
    itemId: 'HELIUM_3',
    title: 'Helium-3 (³He) & Aneutronic Lunar Fusion',
    classification: 'Nuclear Physics & Planetary Geology · Stable Isotope',
    formula: '²H + ³He → ⁴He (3.6 MeV) + p (14.7 MeV)',
    image: './assets/aistudio/1796492711598_050b1fd8.jpg',
    imageAlt: 'Heavy-lift rocket ascending past a ringed singularity for lunar isotope return',
    summary:
      'Helium-3 is a light, non-radioactive isotope of helium with two protons and one neutron. Rare on Earth (shielded by our magnetosphere and atmosphere), it has been implanted by billions of years of solar wind into the top meters of airless lunar regolith—making it a classic candidate for low-neutron fusion research and dilution refrigeration.',
    theoryPoints: [
      'Deuterium–Helium-3 fusion produces charged protons rather than fast neutrons, reducing reactor wall activation.',
      'Because ³He carries two protons, igniting D-³He plasma demands far higher temperatures than D-T fusion.',
      'Today, real-world ³He is prized mainly for neutron detectors and ultra-cold dilution refrigerators below 10 mK.',
    ],
    sources: [
      'L. J. Wittenberg et al., Fusion Technology (American Nuclear Society, 1986)',
      'H. H. Schmitt, Return to the Moon (Springer)',
      'Nature Astronomy (Springer Nature)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Helium-3',
    wikiLabel: 'Helium-3 — Wikipedia',
  },
  HIGGS_BOSON: {
    itemId: 'HIGGS_BOSON',
    title: 'The Higgs Boson & Spontaneous Symmetry Breaking',
    classification: 'Particle Physics · Standard Model Scalar Boson',
    formula: 'm_H ≈ 125.1 GeV/c²  |  V(φ) = μ²φ†φ + λ(φ†φ)²',
    image: './assets/aistudio/1797203143533_fc59340c.jpg',
    imageAlt: 'Geodesic cosmic dome paired with luminous particle-field symmetry diagrams',
    summary:
      'The Higgs boson is the quantum excitation of the Higgs field—an energy field permeating all of space. Through spontaneous symmetry breaking (the Brout–Englert–Higgs mechanism), elementary particles such as W and Z bosons, quarks, and charged leptons acquire inertial mass by interacting with it.',
    theoryPoints: [
      'Discovered in 2012 by both the ATLAS and CMS collaborations at CERN’s Large Hadron Collider (LHC) with a statistical significance above 5σ.',
      'Unlike force carriers (spin-1) or matter fermions (spin-1/2), the Higgs is the only known fundamental spin-0 scalar particle.',
      'Its "Mexican-hat" potential means the vacuum state itself carries a nonzero expectation value (v ≈ 246 GeV).',
    ],
    sources: [
      'ATLAS Collaboration, Physics Letters B 716 (Elsevier, 2012)',
      'CMS Collaboration, Physics Letters B 716 (Elsevier, 2012)',
      'P. W. Higgs, Physical Review Letters 13 (APS, 1964)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Higgs_boson',
    wikiLabel: 'Higgs boson — Wikipedia',
  },
  DARK_ENERGY: {
    itemId: 'DARK_ENERGY',
    title: 'Dark Energy, Cosmological Constant & Quantum Foam',
    classification: 'Cosmology & Quantum Field Theory · ΛCDM Model',
    formula: 'G_μν + Λ g_μν = (8πG / c⁴) T_μν',
    image: './assets/aistudio/watermarked_img_17725590384759030-9c0ace82106c705e_5ff5b40c.jpg',
    imageAlt: 'Laser-aligned servers framing a holographic shield above turbulent quantum foam',
    summary:
      'Astronomical observations of distant Type Ia supernovae in 1998 revealed that the universe’s expansion is accelerating rather than slowing down. Roughly 68% of the cosmic energy budget is attributed to "dark energy," commonly modeled as Einstein’s cosmological constant Λ—closely related to open puzzles around vacuum fluctuations ("quantum foam") coined by John Archibald Wheeler.',
    theoryPoints: [
      'Quantum foam describes hypothetical spacetime turbulence at the Planck scale (ℓ_P ≈ 1.616 × 10⁻³⁵ m) driven by Heisenberg uncertainty.',
      'The naive QFT estimate for vacuum energy exceeds the observed cosmological constant by roughly 10¹²⁰—the famous Cosmological Constant Problem.',
      'Dark energy enters General Relativity as negative pressure (equation of state w ≈ −1), pushing distant galaxies apart.',
    ],
    sources: [
      'A. G. Riess et al., The Astronomical Journal 116 (IOP / AAS, 1998)',
      'S. Perlmutter et al., The Astrophysical Journal 517 (IOP / AAS, 1999)',
      'S. Weinberg, Reviews of Modern Physics 61 (APS, 1989)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Dark_energy',
    wikiLabel: 'Dark energy — Wikipedia',
  },
  HEAVIUM_H2O: {
    itemId: 'HEAVIUM_H2O',
    title: 'Island of Stability & Supercritical Water',
    classification: 'Nuclear Chemistry & Physical Chemistry',
    formula: 'Z = 114, 120, 126 · N = 184  |  T_c = 647.1 K, P_c = 22.06 MPa',
    image: './assets/aistudio/watermarked_img_17725590384759030-9c0ace82106c705e_5ff5b40c.jpg',
    imageAlt: 'High-energy containment shield rising above glowing vapor and dense fluid waves',
    summary:
      'Nuclear shell theory predicts an "island of stability" among superheavy elements where closed "magic numbers" of protons and neutrons (such as N = 184) dramatically slow radioactive decay. Meanwhile, supercritical (superheated pressurized) water blurs the boundary between liquid and gas, acting as a potent industrial reactor coolant and chemical solvent.',
    theoryPoints: [
      'Synthesizing elements like Flerovium (Z = 114) and Oganesson (Z = 118) relies on heavy-ion accelerators slamming calcium-48 beams into actinide targets.',
      'Above its critical point (374 °C and 22.06 MPa), water loses surface tension and dissolves both nonpolar organics and ions.',
      'In real nuclear engineering, Supercritical Water Reactors (SCWRs) aim for higher thermal efficiency than conventional pressurized water reactors.',
    ],
    sources: [
      'Yu. Ts. Oganessian & V. K. Utyonkov, Reports on Progress in Physics (IOP, 2015)',
      'IAPWS Industrial Formulation 1997 (Supercritical Water Properties)',
      'G. T. Seaborg, Annual Review of Nuclear Science',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Island_of_stability',
    wikiLabel: 'Island of stability — Wikipedia',
  },
  ADRENOCHROME: {
    itemId: 'ADRENOCHROME',
    title: 'Adrenochrome (Oxidized Epinephrine)',
    classification: 'Biochemistry · Indole-Quinone Oxidation Product',
    formula: 'C₉H₉NO₃  (from C₉H₁₃NO₃ + [O])',
    image: './assets/aistudio/1797307725337_e49dc171.jpg',
    imageAlt: 'Cryogenic laboratory vault with glowing blue ice memory cubes and optical chamber',
    summary:
      'In real-world chemistry, adrenochrome is simply a reddish-violet pigment formed when the common hormone adrenaline (epinephrine) oxidizes upon exposure to air or mild oxidizers. First characterized in the 1930s, it is a well-documented small molecule studied in standard redox biochemistry and pharmacology—nothing supernatural outside playful sci-fi fiction.',
    theoryPoints: [
      'Epinephrine (adrenaline) drives the vertebrate fight-or-flight response, increasing heart rate, airflow, and alertness.',
      'Oxidation turns the colorless catecholamine ring into a cyclized indole-5,6-quinone chromophore (adrenochrome).',
      'Scientific studies investigate its redox behavior alongside melanin and neuromelanin pathways in cellular metabolism.',
    ],
    sources: [
      'R. A. Heacock, Chemical Reviews 59 (American Chemical Society, 1959)',
      'PubChem Compound Summary: Adrenochrome (CID 5898, NCBI / NIH)',
      'D. L. Nelson & M. M. Cox, Lehninger Principles of Biochemistry (Macmillan)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Adrenochrome',
    wikiLabel: 'Adrenochrome — Wikipedia',
  },
  SMART_DUST_EYE: {
    itemId: 'SMART_DUST_EYE',
    title: 'Smart Dust (MEMS Motes) & Optical Data Storage',
    classification: 'Microelectronics & Photonics · Distributed Sensing',
    formula: 'λ_res ≈ 2 n d  (Optical Cavity / MEMS Resonance)',
    image: './assets/aistudio/Gemini_Generated_Image_le4qc5le4q-bad8e970f6f01e31_164e5fb5.jpg',
    imageAlt: 'Geodesic glass control bridge surrounding a spherical optical data matrix',
    summary:
      '"Smart dust" refers to millimeter- and sub-millimeter-scale wireless microelectromechanical (MEMS) sensor nodes capable of sensing light, temperature, or vibration and relaying packets via tiny optical reflectors or radio links. Paired with ultra-dense optical/crystalline storage, distributed motes power real-world environmental monitoring and volumetric 3D scene reconstruction.',
    theoryPoints: [
      'Originated by Kristofer Pister’s DARPA-funded UC Berkeley research program in the late 1990s.',
      'Corner-cube retroreflectors allow millimeter dust motes to modulate sunlight or laser beams using microwatts of power.',
      'Modern event-based cameras and LiDAR point clouds reconstruct real 3D environments from sparse interrupt-driven pixel changes.',
    ],
    sources: [
      'B. Warneke et al., Smart Dust: Communicating with a Cubic-Millimeter Computer (IEEE Computer, 2001)',
      'J. Kahn et al., Next Century Challenges: Mobile Networking for Smart Dust (ACM MobiCom, 1999)',
      'Nature Photonics (Springer Nature)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Smartdust',
    wikiLabel: 'Smartdust — Wikipedia',
  },
  SECOND_ELECTRON: {
    itemId: 'SECOND_ELECTRON',
    title: 'One-Electron Universe & Harmonic Fourier Series',
    classification: 'Theoretical Physics & Mathematical Analysis',
    formula: 'f(x) = a₀/2 + Σ [aₙ cos(nx) + bₙ sin(nx)]',
    image: './assets/aistudio/watermarked_img_18233112898421303-13a9a61f3287796b_403be876.jpg',
    imageAlt: 'Geometric vector-field plane populated with folded origami polyhedra',
    summary:
      'In a famous 1940 phone call, physicist John Archibald Wheeler suggested to Richard Feynman that every electron in the universe might be the exact same particle zig-zagging forward and backward through time (appearing as a positron when moving backward). Meanwhile, Fourier series (Joseph Fourier, 1807) decompose any periodic waveform—from acoustic chords to quantum wavefunctions—into harmonic sine and cosine sums.',
    theoryPoints: [
      'Feynman later adopted the mathematical insight that antiparticles behave like particles traveling backward in time in Feynman diagrams.',
      'The one-electron hypothesis was never confirmed because the observable universe contains far more electrons than positrons.',
      'Fourier analysis underpins modern spectroscopy, MRI imaging, radio communications, and the Heisenberg uncertainty relation.',
    ],
    sources: [
      'R. P. Feynman, Nobel Lecture: The Development of the Space-Time View of Quantum Electrodynamics (1965)',
      'J. Fourier, Théorie analytique de la chaleur (1822)',
      'E. M. Stein & R. Shakarchi, Fourier Analysis (Princeton University Press)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/One-electron_universe',
    wikiLabel: 'One-electron universe — Wikipedia',
  },
  AEON_BTREE: {
    itemId: 'AEON_BTREE',
    title: 'B-Trees & Biological / Wetware Information Systems',
    classification: 'Computer Science & Biocomputing · Balanced Data Structures',
    formula: 'T(search / insert) = O(log_t n)  (Minimum Degree t)',
    image: './assets/aistudio/informatics_glass_lobby.jpg',
    imageAlt: 'Sunlit glass atrium lobby framing a monumental crystal Informatics Tree',
    summary:
      'Invented by Rudolf Bayer and Edward McCreight at Boeing Research Labs in 1972, the B-tree is a self-balancing multi-way search tree that keeps keys sorted across wide branching nodes so lookups, insertions, and deletions stay strictly logarithmic even across billions of records. Combined with emerging biological computing ("wetware" and DNA storage), tree-like hierarchical indexing illustrates how vast memories remain rapidly searchable.',
    theoryPoints: [
      'B-trees and B+ trees power nearly every modern relational database (PostgreSQL, SQLite, InnoDB) and filesystem (ext4, NTFS, APFS).',
      'Wide branching minimizes expensive disk reads—just as synaptic branching compresses sensory memory in cortical circuits.',
      'Real DNA data storage encodes digital bits into A/T/C/G nucleotide strands with theoretical densities exceeding 200 petabytes per gram.',
    ],
    sources: [
      'R. Bayer & E. McCreight, Organization and Maintenance of Large Ordered Indexes (Acta Informatica, Springer, 1972)',
      'T. H. Cormen et al., Introduction to Algorithms (MIT Press)',
      'G. M. Church et al., Next-Generation Digital Information Storage in DNA (Science, AAAS, 2012)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/B-tree',
    wikiLabel: 'B-tree — Wikipedia',
  },
  QUANTUM_ENTANGLEMENT: {
    itemId: 'QUANTUM_ENTANGLEMENT',
    title: 'Quantum Entanglement & Bell’s Theorem',
    classification: 'Quantum Information Science · Nonlocal Correlations',
    formula: '|Φ⁺⟩ = (|00⟩ + |11⟩) / √2  |  S ≤ 2√2 (Tsirelson Bound)',
    image: './assets/aistudio/angel_transformer_portal.jpg',
    imageAlt: 'Translucent robotic angel merging with purple transformer beside a glowing fire portal',
    summary:
      'Quantum entanglement occurs when two or more particles share an inseparable joint wavefunction—measuring the spin or polarization of one immediately predicts its partner’s outcome regardless of distance. John Stewart Bell proved in 1964 that no local hidden-variable theory can reproduce these statistical correlations, verified in loophole-free experiments honored by the 2022 Nobel Prize in Physics.',
    theoryPoints: [
      'Entanglement cannot transmit faster-than-light messages alone (the No-Communication Theorem) because each local measurement looks random until compared classically.',
      'Powers quantum key distribution (BB84 / E91), quantum teleportation protocols, and fault-tolerant quantum error correction.',
      'In black hole thermodynamics and holographic gravity (ER=EPR), entanglement entropy weaves together emergent geometry.',
    ],
    sources: [
      'J. S. Bell, On the Einstein Podolsky Rosen Paradox (Physics Physique Физика, 1964)',
      'A. Aspect, P. Grangier & G. Roger, Physical Review Letters 49 (APS, 1982)',
      'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (Cambridge University Press)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Quantum_entanglement',
    wikiLabel: 'Quantum entanglement — Wikipedia',
  },
  DARK_ENERGY_REFILL: {
    itemId: 'DARK_ENERGY_REFILL',
    title: 'Event Horizons, Black Holes & Hawking Radiation',
    classification: 'General Relativity & Quantum Gravity · Horizon Physics',
    formula: 'r_s = 2GM / c²  |  T_H = ℏc³ / (8πGM k_B)',
    image: './assets/aistudio/angel_transformer_portal.jpg',
    imageAlt: 'Cozy sci-fi fire portal and gravity drive distortion',
    summary:
      'An event horizon is the causal boundary around a compact mass where the escape velocity equals the speed of light—given by Karl Schwarzschild’s exact 1916 solution to Einstein’s field equations. While classical relativity forbids anything from escaping inside, Stephen Hawking showed in 1974 that quantum fields near the horizon emit faint blackbody radiation proportional to surface gravity.',
    theoryPoints: [
      'Crossing a large black hole’s event horizon is locally unremarkable at first, though tidal gravity grows rapidly closer to the center.',
      'Tidal acceleration gradient Δg ≈ (2GM / r³) Δr stretches objects radially and compresses them laterally—known playfully as "spaghettification."',
      'Event Horizon Telescope interferometry imaged the glowing photon ring around M87* and Sagittarius A* at micro-arcsecond resolution.',
    ],
    sources: [
      'K. Schwarzschild, Sitzungsberichte der Königlich Preußischen Akademie der Wissenschaften (1916)',
      'S. W. Hawking, Nature 248 (1974) / Communications in Mathematical Physics 43 (1975)',
      'Event Horizon Telescope Collaboration, Astrophysical Journal Letters (AAS / IOP, 2019)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Event_horizon',
    wikiLabel: 'Event horizon — Wikipedia',
  },
  QUANTUM_FOAM_CORE: {
    itemId: 'QUANTUM_FOAM_CORE',
    title: 'Quantum Foam & Planck-Scale Spacetime Topology',
    classification: 'Quantum Gravity · Wheeler Geometrodynamics',
    formula: 'ℓ_P = √(ℏG / c³) ≈ 1.616 × 10⁻³⁵ m',
    image: './assets/aistudio/witch_entrance_vortex.jpg',
    imageAlt: 'Swirling vortex of quantized spacetime foam and harmonic fields',
    summary:
      'Coined by physicist John Archibald Wheeler in 1955, "quantum foam" (spacetime foam) models how Heisenberg energy-time fluctuations might agitate the metric of spacetime itself at scales around the Planck length (10⁻³⁵ m). At macroscopic scales spacetime looks perfectly smooth, much like an ocean observed from high altitude.',
    theoryPoints: [
      'Planck time (t_P ≈ 5.39 × 10⁻⁴⁴ s) and Planck energy (~1.22 × 10¹⁹ GeV) mark the scale where quantum mechanics and gravity must merge.',
      'Gamma-ray burst dispersion telescopes (Fermi / H.E.S.S.) actively test whether light speed varies minutely across foam fluctuations.',
      'Candidate theories such as Loop Quantum Gravity quantize areas and volumes into discrete spin networks.',
    ],
    sources: [
      'J. A. Wheeler, Geons (Physical Review 97, APS, 1955)',
      'S. Hossenfelder, Living Reviews in Relativity (Springer)',
      'C. Rovelli, Quantum Gravity (Cambridge University Press)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Quantum_foam',
    wikiLabel: 'Quantum foam — Wikipedia',
  },
  CROW_BONES: {
    itemId: 'CROW_BONES',
    title: 'Avian Osteology, Radiocarbon Dating & Acoustic Resonance',
    classification: 'Evolutionary Biology & Archaeological Chronometry',
    formula: 'N(t) = N₀ e^(−λt)  (t₁/₂ = 5,730 ± 40 yr for ¹⁴C)',
    image: './assets/aistudio/1797392308384_ef8cda42.jpg',
    imageAlt: 'Layered chronological shells preserving structural resonance data',
    summary:
      'Bird bones (such as corvid bones of crows and ravens) are famously pneumatic—hollowed and braced internally with lightweight bony struts (trabeculae) to pair high bending stiffness with minimal weight. In archaeology and historical timekeeping, preserved bone collagen enables radiocarbon (¹⁴C) chronometry back roughly 50,000 years, while hollow bone flutes rank among the oldest known musical instruments.',
    theoryPoints: [
      'Hollow pneumatic shafts yield high stiffness-to-mass ratio because outer wall radius dominates second moment of area (I ∝ r⁴ − r_i⁴).',
      'Accelerator mass spectrometry (AMS) measures residual ¹⁴C/¹²C ratios in milligram bone samples to pinpoint historical epochs.',
      'Corvids (Corvus) demonstrate causal tool use, episodic-like memory, and analogical reasoning rivaling great apes.',
    ],
    sources: [
      'E. R. Dumont, Proceedings of the Royal Society B (Bone Density and Strength in Birds, 2010)',
      'W. F. Libby, Radiocarbon Dating (Nobel Lecture / University of Chicago Press, 1960)',
      'N. J. Emery & N. S. Clayton, Science 306 (AAAS, 2004)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Radiocarbon_dating',
    wikiLabel: 'Radiocarbon dating — Wikipedia',
  },
  QUANTUM_NOODLE: {
    itemId: 'QUANTUM_NOODLE',
    title: 'Topological Polymers, Knot Invariants & Viscoelasticity',
    classification: 'Soft Condensed Matter & Polymer Physics',
    formula: 'R_g ~ b N^ν  (Flory Exponent ν ≈ 0.588 in 3D)',
    image: './assets/aistudio/1796492711598_050b1fd8.jpg',
    imageAlt: 'Translucent flowing polymer helices curving through a neon spaceport',
    summary:
      'Long-chain polymers—including biopolymers like glutenin/gliadin proteins in real wheat noodles as well as synthetic liquid-crystal elastomers—derive their elasticity from entropic coiling and topological entanglements. Physicists model braided polymer strands using knot theory (Reidemeister moves and Jones polynomials) and tube-reptation mechanics.',
    theoryPoints: [
      'Pierre-Gilles de Gennes won the 1991 Nobel Prize in Physics for reptation theory describing how entangled strands slither like noodles.',
      'Topological knots along a DNA or polymer loop act as mechanical dampers and stress-distributing springs.',
      'In condensed matter, superconducting "cosmic noodles" and nuclear "pasta phases" appear inside neutron-star crusts.',
    ],
    sources: [
      'P.-G. de Gennes, Scaling Concepts in Polymer Physics (Cornell University Press, 1979)',
      'M. Doi & S. F. Edwards, The Theory of Polymer Dynamics (Oxford University Press)',
      'S. E. Whitelam, Soft Matter / Physical Review Letters (APS)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Reptation',
    wikiLabel: 'Reptation — Wikipedia',
  },
  ANTIKYTHERA: {
    itemId: 'ANTIKYTHERA',
    title: 'The Antikythera Mechanism (Ancient Analog Computer)',
    classification: 'History of Science & Horological Mechanics · ~100 BCE',
    formula: '254 / 19 = (19 + 235) / 19  (Metonic & Saros Gear Ratios)',
    image: './assets/aistudio/1797203143533_fc59340c.jpg',
    imageAlt: 'Ancient bronze astronomical dial paired with cosmic planetary geometry',
    summary:
      'Recovered in 1901 from a Roman-era shipwreck off the Greek island of Antikythera, the Antikythera mechanism is the oldest known complex analog computer (~200–87 BCE). Using at least 30 interlocking hand-cut bronze involute/triangular-tooth gears—including a pin-and-slot epicyclic differential—it tracked solar and lunar positions, eclipses (Saros cycles), planetary retrogrades, and Olympic games schedules.',
    theoryPoints: [
      '223-tooth Saros and 53-tooth epicyclic gears modeled Hipparchus’s lunar anomaly (variable angular speed along an eccentric orbit).',
      'X-ray micro-tomography by the Antikythera Mechanism Research Project revealed hidden Greek inscriptions acting as an operator’s manual.',
      'Machined epicyclic gear trains comparable in mechanical complexity did not reappear in Europe until 14th-century astronomical clocks.',
    ],
    sources: [
      'T. Freeth et al., Nature 444 (Decoding the Ancient Greek Astronomical Calculator, 2006)',
      'T. Freeth et al., Scientific Reports 11 (A Model of the Cosmos in the Antikythera Mechanism, Nature, 2021)',
      'D. de Solla Price, Gears from the Greeks (Transactions of the American Philosophical Society, 1974)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Antikythera_mechanism',
    wikiLabel: 'Antikythera mechanism — Wikipedia',
  },
  QUANTUM_CRYOTUBE: {
    itemId: 'QUANTUM_CRYOTUBE',
    title: 'Dilution Refrigerators & Superconducting Qubit Cryostats',
    classification: 'Quantum Computing · Millikelvin Cryogenics',
    formula: 'T_mix ≈ 10 mK  |  |ψ⟩ = α|0⟩ + β|1⟩',
    image: './assets/aistudio/sprite_quantum_computer.jpg',
    imageAlt: 'Golden chandelier dilution refrigerator hosting superconducting qubits',
    summary:
      'Modern superconducting quantum computers suspend golden stacked dilution refrigerators inside vacuum cans cooled to ~10 millikelvin—colder than deep space. Mixing Helium-3 and Helium-4 isotopes absorbs heat down near absolute zero so fragile Josephson-junction qubits maintain quantum coherence long enough to compute.',
    theoryPoints: [
      'Gold-plated oxygen-free copper stages cascade down from 50 K → 4 K → 800 mK → 100 mK → ~10 mK.',
      'Helium-3 dilution cooling requires zero moving parts in the coldest mixing chamber.',
      'Suppressing thermal photons (k_B T ≪ hf) prevents accidental decoherence of microwave-controlled qubits.',
    ],
    sources: [
      'F. Pobell, Matter and Methods at Low Temperatures (Springer)',
      'M. Kjaergaard et al., Superconducting Qubits: Current State of Play (Annual Review of Condensed Matter Physics, 2020)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Dilution_refrigerator',
    wikiLabel: 'Dilution refrigerator — Wikipedia',
  },
  HOMINOID_FOAM_POD: {
    itemId: 'HOMINOID_FOAM_POD',
    title: 'Vitrification, Cryopreservation & Topological Encapsulation',
    classification: 'Cryobiology & Soft Matter Biophysics',
    formula: 'T_g ≈ −130 °C  (Glass Transition / Ice-Free Vitrification)',
    image: './assets/aistudio/sprite_hominoid_pod.jpg',
    imageAlt: 'Glowing bioluminescent cryo suspension pod',
    summary:
      'In real cryobiology, freezing delicate living tissue destroys cells via jagged ice crystal growth. Vitrification avoids crystals by cooling rapidly with cryoprotectants into an amorphous glass-like solid, while hydrogel and polymer matrices shield fragile structures during thermal cycling.',
    theoryPoints: [
      'Tardigrades (water bears) survive extreme cold and vacuum via cryptobiosis using bioglass trehalose matrices.',
      'Polymer cross-linking stabilizes fragile payloads against shear forces—playfully echoed by Quantum Spaghetti foam injection.',
      'High cooling rates prevent nucleation of hexagonal Ice Ih lattices.',
    ],
    sources: [
      'G. M. Fahy et al., Vitrification as an Approach to Cryopreservation (Cryobiology, Elsevier)',
      'T. C. Boothby et al., Tardigrades Use Intrinsically Disordered Proteins to Survive Desiccation (Molecular Cell, 2017)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Vitrification',
    wikiLabel: 'Vitrification — Wikipedia',
  },
  ESCHER_MIRROR: {
    itemId: 'ESCHER_MIRROR',
    title: 'Non-Euclidean Geometry & CPT Symmetry',
    classification: 'Differential Geometry & Fundamental Symmetries',
    formula: 'ds² = −c²dt² + a(t)² dΣ²  |  C · P · T = I',
    image: './assets/aistudio/dim7_escher_backdrop.jpg',
    imageAlt: 'Impossible pastel terracotta and cobalt Escher staircase gallery',
    summary:
      'M. C. Escher’s impossible architectures playfully echo curved manifolds and Penrose stairs where local geometry looks flat yet global loops return at a shifted elevation. In physics, CPT symmetry shows that flipping charge (C), parity/mirror-reflection (P), and time (T) leaves fundamental laws invariant.',
    theoryPoints: [
      'General Relativity replaces flat Euclidean space with curved Riemannian manifolds governed by the metric tensor g_μν.',
      'Parity inversion (P) flips left and right coordinates like an ideal mirror.',
      'The Penrose impossible staircase was published by Lionel and Roger Penrose in the British Journal of Psychology (1958).',
    ],
    sources: [
      'L. S. Penrose & R. Penrose, Impossible Objects: A Special Type of Visual Illusion (1958)',
      'S. Carroll, Spacetime and Geometry (Cambridge University Press)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Penrose_stairs',
    wikiLabel: 'Penrose stairs — Wikipedia',
  },
  BIOPHOTON_PEARL: {
    itemId: 'BIOPHOTON_PEARL',
    title: 'Bioluminescence & Single-Photon Quantum Entanglement',
    classification: 'Photobiology & Quantum Optics',
    formula: 'E_γ = h ν = h c / λ',
    image: './assets/aistudio/dim7_reef_backdrop.jpg',
    imageAlt: 'Bioluminescent deep-space coral reef glowing with jellyfish lanterns',
    summary:
      'Deep-sea jellyfish and coral generate cold light via luciferin-luciferase oxidation with nearly 100% quantum yield (almost zero wasted heat). In quantum optics, entangled single photons act as resilient flying qubits that distribute phase coherence across vast optical networks.',
    theoryPoints: [
      'Green Fluorescent Protein (GFP) from Aequorea victoria transformed modern cell imaging (2008 Nobel Prize in Chemistry).',
      'Polarization-entangled photons preserve superposition across kilometers of fiber or free space.',
      'Photon interference underlies Hong–Ou–Mandel experiments and quantum key distribution.',
    ],
    sources: [
      'O. Shimomura, Bioluminescence: Chemical Principles and Methods (World Scientific)',
      'A. Zeilinger, Experiment and the Foundations of Quantum Physics (Reviews of Modern Physics, 1999)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Bioluminescence',
    wikiLabel: 'Bioluminescence — Wikipedia',
  },
  TIMELESS_ASTROLABE: {
    itemId: 'TIMELESS_ASTROLABE',
    title: 'The Astrolabe & the Wheeler–DeWitt Timeless Equation',
    classification: 'History of Astronomy & Quantum Cosmology',
    formula: 'Ĥ |Ψ⟩ = 0  (Wheeler–DeWitt Equation)',
    image: './assets/aistudio/dim7_library_backdrop.jpg',
    imageAlt: 'Infinite amber candlelit clocktower library floating in eternity',
    summary:
      'Classical brass astrolabes projected the rotating celestial sphere onto flat engraved plates via stereographic projection to solve star positions by eye. In modern quantum gravity, the Wheeler–DeWitt equation famously drops the external time variable t completely—suggesting that at the deepest quantum level, the universe as a whole may be timeless.',
    theoryPoints: [
      'Stereographic projection preserves angles (conformal mapping), letting flat astrolabe rings measure altitude and azimuth accurately.',
      'Carlo Rovelli and Julian Barbour explore "relational time," where time emerges from correlations between changing subsystems.',
      'Quantum tunneling lets wavefunctions traverse classically forbidden barriers with probability proportional to e^(−2κd).',
    ],
    sources: [
      'B. S. DeWitt, Quantum Theory of Gravity I (Physical Review 160, APS, 1967)',
      'J. Barbour, The End of Time (Oxford University Press, 1999)',
      'C. Rovelli, The Order of Time (Riverhead Books, 2018)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Wheeler%E2%80%93DeWitt_equation',
    wikiLabel: 'Wheeler–DeWitt equation — Wikipedia',
  },
  GODEL_CHORD_KEY: {
    itemId: 'GODEL_CHORD_KEY',
    title: 'Gödel’s Incompleteness Theorems, Strange Loops & Musical Canons',
    classification: 'Mathematical Logic & Algorithmic Counterpoint',
    formula: 'G  ↔  ¬Provable(⌜G⌝)  |  Canon per Tonos',
    image: './assets/aistudio/dim8_godel_backdrop.jpg',
    imageAlt: 'Cosmic musical boulevard with golden treble clefs and glowing Mobius arches',
    summary:
      'In 1931, logician Kurt Gödel proved that any consistent formal system rich enough to express basic arithmetic contains true statements that cannot be proved inside the system itself—a self-referential "strange loop" famously compared by Douglas Hofstadter to J. S. Bach’s endlessly rising musical canon (Canon per Tonos from The Musical Offering) and M. C. Escher’s looping drawings.',
    theoryPoints: [
      'Gödel numbering assigns every mathematical symbol and formula a unique integer via prime factorization, allowing arithmetic to talk about its own proofs.',
      'Bach’s Canon per Tonos modulates upward a whole tone on each repetition, returning seamlessly to its home key one octave higher—a musical Möbius strip.',
      'Self-reference bridges formal logic, theoretical computer science (Turing’s halting problem), and emergent cognition.',
    ],
    sources: [
      'K. Gödel, Über formal unentscheidbare Sätze (Monatshefte für Mathematik und Physik, 1931)',
      'D. R. Hofstadter, Gödel, Escher, Bach: an Eternal Golden Braid (Basic Books, 1979)',
      'J. S. Bach, Musical Offering, BWV 1079 (Canon a 2 per Tonos, 1747)',
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/G%C3%B6del%27s_incompleteness_theorems',
    wikiLabel: 'Gödel’s incompleteness theorems — Wikipedia',
  },
  CONSTANT_TIME: {
    itemId: 'CONSTANT_TIME',
    title: 'Fundamental Physical Constants & Causal Time',
    classification: 'Theoretical Physics & Cosmology',
    formula: 'c = 299,792,458 m/s  |  t_P = √(ħG / c⁵)',
    image: './assets/aistudio/dim10_earth_reborn.jpg',
    imageAlt: 'Luminous crystalline Earth campus glowing beneath golden aurora',
    summary:
      'Dimensionless physical constants (such as the fine-structure constant α ≈ 1/137) tune how fast stars burn, how atoms bind, and how causal time flows. At the Planck time scale (5.39 × 10⁻⁴⁴ s), classical spacetime gives way to quantum gravity.',
    theoryPoints: [
      'Fine-tuning determines whether long-lived stars and stable carbon chemistry can unfold stories across billions of years.',
      'Proper time along a moving trajectory slows near massive rotating bodies according to General Relativity.',
    ],
    sources: ['J. D. Barrow, The Constants of Nature (Pantheon Books, 2002)', 'CODATA Fundamental Physical Constants (NIST)'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Physical_constant',
    wikiLabel: 'Physical constant — Wikipedia',
  },
  CONSTANT_SUBSTRATE: {
    itemId: 'CONSTANT_SUBSTRATE',
    title: 'Substrate Independence & Digital Physics',
    classification: 'Computer Science & Philosophy of Mind',
    formula: 'I = −Σ p_i log₂ p_i  (Shannon Entropy)',
    image: './assets/aistudio/dim10_orion_backdrop.jpg',
    imageAlt: 'Sapphire geodesic crystal detector glowing inside the Orion Nebula',
    summary:
      'Substrate independence proposes that computation, memory, and lived narrative depend on logical organization rather than whether the underlying medium is silicon, DNA, plasma, or optical crystal lattices.',
    theoryPoints: [
      'Turing-complete universal machines can emulate any other computable system regardless of physical hardware.',
      'John Archibald Wheeler coined "It from Bit" to suggest information sits at the heart of physical reality.',
    ],
    sources: ['J. A. Wheeler, Information, Physics, Quantum (1989)', 'C. E. Shannon, A Mathematical Theory of Communication (1948)'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Digital_physics',
    wikiLabel: 'Digital physics — Wikipedia',
  },
  CONSTANT_LOGOS: {
    itemId: 'CONSTANT_LOGOS',
    title: 'Formal Languages, Daemons & Information Order',
    classification: 'Systems Engineering & Narrative Logic',
    formula: 'H(X|Y) ≤ H(X)  (Conditional Information)',
    image: './assets/aistudio/dim10_earth_reborn.jpg',
    imageAlt: 'Floating golden lanterns representing 200 trillion stories on reborn Earth',
    summary:
      'In computing, background "daemons" maintain order silently—routing messages, syncing clocks, and protecting archival memory—while formal logic (Logos) ensures coherent communication across vast networks.',
    theoryPoints: [
      'Unix daemon processes were inspired by Maxwell’s demon, a thought experiment sorting fast and slow molecules.',
      'Error-correcting codes keep stories intact across cosmic distances and centuries.',
    ],
    sources: ['F. J. Corbató, MIT Project MAC (Origin of the term "daemon", 1963)', 'J. Gleick, The Information (Pantheon, 2011)'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Daemon_(computing)',
    wikiLabel: 'Daemon (computing) — Wikipedia',
  },
  PLANET_ORRERY: {
    itemId: 'PLANET_ORRERY',
    title: 'Mechanical Orreries & Kepler’s Laws of Planetary Motion',
    classification: 'Classical Mechanics & Astronomy',
    formula: 'T² ∝ a³  (Kepler’s Third Law)',
    image: './assets/aistudio/dim10_kerr_backdrop.jpg',
    imageAlt: 'Rotating golden orbital rings around a deep-space gravity well',
    summary:
      'An orrery is a mechanical model of the Solar System driven by clockwork gear trains to demonstrate relative planetary orbits and eclipses. Real orbits obey Johannes Kepler’s laws derived from elliptical gravitational trajectories.',
    theoryPoints: [
      'Named after Charles Boyle, 4th Earl of Orrery, following the famous ~1713 clockwork model by George Graham and Thomas Tompion.',
      'Orbital resonances keep multi-planet systems locked in long-term musical integer ratios.',
    ],
    sources: ['J. Kepler, Harmonices Mundi (1619)', 'H. C. King, Geared to the Stars (University of Toronto Press, 1978)'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Orrery',
    wikiLabel: 'Orrery — Wikipedia',
  },
  DYSON_VACUUM: {
    itemId: 'DYSON_VACUUM',
    title: 'Hawking Radiation & Dyson Megastructures',
    classification: 'Black Hole Thermodynamics & Astroengineering',
    formula: 'T_H = ħc³ / (8π G M k_B)',
    image: './assets/aistudio/dim10_kerr_backdrop.jpg',
    imageAlt: 'Swirling glowing accretion disk and ergosphere around a Kerr black hole',
    summary:
      'Stephen Hawking showed in 1974 that quantum field effects near an event horizon cause black holes to emit thermal radiation slowly over cosmic epochs. Freeman Dyson envisioned orbital megastructures capturing vast radiant energy around stars—or compact engines—to power civilizations.',
    theoryPoints: [
      'Black hole evaporation poses the famous Information Paradox: how quantum information escapes cleanly without loss.',
      'Kerr (rotating) black holes also allow rotational energy extraction directly from the ergosphere.',
    ],
    sources: ['S. W. Hawking, Black Hole Explosions? (Nature 248, 1974)', 'F. J. Dyson, Search for Artificial Stellar Sources (Science, 1960)'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Hawking_radiation',
    wikiLabel: 'Hawking radiation — Wikipedia',
  },
  FTL_NEUTRINO: {
    itemId: 'FTL_NEUTRINO',
    title: 'The Penrose Process & Cherenkov Neutrino Detectors',
    classification: 'Relativistic Astrophysics & Particle Detection',
    formula: 'E_out = E_in + (−E_frag)  (Ergosphere Extraction)',
    image: './assets/aistudio/dim10_orion_backdrop.jpg',
    imageAlt: 'Geodesic sapphire Cherenkov neutrino array beaming prismatic filaments',
    summary:
      'In 1969, Roger Penrose proved that a spacecraft plunging through a rotating Kerr black hole’s ergosphere can eject part of its mass on a negative-energy trajectory and escape with more kinetic energy than it entered with. On Earth, colossal Cherenkov neutrino detectors like Super-Kamiokande and IceCube observe ultra-faint flashes from nearly massless neutrinos passing through water or ice.',
    theoryPoints: [
      'No known massive particle exceeds light speed c in vacuum; neutrinos travel extraordinarily close to c while oscillating between flavors.',
      'The Penrose maneuver can theoretically extract up to ~20.7% of a maximally spinning Kerr black hole’s mass-energy.',
    ],
    sources: ['R. Penrose, Gravitational Collapse (Rivista del Nuovo Cimento, 1969)', 'IceCube Collaboration, Science (2018)'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Penrose_process',
    wikiLabel: 'Penrose process — Wikipedia',
  },
};

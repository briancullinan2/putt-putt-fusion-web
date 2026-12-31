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
};

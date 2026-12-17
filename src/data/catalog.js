export const CAREER_SUBJECTS = {
  infotecnologia: ['f1', 'f2', 'f3'],
  civil: ['f1', 'f2'],
  industrial: ['f1', 'f2'],
  marketing: ['f1'],
};

export const SUBJECT_CATALOG = {
  f1: {
    code: 'FÍS-101 · ASIGNATURA I',
    title: 'Física I: Mecánica Clásica & Fluidos',
    formula: 'Δx = v₀t + ½at²  |  ΣF = m·a  |  ΔK = W_neto  |  P = ρgh',
    icon: '🚀',
    desc: '6 simuladores individuales con edición dual 2D/3D y proyectiles o cuerpos físicos extra.',
    tags: ['Edición 2D + 3D', 'Proyectiles Móviles', '60 Ejercicios'],
    topics: [
      { id: 'f1_cin1d', code: 'TEMA 1.1 · CINEMÁTICA 1D', icon: '🏎️', title: 'Cinemática Rectilínea (MRU / MRUA)', formula: 'x(t) = x₀ + v₀t + ½at²' },
      { id: 'f1_cin2d', code: 'TEMA 1.2 · CINEMÁTICA 2D', icon: '🎯', title: 'Tiro Parabólico y Proyectiles', formula: 'H_max = v₀²sin²θ / (2g)' },
      { id: 'f1_newton', code: 'TEMA 1.3 · LEYES DE NEWTON', icon: '⚖️', title: 'Leyes de Newton y DCL', formula: 'ΣFx = F - fk = m·a' },
      { id: 'f1_inclined', code: 'TEMA 1.4 · PLANO INCLINADO', icon: '📐', title: 'Plano Inclinado', formula: 'Wx = m·g·sin(θ)' },
      { id: 'f1_energy', code: 'TEMA 1.5 · TRABAJO Y ENERGÍA', icon: '⚡', title: 'Conservación de la Energía', formula: 'Em = K + Ug' },
      { id: 'f1_fluids', code: 'TEMA 1.6 · FLUIDOS', icon: '💧', title: 'Hidrostática y Arquímedes', formula: 'P_man = ρ·g·h' },
    ],
  },
  f2: {
    code: 'FÍS-202 · ASIGNATURA II',
    title: 'Física II: Electrostática & Electromagnetismo',
    formula: 'F = k·|q₁q₂|/r²  |  E = kQ/r²  |  Fm = qvB',
    icon: '⚡',
    desc: 'Partículas cargadas (+/- µC) con anillos de campo eléctrico y colores editables.',
    tags: ['Partículas Extra', 'Edición 2D + 3D', '30 Ejercicios'],
    topics: [
      { id: 'f2_coulomb', code: 'TEMA 2.1 · ELECTROSTÁTICA', icon: '🧲', title: 'Ley de Coulomb y Campo Eléctrico', formula: 'F = k·|q₁q₂|/r²' },
      { id: 'f2_magnetism', code: 'TEMA 2.3 · ELECTROMAGNETISMO', icon: '🧭', title: 'Fuerza Magnética y Biot-Savart', formula: 'Fm = q·v·B·sin(θ)' },
    ],
  },
  f3: {
    code: 'FÍS-303 · ASIGNATURA III',
    title: 'Física III: Circuitos, Óptica & Física Moderna',
    formula: 'V = I · R_eq  |  n₁sinθ₁ = n₂sinθ₂  |  E = hf',
    icon: '🔌',
    desc: 'Circuitos DC con Protoboard 3D, Óptica Geométrica y Efecto Fotoeléctrico.',
    tags: ['Resistores Extra', 'Protoboard 3D + 2D', '30 Ejercicios'],
    topics: [
      { id: 'f3_circuits', code: 'TEMA 3.1 · CIRCUITOS DC', icon: '🔌', title: 'Circuitos DC y Ley de Ohm', formula: 'V = I · R_eq' },
      { id: 'f3_optics', code: 'TEMA 3.2 · ÓPTICA', icon: '🔦', title: 'Ley de Snell y Fibra Óptica', formula: 'n₁·sin(θ₁) = n₂·sin(θ₂)' },
      { id: 'f3_quantum', code: 'TEMA 3.3 · FÍSICA MODERNA', icon: '⚛️', title: 'Efecto Fotoeléctrico (Planck)', formula: 'K_max = h·f - Φ' },
    ],
  },
};
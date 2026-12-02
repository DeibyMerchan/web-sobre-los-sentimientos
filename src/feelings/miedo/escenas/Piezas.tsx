import { Arbol, Columpio, Garabato, Luna, Pasto, Tobogan } from '../../../components/scenery/Elementos'

const T = '#3b2f2f'

/** Noche del patio: cielo, luna, estrellas y pasto oscuro. `luz` la hace un poco más clara. */
export function Noche({ luz = false, patio = true }: { luz?: boolean; patio?: boolean }) {
  return (
    <>
      <rect width="400" height="600" fill={luz ? '#5a52a8' : '#2f2a66'} />
      <Garabato tipo="estrella" x={60} y={60} escala={1.1} color="#fff4c2" />
      <Garabato tipo="estrella" x={150} y={120} escala={0.8} color="#fff4c2" />
      <Garabato tipo="estrella" x={270} y={50} escala={1} color="#ffe27a" />
      <Garabato tipo="estrella" x={350} y={150} escala={0.9} color="#fff4c2" />
      <Luna x={320} y={90} escala={1.3} />
      <Pasto y={470} ancho={400} color={luz ? '#4f8a5f' : '#3b6b4e'} colorOscuro="#2b5139" />
      {patio && (
        <>
          <Arbol x={60} y={470} escala={1.6} copa={luz ? '#4fae7a' : '#2f7f5b'} />
          <Columpio x={330} y={480} escala={1.1} />
        </>
      )}
    </>
  )
}

/** Gatito (el de los ojitos brillantes) */
export function Gatito({ x = 0, y = 0, escala = 1, feliz = true }: { x?: number; y?: number; escala?: number; feliz?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path d="M40 40 q40 -10 30 -50" stroke={T} strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={30} rx={46} ry={34} fill="#ffa94d" stroke={T} strokeWidth={4} />
      <path d="M-14 8 v16 M2 6 v18 M18 8 v16" stroke="#e0801f" strokeWidth={4} strokeLinecap="round" />
      <circle cx={0} cy={-26} r={34} fill="#ffa94d" stroke={T} strokeWidth={4} />
      <path d="M-30 -42 L-34 -72 L-10 -54 Z M30 -42 L34 -72 L10 -54 Z" fill="#ffa94d" stroke={T} strokeWidth={4} strokeLinejoin="round" />
      {feliz ? (
        <path d="M-20 -30 q7 -8 14 0 M6 -30 q7 -8 14 0" stroke={T} strokeWidth={4} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <circle cx={-12} cy={-30} r={7} fill="#ffe27a" stroke={T} strokeWidth={3} />
          <circle cx={12} cy={-30} r={7} fill="#ffe27a" stroke={T} strokeWidth={3} />
          <ellipse cx={-12} cy={-30} rx={2} ry={5} fill={T} />
          <ellipse cx={12} cy={-30} rx={2} ry={5} fill={T} />
        </g>
      )}
      <path d="M-4 -18 h8 l-4 5 Z" fill="#ff8fa3" stroke={T} strokeWidth={2} strokeLinejoin="round" />
      <path d="M0 -13 q-8 8 -14 2 M0 -13 q8 8 14 2" stroke={T} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M-34 -20 h-22 M-34 -12 l-20 6 M34 -20 h22 M34 -12 l20 6" stroke={T} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  )
}

/** Linterna de mano */
export function Linterna({ x = 0, y = 0, escala = 1, encendida = false }: { x?: number; y?: number; escala?: number; encendida?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <rect x={-18} y={-10} width={36} height={70} rx={8} fill="#ff5e57" stroke={T} strokeWidth={4} />
      <rect x={-10} y={14} width={20} height={14} rx={5} fill="#ffc93c" stroke={T} strokeWidth={3} />
      <path d="M-26 -10 L-34 -40 H34 L26 -10 Z" fill="#ffc93c" stroke={T} strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={0} cy={-40} rx={34} ry={7} fill={encendida ? '#fff9c9' : '#d9d3c0'} stroke={T} strokeWidth={4} />
    </g>
  )
}

export { Tobogan }

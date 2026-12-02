import type { SVGProps } from 'react'

/** Iconos dibujados a mano (trazo redondeado, estilo crayón). */
type P = SVGProps<SVGSVGElement> & { size?: number }

const base = (size = 32, props: P) => ({
  width: size,
  height: size,
  viewBox: '0 0 48 48',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...props,
})

export const IconoLibro = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M24 12c-5-4-11-5-18-4v28c7-1 13 0 18 4 5-4 11-5 18-4V8c-7-1-13 0-18 4z" fill="#fff" />
    <path d="M24 12v28" />
    <path d="M11 16c3 0 6 .5 8 1.6M11 22c3 0 6 .5 8 1.6M29 17.6c2-1.1 5-1.6 8-1.6M29 23.6c2-1.1 5-1.6 8-1.6" strokeWidth={2.6} />
  </svg>
)

export const IconoNota = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M18 34V10l20-4v24" />
    <ellipse cx="13" cy="35" rx="6" ry="5" fill="currentColor" />
    <ellipse cx="33" cy="31" rx="6" ry="5" fill="currentColor" />
    <path d="M18 16l20-4" />
  </svg>
)

export const IconoPaleta = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M24 6C13 6 5 13 5 23s8 19 18 19c4 0 5-3 3-6-2-3 0-6 4-6h5c5 0 8-3 8-8C43 13 35 6 24 6z" fill="#fff" />
    <circle cx="15" cy="20" r="3.2" fill="#ff5e57" stroke="none" />
    <circle cx="23" cy="13" r="3.2" fill="#ffc93c" stroke="none" />
    <circle cx="32" cy="15" r="3.2" fill="#4d96ff" stroke="none" />
    <circle cx="14" cy="30" r="3.2" fill="#5cc98b" stroke="none" />
  </svg>
)

export const IconoAtras = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M28 10L13 24l15 14" strokeWidth={5.5} />
    <path d="M14 24h22" strokeWidth={5.5} />
  </svg>
)

export const IconoCasa = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M7 23L24 8l17 15" />
    <path d="M12 20v19h24V20" fill="#fff" />
    <path d="M21 39V29h6v10" />
  </svg>
)

export const IconoSonido = ({ size, apagado, ...p }: P & { apagado?: boolean }) => (
  <svg {...base(size, p)}>
    <path d="M8 19h7l10-8v26l-10-8H8z" fill="#fff" />
    {apagado ? (
      <path d="M32 18l10 12M42 18L32 30" />
    ) : (
      <>
        <path d="M31 18c2 2 2 10 0 12" />
        <path d="M36 13c5 5 5 17 0 22" />
      </>
    )}
  </svg>
)

export const IconoMusica = ({ size, apagado, ...p }: P & { apagado?: boolean }) => (
  <svg {...base(size, p)}>
    <path d="M18 34V12l18-4v22" />
    <ellipse cx="13" cy="35" rx="5.5" ry="4.5" fill="currentColor" />
    <ellipse cx="31" cy="31" rx="5.5" ry="4.5" fill="currentColor" />
    {apagado && <path d="M6 6l36 36" strokeWidth={4.5} />}
  </svg>
)

export const IconoPlay = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M15 9l24 15-24 15z" fill="currentColor" />
  </svg>
)

export const IconoPausa = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M17 10v28M31 10v28" strokeWidth={7} />
  </svg>
)

export const IconoRepetir = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M38 22a14 14 0 1 1-5-10" />
    <path d="M35 5v8h-8" />
  </svg>
)

export const IconoSiguiente = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M20 10l15 14-15 14" strokeWidth={6} />
  </svg>
)

export const IconoAnterior = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M28 10L13 24l15 14" strokeWidth={6} />
  </svg>
)

export const IconoEstrella = ({ size, llena = true, ...p }: P & { llena?: boolean }) => (
  <svg {...base(size, p)}>
    <path
      d="M24 5l5.6 11.6 12.6 1.7-9.2 8.8 2.3 12.6L24 33.6l-11.3 6.1L15 27.1 5.8 18.3l12.6-1.7z"
      fill={llena ? '#ffc93c' : '#fff'}
      strokeWidth={3}
    />
  </svg>
)

export const IconoAltavoz = IconoSonido

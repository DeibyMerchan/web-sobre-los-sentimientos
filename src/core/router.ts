import { useLocation } from 'wouter'

/** Navegación (wouter: router de ~2 KB, ideal para celulares). */
export { useParams } from 'wouter'

export function useNavigate() {
  const [, navegar] = useLocation()
  return navegar
}

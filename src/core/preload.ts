/**
 * Precarga una lista de archivos (audio, imágenes, json) para que todo vaya
 * fluido una vez dentro del cuento/canción. Usa la caché HTTP del navegador.
 */
const loaded = new Set<string>()

function loadOne(url: string): Promise<void> {
  if (loaded.has(url)) return Promise.resolve()
  if (/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(url)) {
    return new Promise((resolve) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = img.onerror = () => {
        loaded.add(url)
        resolve()
      }
      img.src = url
    })
  }
  return fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : undefined))
    .then(() => void loaded.add(url))
    .catch(() => undefined)
}

export async function preloadAssets(urls: string[], onProgress?: (fraction: number) => void) {
  const list = [...new Set(urls)]
  if (!list.length) {
    onProgress?.(1)
    return
  }
  let done = 0
  onProgress?.(0)
  // de 4 en 4 para no saturar conexiones móviles
  const queue = [...list]
  const worker = async () => {
    while (queue.length) {
      const url = queue.shift()!
      await loadOne(url)
      done++
      onProgress?.(done / list.length)
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, list.length) }, worker))
}

export type ExtractSourceColor = 'auto' | 'red' | 'blue'

export interface ExtractStampOptions {
  sourceColor?: ExtractSourceColor
  targetColor?: string
  preserveColor?: boolean
  tolerance?: number
  padding?: number
  maxDimension?: number
}

export interface ExtractedStamp {
  dataUrl: string
  width: number
  height: number
  pixelCount: number
  bounds: {
    x: number
    y: number
    width: number
    height: number
  }
}

export interface ExtractStampResult {
  stamps: ExtractedStamp[]
  sourceWidth: number
  sourceHeight: number
  resolvedSource: 'red' | 'blue' | null
  sampledColor: string | null
  totalPixels: number
}

interface Bounds {
  x: number
  y: number
  width: number
  height: number
  pixelCount: number
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

const hueDistance = (hue: number, center: number) => {
  const distance = Math.abs(hue - center)
  return Math.min(distance, 360 - distance)
}

const rgbToHsv = (r: number, g: number, b: number): [number, number, number] => {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const delta = max - min
  let hue = 0

  if (delta > 0) {
    if (max === rn) {
      hue = 60 * (((gn - bn) / delta) % 6)
    } else if (max === gn) {
      hue = 60 * ((bn - rn) / delta + 2)
    } else {
      hue = 60 * ((rn - gn) / delta + 4)
    }
  }

  if (hue < 0) hue += 360
  const saturation = max === 0 ? 0 : delta / max
  return [hue, saturation, max]
}

const alphaForPixel = (
  hue: number,
  saturation: number,
  value: number,
  source: 'red' | 'blue',
  tolerance: number
) => {
  if (value < 0.08) return 0
  const center = source === 'red' ? 0 : 225
  const distance = hueDistance(hue, center)
  if (distance > tolerance) return 0

  const saturationMin = source === 'red' ? 0.1 : 0.13
  if (saturation < saturationMin) return 0

  const hueFade = clamp((tolerance - distance) / Math.max(1, tolerance * 0.28), 0, 1)
  const saturationFade = clamp((saturation - saturationMin) / 0.18, 0, 1)
  const valueFade = clamp(value / 0.25, 0, 1)
  return Math.round(255 * hueFade * saturationFade * valueFade)
}

const parseHexColor = (input: string) => {
  let hex = (input || '').trim().replace('#', '')
  if (hex.length === 3) {
    hex = hex.split('').map((char) => char + char).join('')
  }
  if (!/^[0-9a-f]{6}$/i.test(hex)) {
    return { r: 181, g: 59, b: 43 }
  }
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16)
  }
}

export const loadImageFromFile = (file: File): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('图片加载失败'))
    }
    image.src = url
  })
}

const gapBetween = (a: Bounds, b: Bounds) => {
  return Math.hypot(
    Math.max(0, a.x - (b.x + b.width), b.x - (a.x + a.width)),
    Math.max(0, a.y - (b.y + b.height), b.y - (a.y + a.height))
  )
}

const mergeBounds = (target: Bounds, source: Bounds) => {
  const left = Math.min(target.x, source.x)
  const top = Math.min(target.y, source.y)
  const right = Math.max(target.x + target.width, source.x + source.width)
  const bottom = Math.max(target.y + target.height, source.y + source.height)
  target.x = left
  target.y = top
  target.width = right - left
  target.height = bottom - top
  target.pixelCount += source.pixelCount
}

const detectCandidateBounds = (alpha: Uint8Array, width: number, height: number, activePixels: number): Bounds[] => {
  const cellSize = Math.max(1, Math.ceil(Math.max(width, height) / 128))
  const gridWidth = Math.ceil(width / cellSize)
  const gridHeight = Math.ceil(height / cellSize)
  const counts = new Uint32Array(gridWidth * gridHeight)

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width
    const cellRow = Math.floor(y / cellSize) * gridWidth
    for (let x = 0; x < width; x++) {
      if (alpha[rowOffset + x] > 18) {
        counts[cellRow + Math.floor(x / cellSize)]++
      }
    }
  }

  const radius = 1
  const dilated = new Uint8Array(gridWidth * gridHeight)
  for (let gy = 0; gy < gridHeight; gy++) {
    for (let gx = 0; gx < gridWidth; gx++) {
      if (counts[gy * gridWidth + gx] === 0) continue
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = gx + dx
          const ny = gy + dy
          if (nx >= 0 && nx < gridWidth && ny >= 0 && ny < gridHeight) {
            dilated[ny * gridWidth + nx] = 1
          }
        }
      }
    }
  }

  const visited = new Uint8Array(gridWidth * gridHeight)
  const queue: number[] = []
  const components: Bounds[] = []

  for (let gy = 0; gy < gridHeight; gy++) {
    for (let gx = 0; gx < gridWidth; gx++) {
      const start = gy * gridWidth + gx
      if (!dilated[start] || visited[start]) continue

      visited[start] = 1
      queue.length = 0
      queue.push(start)
      let minX = width
      let minY = height
      let maxX = 0
      let maxY = 0
      let pixelCount = 0

      while (queue.length > 0) {
        const current = queue.pop() as number
        const cx = current % gridWidth
        const cy = Math.floor(current / gridWidth)
        const count = counts[current]

        if (count > 0) {
          minX = Math.min(minX, cx * cellSize)
          minY = Math.min(minY, cy * cellSize)
          maxX = Math.max(maxX, Math.min(width, (cx + 1) * cellSize))
          maxY = Math.max(maxY, Math.min(height, (cy + 1) * cellSize))
          pixelCount += count
        }

        const neighbors = [
          current - 1,
          current + 1,
          current - gridWidth,
          current + gridWidth
        ]
        for (let i = 0; i < neighbors.length; i++) {
          const next = neighbors[i]
          if (next < 0 || next >= dilated.length || visited[next] || !dilated[next]) continue
          if (i === 0 && cx === 0) continue
          if (i === 1 && cx === gridWidth - 1) continue
          visited[next] = 1
          queue.push(next)
        }
      }

      if (pixelCount >= 6 && maxX - minX >= 3 && maxY - minY >= 3) {
        components.push({
          x: minX,
          y: minY,
          width: maxX - minX,
          height: maxY - minY,
          pixelCount
        })
      }
    }
  }

  if (components.length === 0) {
    let minX = width
    let minY = height
    let maxX = 0
    let maxY = 0
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (alpha[y * width + x] > 0) {
          minX = Math.min(minX, x)
          minY = Math.min(minY, y)
          maxX = Math.max(maxX, x + 1)
          maxY = Math.max(maxY, y + 1)
        }
      }
    }
    return maxX > minX ? [{ x: minX, y: minY, width: maxX - minX, height: maxY - minY, pixelCount: activePixels }] : []
  }

  components.sort((a, b) => b.pixelCount - a.pixelCount)
  const merged: Bounds[] = []
  for (const component of components) {
    let target: Bounds | null = null
    for (const candidate of merged) {
      const proximity = Math.max(7, Math.min(candidate.width, candidate.height) * 0.06)
      if (component.pixelCount < candidate.pixelCount * 0.72 && gapBetween(component, candidate) <= proximity) {
        target = candidate
        break
      }
    }
    if (target) {
      mergeBounds(target, component)
    } else {
      merged.push({ ...component })
    }
  }

  return merged
    .filter((item) => item.pixelCount >= Math.max(16, activePixels * 0.0015))
    .sort((a, b) => b.pixelCount - a.pixelCount)
    .slice(0, 8)
}

export const extractStampsFromImage = (
  image: HTMLImageElement,
  options: ExtractStampOptions = {}
): ExtractStampResult => {
  const naturalWidth = image.naturalWidth || image.width
  const naturalHeight = image.naturalHeight || image.height
  const maxDimension = Math.max(600, options.maxDimension || 2200)
  const scale = Math.min(1, maxDimension / Math.max(naturalWidth, naturalHeight))
  const width = Math.max(1, Math.round(naturalWidth * scale))
  const height = Math.max(1, Math.round(naturalHeight * scale))
  const sourceColor = options.sourceColor || 'auto'
  const tolerance = clamp(options.tolerance ?? 25, 8, 60)
  const padding = clamp(options.padding ?? 4, 0, 24)
  const preserveColor = options.preserveColor !== false

  const sourceCanvas = document.createElement('canvas')
  sourceCanvas.width = width
  sourceCanvas.height = height
  const sourceContext = sourceCanvas.getContext('2d', { willReadFrequently: true })
  if (!sourceContext) {
    throw new Error('无法读取图片像素')
  }
  sourceContext.drawImage(image, 0, 0, width, height)
  const pixels = sourceContext.getImageData(0, 0, width, height).data

  let resolvedSource: 'red' | 'blue' | null = sourceColor === 'auto' ? null : sourceColor
  if (sourceColor === 'auto') {
    let redCount = 0
    let blueCount = 0
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 16) continue
      const [hue, saturation, value] = rgbToHsv(pixels[i], pixels[i + 1], pixels[i + 2])
      if (alphaForPixel(hue, saturation, value, 'red', tolerance) > 20) redCount++
      if (alphaForPixel(hue, saturation, value, 'blue', tolerance) > 20) blueCount++
    }
    resolvedSource = redCount === 0 && blueCount === 0 ? null : blueCount > redCount ? 'blue' : 'red'
  }

  if (!resolvedSource) {
    return {
      stamps: [],
      sourceWidth: width,
      sourceHeight: height,
      resolvedSource: null,
      sampledColor: null,
      totalPixels: 0
    }
  }

  const alpha = new Uint8Array(width * height)
  let activePixels = 0
  let sampleRed = 0
  let sampleGreen = 0
  let sampleBlue = 0
  let sampleWeight = 0
  for (let i = 0, p = 0; i < pixels.length; i += 4, p++) {
    if (pixels[i + 3] < 16) continue
    const [hue, saturation, value] = rgbToHsv(pixels[i], pixels[i + 1], pixels[i + 2])
    const a = alphaForPixel(hue, saturation, value, resolvedSource, tolerance)
    if (a > 0) {
      alpha[p] = a
      activePixels++
      if (a >= 180) {
        sampleRed += pixels[i]
        sampleGreen += pixels[i + 1]
        sampleBlue += pixels[i + 2]
        sampleWeight++
      }
    }
  }

  if (activePixels === 0) {
    return {
      stamps: [],
      sourceWidth: width,
      sourceHeight: height,
      resolvedSource,
      sampledColor: null,
      totalPixels: 0
    }
  }

  const sampledRgb = sampleWeight > 0
    ? {
        r: Math.round(sampleRed / sampleWeight),
        g: Math.round(sampleGreen / sampleWeight),
        b: Math.round(sampleBlue / sampleWeight)
      }
    : parseHexColor(options.targetColor || '#B53B2B')
  const sampledColor = `#${[sampledRgb.r, sampledRgb.g, sampledRgb.b].map((value) => value.toString(16).padStart(2, '0')).join('')}`
  const targetColor = preserveColor ? sampledRgb : parseHexColor(options.targetColor || sampledColor)

  const candidates = detectCandidateBounds(alpha, width, height, activePixels)
  const stamps: ExtractedStamp[] = []

  for (const candidate of candidates) {
    const pad = Math.round(Math.max(candidate.width, candidate.height) * padding / 100)
    const x0 = Math.max(0, Math.floor(candidate.x - pad))
    const y0 = Math.max(0, Math.floor(candidate.y - pad))
    const x1 = Math.min(width, Math.ceil(candidate.x + candidate.width + pad))
    const y1 = Math.min(height, Math.ceil(candidate.y + candidate.height + pad))
    const cropWidth = Math.max(1, x1 - x0)
    const cropHeight = Math.max(1, y1 - y0)

    const canvas = document.createElement('canvas')
    canvas.width = cropWidth
    canvas.height = cropHeight
    const context = canvas.getContext('2d')
    if (!context) continue
    const imageData = context.createImageData(cropWidth, cropHeight)
    const output = imageData.data

    for (let y = 0; y < cropHeight; y++) {
      const sourceRow = (y0 + y) * width + x0
      for (let x = 0; x < cropWidth; x++) {
        const a = alpha[sourceRow + x]
        if (a === 0) continue
        const outputIndex = (y * cropWidth + x) * 4
        output[outputIndex] = targetColor.r
        output[outputIndex + 1] = targetColor.g
        output[outputIndex + 2] = targetColor.b
        output[outputIndex + 3] = a
      }
    }

    context.putImageData(imageData, 0, 0)
    stamps.push({
      dataUrl: canvas.toDataURL('image/png'),
      width: cropWidth,
      height: cropHeight,
      pixelCount: candidate.pixelCount,
      bounds: {
        x: x0,
        y: y0,
        width: cropWidth,
        height: cropHeight
      }
    })
  }

  return {
    stamps,
    sourceWidth: width,
    sourceHeight: height,
    resolvedSource,
    sampledColor,
    totalPixels: activePixels
  }
}

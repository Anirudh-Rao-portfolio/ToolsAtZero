/**
 * Fast Marching Method Inpainting based on Alexandru Telea (2004)
 * "An Image Inpainting Technique Based on the Fast Marching Method"
 *
 * Reconstructs missing pixel values from surrounding boundary pixels
 * without relying on external cloud APIs or neural network weights.
 */

import { createImageDataObject } from "./types";

const FLAG_KNOWN = 0;
const FLAG_BAND = 1;
const FLAG_INSIDE = 2;
const INF = 1e6;

// Binary Min-Heap for Fast Marching Narrow Band
class FastMarchingHeap {
  private indices: Int32Array;
  private dists: Float32Array;
  private posInHeap: Int32Array; // index in grid -> position in heap
  public size: number = 0;

  constructor(maxSize: number, totalGridSize: number) {
    this.indices = new Int32Array(maxSize);
    this.dists = new Float32Array(maxSize);
    this.posInHeap = new Int32Array(totalGridSize);
    this.posInHeap.fill(-1);
  }

  push(idx: number, dist: number) {
    let pos = this.posInHeap[idx];
    if (pos >= 0) {
      // Existing element, update if smaller
      if (dist < this.dists[pos]) {
        this.dists[pos] = dist;
        this.up(pos);
      }
      return;
    }

    pos = this.size++;
    this.indices[pos] = idx;
    this.dists[pos] = dist;
    this.posInHeap[idx] = pos;
    this.up(pos);
  }

  pop(): number {
    if (this.size === 0) return -1;
    const minIdx = this.indices[0];
    this.posInHeap[minIdx] = -1;

    const lastPos = --this.size;
    if (lastPos > 0) {
      this.indices[0] = this.indices[lastPos];
      this.dists[0] = this.dists[lastPos];
      this.posInHeap[this.indices[0]] = 0;
      this.down(0);
    }
    return minIdx;
  }

  private up(i: number) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.dists[i] < this.dists[p]) {
        this.swap(i, p);
        i = p;
      } else {
        break;
      }
    }
  }

  private down(i: number) {
    const half = this.size >> 1;
    while (i < half) {
      let left = (i << 1) + 1;
      const right = left + 1;
      if (right < this.size && this.dists[right] < this.dists[left]) {
        left = right;
      }
      if (this.dists[left] < this.dists[i]) {
        this.swap(i, left);
        i = left;
      } else {
        break;
      }
    }
  }

  private swap(a: number, b: number) {
    const tmpIdx = this.indices[a];
    const tmpDist = this.dists[a];
    this.indices[a] = this.indices[b];
    this.dists[a] = this.dists[b];
    this.indices[b] = tmpIdx;
    this.dists[b] = tmpDist;

    this.posInHeap[this.indices[a]] = a;
    this.posInHeap[this.indices[b]] = b;
  }
}

export function inpaintTelea(
  imageData: ImageData,
  mask: Uint8Array,
  radius: number = 5,
  onProgress?: (progress: number) => void
): ImageData {
  const width = imageData.width;
  const height = imageData.height;
  const totalPixels = width * height;

  // 1. Calculate bounding box of mask to restrict processing
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  let maskedCount = 0;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      if (mask[rowOffset + x] > 0) {
        maskedCount++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // If no mask, return unchanged copy
  if (maskedCount === 0 || maxX < minX || maxY < minY) {
    const out = createImageDataObject(new Uint8ClampedArray(imageData.data), width, height);
    if (onProgress) onProgress(100);
    return out;
  }

  // Add boundary padding for neighborhood sampling
  const pad = radius + 2;
  const startX = Math.max(0, minX - pad);
  const startY = Math.max(0, minY - pad);
  const endX = Math.min(width - 1, maxX + pad);
  const endY = Math.min(height - 1, maxY + pad);

  const subW = endX - startX + 1;
  const subH = endY - startY + 1;
  const subTotal = subW * subH;

  // Working data
  const pixels = new Uint8ClampedArray(imageData.data);
  const flags = new Uint8Array(subTotal);
  const dist = new Float32Array(subTotal);
  dist.fill(INF);

  // Initialize flags
  for (let sy = 0; sy < subH; sy++) {
    const gy = startY + sy;
    const gRow = gy * width;
    const sRow = sy * subW;
    for (let sx = 0; sx < subW; sx++) {
      const gx = startX + sx;
      const sIdx = sRow + sx;
      if (mask[gRow + gx] > 0) {
        flags[sIdx] = FLAG_INSIDE;
      } else {
        flags[sIdx] = FLAG_KNOWN;
        dist[sIdx] = 0;
      }
    }
  }

  // Initialize Band and Min-Heap
  const heap = new FastMarchingHeap(subTotal, subTotal);
  const neighborOffsets = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (let sy = 0; sy < subH; sy++) {
    const sRow = sy * subW;
    for (let sx = 0; sx < subW; sx++) {
      const sIdx = sRow + sx;
      if (flags[sIdx] === FLAG_INSIDE) {
        // Check if adjacent to known
        let hasKnownNeighbor = false;
        for (const [dx, dy] of neighborOffsets) {
          const nx = sx + dx;
          const ny = sy + dy;
          if (nx >= 0 && nx < subW && ny >= 0 && ny < subH) {
            if (flags[ny * subW + nx] === FLAG_KNOWN) {
              hasKnownNeighbor = true;
              break;
            }
          }
        }
        if (hasKnownNeighbor) {
          flags[sIdx] = FLAG_BAND;
          dist[sIdx] = 1.0;
          heap.push(sIdx, 1.0);
        }
      }
    }
  }

  // Precompute neighborhood relative coordinates
  const rad = Math.max(1, Math.floor(radius));
  const neighborhood: { dx: number; dy: number; distSq: number; dist: number }[] = [];
  for (let dy = -rad; dy <= rad; dy++) {
    for (let dx = -rad; dx <= rad; dx++) {
      const dSq = dx * dx + dy * dy;
      if (dSq <= rad * rad && dSq > 0) {
        neighborhood.push({ dx, dy, distSq: dSq, dist: Math.sqrt(dSq) });
      }
    }
  }

  let processedCount = 0;
  const reportStep = Math.max(50, Math.floor(maskedCount / 20));

  // Fast Marching propagation loop
  while (heap.size > 0) {
    const pIdx = heap.pop();
    if (pIdx < 0) break;

    const px = pIdx % subW;
    const py = Math.floor(pIdx / subW);
    flags[pIdx] = FLAG_KNOWN;

    // Inpaint pixel p using weighted sum of known neighbors in radius
    const gx = startX + px;
    const gy = startY + py;
    const gIdx4 = (gy * width + gx) * 4;

    // Compute gradient of distance function at p for normal direction
    let gradX = 0;
    let gradY = 0;
    if (px > 0 && px < subW - 1) {
      gradX = (dist[py * subW + (px + 1)] - dist[py * subW + (px - 1)]) * 0.5;
    }
    if (py > 0 && py < subH - 1) {
      gradY = (dist[(py + 1) * subW + px] - dist[(py - 1) * subW + px]) * 0.5;
    }
    const gradLen = Math.sqrt(gradX * gradX + gradY * gradY);
    const normX = gradLen > 1e-4 ? gradX / gradLen : 0;
    const normY = gradLen > 1e-4 ? gradY / gradLen : 0;

    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let sumA = 0;
    let sumWeights = 0;

    for (let i = 0; i < neighborhood.length; i++) {
      const nb = neighborhood[i];
      const qx = px + nb.dx;
      const qy = py + nb.dy;

      if (qx >= 0 && qx < subW && qy >= 0 && qy < subH) {
        const qIdx = qy * subW + qx;
        if (flags[qIdx] === FLAG_KNOWN) {
          // Direction factor
          const dirDot = (nb.dx * normX + nb.dy * normY) / nb.dist;
          const dirFactor = Math.max(0.001, Math.abs(dirDot));

          // Geometric distance factor
          const dstFactor = 1.0 / nb.distSq;

          // Level set factor
          const levFactor = 1.0 / (1.0 + Math.abs(dist[pIdx] - dist[qIdx]));

          const weight = dirFactor * dstFactor * levFactor;

          const qgx = startX + qx;
          const qgy = startY + qy;
          const qIdx4 = (qgy * width + qgx) * 4;

          sumR += weight * pixels[qIdx4];
          sumG += weight * pixels[qIdx4 + 1];
          sumB += weight * pixels[qIdx4 + 2];
          sumA += weight * pixels[qIdx4 + 3];
          sumWeights += weight;
        }
      }
    }

    if (sumWeights > 0) {
      pixels[gIdx4] = Math.round(sumR / sumWeights);
      pixels[gIdx4 + 1] = Math.round(sumG / sumWeights);
      pixels[gIdx4 + 2] = Math.round(sumB / sumWeights);
      pixels[gIdx4 + 3] = Math.round(sumA / sumWeights);
    }

    // Update 4 neighbors
    for (const [dx, dy] of neighborOffsets) {
      const nx = px + dx;
      const ny = py + dy;
      if (nx >= 0 && nx < subW && ny >= 0 && ny < subH) {
        const nIdx = ny * subW + nx;
        if (flags[nIdx] === FLAG_INSIDE) {
          flags[nIdx] = FLAG_BAND;
          const newDist = solveEikonal(nx, ny, subW, subH, dist, flags);
          dist[nIdx] = newDist;
          heap.push(nIdx, newDist);
        } else if (flags[nIdx] === FLAG_BAND) {
          const newDist = solveEikonal(nx, ny, subW, subH, dist, flags);
          if (newDist < dist[nIdx]) {
            dist[nIdx] = newDist;
            heap.push(nIdx, newDist);
          }
        }
      }
    }

    processedCount++;
    if (onProgress && processedCount % reportStep === 0) {
      const pct = Math.min(99, Math.floor((processedCount / maskedCount) * 100));
      onProgress(pct);
    }
  }

  if (onProgress) onProgress(100);
  return createImageDataObject(pixels, width, height);
}

// Solve local Eikonal equation ||grad T|| = 1
function solveEikonal(
  x: number,
  y: number,
  w: number,
  h: number,
  dist: Float32Array,
  flags: Uint8Array
): number {
  let minX = INF;
  let minY = INF;

  if (x > 0 && flags[y * w + (x - 1)] === FLAG_KNOWN) {
    minX = Math.min(minX, dist[y * w + (x - 1)]);
  }
  if (x < w - 1 && flags[y * w + (x + 1)] === FLAG_KNOWN) {
    minX = Math.min(minX, dist[y * w + (x + 1)]);
  }

  if (y > 0 && flags[(y - 1) * w + x] === FLAG_KNOWN) {
    minY = Math.min(minY, dist[(y - 1) * w + x]);
  }
  if (y < h - 1 && flags[(y + 1) * w + x] === FLAG_KNOWN) {
    minY = Math.min(minY, dist[(y + 1) * w + x]);
  }

  if (minX === INF && minY === INF) return 1.0;
  if (minX === INF) return minY + 1.0;
  if (minY === INF) return minX + 1.0;

  const diff = Math.abs(minX - minY);
  if (diff >= 1.0) {
    return Math.min(minX, minY) + 1.0;
  } else {
    return (minX + minY + Math.sqrt(2.0 - diff * diff)) * 0.5;
  }
}

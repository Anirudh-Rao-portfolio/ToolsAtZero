import { InpaintOptions, InpaintJobResult } from "./types";
import { inpaintTelea } from "./telea";
import { inpaintNavierStokes } from "./navier-stokes";

/**
 * Self-contained Worker script string.
 * This runs in a separate Web Worker thread to keep the main UI responsive.
 */
const WORKER_SOURCE = `
  self.onmessage = function(e) {
    var data = e.data;
    if (data.type === 'START_INPAINT') {
      try {
        var startTime = Date.now();
        var width = data.width;
        var height = data.height;
        var options = data.options;
        var rawPixels = data.pixels; // Uint8ClampedArray
        var mask = data.mask; // Uint8Array

        var maskedPixels = 0;
        for (var i = 0; i < mask.length; i++) {
          if (mask[i] > 0) maskedPixels++;
        }

        if (maskedPixels === 0) {
          self.postMessage({
            type: 'SUCCESS',
            pixels: rawPixels,
            executionTimeMs: Date.now() - startTime,
            pixelsReconstructed: 0
          }, [rawPixels.buffer]);
          return;
        }

        // Bounding box
        var minX = width, minY = height, maxX = -1, maxY = -1;
        for (var y = 0; y < height; y++) {
          var rOff = y * width;
          for (var x = 0; x < width; x++) {
            if (mask[rOff + x] > 0) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        var pad = Math.max(4, options.radius + 2);
        var startX = Math.max(0, minX - pad);
        var startY = Math.max(0, minY - pad);
        var endX = Math.min(width - 1, maxX + pad);
        var endY = Math.min(height - 1, maxY + pad);

        var subW = endX - startX + 1;
        var subH = endY - startY + 1;
        var subTotal = subW * subH;

        if (options.algorithm === 'navier-stokes') {
          // Navier-Stokes implementation
          var r = new Float32Array(subTotal);
          var g = new Float32Array(subTotal);
          var b = new Float32Array(subTotal);
          var a = new Float32Array(subTotal);
          var isMasked = new Uint8Array(subTotal);

          for (var sy = 0; sy < subH; sy++) {
            var gy = startY + sy;
            var gRow = gy * width;
            var sRow = sy * subW;
            for (var sx = 0; sx < subW; sx++) {
              var gx = startX + sx;
              var sIdx = sRow + sx;
              var gIdx4 = (gRow + gx) * 4;
              r[sIdx] = rawPixels[gIdx4];
              g[sIdx] = rawPixels[gIdx4 + 1];
              b[sIdx] = rawPixels[gIdx4 + 2];
              a[sIdx] = rawPixels[gIdx4 + 3];
              if (mask[gRow + gx] > 0) isMasked[sIdx] = 1;
            }
          }

          var totalIters = Math.max(40, options.iterations || 80);
          var omega = 1.35;

          for (var iter = 0; iter < totalIters; iter++) {
            for (var sy = 1; sy < subH - 1; sy++) {
              var sRow = sy * subW;
              for (var sx = 1; sx < subW - 1; sx++) {
                var idx = sRow + sx;
                if (isMasked[idx] === 1) {
                  var up = idx - subW;
                  var down = idx + subW;
                  var left = idx - 1;
                  var right = idx + 1;

                  var avgR = (r[up] + r[down] + r[left] + r[right]) * 0.25;
                  var avgG = (g[up] + g[down] + g[left] + g[right]) * 0.25;
                  var avgB = (b[up] + b[down] + b[left] + b[right]) * 0.25;

                  r[idx] += omega * (avgR - r[idx]);
                  g[idx] += omega * (avgG - g[idx]);
                  b[idx] += omega * (avgB - b[idx]);
                }
              }
            }

            if (iter % 10 === 0) {
              self.postMessage({ type: 'PROGRESS', progress: Math.floor(((iter + 1) / totalIters) * 100) });
            }
          }

          for (var sy = 0; sy < subH; sy++) {
            var gy = startY + sy;
            var gRow = gy * width;
            var sRow = sy * subW;
            for (var sx = 0; sx < subW; sx++) {
              var sIdx = sRow + sx;
              if (isMasked[sIdx] === 1) {
                var gx = startX + sx;
                var gIdx4 = (gRow + gx) * 4;
                rawPixels[gIdx4] = Math.round(r[sIdx]);
                rawPixels[gIdx4 + 1] = Math.round(g[sIdx]);
                rawPixels[gIdx4 + 2] = Math.round(b[sIdx]);
              }
            }
          }
        } else {
          // Telea Fast Marching implementation in worker
          var INF = 1e6;
          var flags = new Uint8Array(subTotal);
          var dist = new Float32Array(subTotal);
          dist.fill(INF);

          for (var sy = 0; sy < subH; sy++) {
            var gy = startY + sy;
            var gRow = gy * width;
            var sRow = sy * subW;
            for (var sx = 0; sx < subW; sx++) {
              var gx = startX + sx;
              var sIdx = sRow + sx;
              if (mask[gRow + gx] > 0) {
                flags[sIdx] = 2; // INSIDE
              } else {
                flags[sIdx] = 0; // KNOWN
                dist[sIdx] = 0;
              }
            }
          }

          // Simple heap
          var heapIndices = new Int32Array(subTotal);
          var heapDists = new Float32Array(subTotal);
          var posInHeap = new Int32Array(subTotal);
          posInHeap.fill(-1);
          var heapSize = 0;

          function pushHeap(idx, d) {
            var pos = posInHeap[idx];
            if (pos >= 0) {
              if (d < heapDists[pos]) {
                heapDists[pos] = d;
                upHeap(pos);
              }
              return;
            }
            pos = heapSize++;
            heapIndices[pos] = idx;
            heapDists[pos] = d;
            posInHeap[idx] = pos;
            upHeap(pos);
          }

          function upHeap(i) {
            while (i > 0) {
              var p = (i - 1) >> 1;
              if (heapDists[i] < heapDists[p]) {
                swapHeap(i, p);
                i = p;
              } else break;
            }
          }

          function downHeap(i) {
            var half = heapSize >> 1;
            while (i < half) {
              var left = (i << 1) + 1;
              var right = left + 1;
              if (right < heapSize && heapDists[right] < heapDists[left]) left = right;
              if (heapDists[left] < heapDists[i]) {
                swapHeap(i, left);
                i = left;
              } else break;
            }
          }

          function swapHeap(a, b) {
            var tI = heapIndices[a], tD = heapDists[a];
            heapIndices[a] = heapIndices[b]; heapDists[a] = heapDists[b];
            heapIndices[b] = tI; heapDists[b] = tD;
            posInHeap[heapIndices[a]] = a; posInHeap[heapIndices[b]] = b;
          }

          function popHeap() {
            if (heapSize === 0) return -1;
            var minIdx = heapIndices[0];
            posInHeap[minIdx] = -1;
            var last = --heapSize;
            if (last > 0) {
              heapIndices[0] = heapIndices[last];
              heapDists[0] = heapDists[last];
              posInHeap[heapIndices[0]] = 0;
              downHeap(0);
            }
            return minIdx;
          }

          for (var sy = 0; sy < subH; sy++) {
            var sRow = sy * subW;
            for (var sx = 0; sx < subW; sx++) {
              var sIdx = sRow + sx;
              if (flags[sIdx] === 2) {
                var hasK = (sx > 0 && flags[sIdx - 1] === 0) ||
                           (sx < subW - 1 && flags[sIdx + 1] === 0) ||
                           (sy > 0 && flags[sIdx - subW] === 0) ||
                           (sy < subH - 1 && flags[sIdx + subW] === 0);
                if (hasK) {
                  flags[sIdx] = 1;
                  dist[sIdx] = 1.0;
                  pushHeap(sIdx, 1.0);
                }
              }
            }
          }

          var rad = Math.max(1, Math.floor(options.radius));
          var nbs = [];
          for (var dy = -rad; dy <= rad; dy++) {
            for (var dx = -rad; dx <= rad; dx++) {
              var dSq = dx * dx + dy * dy;
              if (dSq <= rad * rad && dSq > 0) {
                nbs.push({ dx: dx, dy: dy, distSq: dSq, dist: Math.sqrt(dSq) });
              }
            }
          }

          var doneCount = 0;
          var step = Math.max(50, Math.floor(maskedPixels / 20));

          while (heapSize > 0) {
            var pIdx = popHeap();
            if (pIdx < 0) break;
            var px = pIdx % subW;
            var py = Math.floor(pIdx / subW);
            flags[pIdx] = 0;

            var gx = startX + px;
            var gy = startY + py;
            var gIdx4 = (gy * width + gx) * 4;

            var gradX = 0, gradY = 0;
            if (px > 0 && px < subW - 1) gradX = (dist[py * subW + px + 1] - dist[py * subW + px - 1]) * 0.5;
            if (py > 0 && py < subH - 1) gradY = (dist[(py + 1) * subW + px] - dist[(py - 1) * subW + px]) * 0.5;
            var gLen = Math.sqrt(gradX * gradX + gradY * gradY);
            var nX = gLen > 1e-4 ? gradX / gLen : 0;
            var nY = gLen > 1e-4 ? gradY / gLen : 0;

            var sumR = 0, sumG = 0, sumB = 0, sumW = 0;
            for (var i = 0; i < nbs.length; i++) {
              var nb = nbs[i];
              var qx = px + nb.dx, qy = py + nb.dy;
              if (qx >= 0 && qx < subW && qy >= 0 && qy < subH) {
                var qIdx = qy * subW + qx;
                if (flags[qIdx] === 0) {
                  var dir = Math.max(0.001, Math.abs((nb.dx * nX + nb.dy * nY) / nb.dist));
                  var dst = 1.0 / nb.distSq;
                  var lev = 1.0 / (1.0 + Math.abs(dist[pIdx] - dist[qIdx]));
                  var w = dir * dst * lev;

                  var qgx = startX + qx, qgy = startY + qy;
                  var qIdx4 = (qgy * width + qgx) * 4;
                  sumR += w * rawPixels[qIdx4];
                  sumG += w * rawPixels[qIdx4 + 1];
                  sumB += w * rawPixels[qIdx4 + 2];
                  sumW += w;
                }
              }
            }

            if (sumW > 0) {
              rawPixels[gIdx4] = Math.round(sumR / sumW);
              rawPixels[gIdx4 + 1] = Math.round(sumG / sumW);
              rawPixels[gIdx4 + 2] = Math.round(sumB / sumW);
            }

            var neighbors = [
              px > 0 ? pIdx - 1 : -1,
              px < subW - 1 ? pIdx + 1 : -1,
              py > 0 ? pIdx - subW : -1,
              py < subH - 1 ? pIdx + subW : -1
            ];

            for (var j = 0; j < 4; j++) {
              var nIdx = neighbors[j];
              if (nIdx >= 0) {
                if (flags[nIdx] === 2) {
                  flags[nIdx] = 1;
                  var nd = solveEikonalWorker(nIdx % subW, Math.floor(nIdx / subW), subW, subH, dist, flags);
                  dist[nIdx] = nd;
                  pushHeap(nIdx, nd);
                } else if (flags[nIdx] === 1) {
                  var nd = solveEikonalWorker(nIdx % subW, Math.floor(nIdx / subW), subW, subH, dist, flags);
                  if (nd < dist[nIdx]) {
                    dist[nIdx] = nd;
                    pushHeap(nIdx, nd);
                  }
                }
              }
            }

            doneCount++;
            if (doneCount % step === 0) {
              self.postMessage({ type: 'PROGRESS', progress: Math.min(99, Math.floor((doneCount / maskedPixels) * 100)) });
            }
          }
        }

        self.postMessage({
          type: 'SUCCESS',
          pixels: rawPixels,
          executionTimeMs: Date.now() - startTime,
          pixelsReconstructed: maskedPixels
        }, [rawPixels.buffer]);

      } catch (err) {
        self.postMessage({ type: 'ERROR', error: String(err && err.message ? err.message : err) });
      }
    }
  };

  function solveEikonalWorker(x, y, w, h, dist, flags) {
    var INF = 1e6;
    var minX = INF, minY = INF;
    if (x > 0 && flags[y * w + x - 1] === 0) minX = Math.min(minX, dist[y * w + x - 1]);
    if (x < w - 1 && flags[y * w + x + 1] === 0) minX = Math.min(minX, dist[y * w + x + 1]);
    if (y > 0 && flags[(y - 1) * w + x] === 0) minY = Math.min(minY, dist[(y - 1) * w + x]);
    if (y < h - 1 && flags[(y + 1) * w + x] === 0) minY = Math.min(minY, dist[(y + 1) * w + x]);

    if (minX === INF && minY === INF) return 1.0;
    if (minX === INF) return minY + 1.0;
    if (minY === INF) return minX + 1.0;
    var diff = Math.abs(minX - minY);
    if (diff >= 1.0) return Math.min(minX, minY) + 1.0;
    return (minX + minY + Math.sqrt(2.0 - diff * diff)) * 0.5;
  }
`;

export class InpaintWorkerController {
  private worker: Worker | null = null;
  private currentJobReject: ((reason?: unknown) => void) | null = null;

  async processInpaint(
    imageData: ImageData,
    mask: Uint8Array,
    options: InpaintOptions
  ): Promise<InpaintJobResult> {
    const startTime = Date.now();
    let pixelsReconstructed = 0;
    for (let i = 0; i < mask.length; i++) {
      if (mask[i] > 0) pixelsReconstructed++;
    }

    if (pixelsReconstructed === 0) {
      if (options.onProgress) options.onProgress(100);
      return {
        id: String(Date.now()),
        success: true,
        imageData: new ImageData(new Uint8ClampedArray(imageData.data), imageData.width, imageData.height),
        executionTimeMs: 0,
        pixelsReconstructed: 0,
      };
    }

    // Attempt Web Worker first
    if (typeof window !== "undefined" && typeof Worker !== "undefined") {
      try {
        return await this.runInWorker(imageData, mask, options, pixelsReconstructed);
      } catch (err: unknown) {
        console.warn("Worker processing failed or canceled, falling back to sync:", err);
        if (err instanceof Error && err.name === "AbortError") {
          throw err;
        }
      }
    }

    // Direct synchronous fallback
    try {
      let resultData: ImageData;
      if (options.algorithm === "navier-stokes") {
        resultData = inpaintNavierStokes(
          imageData,
          mask,
          options.radius,
          options.iterations || 80,
          options.onProgress
        );
      } else {
        resultData = inpaintTelea(
          imageData,
          mask,
          options.radius,
          options.onProgress
        );
      }

      return {
        id: String(Date.now()),
        success: true,
        imageData: resultData,
        executionTimeMs: Date.now() - startTime,
        pixelsReconstructed,
      };
    } catch (err: unknown) {
      return {
        id: String(Date.now()),
        success: false,
        error: err instanceof Error ? err.message : String(err),
        executionTimeMs: Date.now() - startTime,
        pixelsReconstructed: 0,
      };
    }
  }

  private runInWorker(
    imageData: ImageData,
    mask: Uint8Array,
    options: InpaintOptions,
    pixelsReconstructed: number
  ): Promise<InpaintJobResult> {
    return new Promise((resolve, reject) => {
      this.cancel(); // Terminate any existing job

      this.currentJobReject = reject;
      const blob = new Blob([WORKER_SOURCE], { type: "application/javascript" });
      const workerUrl = URL.createObjectURL(blob);
      const worker = new Worker(workerUrl);
      this.worker = worker;

      worker.onmessage = (e: MessageEvent) => {
        const msg = e.data;
        if (msg.type === "PROGRESS") {
          if (options.onProgress) options.onProgress(msg.progress);
        } else if (msg.type === "SUCCESS") {
          URL.revokeObjectURL(workerUrl);
          this.worker = null;
          this.currentJobReject = null;
          const resultImg = new ImageData(msg.pixels, imageData.width, imageData.height);
          resolve({
            id: String(Date.now()),
            success: true,
            imageData: resultImg,
            executionTimeMs: msg.executionTimeMs,
            pixelsReconstructed,
          });
        } else if (msg.type === "ERROR") {
          URL.revokeObjectURL(workerUrl);
          this.worker = null;
          this.currentJobReject = null;
          resolve({
            id: String(Date.now()),
            success: false,
            error: msg.error,
            executionTimeMs: 0,
            pixelsReconstructed: 0,
          });
        }
      };

      worker.onerror = (e) => {
        URL.revokeObjectURL(workerUrl);
        this.worker = null;
        this.currentJobReject = null;
        reject(new Error(e.message || "Worker error occurred during inpainting."));
      };

      // Clone pixel buffer to transfer to worker
      const pixelsCopy = new Uint8ClampedArray(imageData.data);
      const maskCopy = new Uint8Array(mask);

      worker.postMessage(
        {
          type: "START_INPAINT",
          width: imageData.width,
          height: imageData.height,
          pixels: pixelsCopy,
          mask: maskCopy,
          options: {
            algorithm: options.algorithm,
            radius: options.radius,
            iterations: options.iterations || 80,
          },
        },
        [pixelsCopy.buffer]
      );
    });
  }

  cancel() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    if (this.currentJobReject) {
      const abortError = new Error("Inpainting job was cancelled by user.");
      abortError.name = "AbortError";
      this.currentJobReject(abortError);
      this.currentJobReject = null;
    }
  }
}

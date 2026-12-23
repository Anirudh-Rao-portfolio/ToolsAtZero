// Vision worker for OCR (Tesseract.js) and image captioning (Transformers.js)
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.2';

env.backends.onnx.wasm.wasmPaths = '/wasm/';
env.allowLocalModels = false;

import Tesseract from 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.0/+esm';

let captioner = null;
let tesseractWorker = null;

async function getTesseractWorker() {
  if (tesseractWorker) return tesseractWorker;

  tesseractWorker = await Tesseract.createWorker('eng', 1, {
    workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.0/dist/worker.min.js',
    corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.0/tesseract-core.wasm',
    logger: (m) => {
      if (m.status === 'recognizing text') {
        self.postMessage({ type: 'progress', progress: m.progress, status: 'OCR processing...' });
      }
    },
  });
  return tesseractWorker;
}

self.onmessage = async function (e) {
  const { type, image, model } = e.data;

  if (type === 'load-caption') {
    try {
      const targetModel = model || 'Xenova/vit-gpt2-image-captioning';
      if (captioner) {
        self.postMessage({ type: 'status', status: 'ready' });
        return;
      }

      self.postMessage({ type: 'status', status: 'init' });

      captioner = await pipeline('image-to-text', targetModel, {
        progress_callback: (data) => {
          if (data.status === 'progress') {
            self.postMessage({
              type: 'progress',
              file: data.file,
              progress: data.progress,
              loaded: data.loaded,
              total: data.total
            });
            self.postMessage({ type: 'status', status: 'progress', progress: data.progress });
          }
        }
      });

      self.postMessage({ type: 'status', status: 'ready' });
    } catch (err) {
      console.error('Failed to load caption model:', err);
      self.postMessage({ type: 'status', status: 'error', error: err.message || String(err) });
    }
  }

  if (type === 'load-ocr') {
    try {
      if (tesseractWorker) {
        self.postMessage({ type: 'status', status: 'ready' });
        return;
      }

      self.postMessage({ type: 'status', status: 'init' });
      await getTesseractWorker();
      self.postMessage({ type: 'status', status: 'ready' });
    } catch (err) {
      console.error('Failed to load OCR engine:', err);
      self.postMessage({ type: 'status', status: 'error', error: err.message || String(err) });
    }
  }

  if (type === 'caption') {
    if (!captioner) {
      self.postMessage({ type: 'status', status: 'error', error: 'Caption model not loaded. Please wait for initialization.' });
      return;
    }
    try {
      const result = await captioner(image);
      self.postMessage({ type: 'result', output: result[0]?.generated_text });
    } catch (err) {
      self.postMessage({ type: 'error', error: err.message || String(err) });
    }
  }

  if (type === 'ocr') {
    if (!tesseractWorker) {
      self.postMessage({ type: 'status', status: 'error', error: 'OCR engine not loaded. Please wait for initialization.' });
      return;
    }
    try {
      const worker = await getTesseractWorker();
      const { data: { text } } = await worker.recognize(image);
      self.postMessage({ type: 'result', output: text });
    } catch (err) {
      self.postMessage({ type: 'error', error: err.message || String(err) });
    }
  }

  if (type === 'CONVERT_ARW_TO_WEBP') {
    const { buffer, index } = e.data;
    const tStart = performance.now();
    let heartbeatId;

    const diagnostics = {
      make: "Unknown",
      model: "Unknown",
      orientation: 1,
      candidatesFoundCount: 0,
      candidates: [],
      selectedOffset: null,
      selectedSize: null,
      createImageBitmap: "not_reached",
      offscreenCanvas: "not_reached",
      webpEncoding: "not_reached",
      errorMessage: "",
      processingTimeMs: 0
    };

    try {
      // Start 5s heartbeat indicator
      heartbeatId = setInterval(() => {
        self.postMessage({ type: 'PROGRESS', index, phase: 'HEARTBEAT', message: 'Converting...' });
      }, 5000);

      // 1. Metadata parse
      const tMetaStart = performance.now();
      const meta = parseCameraMetadata(buffer);
      diagnostics.make = meta.make;
      diagnostics.model = meta.model;
      diagnostics.orientation = meta.orientation;
      const tMetaEnd = performance.now();

      // 2. JPEG Scan & Candidate Discovery
      self.postMessage({ type: 'PROGRESS', index, phase: 'EXTRACTING', message: 'Scanning RAW...' });
      const tScanStart = performance.now();
      const bytes = new Uint8Array(buffer);
      const candidates = findJpegCandidates(bytes);
      const tScanEnd = performance.now();

      diagnostics.candidates = candidates.map((c, idx) => ({
        index: idx + 1,
        startOffset: c.startOffset,
        endOffset: c.endOffset,
        size: c.size,
        width: c.width,
        height: c.height,
        sofMarker: c.sofMarker ? "0x" + c.sofMarker.toString(16).toUpperCase() : "Unknown",
        hasExif: c.hasExif ? "Yes" : "No",
        decodeStatus: "Skipped",
        decodeError: "",
        decodeTimeMs: 0
      }));
      diagnostics.candidatesFoundCount = candidates.length;

      if (candidates.length === 0) {
        throw new Error("No embedded JPEG preview found in Sony RAW file.");
      }

      self.postMessage({ type: 'PROGRESS', index, phase: 'EXTRACTING', message: `Found ${candidates.length} JPEG candidates` });

      // 3. Rank Candidates
      const ranked = rankCandidates(candidates);

      // 4. Sequential Decode
      let decodedBitmap = null;
      let selectedCandidate = null;
      const tDecodeStart = performance.now();
      diagnostics.createImageBitmap = "pending";

      for (let i = 0; i < ranked.length; i++) {
        const candidate = ranked[i];
        const diagCand = diagnostics.candidates.find(c => c.startOffset === candidate.startOffset);
        const tDecCandStart = performance.now();

        self.postMessage({ type: 'PROGRESS', index, phase: 'DECODING', message: `Testing candidate ${i + 1}/${ranked.length}...` });

        try {
          const jpegBuffer = buffer.slice(candidate.startOffset, candidate.endOffset);
          const blob = new Blob([jpegBuffer], { type: 'image/jpeg' });
          
          decodedBitmap = await createImageBitmap(blob);
          selectedCandidate = candidate;
          
          if (diagCand) {
            diagCand.decodeStatus = "Success";
            diagCand.decodeTimeMs = performance.now() - tDecCandStart;
          }
          diagnostics.createImageBitmap = "success";
          diagnostics.selectedOffset = candidate.startOffset;
          diagnostics.selectedSize = candidate.size;
          break; // Decoder success!
        } catch (err) {
          console.warn(`[Worker] Failed to decode candidate #${i + 1} (${candidate.width}x${candidate.height}, ${candidate.size} bytes):`, err.message);
          if (diagCand) {
            diagCand.decodeStatus = "Failed";
            diagCand.decodeError = err.message;
            diagCand.decodeTimeMs = performance.now() - tDecCandStart;
          }
        }
      }

      const tDecodeEnd = performance.now();

      if (!decodedBitmap || !selectedCandidate) {
        throw new Error("No valid preview JPEG could be decoded from any of the candidates found.");
      }

      // 5. Drawing & Canvas
      self.postMessage({ type: 'PROGRESS', index, phase: 'ENCODING', message: 'Encoding WebP...' });
      diagnostics.offscreenCanvas = "pending";
      const tDrawStart = performance.now();
      
      let canvas, ctx;
      try {
        canvas = new OffscreenCanvas(decodedBitmap.width, decodedBitmap.height);
        ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error("Could not obtain OffscreenCanvas 2D context.");
        }
        ctx.drawImage(decodedBitmap, 0, 0);
        decodedBitmap.close(); // Clean up image bitmap memory
        diagnostics.offscreenCanvas = "success";
      } catch (err) {
        diagnostics.offscreenCanvas = "failed";
        throw err;
      }
      const tDrawEnd = performance.now();

      // 6. WebP Encoding
      diagnostics.webpEncoding = "pending";
      const tEncodeStart = performance.now();
      let webpBuffer;
      try {
        const webpBlob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.85 });
        webpBuffer = await webpBlob.arrayBuffer();
        canvas.width = 0; // Release canvas context memory
        canvas.height = 0;
        diagnostics.webpEncoding = "success";
      } catch (err) {
        diagnostics.webpEncoding = "failed";
        throw err;
      }
      const tEncodeEnd = performance.now();

      const tEnd = performance.now();
      diagnostics.processingTimeMs = tEnd - tStart;

      console.log(`[Worker Success Report] File index ${index}:
  - Metadata Parse: ${(tMetaEnd - tMetaStart).toFixed(2)}ms
  - JPEG Scan: ${(tScanEnd - tScanStart).toFixed(2)}ms
  - Decode: ${(tDecodeEnd - tDecodeStart).toFixed(2)}ms
  - Canvas Draw: ${(tDrawEnd - tDrawStart).toFixed(2)}ms
  - WebP Encode: ${(tEncodeEnd - tEncodeStart).toFixed(2)}ms
  - Total Worker Time: ${(tEnd - tStart).toFixed(2)}ms`);

      self.postMessage(
        {
          type: 'SUCCESS',
          index: index,
          buffer: webpBuffer
        },
        [webpBuffer] // Transfer WebP ArrayBuffer back to main thread
      );
    } catch (error) {
      const errMsg = error.message || String(error);
      diagnostics.errorMessage = errMsg;
      diagnostics.processingTimeMs = performance.now() - tStart;

      // Group parser/decode errors into structured categories
      let errorCategory = "Internal Parser Error";
      if (errMsg.includes("No embedded JPEG preview")) {
        errorCategory = "Corrupt RAW";
      } else if (errMsg.includes("No valid preview JPEG")) {
        errorCategory = "Decode Failure";
      } else if (errMsg.includes("OffscreenCanvas") || errMsg.includes("context")) {
        errorCategory = "Canvas Failure";
      } else if (errMsg.includes("convertToBlob") || errMsg.includes("WebP")) {
        errorCategory = "Encoding Failure";
      } else if (errMsg.includes("validation") || errMsg.includes("bounds")) {
        errorCategory = "Unsupported RAW";
      }

      console.error("[Worker Diagnostic Report] Conversion failed for index:", index, JSON.stringify(diagnostics, null, 2));

      self.postMessage({
        type: 'ERROR',
        index: index,
        message: errMsg,
        diagnostics: {
          ...diagnostics,
          errorCategory
        }
      });
    } finally {
      if (heartbeatId) {
        clearInterval(heartbeatId);
      }
    }
  }
};

function parseCameraMetadata(arrayBuffer) {
  try {
    const view = new DataView(arrayBuffer);
    if (view.byteLength < 8) return { make: "Unknown", model: "Unknown", orientation: 1 };

    const isLittleEndian = view.getUint16(0) === 0x4949; // "II"
    const magic = view.getUint16(2, isLittleEndian);
    if (magic !== 42) return { make: "Unknown", model: "Unknown", orientation: 1 };

    const ifdOffset = view.getUint32(4, isLittleEndian);
    if (ifdOffset === 0 || ifdOffset + 2 > view.byteLength) return { make: "Unknown", model: "Unknown", orientation: 1 };

    const numEntries = view.getUint16(ifdOffset, isLittleEndian);
    let make = "Unknown";
    let model = "Unknown";
    let orientation = 1;

    const MAKE_TAG = 0x010f;
    const MODEL_TAG = 0x0110;
    const ORIENTATION_TAG = 0x0112;

    for (let i = 0; i < numEntries; i++) {
      const entryOffset = ifdOffset + 2 + i * 12;
      if (entryOffset + 12 > view.byteLength) break;

      const tag = view.getUint16(entryOffset, isLittleEndian);
      const count = view.getUint32(entryOffset + 4, isLittleEndian);
      const valueOffset = view.getUint32(entryOffset + 8, isLittleEndian);

      if (tag === MAKE_TAG || tag === MODEL_TAG) {
        let strBytes = [];
        if (count <= 4) {
          for (let j = 0; j < count; j++) {
            const b = (valueOffset >> (j * 8)) & 0xFF;
            if (b !== 0) strBytes.push(b);
          }
        } else {
          if (valueOffset + count <= view.byteLength) {
            const bytes = new Uint8Array(arrayBuffer, valueOffset, count);
            for (let j = 0; j < count; j++) {
              if (bytes[j] !== 0) strBytes.push(bytes[j]);
            }
          }
        }
        const str = String.fromCharCode(...strBytes).trim();
        if (tag === MAKE_TAG) make = str;
        if (tag === MODEL_TAG) model = str;
      } else if (tag === ORIENTATION_TAG) {
        orientation = valueOffset & 0xFFFF;
      }
    }
    return { make, model, orientation };
  } catch (e) {
    return { make: "Unknown (Error)", model: "Unknown (Error)", orientation: 1 };
  }
}

function parseJpegStructure(bytes, startOffset) {
  const len = bytes.length;
  let offset = startOffset;

  // 1. Verify SOI (Start of Image)
  if (offset + 2 > len) return null;
  if (bytes[offset] !== 0xFF || bytes[offset+1] !== 0xD8) {
    return null;
  }

  offset += 2;

  let width = 0;
  let height = 0;
  let sofMarker = null;
  let hasExif = false;
  let sosFound = false;

  // Check APP1 segment at start
  if (offset + 4 <= len) {
    if (bytes[offset] === 0xFF && bytes[offset+1] === 0xE1) {
      hasExif = true;
    }
  }

  // 2. Sequential segment scan
  while (offset < len - 1) {
    if (bytes[offset] !== 0xFF) {
      return null; // Corrupted marker synchronization
    }

    const marker = bytes[offset+1];

    // EOI (End of Image) found
    if (marker === 0xD9) {
      return {
        startOffset,
        endOffset: offset + 2,
        width,
        height,
        sofMarker,
        hasExif,
        isValid: (width > 0 && height > 0)
      };
    }

    // Standalone markers
    if (marker === 0xD8 || marker === 0x01 || (marker >= 0xD0 && marker <= 0xD7)) {
      offset += 2;
      continue;
    }

    // SOS (Start of Scan): entropy-coded stream follows
    if (marker === 0xDA) {
      sosFound = true;
      offset += 2;
      
      // Scanning compressed entropy-coded data defensively
      while (offset < len - 1) {
        if (bytes[offset] === 0xFF) {
          const next = bytes[offset+1];
          if (next === 0xD9) {
            return {
              startOffset,
              endOffset: offset + 2,
              width,
              height,
              sofMarker,
              hasExif,
              isValid: (width > 0 && height > 0)
            };
          }
          if (next === 0x00 || (next >= 0xD0 && next <= 0xD7)) {
            offset += 2;
            continue;
          }
          break; // Any other marker exits scan to outer loop
        }
        offset++;
      }
      continue;
    }

    // Segment size bounds check
    if (offset + 4 > len) return null;
    const segmentLength = (bytes[offset+2] << 8) | bytes[offset+3];
    if (segmentLength < 2 || offset + 2 + segmentLength > len) {
      return null;
    }

    // Generic SOF marker check: 0xC0 to 0xCF (except 0xC4 and 0xCC)
    if (marker >= 0xC0 && marker <= 0xCF && marker !== 0xC4 && marker !== 0xCC) {
      if (!sosFound) { // SOF markers MUST precede SOS segment
        if (offset + 9 <= len) {
          height = (bytes[offset+5] << 8) | bytes[offset+6];
          width = (bytes[offset+7] << 8) | bytes[offset+8];
          sofMarker = marker;
        }
      }
    }

    offset += 2 + segmentLength;
  }

  return null;
}

function findJpegCandidates(bytes) {
  const len = bytes.length;
  const candidates = [];
  const MAX_CANDIDATES = 20;

  for (let i = 0; i < len - 2; i++) {
    if (bytes[i] === 0xFF && bytes[i+1] === 0xD8 && bytes[i+2] === 0xFF) {
      const startOffset = i;
      const parsed = parseJpegStructure(bytes, startOffset);

      if (parsed && parsed.isValid) {
        candidates.push({
          startOffset: parsed.startOffset,
          endOffset: parsed.endOffset,
          size: parsed.endOffset - parsed.startOffset,
          width: parsed.width,
          height: parsed.height,
          sofMarker: parsed.sofMarker,
          hasExif: parsed.hasExif
        });

        if (candidates.length >= MAX_CANDIDATES) {
          console.warn(`[Worker] Reached candidate cap of ${MAX_CANDIDATES}. Stopping scanner.`);
          break;
        }
        i = parsed.endOffset - 1; // Skip forward
      }
    }
  }
  return candidates;
}

function rankCandidates(candidates) {
  return candidates.sort((a, b) => {
    const areaA = a.width * a.height;
    const areaB = b.width * b.height;

    if (areaA !== areaB) {
      return areaB - areaA; // Resolution descending
    }
    if (a.hasExif !== b.hasExif) {
      return a.hasExif ? -1 : 1; // EXIF first
    }
    return b.size - a.size; // Size descending
  });
}

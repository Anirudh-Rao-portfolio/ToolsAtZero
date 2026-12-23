// Universal Web Worker for ToolsAtZero Converter Platform

async function genericRawDecode(arrayBuffer, diagnostics, formatName) {
  // 1. Metadata parse
  const meta = parseCameraMetadata(arrayBuffer);
  diagnostics.make = meta.make !== "Unknown" ? meta.make : formatName.split(" ")[0];
  diagnostics.model = meta.model !== "Unknown" ? meta.model : formatName.split(" ")[1] || "Camera";
  diagnostics.orientation = meta.orientation;

  // 2. JPEG Scan & Candidate Discovery
  const bytes = new Uint8Array(arrayBuffer);
  const candidates = findJpegCandidates(bytes);
  
  diagnostics.candidates = candidates.map((c, idx) => ({
    index: idx + 1,
    startOffset: c.startOffset,
    endOffset: c.endOffset,
    size: c.size,
    width: c.width,
    height: c.height,
    sofMarker: "0x" + c.sofMarker.toString(16).toUpperCase(),
    hasExif: c.hasExif ? "Yes" : "No",
    decodeStatus: "Pending",
    decodeTimeMs: null,
    decodeError: null
  }));
  diagnostics.candidatesFoundCount = candidates.length;

  if (candidates.length === 0) {
    throw new Error(`No embedded JPEG preview candidate found in ${formatName} metadata.`);
  }

  // 3. Candidate Ranking
  const ranked = rankCandidates(candidates);
  const best = ranked[0];
  diagnostics.selectedOffset = best.startOffset;
  diagnostics.selectedSize = best.size;

  // 4. Extract and decode best candidate
  const bestDiagIndex = diagnostics.candidates.findIndex(c => c.startOffset === best.startOffset);
  const tDecodeStart = performance.now();
  
  try {
    const jpegBytes = bytes.subarray(best.startOffset, best.endOffset);
    const jpegBlob = new Blob([jpegBytes], { type: "image/jpeg" });
    
    // Native browser decoding to hardware ImageBitmap
    const bitmap = await createImageBitmap(jpegBlob);
    
    if (bestDiagIndex !== -1) {
      diagnostics.candidates[bestDiagIndex].decodeStatus = "Success";
      diagnostics.candidates[bestDiagIndex].decodeTimeMs = performance.now() - tDecodeStart;
    }
    
    return bitmap;
  } catch (decodeErr) {
    if (bestDiagIndex !== -1) {
      diagnostics.candidates[bestDiagIndex].decodeStatus = "Failed";
      diagnostics.candidates[bestDiagIndex].decodeTimeMs = performance.now() - tDecodeStart;
      diagnostics.candidates[bestDiagIndex].decodeError = decodeErr.message || String(decodeErr);
    }
    throw new Error(`Failed to decode best JPEG candidate: ${decodeErr.message}`);
  }
}

const Decoders = {
  "sony-decoder": {
    decode: async (arrayBuffer, diagnostics) => genericRawDecode(arrayBuffer, diagnostics, "Sony RAW")
  },
  "canon-cr2-decoder": {
    decode: async (arrayBuffer, diagnostics) => genericRawDecode(arrayBuffer, diagnostics, "Canon CR2")
  },
  "canon-cr3-decoder": {
    decode: async (arrayBuffer, diagnostics) => genericRawDecode(arrayBuffer, diagnostics, "Canon CR3")
  },
  "nikon-nef-decoder": {
    decode: async (arrayBuffer, diagnostics) => genericRawDecode(arrayBuffer, diagnostics, "Nikon NEF")
  },
  "adobe-dng-decoder": {
    decode: async (arrayBuffer, diagnostics) => genericRawDecode(arrayBuffer, diagnostics, "Adobe DNG")
  }
};

self.onmessage = async (e) => {
  const { type, index, pluginId, buffer, outputFormat, options = {} } = e.data;

  if (type !== "CONVERT") return;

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
    // 5s Heartbeat to prevent watchdog triggers
    heartbeatId = setInterval(() => {
      self.postMessage({ type: 'PROGRESS', index, phase: 'HEARTBEAT', message: 'Converting...' });
    }, 5000);

    // 1. Get Decoder
    const decoder = Decoders[pluginId];
    if (!decoder) {
      throw new Error(`Unsupported decoder plugin: ${pluginId}`);
    }

    self.postMessage({ type: 'PROGRESS', index, phase: 'EXTRACTING', message: 'Reading RAW...' });

    // 2. Decode RAW to Intermediate ImageBitmap
    const imageBitmap = await decoder.decode(buffer, diagnostics);
    diagnostics.createImageBitmap = "success";

    self.postMessage({ type: 'PROGRESS', index, phase: 'ENCODING', message: 'Encoding Output...' });

    // 3. Universal OffscreenCanvas drawing and encoding
    const tDrawStart = performance.now();
    const canvas = new OffscreenCanvas(imageBitmap.width, imageBitmap.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not acquire OffscreenCanvas 2D context");
    }
    ctx.drawImage(imageBitmap, 0, 0);
    diagnostics.offscreenCanvas = "success";
    const tDrawEnd = performance.now();

    // Perform resizing if requested
    if (options.resize && options.maxWidth && options.maxHeight) {
      // Future expansion: resizing canvas logic
    }

    // Convert to target Blob
    const tEncodeStart = performance.now();
    let targetType = "image/webp";
    let targetQuality = options.quality !== undefined ? options.quality : 0.85;

    if (outputFormat === "jpg" || outputFormat === "jpeg") {
      targetType = "image/jpeg";
    } else if (outputFormat === "png") {
      targetType = "image/png";
    } else if (outputFormat === "webp") {
      targetType = "image/webp";
    }

    let outputBuffer;
    try {
      const outputBlob = await canvas.convertToBlob({ type: targetType, quality: targetQuality });
      outputBuffer = await outputBlob.arrayBuffer();
      
      // Free Canvas Context RAM
      canvas.width = 0;
      canvas.height = 0;
      diagnostics.webpEncoding = "success";
    } catch (err) {
      diagnostics.webpEncoding = "failed";
      throw err;
    }
    const tEncodeEnd = performance.now();

    // Release Intermediate Bitmap memory
    imageBitmap.close();

    const tEnd = performance.now();
    diagnostics.processingTimeMs = tEnd - tStart;

    self.postMessage(
      {
        type: 'SUCCESS',
        index: index,
        buffer: outputBuffer,
        diagnostics
      },
      [outputBuffer] // Zero-copy ArrayBuffer Transfer
    );

  } catch (error) {
    const errMsg = error.message || String(error);
    diagnostics.errorMessage = errMsg;
    diagnostics.processingTimeMs = performance.now() - tStart;

    let errorCategory = "Internal Parser Error";
    if (errMsg.includes("No embedded JPEG preview")) {
      errorCategory = "Corrupt RAW";
    } else if (errMsg.includes("No valid preview JPEG") || errMsg.includes("decode")) {
      errorCategory = "Decode Failure";
    } else if (errMsg.includes("OffscreenCanvas") || errMsg.includes("context")) {
      errorCategory = "Canvas Failure";
    } else if (errMsg.includes("convertToBlob")) {
      errorCategory = "Encoding Failure";
    }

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
};

// --- SONY ARW DECODER HELPER FUNCTIONS ---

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

  if (offset + 4 <= len) {
    if (bytes[offset] === 0xFF && bytes[offset+1] === 0xE1) {
      hasExif = true;
    }
  }

  while (offset < len - 1) {
    if (bytes[offset] !== 0xFF) {
      return null;
    }

    const marker = bytes[offset+1];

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

    if (marker === 0xD8 || marker === 0x01 || (marker >= 0xD0 && marker <= 0xD7)) {
      offset += 2;
      continue;
    }

    if (marker === 0xDA) {
      sosFound = true;
      offset += 2;
      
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
          break;
        }
        offset++;
      }
      continue;
    }

    if (offset + 4 > len) return null;
    const segmentLength = (bytes[offset+2] << 8) | bytes[offset+3];
    if (segmentLength < 2 || offset + 2 + segmentLength > len) {
      return null;
    }

    if (marker >= 0xC0 && marker <= 0xCF && marker !== 0xC4 && marker !== 0xCC) {
      if (!sosFound) {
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
          break;
        }
        i = parsed.endOffset - 1;
      }
    }
  }
  return candidates;
}

function rankCandidates(candidates) {
  return candidates.slice().sort((a, b) => {
    const areaA = a.width * a.height;
    const areaB = b.width * b.height;

    if (areaA !== areaB) {
      return areaB - areaA;
    }
    if (a.hasExif !== b.hasExif) {
      return a.hasExif ? -1 : 1;
    }
    return b.size - a.size;
  });
}

importScripts("https://cdn.jsdelivr.net/npm/fflate@0.8.2/lib/browser.min.js");

self.onmessage = async (e) => {
  const { files } = e.data; // Array of { name, buffer }

  try {
    self.postMessage({ type: 'PROGRESS', message: 'Preparing ZIP...' });
    const zipMap = {};
    for (const f of files) {
      zipMap[f.name] = new Uint8Array(f.buffer);
    }

    self.postMessage({ type: 'PROGRESS', message: 'Compressing...' });
    const zipped = fflate.zipSync(zipMap);

    self.postMessage({ type: 'PROGRESS', message: 'Packaging...' });
    self.postMessage({ type: 'SUCCESS', buffer: zipped.buffer }, [zipped.buffer]);
  } catch (err) {
    self.postMessage({ type: 'ERROR', message: err.message || String(err) });
  }
};

export interface FileItem {
  id: string;
  name: string;
  size: number;
  status: "queued" | "reading" | "extracting" | "encoding" | "done" | "error";
  progress: number;
  blob?: Blob;
  errorMsg?: string;
  statusText?: string;
  diagnostics?: any;
  retryCount?: number;
  startedAt?: number;
  selected?: boolean;
  file: File;
}

export interface PoolWorker {
  id: number;
  worker: Worker;
  activeItemId: string | null;
  lastProgress: number;
  watchdogId: any;
}

export interface ConverterConfig {
  slug: string;
  title: string;
  description: string;
  pluginId: string;
  defaultOutput: string;
  supportedOutputs: string[];
  capabilities: {
    quality?: boolean;
    resize?: boolean;
    metadata?: boolean;
  };
}

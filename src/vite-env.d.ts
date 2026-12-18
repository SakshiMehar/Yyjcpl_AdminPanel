/// <reference types="vite/client" />

// Fontsource's package entry is a CSS side-effect import without TypeScript declarations.
declare module '@fontsource-variable/inter';

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_PROXY_TARGET?: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly VITE_USE_SAMPLE_DATA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

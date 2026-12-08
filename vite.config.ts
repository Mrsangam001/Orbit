import { createRequire } from 'node:module';
import { fileURLToPath, URL } from 'node:url';
import { compile } from 'tailwindcss';
import { defineConfig, type Plugin } from 'vite';

function orbitUtilities(): Plugin {
  return {
    name: 'orbit-tailwind',
    enforce: 'pre',
    async transform(source, id) {
      if (!id.endsWith('/src/styles/tailwind.css')) return;
      const sheet = await compile(source);
      return { code: sheet.build(['sr-only', 'flex', 'items-center', 'justify-between']), map: null };
    },
  };
}

const require = createRequire(import.meta.url);
function environmentFile() {
  try {
    require.resolve('@react-three/drei');
    return './src/three/materials/DreiEnvironment.jsx';
  } catch {
    return './src/three/materials/RoomLights.tsx';
  }
}
export default defineConfig({
  plugins: [orbitUtilities()],
  esbuild: { jsx: 'automatic' },
  resolve: {
    alias: { '#orbit-lighting': fileURLToPath(new URL(environmentFile(), import.meta.url)) },
    dedupe: ['react', 'react-dom', 'three', '@react-three/fiber'],
  },
  server: { host: '127.0.0.1', port: 4175, strictPort: true },
  preview: { host: '127.0.0.1', port: 4175, strictPort: true },
  build: {
    outDir: 'dist/orbit',
    chunkSizeWarningLimit: 850,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const path = id.replaceAll('\\','/');
          if (path.includes('/node_modules/three/')) return 'three';
          if (path.includes('/node_modules/@react-three/')) return 'fiber';
          if (['react','react-dom','scheduler'].some(name=>path.includes('/node_modules/'+name+'/'))) return 'react';
        },
      },
    },
  },
});

import { defineConfig } from 'tsup'

const shared = {
  outDir: 'dist',
  minify: true,
  injectStyle: false,
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
}

export default defineConfig([
  // npm 产物：ESM + CJS，react / react-dom 交给消费者
  {
    ...shared,
    entry: { index: 'src/index.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    external: ['react', 'react-dom', 'react-dom/client'],
  },
  // CDN 产物：IIFE 自包含，react / react-dom 一并打入
  {
    ...shared,
    entry: { index: 'src/index.cdn.ts' },
    format: ['iife'],
    globalName: 'CloudpivotUI',
    noExternal: ['react', 'react-dom', 'react-dom/client'],
  },
])

import { defineConfig } from 'tsup';

export default defineConfig({
  // 入口文件
  entry: {
    index: 'index.ts',
    types: 'types.ts',
    loader: 'loader.ts',
    printer: 'printer.ts',
    composable: 'composable.ts',
  },

  // 输出格式：同时支持 ESM 和 CJS
  format: ['esm', 'cjs'],

  // 生成类型声明文件
  dts: true,

  // 生成 sourcemap
  sourcemap: true,

  // 清空输出目录
  clean: true,

  // 外部依赖（不打包进产物）
  external: ['vue'],

  // 代码分割（保留模块间的 import 关系，避免重复打包）
  splitting: true,

  // tree-shaking
  treeshake: true,

  // 目标环境
  target: 'es2020',

  // 输出目录
  outDir: 'dist',

  // 保留 JSDoc 注释
  // esbuild 默认在非 minify 模式下保留注释
  minify: false,
});


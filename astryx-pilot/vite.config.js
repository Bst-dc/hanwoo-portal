import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 시험판: 빌드 결과는 dist/ 로 나오고 아직 운영(포털 루트)에는 반영하지 않는다.
export default defineConfig({ base: './', plugins: [react()] });

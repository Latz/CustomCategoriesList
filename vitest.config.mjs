import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [react()],
	test: {
		environment: 'jsdom',
		globals: true,
		include: ['tests/**/*.test.{js,jsx}'],
		// Suppress React 18 act warnings from legacy testing library
		onConsoleLog(log) {
			if (log.includes('ReactDOMTestUtils.act')) return false;
		},
		coverage: {
			provider: 'v8',
			reporter: ['text', 'json', 'html', 'lcov'],
			include: ['src/**/*.{js,jsx}'],
			exclude: [
				'src/index.js',
				'node_modules/**',
				'vendor/**',
			],
		},
		setupFiles: ['./tests/setup.js'],
	},
});

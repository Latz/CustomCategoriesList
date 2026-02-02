/**
 * Cypress configuration for Custom Categories List E2E tests
 */
import { defineConfig } from 'cypress';

export default defineConfig({
	e2e: {
		baseUrl: 'http://localhost:8888',
		viewportWidth: 1280,
		viewportHeight: 720,
		setupNodeEvents(on, config) {
			// Handle node events here
		},
		specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
	},
	component: {
		devServer: {
			framework: 'react',
			bundler: 'webpack',
		},
		specPattern: 'cypress/component/**/*.cy.{js,jsx,ts,tsx}',
	},
});

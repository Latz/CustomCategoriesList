/**
 * Cypress E2E Support Configuration
 *
 * This file is processed and loaded automatically before your test files.
 * You can use this file to:
 * - Implement behavior that should happen for every test
 * - Import commands from other files
 */

// Import custom commands
import './commands';

// Set default timeout for long operations
Cypress.config('defaultCommandTimeout', 10000);
Cypress.config('requestTimeout', 10000);

// Disable uncaught exception handling for WordPress
Cypress.on('uncaught:exception', (err, runnable) => {
	// WordPress often throws errors from third-party scripts
	// Return false to prevent Cypress from failing the test
	return false;
});

// Log all network requests for debugging
Cypress.Commands.overwrite('visit', (originalFn, url, options) => {
	return originalFn(url, options);
});

// Hide fetch/XHR requests from console
const app = window.top;

if (!app.document.head.querySelector('[data-hide-command-log-request]')) {
	const style = app.document.createElement('style');
	style.innerHTML =
		'.command-name-request, .command-name-xhr { display: none }';
	style.setAttribute('data-hide-command-log-request', '');

	app.document.head.appendChild(style);
}

// Setup common test data
before(() => {
	// This runs once before all tests
});

beforeEach(() => {
	// This runs before each test
});

afterEach(() => {
	// This runs after each test
});

after(() => {
	// This runs once after all tests
});

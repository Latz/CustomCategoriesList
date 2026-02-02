/**
 * Vitest test setup and global configuration
 *
 * Configures the testing environment for React components with WordPress
 * Gutenberg blocks. Sets up global mocks, React Testing Library, and
 * automatic cleanup between tests.
 *
 * @package CustomCategoriesList
 * @since 1.0.0
 */

import { vi, expect, afterEach } from 'vitest';
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { act } from 'react';

/**
 * Configure React Testing Library to use React's act
 *
 * Tells React Testing Library to use React's act function instead of
 * ReactDOMTestUtils.act for wrapping state updates in tests.
 */
global.IS_REACT_ACT_ENVIRONMENT = true;

/**
 * Make React's act function available globally
 *
 * Allows tests to wrap state updates without importing act explicitly.
 */
global.act = act;

/**
 * Cleanup after each test
 *
 * Automatically unmounts React components and cleans up DOM after each test
 * to prevent memory leaks and test interference.
 */
afterEach(() => {
	cleanup();
});

/**
 * Mock WordPress global API object
 *
 * Provides minimal mocks for WordPress Gutenberg APIs including:
 * - wp.element: React hooks (useState, useEffect)
 * - wp.apiFetch: REST API client
 * - wp.components: UI components
 * - wp.blockEditor: Block editor components
 *
 * @type {Object}
 */
global.wp = {
	element: {
		useState: vi.fn((initial) => [initial, vi.fn()]),
		useEffect: vi.fn(),
	},
	apiFetch: vi.fn(),
	components: {},
	blockEditor: {},
};

/**
 * Mock window.location for testing
 *
 * Replaces the read-only window.location with a mock that can be
 * modified in tests. Points to a WordPress admin URL by default.
 *
 * @type {Object}
 */
delete window.location;
window.location = {
	href: 'http://example.com/wp-admin/',
	origin: 'http://example.com',
};

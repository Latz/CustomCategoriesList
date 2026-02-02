/**
 * CSS/SCSS Linting Tests using Stylelint
 *
 * Validates that all CSS and SCSS files comply with Stylelint rules
 * defined in .stylelintrc.json. Runs Stylelint via Node child_process
 * and checks for validation errors.
 *
 * @package CustomCategoriesList
 * @since 1.0.0
 */

import { describe, test, expect } from 'vitest';
import { execSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

/**
 * CSS/SCSS Linting Test Suite
 *
 * Tests all style files (CSS/SCSS) for Stylelint compliance and validates
 * the Stylelint configuration file.
 */
describe('CSS/SCSS Linting', () => {
	/**
	 * Test that style.css passes Stylelint validation
	 *
	 * Runs Stylelint on the compiled style.css file and fails if any
	 * linting errors are found.
	 *
	 * @throws {Error} If style.css is not found or has linting errors.
	 */
	test('style.css passes Stylelint validation', () => {
		const filePath = join(process.cwd(), 'style.css');

		if (!existsSync(filePath)) {
			throw new Error('style.css not found');
		}

		try {
			execSync(`npx stylelint "${filePath}" --formatter json`, {
				encoding: 'utf-8',
				stdio: 'pipe'
			});
		} catch (error) {
			const output = error.stdout || error.stderr;
			const results = JSON.parse(output);

			if (results[0]?.warnings?.length > 0) {
				const errors = results[0].warnings.map(w =>
					`  ${w.line}:${w.column} ${w.severity}: ${w.text}`
				).join('\n');

				throw new Error(`Stylelint errors in style.css:\n${errors}`);
			}
		}
	});

	/**
	 * Test that src/style.scss passes Stylelint validation
	 *
	 * Runs Stylelint on the source SCSS file for frontend styles
	 * and fails if any linting errors are found.
	 *
	 * @throws {Error} If src/style.scss is not found or has linting errors.
	 */
	test('src/style.scss passes Stylelint validation', () => {
		const filePath = join(process.cwd(), 'src/style.scss');

		if (!existsSync(filePath)) {
			throw new Error('src/style.scss not found');
		}

		try {
			execSync(`npx stylelint "${filePath}" --formatter json`, {
				encoding: 'utf-8',
				stdio: 'pipe'
			});
		} catch (error) {
			const output = error.stdout || error.stderr;
			const results = JSON.parse(output);

			if (results[0]?.warnings?.length > 0) {
				const errors = results[0].warnings.map(w =>
					`  ${w.line}:${w.column} ${w.severity}: ${w.text}`
				).join('\n');

				throw new Error(`Stylelint errors in src/style.scss:\n${errors}`);
			}
		}
	});

	/**
	 * Test that src/editor.scss passes Stylelint validation
	 *
	 * Runs Stylelint on the source SCSS file for block editor styles
	 * and fails if any linting errors are found.
	 *
	 * @throws {Error} If src/editor.scss is not found or has linting errors.
	 */
	test('src/editor.scss passes Stylelint validation', () => {
		const filePath = join(process.cwd(), 'src/editor.scss');

		if (!existsSync(filePath)) {
			throw new Error('src/editor.scss not found');
		}

		try {
			execSync(`npx stylelint "${filePath}" --formatter json`, {
				encoding: 'utf-8',
				stdio: 'pipe'
			});
		} catch (error) {
			const output = error.stdout || error.stderr;
			const results = JSON.parse(output);

			if (results[0]?.warnings?.length > 0) {
				const errors = results[0].warnings.map(w =>
					`  ${w.line}:${w.column} ${w.severity}: ${w.text}`
				).join('\n');

				throw new Error(`Stylelint errors in src/editor.scss:\n${errors}`);
			}
		}
	});

	/**
	 * Test that Stylelint configuration file exists
	 *
	 * Verifies that .stylelintrc.json is present in the project root.
	 */
	test('Stylelint configuration file exists', () => {
		const configPath = join(process.cwd(), '.stylelintrc.json');
		expect(existsSync(configPath)).toBe(true);
	});

	/**
	 * Test that Stylelint configuration is valid JSON
	 *
	 * Parses the .stylelintrc.json file and validates that it has the
	 * required 'extends' property with an array value.
	 *
	 * @throws {Error} If config file cannot be parsed or is invalid.
	 */
	test('Stylelint configuration is valid JSON', () => {
		const configPath = join(process.cwd(), '.stylelintrc.json');
		const config = readFileSync(configPath, 'utf-8');

		expect(() => JSON.parse(config)).not.toThrow();

		const parsed = JSON.parse(config);
		expect(parsed.extends).toBeDefined();
		expect(Array.isArray(parsed.extends)).toBe(true);
	});
});

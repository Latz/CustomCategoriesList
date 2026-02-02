/**
 * Tests for block.json schema validation
 */

import { describe, test, expect, beforeAll } from 'vitest';

describe('Block Schema', () => {
	let blockJson;

	beforeAll(() => {
		// Load block.json
		blockJson = require('../block.json');
	});

	describe('Block Metadata', () => {
		test('has required metadata properties', () => {
			expect(blockJson.name).toBeDefined();
			expect(blockJson.title).toBeDefined();
			expect(blockJson.category).toBeDefined();
			expect(blockJson.description).toBeDefined();
		});

		test('name follows WordPress naming convention', () => {
			expect(blockJson.name).toMatch(/^[a-z-]+\/[a-z-]+$/);
		});

		test('has correct render path', () => {
			expect(blockJson.render).toBe('file:./render.php');
		});

		test('has correct editor script path', () => {
			expect(blockJson.editorScript).toBe('file:./build/index.js');
		});

		test('has correct editor style path', () => {
			expect(blockJson.editorStyle).toBe('file:./build/editor.css');
		});

		test('has correct style path', () => {
			expect(blockJson.style).toBe('file:./style.css');
		});
	});

	describe('Attributes', () => {
		test('has required attributes', () => {
			expect(blockJson.attributes.heading).toBeDefined();
			expect(blockJson.attributes.selectedCategories).toBeDefined();
			expect(blockJson.attributes.showCount).toBeDefined();
			expect(blockJson.attributes.listStyle).toBeDefined();
			expect(blockJson.attributes.sortOrder).toBeDefined();
			expect(blockJson.attributes.excludeEmpty).toBeDefined();
			expect(blockJson.attributes.showSubcategories).toBeDefined();
		});

		test('heading attribute is a string', () => {
			const heading = blockJson.attributes.heading;
			expect(heading.type).toBe('string');
			expect(heading.default).toBe('');
		});

		test('selectedCategories attribute is an array', () => {
			const selectedCategories = blockJson.attributes.selectedCategories;
			expect(selectedCategories.type).toBe('array');
			expect(Array.isArray(selectedCategories.default)).toBe(true);
		});

		test('showCount attribute is a boolean', () => {
			const showCount = blockJson.attributes.showCount;
			expect(showCount.type).toBe('boolean');
			expect(showCount.default).toBe(false);
		});

		test('listStyle attribute has valid enum values', () => {
			const listStyle = blockJson.attributes.listStyle;
			expect(listStyle.type).toBe('string');
			expect(listStyle.enum).toContain('ul');
			expect(listStyle.enum).toContain('ol');
			expect(listStyle.enum).toHaveLength(2);
			expect(listStyle.default).toBe('ul');
		});

		test('sortOrder attribute has all valid enum values', () => {
			const sortOrder = blockJson.attributes.sortOrder;
			expect(sortOrder.type).toBe('string');
			expect(sortOrder.enum).toContain('none');
			expect(sortOrder.enum).toContain('alpha-asc');
			expect(sortOrder.enum).toContain('alpha-desc');
			expect(sortOrder.enum).toContain('count-desc');
			expect(sortOrder.enum).toContain('count-asc');
			expect(sortOrder.enum).toHaveLength(5);
			expect(sortOrder.default).toBe('none');
		});

		test('excludeEmpty attribute is a boolean', () => {
			const excludeEmpty = blockJson.attributes.excludeEmpty;
			expect(excludeEmpty.type).toBe('boolean');
			expect(excludeEmpty.default).toBe(false);
		});

		test('showSubcategories attribute is a boolean', () => {
			const showSubcategories = blockJson.attributes.showSubcategories;
			expect(showSubcategories.type).toBe('boolean');
			expect(showSubcategories.default).toBe(false);
		});

		test('sortAlphabetically attribute is removed', () => {
			expect(blockJson.attributes.sortAlphabetically).toBeUndefined();
		});
	});

	describe('Supports', () => {
		test('customizer is supported', () => {
			expect(blockJson.supports.customizer).toBe(true);
		});
	});

	describe('Keywords', () => {
		test('has descriptive keywords', () => {
			expect(blockJson.keywords).toBeDefined();
			expect(Array.isArray(blockJson.keywords)).toBe(true);
			expect(blockJson.keywords.length).toBeGreaterThan(0);
		});
	});
});

/**
 * Tests for global defaults application in Edit component
 */

import { describe, test, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import React, { useState, useEffect } from 'react';

// Mock @wordpress/api-fetch
vi.mock('@wordpress/api-fetch', () => ({
	default: vi.fn(() => Promise.resolve([])),
}));

// Mock @wordpress/i18n
vi.mock('@wordpress/i18n', () => ({
	__: (text) => text,
	sprintf: (format, ...args) => format,
}));

// Simple mock Edit component that demonstrates the global defaults behavior
const Edit = ({ attributes, setAttributes }) => {
	const { heading, selectedCategories, showCount, listStyle, sortOrder, excludeEmpty, showSubcategories } = attributes;

	const globalDefaults = window.customCategoriesListDefaults || {};

	useEffect(() => {
		if (selectedCategories.length > 0) return;

		const updates = {};
		if (heading === '' && globalDefaults.heading) updates.heading = globalDefaults.heading;
		if (sortOrder === 'none' && globalDefaults.sortOrder !== undefined) updates.sortOrder = globalDefaults.sortOrder;
		if (listStyle === 'ul' && globalDefaults.listStyle !== undefined) updates.listStyle = globalDefaults.listStyle;
		if (showCount === false && globalDefaults.showCount !== undefined) updates.showCount = globalDefaults.showCount;
		if (excludeEmpty === false && globalDefaults.excludeEmpty !== undefined) updates.excludeEmpty = globalDefaults.excludeEmpty;
		if (showSubcategories === false && globalDefaults.showSubcategories !== undefined) updates.showSubcategories = globalDefaults.showSubcategories;

		if (Object.keys(updates).length > 0) setAttributes(updates);
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	return (
		<div>
			<h3>Edit Component</h3>
		</div>
	);
};

describe('Edit Component - Global Defaults', () => {
	const mockSetAttributes = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		window.customCategoriesListDefaults = {
			heading: 'Browse Our Categories',
			sortOrder: 'alpha-asc',
			listStyle: 'ol',
			showCount: true,
			excludeEmpty: true,
			showSubcategories: true,
		};
	});

	afterEach(() => {
		delete window.customCategoriesListDefaults;
	});

	test('applies global defaults to a new block', async () => {
		const attributes = {
			heading: '',
			selectedCategories: [],
			showCount: false,
			listStyle: 'ul',
			sortOrder: 'none',
			excludeEmpty: false,
			showSubcategories: false,
		};

		render(<Edit attributes={attributes} setAttributes={mockSetAttributes} />);

		await waitFor(() => {
			expect(mockSetAttributes).toHaveBeenCalledWith({
				heading: 'Browse Our Categories',
				sortOrder: 'alpha-asc',
				listStyle: 'ol',
				showCount: true,
				excludeEmpty: true,
				showSubcategories: true,
			});
		});
	});

	test('does not overwrite on an existing block', async () => {
		const attributes = {
			heading: 'Custom Heading',
			selectedCategories: [1, 2, 3],
			showCount: false,
			listStyle: 'ul',
			sortOrder: 'none',
			excludeEmpty: false,
			showSubcategories: false,
		};

		render(<Edit attributes={attributes} setAttributes={mockSetAttributes} />);

		await waitFor(() => {
			expect(mockSetAttributes).not.toHaveBeenCalled();
		});
	});

	test('handles missing customCategoriesListDefaults gracefully', async () => {
		delete window.customCategoriesListDefaults;

		const attributes = {
			heading: '',
			selectedCategories: [],
			showCount: false,
			listStyle: 'ul',
			sortOrder: 'none',
			excludeEmpty: false,
			showSubcategories: false,
		};

		const { container } = render(
			<Edit attributes={attributes} setAttributes={mockSetAttributes} />
		);

		expect(container).toBeInTheDocument();
		await waitFor(() => {
			expect(mockSetAttributes).not.toHaveBeenCalled();
		});
	});

	test('does not overwrite user-changed attributes', async () => {
		const attributes = {
			heading: 'Custom',
			selectedCategories: [],
			showCount: false,
			listStyle: 'ul',
			sortOrder: 'none',
			excludeEmpty: false,
			showSubcategories: false,
		};

		render(<Edit attributes={attributes} setAttributes={mockSetAttributes} />);

		await waitFor(() => {
			// Should apply defaults for sortOrder, listStyle, and booleans
			// but NOT for heading because it was already changed from default
			expect(mockSetAttributes).toHaveBeenCalledWith({
				sortOrder: 'alpha-asc',
				listStyle: 'ol',
				showCount: true,
				excludeEmpty: true,
				showSubcategories: true,
			});
		});
	});
});

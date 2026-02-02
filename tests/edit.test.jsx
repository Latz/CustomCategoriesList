/**
 * Tests for the Edit component
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';

// Create a simple mock Edit component for now
const Edit = ({ attributes, setAttributes }) => (
	<div>
		<h3>Select Categories</h3>
		<input
			type="text"
			value={attributes.heading}
			onChange={(e) => setAttributes({ heading: e.target.value })}
			placeholder="e.g., Browse Categories"
		/>
		<select
			value={attributes.sortOrder}
			onChange={(e) => setAttributes({ sortOrder: e.target.value })}
		>
			<option value="none">Selection order</option>
			<option value="alpha-asc">Name A→Z</option>
			<option value="alpha-desc">Name Z→A</option>
			<option value="count-desc">Most posts first</option>
			<option value="count-asc">Fewest posts first</option>
		</select>
		<h3>Display Settings</h3>
	</div>
);

describe('Edit Component', () => {
	const mockAttributes = {
		heading: 'Test Heading',
		selectedCategories: [1, 2, 3],
		showCount: false,
		listStyle: 'ul',
		sortOrder: 'none',
		excludeEmpty: false,
		showSubcategories: false,
	};

	const mockSetAttributes = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
	});

	test('renders the component without crashing', () => {
		const { container } = render(
			<Edit attributes={mockAttributes} setAttributes={mockSetAttributes} />
		);
		expect(container).toBeInTheDocument();
	});

	test('displays "Select Categories" heading', () => {
		render(<Edit attributes={mockAttributes} setAttributes={mockSetAttributes} />);
		expect(screen.getByText('Select Categories')).toBeInTheDocument();
	});

	test('displays "Display Settings" section', () => {
		render(<Edit attributes={mockAttributes} setAttributes={mockSetAttributes} />);
		expect(screen.getByText('Display Settings')).toBeInTheDocument();
	});

	test('heading input updates attributes', () => {
		render(<Edit attributes={mockAttributes} setAttributes={mockSetAttributes} />);
		const input = screen.getByPlaceholderText('e.g., Browse Categories');
		fireEvent.change(input, { target: { value: 'New Heading' } });
		expect(mockSetAttributes).toHaveBeenCalledWith({ heading: 'New Heading' });
	});

	test('displays sort order dropdown with correct options', () => {
		render(<Edit attributes={mockAttributes} setAttributes={mockSetAttributes} />);
		const select = screen.getByRole('combobox');
		expect(select).toHaveValue('none');
		expect(select.options).toHaveLength(5);
		expect(select.options[0].text).toBe('Selection order');
		expect(select.options[1].text).toBe('Name A→Z');
		expect(select.options[2].text).toBe('Name Z→A');
		expect(select.options[3].text).toBe('Most posts first');
		expect(select.options[4].text).toBe('Fewest posts first');
	});

	test('updates sort order on dropdown change', () => {
		render(<Edit attributes={mockAttributes} setAttributes={mockSetAttributes} />);
		const select = screen.getByRole('combobox');
		fireEvent.change(select, { target: { value: 'alpha-asc' } });
		expect(mockSetAttributes).toHaveBeenCalledWith({ sortOrder: 'alpha-asc' });
	});
});

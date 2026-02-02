/**
 * E2E Tests: Custom Categories List Block Insertion & Configuration
 *
 * Tests the complete workflow for inserting, configuring, and rendering
 * the Custom Categories List block in the WordPress editor.
 */

describe('Custom Categories List - Block Insertion', () => {
	beforeEach(() => {
		// Log in to WordPress admin
		cy.loginToWordPress();
		// Navigate to Widgets customizer
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');
	});

	it('should display the Custom Categories List block in the widgets menu', () => {
		// Click on a sidebar to add widgets
		cy.contains('button', 'Add a Widget').first().click({ force: true });

		// Search for Custom Categories List
		cy.get('[data-search-input]').type('Custom Categories List', { delay: 50 });

		// Verify block appears in search results
		cy.contains('Custom Categories List').should('be.visible');
	});

	it('should insert the block when clicked from the widgets menu', () => {
		// Add a new widget
		cy.contains('button', 'Add a Widget').first().click({ force: true });

		// Click on Custom Categories List
		cy.contains('Custom Categories List').click({ force: true });

		// Verify the widget settings panel appears
		cy.get('.widget-inside').should('be.visible');
		cy.contains('h3', 'Custom Categories List').should('exist');
	});

	it('should require at least one category to be selected', () => {
		// Insert widget
		cy.contains('button', 'Add a Widget').first().click({ force: true });
		cy.contains('Custom Categories List').click({ force: true });

		// Try to save without selecting categories
		cy.contains('button', 'Done').click({ force: true });

		// Should show validation message or remain open
		cy.get('.widget-inside').should('be.visible');
	});

	it('should allow selecting a single category', () => {
		cy.contains('button', 'Add a Widget').first().click({ force: true });
		cy.contains('Custom Categories List').click({ force: true });

		// Click on categories selection dropdown/input
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		// Select first category
		cy.get('[role="option"]').first().click({ force: true });

		// Verify category is selected
		cy.get('[data-test="selected-category"]')
			.should('have.length', 1);
	});

	it('should allow selecting multiple categories', () => {
		cy.contains('button', 'Add a Widget').first().click({ force: true });
		cy.contains('Custom Categories List').click({ force: true });

		// Open category selector
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		// Select 3 categories
		cy.get('[role="option"]').eq(0).click({ force: true });
		cy.get('[role="option"]').eq(1).click({ force: true });
		cy.get('[role="option"]').eq(2).click({ force: true });

		// Verify all are selected
		cy.get('[data-test="selected-category"]')
			.should('have.length', 3);
	});

	it('should allow setting a custom heading', () => {
		cy.contains('button', 'Add a Widget').first().click({ force: true });
		cy.contains('Custom Categories List').click({ force: true });

		// Select a category first (required)
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });
		cy.get('[role="option"]').first().click({ force: true });

		// Set heading
		cy.get('input[placeholder*="Heading"]')
			.type('My Categories', { delay: 50 });

		// Verify heading is set
		cy.get('input[placeholder*="Heading"]')
			.should('have.value', 'My Categories');
	});

	it('should toggle "Show post count" option', () => {
		cy.contains('button', 'Add a Widget').first().click({ force: true });
		cy.contains('Custom Categories List').click({ force: true });

		// Select a category
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });
		cy.get('[role="option"]').first().click({ force: true });

		// Toggle show count
		cy.get('input[type="checkbox"][name*="showCount"]')
			.click({ force: true });

		// Verify it's checked
		cy.get('input[type="checkbox"][name*="showCount"]')
			.should('be.checked');
	});

	it('should toggle "Exclude empty categories" option', () => {
		cy.contains('button', 'Add a Widget').first().click({ force: true });
		cy.contains('Custom Categories List').click({ force: true });

		// Select a category
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });
		cy.get('[role="option"]').first().click({ force: true });

		// Toggle exclude empty
		cy.get('input[type="checkbox"][name*="excludeEmpty"]')
			.click({ force: true });

		// Verify it's checked
		cy.get('input[type="checkbox"][name*="excludeEmpty"]')
			.should('be.checked');
	});

	it('should toggle "Show subcategories" option', () => {
		cy.contains('button', 'Add a Widget').first().click({ force: true });
		cy.contains('Custom Categories List').click({ force: true });

		// Select a category
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });
		cy.get('[role="option"]').first().click({ force: true });

		// Toggle show subcategories
		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.click({ force: true });

		// Verify it's checked
		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.should('be.checked');
	});

	it('should allow changing sort order via dropdown', () => {
		cy.contains('button', 'Add a Widget').first().click({ force: true });
		cy.contains('Custom Categories List').click({ force: true });

		// Select a category
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });
		cy.get('[role="option"]').first().click({ force: true });

		// Open sort dropdown
		cy.get('select[name*="sortOrder"]')
			.select('alpha-asc');

		// Verify selection
		cy.get('select[name*="sortOrder"]')
			.should('have.value', 'alpha-asc');
	});

	it('should support all 5 sort order options', () => {
		cy.contains('button', 'Add a Widget').first().click({ force: true });
		cy.contains('Custom Categories List').click({ force: true });

		// Select a category
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });
		cy.get('[role="option"]').first().click({ force: true });

		const sortOptions = ['none', 'alpha-asc', 'alpha-desc', 'count-asc', 'count-desc'];

		sortOptions.forEach(option => {
			cy.get('select[name*="sortOrder"]')
				.select(option);

			cy.get('select[name*="sortOrder"]')
				.should('have.value', option);
		});
	});

	it('should toggle list style between ul and ol', () => {
		cy.contains('button', 'Add a Widget').first().click({ force: true });
		cy.contains('Custom Categories List').click({ force: true });

		// Select a category
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });
		cy.get('[role="option"]').first().click({ force: true });

		// Change to ordered list
		cy.get('input[type="radio"][name*="listStyle"][value="ol"]')
			.click({ force: true });

		// Verify selection
		cy.get('input[type="radio"][name*="listStyle"][value="ol"]')
			.should('be.checked');
	});
});

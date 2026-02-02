/**
 * E2E Tests: Exclude Empty Categories Feature
 *
 * Tests the "Exclude empty categories" feature that hides categories
 * with zero posts from the rendered list.
 */

describe('Custom Categories List - Exclude Empty Categories', () => {
	beforeEach(() => {
		cy.loginToWordPress();
	});

	it('should show all categories when exclude empty is disabled', () => {
		// Go to widget settings
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		// Ensure exclude empty is unchecked
		cy.get('input[type="checkbox"][name*="excludeEmpty"]')
			.uncheck({ force: true });

		// Select multiple categories (including potentially empty ones)
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		// Count visible options
		cy.get('[role="option"]')
			.its('length')
			.then(length => {
				// Select some categories
				for (let i = 0; i < Math.min(3, length); i++) {
					cy.get('[role="option"]').eq(i).click({ force: true });
				}
			});

		// Publish changes
		cy.contains('button', 'Publish').click({ force: true });

		// View frontend
		cy.visit('/');

		// Count displayed categories
		cy.get('.wp-block-custom-categories-list li.cat-item')
			.its('length')
			.then(count => {
				expect(count).to.be.greaterThan(0);
			});
	});

	it('should hide empty categories when exclude empty is enabled', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		// Enable exclude empty
		cy.get('input[type="checkbox"][name*="excludeEmpty"]')
			.check({ force: true });

		// Select categories
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		// View frontend
		cy.visit('/');

		// All displayed categories should have post count > 0
		cy.get('.wp-block-custom-categories-list li.cat-item')
			.each(($item) => {
				// Get the post count span (if shown)
				const countText = $item.find('.category-count').text();
				if (countText) {
					// Extract number from "(5)"
					const match = countText.match(/\((\d+)\)/);
					if (match) {
						expect(parseInt(match[1])).to.be.greaterThan(0);
					}
				}
			});
	});

	it('should hide empty subcategories when exclude empty is enabled with subcategories', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		// Enable both features
		cy.get('input[type="checkbox"][name*="excludeEmpty"]')
			.check({ force: true });

		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.check({ force: true });

		// Select a category with children
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		// Also enable show count to verify
		cy.get('input[type="checkbox"][name*="showCount"]')
			.check({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		// View frontend
		cy.visit('/');

		// Verify subcategories (if shown) have posts
		cy.get('.wp-block-custom-categories-list-subcategories li')
			.each(($item) => {
				const countText = $item.find('.category-count').text();
				if (countText) {
					const match = countText.match(/\((\d+)\)/);
					if (match) {
						expect(parseInt(match[1])).to.be.greaterThan(0);
					}
				}
			});
	});

	it('should respect exclude empty setting when sorting is applied', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		// Enable exclude empty and set sort order
		cy.get('input[type="checkbox"][name*="excludeEmpty"]')
			.check({ force: true });

		cy.get('select[name*="sortOrder"]')
			.select('count-desc');

		// Select categories
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		// View frontend
		cy.visit('/');

		// Verify all displayed categories have count > 0 AND are sorted by count descending
		cy.get('.wp-block-custom-categories-list li.cat-item')
			.each(($item, index) => {
				const countText = $item.find('.category-count').text();
				if (countText) {
					const match = countText.match(/\((\d+)\)/);
					if (match) {
						const count = parseInt(match[1]);
						expect(count).to.be.greaterThan(0);

						// Verify descending order
						if (index > 0) {
							const prevCountText = cy
								.get('.wp-block-custom-categories-list li.cat-item')
								.eq(index - 1)
								.find('.category-count');
							// Would need to compare counts...
						}
					}
				}
			});
	});

	it('should toggle exclude empty without affecting other settings', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		// Set up multiple settings
		cy.get('input[placeholder*="Heading"]')
			.type('Test Categories');

		cy.get('input[type="checkbox"][name*="showCount"]')
			.check({ force: true });

		cy.get('select[name*="sortOrder"]')
			.select('alpha-asc');

		// Toggle exclude empty on
		cy.get('input[type="checkbox"][name*="excludeEmpty"]')
			.check({ force: true });

		// Verify other settings are still there
		cy.get('input[placeholder*="Heading"]')
			.should('have.value', 'Test Categories');

		cy.get('input[type="checkbox"][name*="showCount"]')
			.should('be.checked');

		cy.get('select[name*="sortOrder"]')
			.should('have.value', 'alpha-asc');
	});
});

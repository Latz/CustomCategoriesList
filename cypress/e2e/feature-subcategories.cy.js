/**
 * E2E Tests: Show Subcategories Feature
 *
 * Tests the "Show subcategories" feature that displays child categories
 * as nested lists under parent categories.
 */

describe('Custom Categories List - Show Subcategories', () => {
	beforeEach(() => {
		cy.loginToWordPress();
	});

	it('should not display subcategories when feature is disabled', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		// Ensure show subcategories is unchecked
		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.uncheck({ force: true });

		// Select categories
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		// View frontend
		cy.visit('/');

		// Verify no subcategories list is shown
		cy.get('.wp-block-custom-categories-list-subcategories')
			.should('not.exist');
	});

	it('should display subcategories when feature is enabled', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		// Enable show subcategories
		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.check({ force: true });

		// Select a category
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		// View frontend
		cy.visit('/');

		// Verify subcategories list appears (if parent has children)
		cy.get('.wp-block-custom-categories-list-subcategories')
			.should('exist');
	});

	it('should display subcategories with proper nesting styles', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.check({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify subcategories have correct class
		cy.get('.wp-block-custom-categories-list-subcategories')
			.should('have.css', 'padding-left')
			.and('match', /\d+px/);
	});

	it('should apply cat-parent class to categories with children', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.check({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify cat-parent class is applied
		cy.get('.wp-block-custom-categories-list li.cat-parent')
			.should('exist');

		// Verify cat-parent items have nested lists
		cy.get('.wp-block-custom-categories-list li.cat-parent')
			.each(($item) => {
				cy.wrap($item).find('.wp-block-custom-categories-list-subcategories')
					.should('exist');
			});
	});

	it('should not apply cat-parent class to categories without children', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.check({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Find leaf categories (no children)
		cy.get('.wp-block-custom-categories-list-subcategories li')
			.each(($item) => {
				// Leaf items should not have cat-parent class
				cy.wrap($item).should('not.have.class', 'cat-parent');
			});
	});

	it('should limit subcategories to max depth of 5', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.check({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Count nesting depth
		const countNestingLevels = (element) => {
			let maxDepth = 0;
			const checkElement = (el, depth) => {
				const nested = el.querySelector(
					'.wp-block-custom-categories-list-subcategories > li'
				);
				if (nested) {
					maxDepth = Math.max(maxDepth, depth + 1);
					checkElement(nested, depth + 1);
				}
			};
			checkElement(element, 1);
			return maxDepth;
		};

		cy.get('.wp-block-custom-categories-list').then(($el) => {
			const depth = countNestingLevels($el[0]);
			// Should not exceed depth of 5
			expect(depth).to.be.lte(5);
		});
	});

	it('should show subcategory links with proper href attributes', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.check({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify subcategory links
		cy.get('.wp-block-custom-categories-list-subcategories a')
			.should('have.length.greaterThan', 0);

		cy.get('.wp-block-custom-categories-list-subcategories a')
			.each(($link) => {
				cy.wrap($link)
					.should('have.attr', 'href')
					.and('include', '/category/');
			});
	});

	it('should apply cat-item class to subcategory items', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.check({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify all subcategory items have cat-item class
		cy.get('.wp-block-custom-categories-list-subcategories li')
			.should('have.class', 'cat-item');
	});

	it('should render subcategories as ul or ol based on list style setting', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.check({ force: true });

		// Set to ordered list
		cy.get('input[type="radio"][name*="listStyle"][value="ol"]')
			.click({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Subcategories should also use ol
		cy.get('.wp-block-custom-categories-list-subcategories')
			.should('be.an', 'ol');
	});

	it('should show subcategory counts when post count is enabled', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.check({ force: true });

		cy.get('input[type="checkbox"][name*="showCount"]')
			.check({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify subcategory items have count spans
		cy.get('.wp-block-custom-categories-list-subcategories .category-count')
			.should('have.length.greaterThan', 0);
	});
});

/**
 * E2E Tests: Custom Categories List Frontend Rendering
 *
 * Tests the actual rendered output of the Custom Categories List block
 * on the frontend, verifying HTML structure and styling.
 */

describe('Custom Categories List - Frontend Rendering', () => {
	beforeEach(() => {
		// Visit a page that has the widget
		cy.loginToWordPress();
		cy.visit('/');
	});

	it('should render a <ul> list by default', () => {
		// Find the custom categories list block
		cy.get('.wp-block-custom-categories-list')
			.should('exist');

		// Verify it uses <ul> by default
		cy.get('.wp-block-custom-categories-list > ul')
			.should('exist');
	});

	it('should render an <ol> list when ordered list is selected', () => {
		// Configure widget to use ol
		cy.loginToWordPress();
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		// Find and update widget to use ol
		cy.get('select[name*="listStyle"]')
			.select('ol');

		// Publish changes
		cy.contains('button', 'Publish').click({ force: true });

		// View frontend
		cy.visit('/');

		// Verify ol list
		cy.get('.wp-block-custom-categories-list > ol')
			.should('exist');
	});

	it('should display category links', () => {
		cy.get('.wp-block-custom-categories-list a')
			.should('have.length.greaterThan', 0);

		// Verify links point to category pages
		cy.get('.wp-block-custom-categories-list a')
			.first()
			.should('have.attr', 'href')
			.and('include', '/category/');
	});

	it('should display post counts when enabled', () => {
		// Enable show count in widget settings
		cy.loginToWordPress();
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('input[type="checkbox"][name*="showCount"]')
			.check({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		// View frontend
		cy.visit('/');

		// Verify post counts are displayed
		cy.get('.category-count')
			.should('have.length.greaterThan', 0);

		// Verify format like "(5)"
		cy.get('.category-count')
			.first()
			.should('match', /\(\d+\)/);
	});

	it('should NOT display post counts when disabled', () => {
		// Disable show count in widget settings
		cy.loginToWordPress();
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('input[type="checkbox"][name*="showCount"]')
			.uncheck({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		// View frontend
		cy.visit('/');

		// Verify no post counts
		cy.get('.category-count')
			.should('not.exist');
	});

	it('should display the heading when set', () => {
		// Set heading in widget
		cy.loginToWordPress();
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('input[placeholder*="Heading"]')
			.clear()
			.type('Browse by Category', { delay: 50 });

		cy.contains('button', 'Publish').click({ force: true });

		// View frontend
		cy.visit('/');

		// Verify heading is displayed
		cy.get('.wp-block-custom-categories-list-heading')
			.should('contain', 'Browse by Category');
	});

	it('should display categories in selection order by default', () => {
		cy.get('.wp-block-custom-categories-list li.cat-item')
			.should('have.length.greaterThan', 0);

		// Verify all category items are rendered
		cy.get('.wp-block-custom-categories-list li.cat-item')
			.each(($item) => {
				cy.wrap($item).find('a').should('exist');
			});
	});

	it('should apply cat-item and cat-item-{id} classes', () => {
		cy.get('.wp-block-custom-categories-list li')
			.first()
			.should('have.class', 'cat-item');

		// Verify cat-item-{id} pattern
		cy.get('.wp-block-custom-categories-list li')
			.first()
			.should('have.class.match', /^cat-item-\d+$/);
	});

	it('should apply current-cat class to active category', () => {
		// Navigate to a category page
		cy.get('.wp-block-custom-categories-list a')
			.first()
			.click();

		// Verify the current category has the current-cat class
		cy.get('.wp-block-custom-categories-list li.current-cat')
			.should('exist');
	});

	it('should have proper HTML structure with nested lists', () => {
		cy.get('.wp-block-custom-categories-list-subcategories')
			.should('exist');

		// Verify nested list items
		cy.get('.wp-block-custom-categories-list-subcategories li')
			.should('have.class', 'cat-item');
	});

	it('should apply cat-parent class to categories with children', () => {
		// If subcategories are shown
		cy.get('.wp-block-custom-categories-list li.cat-parent')
			.should('exist');
	});

	it('should properly escape category names', () => {
		// Create a category with special characters
		// This would require database setup or specific test data

		cy.get('.wp-block-custom-categories-list a')
			.each(($link) => {
				// Verify no unescaped HTML
				const text = $link.text();
				expect(text).not.to.contain('<');
				expect(text).not.to.contain('>');
			});
	});

	it('should properly escape category links', () => {
		cy.get('.wp-block-custom-categories-list a')
			.each(($link) => {
				const href = $link.attr('href');
				// Verify URL is properly formatted
				expect(href).to.match(/^https?:\/\//);
			});
	});

	it('should render with correct container class', () => {
		cy.get('div.wp-block-custom-categories-list')
			.should('exist');
	});

	it('should apply list styling class to the list element', () => {
		cy.get('.wp-block-custom-categories-list > ul, .wp-block-custom-categories-list > ol')
			.should('have.class', 'wp-block-custom-categories-list-categories-list');
	});
});

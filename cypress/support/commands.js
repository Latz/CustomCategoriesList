/**
 * Cypress Custom Commands
 *
 * Reusable commands for WordPress testing
 */

/**
 * Custom command to login to WordPress
 * Usage: cy.loginToWordPress();
 */
Cypress.Commands.add('loginToWordPress', () => {
	// Check if already logged in by visiting admin
	cy.visit('/wp-login.php', { failOnStatusCode: false });

	// If redirected to dashboard, we're already logged in
	cy.url().then(url => {
		if (url.includes('/wp-admin/')) {
			return;
		}

		// Otherwise, log in
		cy.get('input[name="log"]').type('admin', { delay: 50 });
		cy.get('input[name="pwd"]').type('admin', { delay: 50 });
		cy.get('input[type="submit"]').click();

		// Wait for redirect to dashboard
		cy.url().should('include', '/wp-admin/');
	});
});

/**
 * Custom command to select a category from the categories dropdown
 * Usage: cy.selectCategory('Uncategorized');
 */
Cypress.Commands.add('selectCategory', (categoryName) => {
	cy.get('input[name*="selectedCategories"]')
		.first()
		.click({ force: true });

	cy.contains('[role="option"]', categoryName)
		.click({ force: true });
});

/**
 * Custom command to select multiple categories
 * Usage: cy.selectCategories(['Category 1', 'Category 2']);
 */
Cypress.Commands.add('selectCategories', (categoryNames) => {
	cy.get('input[name*="selectedCategories"]')
		.first()
		.click({ force: true });

	categoryNames.forEach(name => {
		cy.contains('[role="option"]', name)
			.click({ force: true });
	});
});

/**
 * Custom command to set widget heading
 * Usage: cy.setWidgetHeading('My Categories');
 */
Cypress.Commands.add('setWidgetHeading', (heading) => {
	cy.get('input[placeholder*="Heading"]')
		.clear()
		.type(heading, { delay: 50 });
});

/**
 * Custom command to set sort order
 * Usage: cy.setSortOrder('alpha-asc');
 */
Cypress.Commands.add('setSortOrder', (sortOrder) => {
	cy.get('select[name*="sortOrder"]')
		.select(sortOrder);
});

/**
 * Custom command to set list style
 * Usage: cy.setListStyle('ol');
 */
Cypress.Commands.add('setListStyle', (style) => {
	cy.get(`input[type="radio"][name*="listStyle"][value="${style}"]`)
		.click({ force: true });
});

/**
 * Custom command to toggle a widget feature
 * Usage: cy.toggleFeature('showCount');
 */
Cypress.Commands.add('toggleFeature', (featureName) => {
	cy.get(`input[type="checkbox"][name*="${featureName}"]`)
		.click({ force: true });
});

/**
 * Custom command to enable a widget feature
 * Usage: cy.enableFeature('showSubcategories');
 */
Cypress.Commands.add('enableFeature', (featureName) => {
	cy.get(`input[type="checkbox"][name*="${featureName}"]`)
		.check({ force: true });
});

/**
 * Custom command to disable a widget feature
 * Usage: cy.disableFeature('excludeEmpty');
 */
Cypress.Commands.add('disableFeature', (featureName) => {
	cy.get(`input[type="checkbox"][name*="${featureName}"]`)
		.uncheck({ force: true });
});

/**
 * Custom command to publish widget changes
 * Usage: cy.publishWidgetChanges();
 */
Cypress.Commands.add('publishWidgetChanges', () => {
	cy.contains('button', 'Publish').click({ force: true });
});

/**
 * Custom command to wait for the widget to render on frontend
 * Usage: cy.waitForWidget();
 */
Cypress.Commands.add('waitForWidget', () => {
	cy.get('.wp-block-custom-categories-list', { timeout: 10000 })
		.should('be.visible');
});

/**
 * Custom command to verify category link exists and is valid
 * Usage: cy.verifyCategory('Business');
 */
Cypress.Commands.add('verifyCategory', (categoryName) => {
	cy.get('.wp-block-custom-categories-list a')
		.contains(categoryName)
		.should('exist')
		.should('have.attr', 'href')
		.and('include', '/category/');
});

/**
 * Custom command to count displayed categories
 * Usage: cy.countCategories().should('equal', 5);
 */
Cypress.Commands.add('countCategories', () => {
	return cy.get('.wp-block-custom-categories-list li.cat-item')
		.its('length');
});

/**
 * Custom command to get category names in order
 * Usage: cy.getCategoryNames().then(names => { ... });
 */
Cypress.Commands.add('getCategoryNames', () => {
	return cy.get('.wp-block-custom-categories-list li.cat-item a')
		.then($links => {
			return Array.from($links).map(el => el.textContent.trim());
		});
});

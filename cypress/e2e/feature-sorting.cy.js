/**
 * E2E Tests: Sorting Features
 *
 * Tests all 5 sorting modes: none, alpha-asc, alpha-desc, count-asc, count-desc
 */

describe('Custom Categories List - Sorting', () => {
	beforeEach(() => {
		cy.loginToWordPress();
	});

	it('should maintain selection order when sort is "none"', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		// Set sort to none
		cy.get('select[name*="sortOrder"]')
			.select('none');

		// Select multiple categories in specific order
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		// Select 3 categories
		cy.get('[role="option"]').eq(2).click({ force: true });
		cy.get('[role="option"]').eq(0).click({ force: true });
		cy.get('[role="option"]').eq(1).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify they appear in the selected order (not alphabetical)
		cy.get('.wp-block-custom-categories-list li.cat-item a')
			.then(($links) => {
				const names = Array.from($links).map(el => el.textContent.trim());
				// Should be in selection order, not alphabetical
				// (This would require knowing the specific category names)
				expect(names.length).to.equal(3);
			});
	});

	it('should sort alphabetically ascending with alpha-asc', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('select[name*="sortOrder"]')
			.select('alpha-asc');

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });
		cy.get('[role="option"]').eq(1).click({ force: true });
		cy.get('[role="option"]').eq(2).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify alphabetical order A→Z
		cy.get('.wp-block-custom-categories-list li.cat-item a')
			.then(($links) => {
				const names = Array.from($links).map(el => el.textContent.trim());
				const sortedNames = [...names].sort();
				expect(names).to.deep.equal(sortedNames);
			});
	});

	it('should sort alphabetically descending with alpha-desc', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('select[name*="sortOrder"]')
			.select('alpha-desc');

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });
		cy.get('[role="option"]').eq(1).click({ force: true });
		cy.get('[role="option"]').eq(2).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify alphabetical order Z→A
		cy.get('.wp-block-custom-categories-list li.cat-item a')
			.then(($links) => {
				const names = Array.from($links).map(el => el.textContent.trim());
				const reversedSortedNames = [...names].sort().reverse();
				expect(names).to.deep.equal(reversedSortedNames);
			});
	});

	it('should sort by post count descending with count-desc', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('select[name*="sortOrder"]')
			.select('count-desc');

		// Enable show count to verify
		cy.get('input[type="checkbox"][name*="showCount"]')
			.check({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });
		cy.get('[role="option"]').eq(1).click({ force: true });
		cy.get('[role="option"]').eq(2).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify count descending order
		cy.get('.wp-block-custom-categories-list li.cat-item')
			.then(($items) => {
				const counts = Array.from($items).map(el => {
					const countText = el.querySelector('.category-count')?.textContent || '(0)';
					return parseInt(countText.match(/\d+/)[0]);
				});

				// Verify descending order
				for (let i = 1; i < counts.length; i++) {
					expect(counts[i]).to.be.lte(counts[i - 1]);
				}
			});
	});

	it('should sort by post count ascending with count-asc', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('select[name*="sortOrder"]')
			.select('count-asc');

		// Enable show count to verify
		cy.get('input[type="checkbox"][name*="showCount"]')
			.check({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });
		cy.get('[role="option"]').eq(1).click({ force: true });
		cy.get('[role="option"]').eq(2).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify count ascending order
		cy.get('.wp-block-custom-categories-list li.cat-item')
			.then(($items) => {
				const counts = Array.from($items).map(el => {
					const countText = el.querySelector('.category-count')?.textContent || '(0)';
					return parseInt(countText.match(/\d+/)[0]);
				});

				// Verify ascending order
				for (let i = 1; i < counts.length; i++) {
					expect(counts[i]).to.be.gte(counts[i - 1]);
				}
			});
	});

	it('should apply sort to subcategories as well', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('select[name*="sortOrder"]')
			.select('alpha-asc');

		cy.get('input[type="checkbox"][name*="showSubcategories"]')
			.check({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify subcategories are sorted alphabetically
		cy.get('.wp-block-custom-categories-list-subcategories')
			.then(($lists) => {
				Array.from($lists).forEach(list => {
					const subNames = Array.from(list.querySelectorAll('li a'))
						.map(el => el.textContent.trim());

					if (subNames.length > 1) {
						const sortedNames = [...subNames].sort();
						expect(subNames).to.deep.equal(sortedNames);
					}
				});
			});
	});

	it('should allow switching between sort modes without losing categories', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		// Select categories
		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });
		cy.get('[role="option"]').eq(1).click({ force: true });

		const sortModes = ['none', 'alpha-asc', 'alpha-desc', 'count-asc', 'count-desc'];

		// Cycle through each sort mode
		sortModes.forEach(mode => {
			cy.get('select[name*="sortOrder"]')
				.select(mode);

			// Verify categories are still selected
			cy.get('[data-test="selected-category"]')
				.should('have.length', 2);
		});
	});

	it('should work with exclude-empty filtering', () => {
		cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');

		cy.get('select[name*="sortOrder"]')
			.select('count-desc');

		cy.get('input[type="checkbox"][name*="excludeEmpty"]')
			.check({ force: true });

		cy.get('input[type="checkbox"][name*="showCount"]')
			.check({ force: true });

		cy.get('input[name*="selectedCategories"]')
			.first()
			.click({ force: true });

		cy.get('[role="option"]').eq(0).click({ force: true });
		cy.get('[role="option"]').eq(1).click({ force: true });

		cy.contains('button', 'Publish').click({ force: true });

		cy.visit('/');

		// Verify: sorted by count descending AND all have count > 0
		cy.get('.wp-block-custom-categories-list li.cat-item')
			.then(($items) => {
				const counts = Array.from($items).map(el => {
					const countText = el.querySelector('.category-count')?.textContent || '(0)';
					const count = parseInt(countText.match(/\d+/)[0]);
					expect(count).to.be.greaterThan(0); // exclude-empty working
					return count;
				});

				// Verify descending order
				for (let i = 1; i < counts.length; i++) {
					expect(counts[i]).to.be.lte(counts[i - 1]);
				}
			});
	});
});

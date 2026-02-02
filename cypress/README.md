# E2E Testing with Cypress

This directory contains end-to-end (E2E) tests for the Custom Categories List WordPress plugin.

## Overview

The E2E tests use **Cypress** to test the complete user workflow of the plugin, from block insertion in the WordPress editor to frontend rendering.

## Test Files

### Test Specs

| File | Purpose |
|------|---------|
| `e2e/block-insertion.cy.js` | Tests for block insertion, configuration, and attribute management |
| `e2e/frontend-rendering.cy.js` | Tests for actual rendered HTML output on the frontend |
| `e2e/feature-exclude-empty.cy.js` | Tests for the "Exclude empty categories" feature |
| `e2e/feature-subcategories.cy.js` | Tests for the "Show subcategories" feature |
| `e2e/feature-sorting.cy.js` | Tests for all 5 sorting modes |

### Support Files

| File | Purpose |
|------|---------|
| `support/e2e.js` | Main support configuration and global setup |
| `support/commands.js` | Custom Cypress commands for WordPress-specific testing |

## Running Tests

### Prerequisites

Before running E2E tests, you need:

1. **WordPress running locally** at `http://localhost:8888`
2. **Cypress installed** via npm:
   ```bash
   npm install
   ```
3. **WordPress admin credentials** set up (default: admin/admin)

### Run All Tests

```bash
npm run test:e2e
```

### Open Cypress UI (Interactive Mode)

```bash
npm run test:e2e:open
```

This opens the Cypress interface where you can:
- See all available tests
- Click to run individual tests
- Watch tests run in real-time
- Debug with the browser console

### Run Specific Test File

```bash
npx cypress run --spec "cypress/e2e/block-insertion.cy.js"
```

### Run Tests in Headless Mode (CI)

```bash
npx cypress run --headless
```

## Test Structure

Each test file follows this pattern:

```javascript
describe('Feature Name', () => {
    beforeEach(() => {
        // Setup before each test
        cy.loginToWordPress();
    });

    it('should do something', () => {
        // Test implementation
    });
});
```

## Custom Commands

The plugin includes custom Cypress commands for WordPress testing:

```javascript
// Login to WordPress admin
cy.loginToWordPress();

// Select categories
cy.selectCategory('Uncategorized');
cy.selectCategories(['Category 1', 'Category 2']);

// Set widget properties
cy.setWidgetHeading('My Categories');
cy.setSortOrder('alpha-asc');
cy.setListStyle('ol');

// Toggle features
cy.enableFeature('showSubcategories');
cy.disableFeature('excludeEmpty');
cy.toggleFeature('showCount');

// Publish changes
cy.publishWidgetChanges();

// Verify output
cy.verifyCategory('Business');
cy.countCategories().should('equal', 5);
cy.getCategoryNames().then(names => console.log(names));
```

See `support/commands.js` for the complete list of custom commands.

## Test Coverage

### Block Insertion (13 tests)
- ✅ Block appears in widget menu
- ✅ Block inserts successfully
- ✅ Requires category selection
- ✅ Category selection works (single)
- ✅ Category selection works (multiple)
- ✅ Heading configuration
- ✅ Show post count toggle
- ✅ Exclude empty categories toggle
- ✅ Show subcategories toggle
- ✅ Sort order dropdown
- ✅ All 5 sort options work
- ✅ List style toggle (ul/ol)

### Frontend Rendering (11 tests)
- ✅ Renders <ul> by default
- ✅ Renders <ol> when configured
- ✅ Display category links
- ✅ Display post counts when enabled
- ✅ Hide post counts when disabled
- ✅ Display heading when set
- ✅ Categories in correct order
- ✅ CSS classes applied correctly
- ✅ Current category highlighting
- ✅ HTML structure validity
- ✅ XSS prevention (escaping)

### Exclude Empty Feature (5 tests)
- ✅ Shows all categories when disabled
- ✅ Hides empty categories when enabled
- ✅ Works with subcategories
- ✅ Respects sort order
- ✅ Doesn't affect other settings

### Show Subcategories Feature (10 tests)
- ✅ Hidden when disabled
- ✅ Shown when enabled
- ✅ Proper nesting styles
- ✅ cat-parent class applied
- ✅ Depth limit enforced (max 5)
- ✅ Subcategory links correct
- ✅ CSS classes applied
- ✅ Post counts in subcategories
- ✅ List style applied to subcategories
- ✅ Nested structure validation

### Sorting Feature (10 tests)
- ✅ Selection order (none)
- ✅ Alphabetical ascending (alpha-asc)
- ✅ Alphabetical descending (alpha-desc)
- ✅ Count descending (count-desc)
- ✅ Count ascending (count-asc)
- ✅ Sorting applies to subcategories
- ✅ Switch between modes without losing data
- ✅ Works with exclude-empty filter
- ✅ Works with post count display
- ✅ Works with different list styles

**Total: 49 E2E Tests**

## Debugging Tests

### View Test Output

```bash
npm run test:e2e -- --spec "path/to/test.cy.js" --headed
```

The `--headed` flag runs tests in a visible browser window instead of headless.

### Debug in Cypress UI

1. Open Cypress: `npm run test:e2e:open`
2. Click the test to run
3. Use browser DevTools (F12) to inspect elements
4. View the Command Log to see each step

### Check Screenshots/Videos

By default, Cypress doesn't generate screenshots. To enable:

```javascript
// In cypress.config.mjs, add:
screenshotOnRunFailure: true,
video: true
```

Then check `cypress/screenshots/` and `cypress/videos/` folders.

## Common Issues

### Test Fails to Connect to WordPress

**Error:** `Connection refused` or `ECONNREFUSED`

**Solution:**
1. Ensure WordPress is running on `http://localhost:8888`
2. Check WordPress installation is accessible
3. Verify port 8888 is correct (update `baseUrl` in `cypress.config.mjs` if different)

### Login Not Working

**Error:** Login command fails or elements not found

**Solution:**
1. Verify admin credentials (default: admin/admin)
2. Check WordPress login page structure hasn't changed
3. Ensure cookies are enabled in test browser

### Elements Not Found

**Error:** `Cypress could not locate element`

**Solution:**
1. Use `cy.wait(1000)` to add delay if elements load slowly
2. Check element selectors are correct using browser DevTools
3. Use `.should('exist')` to wait for elements

### Widget Not Appearing

**Error:** Widget doesn't appear in customizer

**Solution:**
1. Ensure plugin is activated in WordPress
2. Try clearing browser cache: `cy.clearCookies()`
3. Check browser console for JavaScript errors

## Integration with CI/CD

For GitHub Actions or other CI systems:

```yaml
- name: Run E2E Tests
  run: npm run test:e2e -- --headless --browsers chrome
```

## Performance Notes

Each test typically takes 2-5 seconds. Full test suite (49 tests) takes ~3-5 minutes.

To speed up tests:
1. Run in parallel: `cypress run --parallel`
2. Use `--headed=false` for headless mode
3. Reduce animations in WordPress admin

## Adding New Tests

### Test Template

```javascript
describe('New Feature', () => {
    beforeEach(() => {
        cy.loginToWordPress();
        cy.visit('/wp-admin/customize.php?autofocus[panel]=widgets');
    });

    it('should do something specific', () => {
        // 1. Setup
        cy.selectCategory('Test Category');

        // 2. Action
        cy.enableFeature('newFeature');
        cy.publishWidgetChanges();

        // 3. Assertion
        cy.visit('/');
        cy.get('.expected-element').should('exist');
    });
});
```

### Best Practices

1. **Use descriptive test names** — Clear what's being tested
2. **Keep tests focused** — One feature per test
3. **Use custom commands** — Reduces code duplication
4. **Add delays where needed** — Some WordPress operations are async
5. **Test user workflows** — Not implementation details
6. **Use data-test attributes** — For reliable element selection

## Maintenance

### Updating Selectors

If WordPress UI changes:

1. Open Cypress: `npm run test:e2e:open`
2. Run failing test
3. Inspect element in browser
4. Update selector in test file
5. Re-run to verify

### Adding Coverage

When adding new features:

1. Add test case to appropriate spec file
2. Run tests: `npm run test:e2e`
3. Verify new test passes
4. Update this README

## Resources

- [Cypress Documentation](https://docs.cypress.io/)
- [Cypress Best Practices](https://docs.cypress.io/guides/references/best-practices)
- [Testing WordPress Plugins](https://developer.wordpress.org/plugins/testing/)

## Support

For issues or questions:

1. Check this README
2. Review relevant test files
3. Consult [Cypress troubleshooting](https://docs.cypress.io/guides/references/troubleshooting)
4. Check WordPress admin for console errors (F12)

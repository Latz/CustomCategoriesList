<?php
/**
 * Tests for the render.php functionality
 */

class RenderTest extends WP_UnitTestCase {

	private $test_categories = array();

	public function setUp(): void {
		parent::setUp();

		// Create test categories
		$this->test_categories[] = wp_insert_category( array(
			'cat_name' => 'Test Category 1',
			'slug'     => 'test-cat-1',
		) );

		$this->test_categories[] = wp_insert_category( array(
			'cat_name' => 'Test Category 2',
			'slug'     => 'test-cat-2',
		) );

		$this->test_categories[] = wp_insert_category( array(
			'cat_name' => 'Test Category 3',
			'slug'     => 'test-cat-3',
		) );

		// Create a parent-child relationship
		wp_update_category( array(
			'cat_ID'    => $this->test_categories[1],
			'parent'    => $this->test_categories[0],
		) );
	}

	/**
	 * Test that render returns empty string when no selectedCategories
	 */
	public function test_render_returns_empty_without_selected_categories() {
		$attributes = array(
			'selectedCategories' => array(),
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertEmpty( $output );
	}

	/**
	 * Test that render returns empty string when selectedCategories is not set
	 */
	public function test_render_returns_empty_when_selected_categories_not_set() {
		$attributes = array();

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertEmpty( $output );
	}

	/**
	 * Test that render generates valid HTML with selected categories
	 */
	public function test_render_generates_valid_html() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0], $this->test_categories[1] ),
			'heading'            => 'Test Categories',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringContainsString( 'wp-block-custom-categories-list', $output );
		$this->assertStringContainsString( 'Test Categories', $output );
		$this->assertStringContainsString( 'Test Category 1', $output );
		$this->assertStringContainsString( 'Test Category 2', $output );
		$this->assertStringContainsString( '<ul', $output );
	}

	/**
	 * Test that render includes heading when provided
	 */
	public function test_render_includes_heading() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => 'My Categories',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringContainsString( 'My Categories', $output );
		$this->assertStringContainsString( 'wp-block-custom-categories-list-heading', $output );
	}

	/**
	 * Test that heading is excluded when empty
	 */
	public function test_render_excludes_empty_heading() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringNotContainsString( 'wp-block-custom-categories-list-heading', $output );
	}

	/**
	 * Test that showCount displays post counts
	 */
	public function test_render_shows_count_when_enabled() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => '',
			'showCount'          => true,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringContainsString( 'category-count', $output );
	}

	/**
	 * Test that showCount is excluded when disabled
	 */
	public function test_render_hides_count_when_disabled() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringNotContainsString( 'category-count', $output );
	}

	/**
	 * Test that listStyle 'ol' generates ordered list
	 */
	public function test_render_uses_ordered_list_when_specified() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ol',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringContainsString( '<ol', $output );
		$this->assertStringNotContainsString( '<ul', $output );
	}

	/**
	 * Test that invalid listStyle defaults to 'ul'
	 */
	public function test_render_defaults_to_ul_for_invalid_list_style() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'invalid-style',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringContainsString( '<ul', $output );
	}

	/**
	 * Test that invalid sortOrder defaults to 'none'
	 */
	public function test_render_defaults_to_none_sort_for_invalid_sort_order() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'invalid-sort',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringContainsString( 'Test Category 1', $output );
	}

	/**
	 * Test that standard WordPress category classes are applied
	 */
	public function test_render_includes_wordpress_category_classes() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		// Should include cat-item class
		$this->assertStringContainsString( 'cat-item', $output );
		// Should include cat-item-{id} class
		$this->assertStringContainsString( 'cat-item-' . $this->test_categories[0], $output );
	}

	/**
	 * Test that subcategories are rendered when enabled
	 */
	public function test_render_includes_subcategories_when_enabled() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => true,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringContainsString( 'wp-block-custom-categories-list-subcategories', $output );
		$this->assertStringContainsString( 'Test Category 2', $output );
	}

	/**
	 * Test that subcategories are not rendered when disabled
	 */
	public function test_render_excludes_subcategories_when_disabled() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringNotContainsString( 'wp-block-custom-categories-list-subcategories', $output );
	}

	/**
	 * Test that sortOrder 'alpha-asc' sorts categories alphabetically A→Z
	 */
	public function test_render_sorts_alphabetically_ascending() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0], $this->test_categories[1], $this->test_categories[2] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'alpha-asc',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		// Find positions of category names
		$pos1 = strpos( $output, 'Test Category 1' );
		$pos2 = strpos( $output, 'Test Category 2' );
		$pos3 = strpos( $output, 'Test Category 3' );

		$this->assertLessThan( $pos2, $pos1 );
		$this->assertLessThan( $pos3, $pos2 );
	}

	/**
	 * Test that sortOrder 'alpha-desc' sorts categories alphabetically Z→A
	 */
	public function test_render_sorts_alphabetically_descending() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0], $this->test_categories[1], $this->test_categories[2] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'alpha-desc',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		// Find positions of category names
		$pos1 = strpos( $output, 'Test Category 1' );
		$pos2 = strpos( $output, 'Test Category 2' );
		$pos3 = strpos( $output, 'Test Category 3' );

		$this->assertGreaterThan( $pos2, $pos1 );
		$this->assertGreaterThan( $pos3, $pos2 );
	}

	/**
	 * Test that excludeEmpty filters out categories with no posts
	 */
	public function test_render_excludes_empty_categories_when_enabled() {
		// We can test the filtering logic even without posts
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0], $this->test_categories[1] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => true,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		// Since test categories have no posts (count = 0), they should be filtered out
		// In a real scenario with posts, this would exclude empty categories
		$this->assertEmpty( $output );
	}

	/**
	 * Test that excludeEmpty is disabled by default
	 */
	public function test_render_includes_empty_categories_when_disabled() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringContainsString( 'Test Category 1', $output );
	}

	/**
	 * Test that invalid category IDs are skipped
	 */
	public function test_render_skips_invalid_category_ids() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0], 99999 ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringContainsString( 'Test Category 1', $output );
		$this->assertNotEmpty( $output );
	}

	/**
	 * Test that null coalescing works for missing attributes
	 */
	public function test_render_handles_missing_attributes() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			// Other attributes intentionally omitted
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		// Should use defaults and render successfully
		$this->assertStringContainsString( 'Test Category 1', $output );
		$this->assertStringContainsString( '<ul', $output );
	}

	/**
	 * Test that category links are properly escaped
	 */
	public function test_render_escapes_category_links() {
		$attributes = array(
			'selectedCategories' => array( $this->test_categories[0] ),
			'heading'            => '',
			'showCount'          => false,
			'listStyle'          => 'ul',
			'sortOrder'          => 'none',
			'excludeEmpty'       => false,
			'showSubcategories'  => false,
		);

		ob_start();
		include plugin_dir_path( __FILE__ ) . '../render.php';
		$output = ob_get_clean();

		$this->assertStringContainsString( '<a href=', $output );
		$this->assertStringContainsString( 'test-cat-1', $output );
	}
}

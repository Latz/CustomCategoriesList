<?php
/**
 * Simple render tests without WordPress database dependency
 */

class RenderSimpleTest extends \PHPUnit\Framework\TestCase {

	/**
	 * Test that render returns empty when selectedCategories is empty
	 */
	public function test_render_returns_empty_without_selected_categories() {
		$attributes = array( 'selectedCategories' => array() );
		ob_start();
		include dirname( dirname( __FILE__ ) ) . '/render.php';
		$output = ob_get_clean();
		$this->assertEmpty( $output );
	}

	/**
	 * Test that render returns empty when selectedCategories is not set
	 */
	public function test_render_returns_empty_when_selected_categories_not_set() {
		$attributes = array();
		ob_start();
		include dirname( dirname( __FILE__ ) ) . '/render.php';
		$output = ob_get_clean();
		$this->assertEmpty( $output );
	}

	/**
	 * Test that null coalescing operator is used
	 */
	public function test_render_uses_null_coalescing_operator() {
		$render_content = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );
		$this->assertStringContainsString( '??', $render_content );
	}

	/**
	 * Test that render.php includes required classes
	 */
	public function test_render_includes_block_classes() {
		$render_content = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( 'wp-block-custom-categories-list', $render_content );
		$this->assertStringContainsString( 'cat-item', $render_content );
		$this->assertStringContainsString( 'category-count', $render_content );
	}

	/**
	 * Test that render validates list style
	 */
	public function test_render_validates_list_style() {
		$render_content = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		// Should contain validation for list style
		$this->assertStringContainsString( "in_array( \$list_style", $render_content );
		$this->assertStringContainsString( "'ul'", $render_content );
		$this->assertStringContainsString( "'ol'", $render_content );
	}

	/**
	 * Test that render validates sort order
	 */
	public function test_render_validates_sort_order() {
		$render_content = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		// Should contain validation for sort order
		$this->assertStringContainsString( "in_array( \$sort_order", $render_content );
		$this->assertStringContainsString( "'none'", $render_content );
		$this->assertStringContainsString( "'alpha-asc'", $render_content );
		$this->assertStringContainsString( "'alpha-desc'", $render_content );
		$this->assertStringContainsString( "'count-desc'", $render_content );
		$this->assertStringContainsString( "'count-asc'", $render_content );
	}

	/**
	 * Test that render includes escape functions
	 */
	public function test_render_escapes_output() {
		$render_content = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( 'esc_html', $render_content );
		$this->assertStringContainsString( 'esc_url', $render_content );
		$this->assertStringContainsString( 'esc_attr', $render_content );
	}

	/**
	 * Test that render includes sanitization
	 */
	public function test_render_sanitizes_input() {
		$render_content = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( 'sanitize_text_field', $render_content );
		$this->assertStringContainsString( 'absint', $render_content );
	}

	/**
	 * Test that render includes category helper function
	 */
	public function test_render_includes_category_helper() {
		$render_content = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( 'function render_category_item', $render_content );
		$this->assertStringContainsString( 'get_categories', $render_content );
	}

	/**
	 * Test that block.json has correct attributes
	 */
	public function test_block_json_has_required_attributes() {
		$block_json_path = dirname( dirname( __FILE__ ) ) . '/block.json';
		$this->assertFileExists( $block_json_path );

		$block_json = json_decode( file_get_contents( $block_json_path ), true );

		$this->assertArrayHasKey( 'attributes', $block_json );
		$this->assertArrayHasKey( 'heading', $block_json['attributes'] );
		$this->assertArrayHasKey( 'selectedCategories', $block_json['attributes'] );
		$this->assertArrayHasKey( 'showCount', $block_json['attributes'] );
		$this->assertArrayHasKey( 'listStyle', $block_json['attributes'] );
		$this->assertArrayHasKey( 'sortOrder', $block_json['attributes'] );
		$this->assertArrayHasKey( 'excludeEmpty', $block_json['attributes'] );
		$this->assertArrayHasKey( 'showSubcategories', $block_json['attributes'] );
	}

	/**
	 * Test that block.json sortOrder has correct enum values
	 */
	public function test_block_json_sort_order_enum() {
		$block_json_path = dirname( dirname( __FILE__ ) ) . '/block.json';
		$block_json = json_decode( file_get_contents( $block_json_path ), true );

		$sort_order = $block_json['attributes']['sortOrder'];
		$this->assertEquals( 'string', $sort_order['type'] );
		$this->assertEquals( 'none', $sort_order['default'] );

		$this->assertCount( 5, $sort_order['enum'] );
		$this->assertContains( 'none', $sort_order['enum'] );
		$this->assertContains( 'alpha-asc', $sort_order['enum'] );
		$this->assertContains( 'alpha-desc', $sort_order['enum'] );
		$this->assertContains( 'count-desc', $sort_order['enum'] );
		$this->assertContains( 'count-asc', $sort_order['enum'] );
	}

	/**
	 * Test that block.json listStyle has correct enum values
	 */
	public function test_block_json_list_style_enum() {
		$block_json_path = dirname( dirname( __FILE__ ) ) . '/block.json';
		$block_json = json_decode( file_get_contents( $block_json_path ), true );

		$list_style = $block_json['attributes']['listStyle'];
		$this->assertEquals( 'string', $list_style['type'] );
		$this->assertEquals( 'ul', $list_style['default'] );

		$this->assertCount( 2, $list_style['enum'] );
		$this->assertContains( 'ul', $list_style['enum'] );
		$this->assertContains( 'ol', $list_style['enum'] );
	}

	/**
	 * Test that old sortAlphabetically attribute is removed
	 */
	public function test_block_json_removes_old_attribute() {
		$block_json_path = dirname( dirname( __FILE__ ) ) . '/block.json';
		$block_json = json_decode( file_get_contents( $block_json_path ), true );

		$this->assertArrayNotHasKey( 'sortAlphabetically', $block_json['attributes'] );
	}

	/**
	 * Test that plugin file has no dead enqueue hooks
	 */
	public function test_plugin_file_no_dead_hooks() {
		$plugin_file = dirname( dirname( __FILE__ ) ) . '/custom-categories-list.php';
		$content = file_get_contents( $plugin_file );

		// Should NOT contain customize enqueue hooks
		$this->assertStringNotContainsString( 'customize_controls_init', $content );
		$this->assertStringNotContainsString( 'customize_preview_init', $content );
		$this->assertStringNotContainsString( 'customize-controls.js', $content );
		$this->assertStringNotContainsString( 'customize-preview.js', $content );
	}

	/**
	 * Test that edit.js has no console logs
	 */
	public function test_edit_js_no_console_logs() {
		$edit_file = dirname( dirname( __FILE__ ) ) . '/src/edit.js';
		$content = file_get_contents( $edit_file );

		// Should NOT contain console logs
		$this->assertStringNotContainsString( 'console.log(', $content );
		$this->assertStringNotContainsString( 'console.warn(', $content );
		$this->assertStringNotContainsString( 'console.error(', $content );
	}

	/**
	 * Test CSS files exist
	 */
	public function test_css_files_exist() {
		$this->assertFileExists( dirname( dirname( __FILE__ ) ) . '/build/style.css' );
		$this->assertFileExists( dirname( dirname( __FILE__ ) ) . '/build/editor.css' );
	}

	/**
	 * Test that style.css includes subcategory styles
	 */
	public function test_style_css_includes_subcategory_styles() {
		$style_file = dirname( dirname( __FILE__ ) ) . '/build/style.css';
		$content = file_get_contents( $style_file );

		$this->assertStringContainsString( 'wp-block-custom-categories-list-subcategories', $content );
	}

}

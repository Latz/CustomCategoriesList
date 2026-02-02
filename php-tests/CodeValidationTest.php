<?php
/**
 * Code validation tests - no database required
 */

class CodeValidationTest extends \PHPUnit\Framework\TestCase {

	public function test_block_json_has_all_required_attributes() {
		$block_json = json_decode( file_get_contents( dirname( dirname( __FILE__ ) ) . '/block.json' ), true );

		$required = ['heading', 'selectedCategories', 'showCount', 'listStyle', 'sortOrder', 'excludeEmpty', 'showSubcategories'];
		foreach ( $required as $attr ) {
			$this->assertArrayHasKey( $attr, $block_json['attributes'], "Missing attribute: $attr" );
		}
	}

	public function test_sort_order_has_correct_enum_values() {
		$block_json = json_decode( file_get_contents( dirname( dirname( __FILE__ ) ) . '/block.json' ), true );
		$sort_order = $block_json['attributes']['sortOrder'];

		$expected = ['none', 'alpha-asc', 'alpha-desc', 'count-desc', 'count-asc'];
		$this->assertEquals( $expected, $sort_order['enum'] );
	}

	public function test_list_style_has_correct_enum_values() {
		$block_json = json_decode( file_get_contents( dirname( dirname( __FILE__ ) ) . '/block.json' ), true );
		$list_style = $block_json['attributes']['listStyle'];

		$this->assertEquals( ['ul', 'ol'], $list_style['enum'] );
	}

	public function test_old_sort_alphabetically_attribute_removed() {
		$block_json = json_decode( file_get_contents( dirname( dirname( __FILE__ ) ) . '/block.json' ), true );

		$this->assertArrayNotHasKey( 'sortAlphabetically', $block_json['attributes'] );
	}

	public function test_render_file_includes_validation() {
		$render = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( "in_array( \$list_style", $render );
		$this->assertStringContainsString( "in_array( \$sort_order", $render );
	}

	public function test_render_file_includes_escaping() {
		$render = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( 'esc_html', $render );
		$this->assertStringContainsString( 'esc_url', $render );
		$this->assertStringContainsString( 'esc_attr', $render );
	}

	public function test_render_file_uses_null_coalescing() {
		$render = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( ' ?? ', $render );
	}

	public function test_render_file_includes_wordpress_classes() {
		$render = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( 'cat-item', $render );
		$this->assertStringContainsString( 'cat-parent', $render );
	}

	public function test_edit_js_no_console_logs() {
		$edit = file_get_contents( dirname( dirname( __FILE__ ) ) . '/src/edit.js' );

		$this->assertStringNotContainsString( 'console.log', $edit );
		$this->assertStringNotContainsString( 'console.warn', $edit );
		$this->assertStringNotContainsString( 'console.error', $edit );
	}

	public function test_tests_use_vitest_not_jest() {
		$test = file_get_contents( dirname( dirname( __FILE__ ) ) . '/tests/edit.test.jsx' );

		$this->assertStringContainsString( 'from \'vitest\'', $test );
		$this->assertStringNotContainsString( 'jest.fn', $test );
	}

	public function test_plugin_file_no_dead_hooks() {
		$plugin = file_get_contents( dirname( dirname( __FILE__ ) ) . '/custom-categories-list.php' );

		$this->assertStringNotContainsString( 'customize_controls_init', $plugin );
		$this->assertStringNotContainsString( 'customize_preview_init', $plugin );
	}

	public function test_css_files_exist() {
		$this->assertFileExists( dirname( dirname( __FILE__ ) ) . '/build/style.css' );
		$this->assertFileExists( dirname( dirname( __FILE__ ) ) . '/build/editor.css' );
	}

	public function test_style_css_has_subcategory_styles() {
		$css = file_get_contents( dirname( dirname( __FILE__ ) ) . '/build/style.css' );

		$this->assertStringContainsString( 'wp-block-custom-categories-list-subcategories', $css );
	}

	public function test_js_files_are_jsx() {
		$this->assertFileExists( dirname( dirname( __FILE__ ) ) . '/tests/edit.test.jsx' );
		$this->assertFileExists( dirname( dirname( __FILE__ ) ) . '/tests/block.test.jsx' );
	}

	public function test_vitest_config_exists() {
		$this->assertFileExists( dirname( dirname( __FILE__ ) ) . '/vitest.config.mjs' );
	}

	public function test_package_json_has_test_scripts() {
		$package = json_decode( file_get_contents( dirname( dirname( __FILE__ ) ) . '/package.json' ), true );

		$this->assertArrayHasKey( 'test', $package['scripts'] );
		$this->assertStringContainsString( 'vitest', $package['scripts']['test'] );
	}

	public function test_render_includes_category_helper_function() {
		$render = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( 'function render_category_item', $render );
	}

	public function test_render_includes_subcategory_support() {
		$render = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( 'show_subcategories', $render );
		$this->assertStringContainsString( 'get_categories', $render );
	}

	public function test_render_includes_sorting_logic() {
		$render = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( 'switch ( $sort_order )', $render );
		$this->assertStringContainsString( 'strcmp', $render );
	}

	public function test_render_includes_empty_filter() {
		$render = file_get_contents( dirname( dirname( __FILE__ ) ) . '/render.php' );

		$this->assertStringContainsString( 'exclude_empty', $render );
		$this->assertStringContainsString( 'array_filter', $render );
	}
}

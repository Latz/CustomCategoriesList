<?php
/**
 * Block Registration
 */

namespace CustomCategoriesList\Blocks\CategoriesList;

/**
 * Block registration and rendering handler
 *
 * Handles the registration of the Custom Categories List Gutenberg block
 * and manages server-side rendering via the render callback.
 *
 * @package CustomCategoriesList\Blocks\CategoriesList
 * @since 1.0.0
 */
class Block {
	/**
	 * Constructor - registers the block on instantiation
	 *
	 * @return void
	 */
	public function __construct() {
		$this->register_block();
	}

	/**
	 * Register the Gutenberg block with WordPress
	 *
	 * Uses block.json metadata and sets up the render callback.
	 *
	 * @return void
	 */
	private function register_block() {
		register_block_type_from_metadata(
			CUSTOM_CATEGORIES_LIST_PLUGIN_DIR,
			array(
				'render_callback' => array( $this, 'render' ),
			)
		);
	}

	/**
	 * Server-side render callback for the block
	 *
	 * Includes the render.php template file and returns the generated HTML.
	 *
	 * @param array  $attributes Block attributes from the editor.
	 * @param string $content    Block content (unused for dynamic blocks).
	 * @return string Rendered HTML output.
	 */
	public function render( $attributes, $content = '' ) {
		ob_start();
		include CUSTOM_CATEGORIES_LIST_PLUGIN_DIR . '/render.php';
		return ob_get_clean();
	}
}

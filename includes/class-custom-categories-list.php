<?php
/**
 * Main Plugin Class
 */

namespace CustomCategoriesList;

/**
 * Main plugin class implementing singleton pattern
 *
 * Handles plugin initialization, block registration, and admin settings setup.
 *
 * @package CustomCategoriesList
 * @since 1.0.0
 */
class Custom_Categories_List {
	/**
	 * Singleton instance
	 *
	 * @var Custom_Categories_List|null
	 */
	private static $instance = null;

	/**
	 * Get singleton instance
	 *
	 * @return Custom_Categories_List
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Private constructor to enforce singleton pattern
	 *
	 * Initializes WordPress hooks and admin settings.
	 *
	 * @return void
	 */
	private function __construct() {
		add_action( 'init', array( $this, 'register_blocks' ) );
		new Admin\Settings();
	}

	/**
	 * Register Gutenberg blocks
	 *
	 * @return void
	 */
	public function register_blocks() {
		new Blocks\CategoriesList\Block();
	}
}

<?php
/**
 * Plugin Name: Custom Categories List
 * Description: A modern WordPress block for displaying categories in widget areas
 * Version: 1.0.0
 * Author: Latz
 * License: GPL v2 or later
 * Requires at least: 6.1
 * Requires PHP: 7.4
 * Text Domain: custom-categories-list
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CUSTOM_CATEGORIES_LIST_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'CUSTOM_CATEGORIES_LIST_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

require_once CUSTOM_CATEGORIES_LIST_PLUGIN_DIR . 'includes/autoload.php';

add_action( 'plugins_loaded', function() {
	load_plugin_textdomain( 'custom-categories-list', false, plugin_basename( dirname( __FILE__ ) ) . '/languages' );
	CustomCategoriesList\Custom_Categories_List::instance();
} );

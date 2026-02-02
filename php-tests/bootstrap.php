<?php
/**
 * Bootstrap file for PHPUnit tests
 * Simplified version that works with or without WordPress test library
 */

// Define test constants
if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', dirname( dirname( dirname( dirname( dirname( __FILE__ ) ) ) ) ) . '/wp/' );
}

// Check if we have WordPress test library
$_tests_dir = getenv( 'WP_TESTS_DIR' );
if ( ! $_tests_dir ) {
	$_tests_dir = '/tmp/wordpress-tests-lib';
}

if ( file_exists( $_tests_dir . '/bootstrap.php' ) && file_exists( $_tests_dir . '/includes/functions.php' ) ) {
	// Use WordPress test library if available

	// Define config file path for WordPress bootstrap
	if ( ! defined( 'WP_TESTS_CONFIG_FILE_PATH' ) ) {
		define( 'WP_TESTS_CONFIG_FILE_PATH', $_tests_dir . '/wp-tests-config.php' );
	}

	require_once $_tests_dir . '/includes/functions.php';

	function _manually_load_plugin() {
		require_once dirname( dirname( __FILE__ ) ) . '/custom-categories-list.php';
	}

	tests_add_filter( 'muplugins_loaded', '_manually_load_plugin' );
	require_once $_tests_dir . '/bootstrap.php';
} else {
	// Fallback: Create mock WordPress environment for testing

	// Mock WordPress functions if not available
	if ( ! function_exists( 'get_category' ) ) {
		function get_category( $cat_id ) {
			return null;
		}
	}

	if ( ! function_exists( 'get_categories' ) ) {
		function get_categories( $args = array() ) {
			return array();
		}
	}

	if ( ! function_exists( 'get_category_link' ) ) {
		function get_category_link( $cat_id ) {
			return 'http://example.com/category/test/';
		}
	}

	if ( ! function_exists( 'sanitize_text_field' ) ) {
		function sanitize_text_field( $value ) {
			return strip_tags( $value );
		}
	}

	if ( ! function_exists( 'esc_html' ) ) {
		function esc_html( $value ) {
			return htmlspecialchars( $value, ENT_QUOTES, 'UTF-8' );
		}
	}

	if ( ! function_exists( 'esc_url' ) ) {
		function esc_url( $url ) {
			return esc_html( $url );
		}
	}

	if ( ! function_exists( 'esc_attr' ) ) {
		function esc_attr( $value ) {
			return htmlspecialchars( $value, ENT_QUOTES, 'UTF-8' );
		}
	}

	if ( ! function_exists( 'absint' ) ) {
		function absint( $value ) {
			return abs( intval( $value ) );
		}
	}

	if ( ! function_exists( 'get_query_var' ) ) {
		function get_query_var( $var, $default = '' ) {
			return $default;
		}
	}

	if ( ! function_exists( 'wp_update_category' ) ) {
		function wp_update_category( $args ) {
			return true;
		}
	}

	if ( ! function_exists( 'wp_insert_category' ) ) {
		function wp_insert_category( $args ) {
			static $id = 1;
			return $id++;
		}
	}

	if ( ! function_exists( 'plugin_dir_path' ) ) {
		function plugin_dir_path( $file ) {
			return dirname( $file ) . '/';
		}
	}

	if ( ! function_exists( 'plugin_dir_url' ) ) {
		function plugin_dir_url( $file ) {
			return 'http://example.com/wp-content/plugins/custom-categories-list/';
		}
	}

	if ( ! function_exists( 'add_action' ) ) {
		function add_action( $hook, $function_to_add, $priority = 10, $accepted_args = 1 ) {
			return true;
		}
	}

	if ( ! function_exists( 'defined' ) ) {
		function defined( $constant ) {
			return false;
		}
	}

	if ( ! function_exists( 'get_option' ) ) {
		function get_option( $option, $default = false ) {
			return $default;
		}
	}

	if ( ! function_exists( 'update_option' ) ) {
		function update_option( $option, $value ) {
			return true;
		}
	}

	if ( ! function_exists( 'add_submenu_page' ) ) {
		function add_submenu_page( $parent_slug, $page_title, $menu_title, $capability, $menu_slug, $function = '' ) {
			return true;
		}
	}

	if ( ! function_exists( 'register_setting' ) ) {
		function register_setting( $option_group, $option_name, $args = array() ) {
			return true;
		}
	}

	if ( ! function_exists( 'add_settings_section' ) ) {
		function add_settings_section( $id, $title, $callback, $page ) {
			return true;
		}
	}

	if ( ! function_exists( 'add_settings_field' ) ) {
		function add_settings_field( $id, $title, $callback, $page, $section = 'default', $args = array() ) {
			return true;
		}
	}

	if ( ! function_exists( 'settings_fields' ) ) {
		function settings_fields( $option_group ) {
			return;
		}
	}

	if ( ! function_exists( 'do_settings_sections' ) ) {
		function do_settings_sections( $page ) {
			return;
		}
	}

	if ( ! function_exists( 'current_user_can' ) ) {
		function current_user_can( $capability, ...$args ) {
			return true;
		}
	}

	if ( ! function_exists( 'get_admin_page_title' ) ) {
		function get_admin_page_title() {
			return 'Custom Categories List';
		}
	}

	if ( ! function_exists( 'wp_die' ) ) {
		function wp_die( $message = '', $title = '', $args = array() ) {
			exit( $message );
		}
	}

	if ( ! function_exists( 'wp_localize_script' ) ) {
		function wp_localize_script( $handle, $object_name, $l10n ) {
			return true;
		}
	}

	if ( ! function_exists( 'selected' ) ) {
		function selected( $selected, $current = true, $echo = true ) {
			$result = '';
			if ( (string) $selected === (string) $current ) {
				$result = ' selected="selected"';
			}
			if ( $echo ) {
				echo $result;
			}
			return $result;
		}
	}

	if ( ! function_exists( 'checked' ) ) {
		function checked( $checked, $current = true, $echo = true ) {
			$result = '';
			if ( (string) $checked === (string) $current ) {
				$result = ' checked="checked"';
			}
			if ( $echo ) {
				echo $result;
			}
			return $result;
		}
	}

	if ( ! function_exists( 'submit_button' ) ) {
		function submit_button( $text = null, $type = 'primary', $name = 'submit', $wrap = true, $other_attributes = null ) {
			return true;
		}
	}

	if ( ! function_exists( '__' ) ) {
		function __( $text, $domain = 'default' ) {
			return $text;
		}
	}

	if ( ! function_exists( 'wp_strip_all_tags' ) ) {
		function wp_strip_all_tags( $string, $remove_breaks = false ) {
			$string = strip_tags( $string );
			if ( $remove_breaks ) {
				$string = preg_replace( '/[\r\n\t ]+/', ' ', $string );
			}
			return trim( $string );
		}
	}

	if ( ! function_exists( 'esc_textarea' ) ) {
		function esc_textarea( $text ) {
			return htmlspecialchars( $text, ENT_QUOTES, 'UTF-8' );
		}
	}

	if ( ! function_exists( 'wp_enqueue_style' ) ) {
		function wp_enqueue_style( $handle, $src = '', $deps = array(), $ver = false, $media = 'all' ) {
			return true;
		}
	}

	if ( ! function_exists( 'wp_add_inline_style' ) ) {
		function wp_add_inline_style( $handle, $css, $position = 'after' ) {
			return true;
		}
	}

	// Load plugin file
	require_once dirname( dirname( __FILE__ ) ) . '/custom-categories-list.php';

	echo "⚠️  WordPress test library not found.\n";
	echo "   Running tests with mock WordPress functions.\n";
	echo "   To use full WordPress testing:\n";
	echo "   bash bin/install-wp-tests.sh wordpress_test root root localhost latest\n\n";
}

// Base test class
if ( ! class_exists( 'WP_UnitTestCase' ) ) {
	class WP_UnitTestCase extends \PHPUnit\Framework\TestCase {
		protected function setUp(): void {
			parent::setUp();
		}

		protected function tearDown(): void {
			parent::tearDown();
		}
	}
}

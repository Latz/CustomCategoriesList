<?php
/**
 * PSR-4 Autoloader for CustomCategoriesList plugin
 *
 * Automatically loads plugin classes following PSR-4 naming conventions
 * with kebab-case file naming and class- prefix.
 *
 * Example:
 *   CustomCategoriesList\Admin\Settings
 *   -> includes/admin/class-settings.php
 *
 * @package CustomCategoriesList
 * @since 1.0.0
 */

spl_autoload_register( function( $class ) {
	// Project-specific namespace prefix
	$prefix = 'CustomCategoriesList\\';

	// Base directory for the namespace prefix
	$base_dir = CUSTOM_CATEGORIES_LIST_PLUGIN_DIR . 'includes/';

	// Check if the class uses the namespace
	$len = strlen( $prefix );
	if ( strncmp( $prefix, $class, $len ) !== 0 ) {
		return;
	}

	// Get the relative class name
	$relative_class = substr( $class, $len );

	// Convert namespace to file path
	$parts = explode( '\\', $relative_class );
	$file_parts = array();

	foreach ( $parts as $part ) {
		// Convert CamelCase to kebab-case and underscores to dashes
		$kebab = strtolower( preg_replace( '/([a-z])([A-Z])/', '$1-$2', $part ) );
		$kebab = str_replace( '_', '-', $kebab );
		$file_parts[] = $kebab;
	}

	// Last part is the class name - add 'class-' prefix
	$last_index = count( $file_parts ) - 1;
	$file_parts[ $last_index ] = 'class-' . $file_parts[ $last_index ];

	$file = $base_dir . implode( '/', $file_parts ) . '.php';

	// Load the file if it exists
	if ( file_exists( $file ) ) {
		require_once $file;
	}
} );

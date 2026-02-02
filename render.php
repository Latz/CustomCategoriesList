<?php
/**
 * Server-side rendering for Custom Categories List block
 *
 * This file is included by the Block::render() method and has access to
 * $attributes and $block variables from the render callback context.
 *
 * @package CustomCategoriesList
 * @since 1.0.0
 */

/**
 * Whitelist of allowed list styles
 *
 * @var array<string>
 */
$allowed_list_styles = array( 'ul', 'ol' );

/**
 * Whitelist of allowed sort order values
 *
 * @var array<string>
 */
$allowed_sort_orders = array( 'none', 'alpha-asc', 'alpha-desc', 'count-desc', 'count-asc' );

// Parse and sanitize attributes
$heading              = sanitize_text_field( $attributes['heading'] ?? '' );
$selected_categories = $attributes['selectedCategories'] ?? array();
$show_count           = (bool) ( $attributes['showCount'] ?? false );
$list_style           = sanitize_text_field( $attributes['listStyle'] ?? 'ul' );
$sort_order           = sanitize_text_field( $attributes['sortOrder'] ?? 'none' );
$exclude_empty        = (bool) ( $attributes['excludeEmpty'] ?? false );
$show_subcategories   = (bool) ( $attributes['showSubcategories'] ?? false );
$heading_level        = absint( $attributes['headingLevel'] ?? 3 );

// Validate list style - only allow ul or ol to prevent HTML injection
if ( ! in_array( $list_style, $allowed_list_styles, true ) ) {
	$list_style = 'ul';
}

// Validate sort order - only allow predefined values
if ( ! in_array( $sort_order, $allowed_sort_orders, true ) ) {
	$sort_order = 'none';
}

// Validate heading level
if ( $heading_level < 2 || $heading_level > 6 ) {
	$heading_level = 3;
}

// If no heading and no categories, return empty
if ( empty( $heading ) && ( ! isset( $attributes['selectedCategories'] ) || empty( $selected_categories ) ) ) {
	return '';
}

// Fetch categories
$categories = array();
if ( ! empty( $selected_categories ) ) {
	foreach ( $selected_categories as $category_id ) {
		$category_id = absint( $category_id );
		$category    = get_category( $category_id );

		if ( $category && ! is_wp_error( $category ) ) {
			$categories[] = $category;
		}
	}

	// Filter empty categories if enabled
	if ( $exclude_empty ) {
		$categories = array_filter( $categories, function( $c ) {
			return $c->count > 0;
		} );
	}
}

/**
 * Get subcategories with optional caching for performance
 *
 * Uses WordPress object cache to reduce database queries when rendering
 * multiple categories with subcategories. Cache is automatically cleared
 * when categories are created, updated, or deleted.
 *
 * @param int  $parent_id Parent category ID.
 * @param bool $use_cache Whether to use cache (enabled for 10+ categories).
 * @return array<object> Array of WP_Term category objects.
 */
if ( ! function_exists( 'get_cached_subcategories' ) ) {
function get_cached_subcategories( $parent_id, $use_cache = true ) {
	$cache_key = 'custom_categories_list_subcats_' . absint( $parent_id );
	$cache_group = 'custom-categories-list';
	$cache_ttl = 12 * HOUR_IN_SECONDS; // 12 hours

	// Try to get from cache
	if ( $use_cache ) {
		$cached = wp_cache_get( $cache_key, $cache_group );
		if ( false !== $cached ) {
			return $cached;
		}
	}

	// Not in cache, fetch from database
	$subcategories = get_categories( array(
		'parent'     => $parent_id,
		'hide_empty' => false,
	) );

	// Store in cache
	if ( $use_cache ) {
		wp_cache_set( $cache_key, $subcategories, $cache_group, $cache_ttl );
	}

	return $subcategories;
}
}

/**
 * Apply sorting to a categories array based on sort order
 *
 * Sorts the categories array in place using the specified sort order.
 * The 'none' order preserves the original selection order.
 *
 * @param array<object> $categories Categories array to sort (passed by reference, sorted in place).
 * @param string        $sort_order Sort mode: none|alpha-asc|alpha-desc|count-desc|count-asc.
 * @return void
 */
if ( ! function_exists( 'apply_sort_order' ) ) {
function apply_sort_order( &$categories, $sort_order ) {
	if ( 'none' === $sort_order ) {
		return;
	}

	usort( $categories, function( $a, $b ) use ( $sort_order ) {
		switch ( $sort_order ) {
			case 'alpha-asc':
				return strcmp( $a->name, $b->name );
			case 'alpha-desc':
				return strcmp( $b->name, $a->name );
			case 'count-desc':
				return $b->count - $a->count;
			case 'count-asc':
				return $a->count - $b->count;
			default:
				return 0;
		}
	} );
}
}

// Sort categories based on sort order
apply_sort_order( $categories, $sort_order );

// Determine if we should cache subcategories (performance optimization for 10+ categories)
$use_subcategory_cache = ( count( $categories ) >= 10 && $show_subcategories );

/**
 * Maximum recursion depth for subcategories
 *
 * Prevents infinite loops with circular category hierarchies or deeply nested
 * structures. Set to 0 to disable subcategory rendering entirely, or increase
 * if deeper nesting is needed (not recommended).
 *
 * @since 1.0.0
 * @var int
 */
if ( ! defined( 'CUSTOM_CATEGORIES_LIST_MAX_DEPTH' ) ) {
	define( 'CUSTOM_CATEGORIES_LIST_MAX_DEPTH', 5 );
}

/**
 * Render a single category item with optional subcategories
 *
 * Outputs an <li> element with a category link, optional post count, and nested
 * subcategories. Follows WordPress category widget naming conventions for CSS classes.
 *
 * Recursively renders child categories up to CUSTOM_CATEGORIES_LIST_MAX_DEPTH level
 * to prevent infinite loops with circular or deeply nested hierarchies.
 *
 * @param object $category           WP_Term category object from get_category() with properties:
 *                                   - term_id: Category ID
 *                                   - name: Category name
 *                                   - count: Number of posts in category
 * @param bool   $show_count         Whether to display the post count next to category name.
 * @param bool   $show_subcategories Whether to fetch and render child categories as a nested list.
 * @param bool   $exclude_empty      If true, filter out categories with zero posts (applies to children too).
 * @param string $sort_order         How to sort categories. Valid values:
 *                                   - 'none': Keep selection order
 *                                   - 'alpha-asc': Sort by name A→Z
 *                                   - 'alpha-desc': Sort by name Z→A
 *                                   - 'count-desc': Sort by post count (most first)
 *                                   - 'count-asc': Sort by post count (fewest first)
 * @param string $list_style         HTML list tag type. Valid values: 'ul' or 'ol'.
 * @param int    $depth              Current recursion depth (internal use). Incremented with each
 *                                   recursive call. Rendering stops when >= CUSTOM_CATEGORIES_LIST_MAX_DEPTH.
 * @param bool   $use_cache          Whether to cache subcategory queries (performance optimization
 *                                   for 10+ categories). Set automatically based on category count.
 * @return void Outputs HTML directly via echo.
 */
if ( ! function_exists( 'render_category_item' ) ) {
function render_category_item( $category, $show_count, $show_subcategories, $exclude_empty, $sort_order, $list_style, $depth = 0, $use_cache = false ) {
	// Prevent infinite recursion by checking depth limit
	if ( $depth >= CUSTOM_CATEGORIES_LIST_MAX_DEPTH ) {
		// Render category without subcategories if depth limit reached
		$show_subcategories = false;
	}
	// Build class list following WordPress category widget standards
	$classes = array(
		'cat-item',
		'cat-item-' . absint( $category->term_id ),
	);

	// Add current-cat class if viewing this category
	$current_cat = get_query_var( 'cat' );
	if ( absint( $current_cat ) === absint( $category->term_id ) ) {
		$classes[] = 'current-cat';
	}

	// Check if category has children
	$has_children = false;
	if ( $show_subcategories ) {
		$subcategories = get_cached_subcategories( $category->term_id, $use_cache );
		$has_children = ! empty( $subcategories );
	}

	if ( $has_children ) {
		$classes[] = 'cat-parent';
	}

	$class_string = implode( ' ', array_map( 'sanitize_html_class', $classes ) );
	?>
	<li class="<?php echo esc_attr( $class_string ); ?>">
		<a href="<?php echo esc_url( get_category_link( $category->term_id ) ); ?>">
			<?php echo esc_html( $category->name ); ?>
		</a>
		<?php if ( $show_count ) : ?>
			<span class="category-count"><?php echo sprintf( __( '(%d)', 'custom-categories-list' ), absint( $category->count ) ); ?></span>
		<?php endif; ?>
		<?php if ( $show_subcategories && $has_children ) : ?>
			<?php
				if ( $exclude_empty ) {
					$subcategories = array_filter( $subcategories, function( $c ) {
						return $c->count > 0;
					} );
				}

				if ( ! empty( $subcategories ) ) {
					apply_sort_order( $subcategories, $sort_order );
					?>
					<<?php echo esc_attr( $list_style ); ?> class="wp-block-custom-categories-list-subcategories">
						<?php foreach ( $subcategories as $subcategory ) : ?>
							<?php render_category_item( $subcategory, $show_count, false, $exclude_empty, $sort_order, $list_style, $depth + 1, $use_cache ); ?>
						<?php endforeach; ?>
					</<?php echo esc_attr( $list_style ); ?>>
					<?php
				}
			?>
		<?php endif; ?>
	</li>
	<?php
}
}

// Build HTML
$wrapper_attributes = get_block_wrapper_attributes( array(
	'class' => 'wp-block-custom-categories-list',
) );

$heading_tag = 'h' . $heading_level;
?>
<div <?php echo $wrapper_attributes; ?>>
	<?php if ( ! empty( $heading ) ) : ?>
		<<?php echo $heading_tag; ?> class="wp-block-custom-categories-list-heading"><?php echo esc_html( $heading ); ?></<?php echo $heading_tag; ?>>
	<?php endif; ?>
	<?php if ( ! empty( $categories ) ) : ?>
		<<?php echo esc_attr( $list_style ); ?> class="wp-block-custom-categories-list-categories-list">
			<?php foreach ( $categories as $category ) : ?>
				<?php render_category_item( $category, $show_count, $show_subcategories, $exclude_empty, $sort_order, $list_style, 0, $use_subcategory_cache ); ?>
			<?php endforeach; ?>
		</<?php echo esc_attr( $list_style ); ?>>
	<?php endif; ?>
</div>
<?php

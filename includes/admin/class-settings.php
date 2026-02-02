<?php
/**
 * Admin Settings Page for Custom Categories List Plugin
 *
 * @package CustomCategoriesList
 * @subpackage Admin
 */

namespace CustomCategoriesList\Admin;

/**
 * Admin settings page handler
 *
 * Manages the plugin settings page in WordPress admin, including field
 * registration, rendering, sanitization, and global defaults for blocks.
 *
 * @package CustomCategoriesList\Admin
 * @since 1.0.0
 */
class Settings {
	const OPTION_NAME = 'custom_categories_list_settings';
	const PAGE_SLUG  = 'custom-categories-list';

	/**
	 * Default settings values
	 *
	 * @var array<string,mixed>
	 */
	private static array $defaults = array(
		'heading'            => '',
		'headingLevel'       => 3,
		'sortOrder'          => 'none',
		'listStyle'          => 'ul',
		'showCount'          => false,
		'excludeEmpty'       => false,
		'showSubcategories'  => false,
		'custom_css'         => '',
	);

	/**
	 * Constructor - registers WordPress hooks
	 *
	 * @return void
	 */
	public function __construct() {
		add_action( 'admin_menu', array( $this, 'add_settings_page' ) );
		add_action( 'admin_init', array( $this, 'register_settings' ) );
		add_action( 'enqueue_block_editor_assets', array( $this, 'enqueue_defaults' ) );
		add_action( 'customize_controls_enqueue_scripts', array( $this, 'enqueue_defaults' ) );
		add_action( 'wp_enqueue_styles', array( $this, 'enqueue_custom_css' ) );
	}

	/**
	 * Add settings page to WordPress admin menu
	 *
	 * @return string|false The resulting page's hook_suffix, or false on failure.
	 */
	public function add_settings_page() {
		add_submenu_page(
			'options-general.php',
			__( 'Custom Categories List', 'custom-categories-list' ),
			__( 'Custom Categories List', 'custom-categories-list' ),
			'manage_options',
			self::PAGE_SLUG,
			array( $this, 'render_page' )
		);
	}

	/**
	 * Register plugin settings, sections, and fields
	 *
	 * @return void
	 */
	public function register_settings() {
		register_setting(
			'custom_categories_list_group',
			self::OPTION_NAME,
			array(
				'sanitize_callback' => array( $this, 'sanitize_settings' ),
			)
		);

		add_settings_section(
			'custom_categories_list_section',
			__( 'Global Display Defaults', 'custom-categories-list' ),
			array( $this, 'render_section' ),
			'custom_categories_list_group'
		);

		// Heading field
		add_settings_field(
			'ccl_heading',
			__( 'Heading:', 'custom-categories-list' ),
			array( $this, 'render_heading_field' ),
			'custom_categories_list_group',
			'custom_categories_list_section'
		);

		// Heading Level field
		add_settings_field(
			'ccl_heading_level',
			__( 'Heading level:', 'custom-categories-list' ),
			array( $this, 'render_heading_level_field' ),
			'custom_categories_list_group',
			'custom_categories_list_section'
		);

		// Sort Order field
		add_settings_field(
			'ccl_sort_order',
			__( 'Sort order:', 'custom-categories-list' ),
			array( $this, 'render_sort_order_field' ),
			'custom_categories_list_group',
			'custom_categories_list_section'
		);

		// List Style field
		add_settings_field(
			'ccl_list_style',
			__( 'List style:', 'custom-categories-list' ),
			array( $this, 'render_list_style_field' ),
			'custom_categories_list_group',
			'custom_categories_list_section'
		);

		// Show Count field
		add_settings_field(
			'ccl_show_count',
			__( 'Show post count', 'custom-categories-list' ),
			array( $this, 'render_show_count_field' ),
			'custom_categories_list_group',
			'custom_categories_list_section'
		);

		// Exclude Empty field
		add_settings_field(
			'ccl_exclude_empty',
			__( 'Exclude empty categories', 'custom-categories-list' ),
			array( $this, 'render_exclude_empty_field' ),
			'custom_categories_list_group',
			'custom_categories_list_section'
		);

		// Show Subcategories field
		add_settings_field(
			'ccl_show_subcategories',
			__( 'Show subcategories', 'custom-categories-list' ),
			array( $this, 'render_show_subcategories_field' ),
			'custom_categories_list_group',
			'custom_categories_list_section'
		);

		// Custom CSS section
		add_settings_section(
			'custom_categories_list_css_section',
			__( 'Custom CSS', 'custom-categories-list' ),
			array( $this, 'render_css_section' ),
			'custom_categories_list_group'
		);

		// Custom CSS field
		add_settings_field(
			'ccl_custom_css',
			__( 'CSS:', 'custom-categories-list' ),
			array( $this, 'render_custom_css_field' ),
			'custom_categories_list_group',
			'custom_categories_list_css_section'
		);
	}

	/**
	 * Render settings section description
	 *
	 * @return void
	 */
	public function render_section() {
		echo '<p>' . esc_html( __( 'These settings will be applied to new Custom Categories List blocks by default.', 'custom-categories-list' ) ) . '</p>';
	}

	/**
	 * Render heading text field
	 *
	 * @return void
	 */
	public function render_heading_field() {
		$settings = $this->get_settings();
		$value = isset( $settings['heading'] ) ? $settings['heading'] : '';
		?>
		<input
			type="text"
			name="<?php echo esc_attr( self::OPTION_NAME ); ?>[heading]"
			value="<?php echo esc_attr( $value ); ?>"
			placeholder="<?php echo esc_attr( __( 'e.g., Browse Categories', 'custom-categories-list' ) ); ?>"
		/>
		<?php
	}

	/**
	 * Render heading level select field
	 *
	 * @return void
	 */
	public function render_heading_level_field() {
		$settings = $this->get_settings();
		$value = isset( $settings['headingLevel'] ) ? absint( $settings['headingLevel'] ) : 3;
		?>
		<select name="<?php echo esc_attr( self::OPTION_NAME ); ?>[headingLevel]">
			<?php foreach ( array( 2, 3, 4, 5, 6 ) as $level ) : ?>
				<option value="<?php echo esc_attr( $level ); ?>" <?php selected( $value, $level ); ?>>
					H<?php echo esc_html( $level ); ?>
				</option>
			<?php endforeach; ?>
		</select>
		<?php
	}

	/**
	 * Render sort order select field
	 *
	 * @return void
	 */
	public function render_sort_order_field() {
		$settings = $this->get_settings();
		$value = isset( $settings['sortOrder'] ) ? $settings['sortOrder'] : 'none';
		$options = array(
			'none'        => __( 'Selection order', 'custom-categories-list' ),
			'alpha-asc'   => __( 'Name A→Z', 'custom-categories-list' ),
			'alpha-desc'  => __( 'Name Z→A', 'custom-categories-list' ),
			'count-desc'  => __( 'Most posts first', 'custom-categories-list' ),
			'count-asc'   => __( 'Fewest posts first', 'custom-categories-list' ),
		);
		?>
		<select name="<?php echo esc_attr( self::OPTION_NAME ); ?>[sortOrder]">
			<?php foreach ( $options as $key => $label ) : ?>
				<option value="<?php echo esc_attr( $key ); ?>" <?php selected( $value, $key ); ?>>
					<?php echo esc_html( $label ); ?>
				</option>
			<?php endforeach; ?>
		</select>
		<?php
	}

	/**
	 * Render list style select field
	 *
	 * @return void
	 */
	public function render_list_style_field() {
		$settings = $this->get_settings();
		$value = isset( $settings['listStyle'] ) ? $settings['listStyle'] : 'ul';
		$options = array(
			'ul' => __( 'Unordered list', 'custom-categories-list' ),
			'ol' => __( 'Ordered list', 'custom-categories-list' ),
		);
		?>
		<select name="<?php echo esc_attr( self::OPTION_NAME ); ?>[listStyle]">
			<?php foreach ( $options as $key => $label ) : ?>
				<option value="<?php echo esc_attr( $key ); ?>" <?php selected( $value, $key ); ?>>
					<?php echo esc_html( $label ); ?>
				</option>
			<?php endforeach; ?>
		</select>
		<?php
	}

	/**
	 * Render show post count checkbox field
	 *
	 * @return void
	 */
	public function render_show_count_field() {
		$settings = $this->get_settings();
		$value = isset( $settings['showCount'] ) ? (bool) $settings['showCount'] : false;
		?>
		<input
			type="checkbox"
			name="<?php echo esc_attr( self::OPTION_NAME ); ?>[showCount]"
			value="1"
			<?php checked( $value, true ); ?>
		/>
		<?php
	}

	/**
	 * Render exclude empty categories checkbox field
	 *
	 * @return void
	 */
	public function render_exclude_empty_field() {
		$settings = $this->get_settings();
		$value = isset( $settings['excludeEmpty'] ) ? (bool) $settings['excludeEmpty'] : false;
		?>
		<input
			type="checkbox"
			name="<?php echo esc_attr( self::OPTION_NAME ); ?>[excludeEmpty]"
			value="1"
			<?php checked( $value, true ); ?>
		/>
		<?php
	}

	/**
	 * Render show subcategories checkbox field
	 *
	 * @return void
	 */
	public function render_show_subcategories_field() {
		$settings = $this->get_settings();
		$value = isset( $settings['showSubcategories'] ) ? (bool) $settings['showSubcategories'] : false;
		?>
		<input
			type="checkbox"
			name="<?php echo esc_attr( self::OPTION_NAME ); ?>[showSubcategories]"
			value="1"
			<?php checked( $value, true ); ?>
		/>
		<?php
	}

	/**
	 * Render custom CSS section description
	 *
	 * @return void
	 */
	public function render_css_section() {
		echo '<p>' . esc_html( __( 'Override default styles or add custom rules. Available CSS variables:', 'custom-categories-list' ) ) . '</p>';
		echo '<ul>';
		$variables = array(
			'--ccl-link-color'           => __( 'Category link color', 'custom-categories-list' ),
			'--ccl-link-color-hover'     => __( 'Link hover color', 'custom-categories-list' ),
			'--ccl-focus-outline-color'  => __( 'Focus outline color', 'custom-categories-list' ),
			'--ccl-separator-color'      => __( 'Border between items', 'custom-categories-list' ),
			'--ccl-count-color'          => __( 'Post count text color', 'custom-categories-list' ),
			'--ccl-item-padding'         => __( 'Padding on each list item', 'custom-categories-list' ),
			'--ccl-subcategory-indent'   => __( 'Left indent on nested subcategories', 'custom-categories-list' ),
		);
		foreach ( $variables as $var => $desc ) {
			echo '<li><code>' . esc_html( $var ) . '</code> &mdash; ' . esc_html( $desc ) . '</li>';
		}
		echo '</ul>';
		echo '<p class="description">' . esc_html( __( 'Example: .wp-block-custom-categories-list { --ccl-link-color: red; }', 'custom-categories-list' ) ) . '</p>';
	}

	/**
	 * Render custom CSS textarea field
	 *
	 * @return void
	 */
	public function render_custom_css_field() {
		$settings = $this->get_settings();
		$value = isset( $settings['custom_css'] ) ? $settings['custom_css'] : '';
		?>
		<textarea
			id="ccl_custom_css"
			name="<?php echo esc_attr( self::OPTION_NAME ); ?>[custom_css]"
			rows="10"
			cols="60"
		><?php echo esc_textarea( $value ); ?></textarea>
		<?php
	}

	/**
	 * Render the settings page HTML
	 *
	 * @return void
	 */
	public function render_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html( __( 'You do not have permission to access this page.', 'custom-categories-list' ) ) );
		}
		?>
		<div class="wrap">
			<h1><?php echo esc_html( get_admin_page_title() ); ?></h1>
			<form method="post" action="options.php">
				<?php
				settings_fields( 'custom_categories_list_group' );
				do_settings_sections( 'custom_categories_list_group' );
				submit_button();
				?>
			</form>
		</div>
		<?php
	}

	/**
	 * Enqueue scripts/styles and pass settings to JavaScript
	 *
	 * @return void
	 */
	public function enqueue_defaults() {
		wp_enqueue_script( 'custom-categories-list/categories-list' );
		wp_enqueue_style( 'custom-categories-list/categories-list' );
		wp_localize_script(
			'custom-categories-list/categories-list',
			'customCategoriesListDefaults',
			$this->get_settings()
		);
	}

	/**
	 * Enqueue custom CSS if configured
	 *
	 * @return void
	 */
	public function enqueue_custom_css() {
		$settings = $this->get_settings();
		$css = $settings['custom_css'];
		if ( ! empty( $css ) ) {
			wp_add_inline_style( 'custom-categories-list/categories-list', $css, 'after' );
		}
	}

	/**
	 * Get plugin settings merged with defaults
	 *
	 * @return array<string,mixed> Settings array with all keys present.
	 */
	public function get_settings() {
		$saved = get_option( self::OPTION_NAME, array() );
		return array_merge( self::$defaults, (array) $saved );
	}

	/**
	 * Sanitize and validate settings input
	 *
	 * @param mixed $input Raw input from settings form.
	 * @return array<string,mixed> Sanitized settings array.
	 */
	public function sanitize_settings( $input ) {
		if ( ! is_array( $input ) ) {
			return self::$defaults;
		}

		$sanitized = array();

		// Heading: sanitize_text_field
		$sanitized['heading'] = isset( $input['heading'] ) ? sanitize_text_field( $input['heading'] ) : '';

		// Heading Level: whitelist 2-6
		$valid_heading_levels = array( 2, 3, 4, 5, 6 );
		$sanitized['headingLevel'] = isset( $input['headingLevel'] ) && in_array( absint( $input['headingLevel'] ), $valid_heading_levels, true ) ? absint( $input['headingLevel'] ) : 3;

		// Sort Order: whitelist
		$valid_sorts = array( 'none', 'alpha-asc', 'alpha-desc', 'count-desc', 'count-asc' );
		$sanitized['sortOrder'] = isset( $input['sortOrder'] ) && in_array( $input['sortOrder'], $valid_sorts, true ) ? $input['sortOrder'] : 'none';

		// List Style: whitelist
		$valid_styles = array( 'ul', 'ol' );
		$sanitized['listStyle'] = isset( $input['listStyle'] ) && in_array( $input['listStyle'], $valid_styles, true ) ? $input['listStyle'] : 'ul';

		// Booleans: cast to bool (checkboxes are absent when unchecked)
		$sanitized['showCount'] = isset( $input['showCount'] ) ? (bool) $input['showCount'] : false;
		$sanitized['excludeEmpty'] = isset( $input['excludeEmpty'] ) ? (bool) $input['excludeEmpty'] : false;
		$sanitized['showSubcategories'] = isset( $input['showSubcategories'] ) ? (bool) $input['showSubcategories'] : false;

		// Custom CSS: strip all HTML tags, preserve whitespace
		$sanitized['custom_css'] = isset( $input['custom_css'] ) ? wp_strip_all_tags( $input['custom_css'] ) : '';

		return $sanitized;
	}
}

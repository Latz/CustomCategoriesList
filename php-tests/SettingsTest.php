<?php
/**
 * PHPUnit Tests for Settings class
 *
 * @package CustomCategoriesList
 * @subpackage Tests
 */

require_once dirname( __FILE__ ) . '/bootstrap.php';

use PHPUnit\Framework\TestCase;

class SettingsTest extends TestCase {
	private $settings_class = 'CustomCategoriesList\Admin\Settings';

	protected function setUp(): void {
		parent::setUp();
		// The plugin should already be loaded by the WordPress test library
		// If not using WordPress test library, load it now
		if ( ! class_exists( $this->settings_class ) ) {
			if ( ! defined( 'CUSTOM_CATEGORIES_LIST_PLUGIN_DIR' ) ) {
				define( 'CUSTOM_CATEGORIES_LIST_PLUGIN_DIR', dirname( dirname( __FILE__ ) ) . '/' );
			}
			require_once dirname( dirname( __FILE__ ) ) . '/includes/admin/class-settings.php';
		}
	}

	public function test_option_name() {
		$this->assertEquals( 'custom_categories_list_settings', $this->settings_class::OPTION_NAME );
	}

	public function test_default_settings_has_eight_keys_via_reflection() {
		// Use reflection to get the private static $defaults property
		$refl = new \ReflectionClass( $this->settings_class );
		$defaults_prop = $refl->getProperty( 'defaults' );
		$defaults_prop->setAccessible( true );
		$defaults = $defaults_prop->getValue( null );
		$this->assertCount( 8, $defaults );
	}

	public function test_sanitize_method_exists() {
		$refl = new \ReflectionClass( $this->settings_class );
		$this->assertTrue( $refl->hasMethod( 'sanitize_settings' ) );
		$method = $refl->getMethod( 'sanitize_settings' );
		$this->assertTrue( $method->isPublic() );
	}

	public function test_class_file_exists() {
		$file = dirname( dirname( __FILE__ ) ) . '/includes/admin/class-settings.php';
		$this->assertFileExists( $file );
	}

	public function test_class_has_required_constants() {
		$this->assertTrue( defined( $this->settings_class . '::OPTION_NAME' ) );
		$this->assertTrue( defined( $this->settings_class . '::PAGE_SLUG' ) );
	}

	public function test_class_has_sanitize_method() {
		$refl = new \ReflectionClass( $this->settings_class );
		$this->assertTrue( $refl->hasMethod( 'sanitize_settings' ) );
	}

	public function test_class_has_get_settings_method() {
		$refl = new \ReflectionClass( $this->settings_class );
		$this->assertTrue( $refl->hasMethod( 'get_settings' ) );
	}

	public function test_sanitize_settings_preserves_empty_custom_css() {
		$settings = new $this->settings_class();
		$refl = new \ReflectionClass( $settings );
		$method = $refl->getMethod( 'sanitize_settings' );
		$method->setAccessible( true );

		$result = $method->invoke( $settings, array( 'custom_css' => '' ) );

		$this->assertSame( '', $result['custom_css'] );
	}

	public function test_sanitize_settings_defaults_custom_css_when_key_absent() {
		$settings = new $this->settings_class();
		$refl = new \ReflectionClass( $settings );
		$method = $refl->getMethod( 'sanitize_settings' );
		$method->setAccessible( true );

		$result = $method->invoke( $settings, array( 'heading' => 'Test' ) );

		$this->assertSame( '', $result['custom_css'] );
	}

	public function test_sanitize_settings_strips_html_tags_from_custom_css() {
		$settings = new $this->settings_class();
		$refl = new \ReflectionClass( $settings );
		$method = $refl->getMethod( 'sanitize_settings' );
		$method->setAccessible( true );

		$input = array(
			'custom_css' => '<style>body{color:red}</style>.wp-block-custom-categories-list { --ccl-link-color: red; }<script>alert("xss")</script><img src=x onerror=alert(1)>',
		);

		$result = $method->invoke( $settings, $input );

		// HTML tags must be stripped
		$this->assertStringNotContainsString( '<script>', $result['custom_css'] );
		$this->assertStringNotContainsString( '</script>', $result['custom_css'] );
		$this->assertStringNotContainsString( '<style>', $result['custom_css'] );
		$this->assertStringNotContainsString( '<img', $result['custom_css'] );

		// Valid CSS must be preserved
		$this->assertStringContainsString( '--ccl-link-color: red;', $result['custom_css'] );
	}
}

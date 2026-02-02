/**
 * Customize controls script for Custom Categories List block
 *
 * Extends WordPress Customizer widget control to trigger selective refresh
 * when widget form settings change. This enables live preview updates in
 * the Customizer without full page reloads.
 *
 * @package CustomCategoriesList
 * @since 1.0.0
 */

if (wp && wp.customize) {
	/**
	 * Extended widget control with change detection
	 *
	 * Monitors all form inputs (input, select, textarea) within the widget
	 * control and triggers selective refresh when changes occur.
	 */
	wp.customize.controlConstructor.widget = wp.customize.Control.extend({
		/**
		 * Initialize control and attach event listeners
		 *
		 * @return {void}
		 */
		ready: function() {
			const control = this;

			/**
			 * Handle widget form input changes
			 *
			 * Listens for changes to any form input within the widget and
			 * triggers selective refresh if available.
			 */
			control.container.find('input, select, textarea').on('change', function() {
				console.log('Widget form changed, queuing refresh...');
				// Trigger a refresh of selective refresh for this widget area
				if (wp.customize.selectiveRefresh) {
					wp.customize.selectiveRefresh.requestRefresh();
				}
			});
		}
	});
}

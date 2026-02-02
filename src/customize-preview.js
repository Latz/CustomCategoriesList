/**
 * Customize preview script for Custom Categories List block
 *
 * Handles live preview updates in the WordPress Customizer when widget
 * settings change. Binds to widget control settings and triggers selective
 * refresh to update the preview without full page reloads.
 *
 * @package CustomCategoriesList
 * @since 1.0.0
 */

if (wp && wp.customize) {
	/**
	 * Initialize preview handlers when Customizer is ready
	 *
	 * Binds to all widget controls and triggers selective refresh when
	 * settings for the Custom Categories List block change.
	 */
	wp.customize.bind('ready', function() {
		/**
		 * Iterate through all Customizer controls and bind change handlers
		 *
		 * Checks each control to see if it's for our block and attaches
		 * selective refresh triggers.
		 */
		wp.customize.control.each(function(control) {
			/**
			 * Handle widget form changes for Custom Categories List block
			 *
			 * Triggers selective refresh when the widget form is modified.
			 */
			if (control.params.type === 'widget_form' && control.params.widget_id_base === 'block_custom_categories_list_categories_list') {
				// Re-render preview when any setting changes
				control.setting.bind(function() {
					console.log('Widget setting changed, refreshing preview...');
					wp.customize.selectiveRefresh.requestRefresh();
				});
			}

			/**
			 * Handle individual block attribute changes
			 *
			 * Monitors changes to specific widget attributes and triggers
			 * selective refresh for live preview updates.
			 *
			 * @param {*} newVal The new value of the changed attribute.
			 */
			if (
				control.setting &&
				control.setting.id &&
				control.setting.id.includes('widget_custom_categories_list_categories_list')
			) {
				control.setting.bind(function(newVal) {
					console.log('Attribute changed:', newVal);
					wp.customize.selectiveRefresh.requestRefresh();
				});
			}
		});
	});
}

/**
 * Fallback: Force full refresh on widget updates
 *
 * If selective refresh is unavailable or fails, this ensures the preview
 * is updated by forcing a full page refresh when widgets are updated.
 */
if (wp && wp.customize && wp.customize.previewer) {
	wp.customize.previewer.bind('widget-updated', function() {
		console.log('Widget updated, refreshing...');
		wp.customize.previewer.refresh();
	});
}

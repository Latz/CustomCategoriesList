/**
 * Edit component for Custom Categories List block
 *
 * Provides the block editor interface for selecting categories and
 * configuring display options. Fetches categories from WordPress REST API
 * with comprehensive error handling and diagnostic messages.
 *
 * @package CustomCategoriesList
 * @since 1.0.0
 */

import { useState, useEffect } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { __, sprintf } from '@wordpress/i18n';
import { BlockControls, useBlockProps } from '@wordpress/block-editor';
import { Icon, category } from '@wordpress/icons';

/**
 * Edit component for the Custom Categories List block
 *
 * @param {Object} props Component properties.
 * @param {Object} props.attributes Block attributes including selectedCategories, heading, etc.
 * @param {Function} props.setAttributes Function to update block attributes.
 * @param {string} props.clientId Unique identifier for this block instance.
 * @return {JSX.Element} The block editor interface.
 */
export default function Edit({ attributes, setAttributes, clientId }) {
	const { heading, selectedCategories, showCount, listStyle, sortOrder, excludeEmpty, showSubcategories, headingLevel } = attributes;
	const [categories, setCategories] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	const globalDefaults = window.customCategoriesListDefaults || {};

	useEffect(() => {
		if (selectedCategories.length > 0) return;

		const updates = {};
		if (heading === '' && globalDefaults.heading) updates.heading = globalDefaults.heading;
		if (sortOrder === 'none' && globalDefaults.sortOrder !== undefined) updates.sortOrder = globalDefaults.sortOrder;
		if (listStyle === 'ul' && globalDefaults.listStyle !== undefined) updates.listStyle = globalDefaults.listStyle;
		if (showCount === false && globalDefaults.showCount !== undefined) updates.showCount = globalDefaults.showCount;
		if (excludeEmpty === false && globalDefaults.excludeEmpty !== undefined) updates.excludeEmpty = globalDefaults.excludeEmpty;
		if (showSubcategories === false && globalDefaults.showSubcategories !== undefined) updates.showSubcategories = globalDefaults.showSubcategories;
		if (headingLevel === 3 && globalDefaults.headingLevel !== undefined) updates.headingLevel = globalDefaults.headingLevel;

		if (Object.keys(updates).length > 0) setAttributes(updates);
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	/**
	 * Diagnose API error and return user-friendly message with troubleshooting tips
	 *
	 * Analyzes various error conditions including network issues, HTTP status codes,
	 * CORS errors, and connection failures. Returns localized, actionable error messages.
	 *
	 * @param {Error} error The caught error object from the API request.
	 * @param {number|null} httpStatus HTTP status code if available (404, 403, 401, 500+).
	 * @return {string} Localized user-friendly error message with debugging context.
	 */
	const diagnoseApiError = (error, httpStatus = null) => {
		// Network error (no connection)
		if (!window.navigator.onLine) {
			return __( 'No internet connection. Please check your network and try again.', 'custom-categories-list' );
		}

		// Specific HTTP status codes
		if (httpStatus === 404) {
			return __( 'REST API endpoint not found (404). Verify WordPress is properly installed and REST API is enabled.', 'custom-categories-list' );
		}

		if (httpStatus === 403) {
			return __( 'Permission denied (403). Check that your user role has access to view categories. Admin permissions may be required.', 'custom-categories-list' );
		}

		if (httpStatus === 401) {
			return __( 'Unauthorized (401). You may need to log in again or check authentication settings.', 'custom-categories-list' );
		}

		if (httpStatus >= 500) {
			return sprintf( __( 'Server error (%d). The WordPress server is having issues. Check server logs for details.', 'custom-categories-list' ), httpStatus );
		}

		if (httpStatus) {
			return sprintf( __( 'HTTP Error %d. Unable to load categories from the server.', 'custom-categories-list' ), httpStatus );
		}

		// CORS error detection
		if (
			error.message?.includes('CORS') ||
			error.message?.includes('Cross-Origin') ||
			error.message?.includes('origin')
		) {
			return __( 'CORS error: Cross-origin request blocked. This typically happens when WordPress is on a different domain. Check your WordPress domain configuration.', 'custom-categories-list' );
		}

		// Invalid response format
		if (error.message?.includes('JSON') || error.message?.includes('response')) {
			return __( 'Invalid response format from server. The REST API may be misconfigured. Check that /wp-json/ is accessible.', 'custom-categories-list' );
		}

		// Network timeout or connection refused
		if (
			error.message?.includes('timeout') ||
			error.message?.includes('ECONNREFUSED') ||
			error.message?.includes('Failed to fetch')
		) {
			return __( 'Connection failed. The server may be down or unreachable. Check the WordPress URL and try again.', 'custom-categories-list' );
		}

		// Generic fallback
		return sprintf( __( 'Unable to load categories: %s. Try refreshing the page or checking your browser console for details.', 'custom-categories-list' ), error.message || __( 'Unknown error', 'custom-categories-list' ) );
	};

	useEffect(() => {
		// Try apiFetch first (preferred WordPress method)
		apiFetch({ path: '/wp/v2/categories?per_page=100' })
			.then((data) => {
				if (Array.isArray(data)) {
					setCategories(data);
					setLoading(false);
				} else {
					throw new Error('Invalid response format: expected array');
				}
			})
			.catch((err) => {
				// Fallback to direct fetch
				const restUrl = new URL(window.location.href).origin + '/wp/wp-json/wp/v2/categories?per_page=100';
				return fetch(restUrl)
					.then((response) => {
						if (!response.ok) {
							throw {
								error: new Error(`HTTP ${response.status}: ${response.statusText}`),
								status: response.status,
							};
						}
						return response.json();
					})
					.then((data) => {
						if (Array.isArray(data)) {
							setCategories(data);
						} else {
							setCategories([]);
						}
						setLoading(false);
					})
					.catch((fetchErr) => {
						const errorMessage = diagnoseApiError(
							fetchErr.error || fetchErr,
							fetchErr.status || null
						);
						setError(errorMessage);
						setLoading(false);
					});
			});
	}, []);

	const blockProps = useBlockProps();

	/**
	 * Handle category selection toggle
	 *
	 * Adds or removes a category ID from the selectedCategories array.
	 *
	 * @param {number} categoryId The WordPress category ID to toggle.
	 * @return {void}
	 */
	const handleCategoryToggle = (categoryId) => {
		const updated = selectedCategories.includes(categoryId)
			? selectedCategories.filter((id) => id !== categoryId)
			: [...selectedCategories, categoryId];
		setAttributes({ selectedCategories: updated });
	};


	return (
		<>
			<BlockControls />
			<div { ...blockProps } style={{ ...blockProps.style, padding: '16px', backgroundColor: '#fff', border: '1px solid #000' }}>
				<h2 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 'bold', color: '#000', fontFamily: 'system-ui, -apple-system, sans-serif', display: 'flex', alignItems: 'center', gap: '8px' }}>
					<Icon icon={category} style={{ width: '20px', height: '20px' }} />
					{ __( 'Custom Categories List', 'custom-categories-list' ) }
				</h2>
				<div style={{ marginBottom: '20px' }}>
					<h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 600, color: '#333' }}>
						{ __( 'Select Categories', 'custom-categories-list' ) }
					</h3>
					{loading ? (
						<p style={{ padding: '8px 0', color: '#666', margin: 0 }}>{ __( 'Loading categories...', 'custom-categories-list' ) }</p>
					) : error ? (
						<p style={{ padding: '8px 0', color: '#d63638', margin: 0 }}>{ sprintf( __( 'Error: %s', 'custom-categories-list' ), error ) }</p>
					) : categories.length === 0 ? (
						<p style={{ padding: '8px 0', color: '#999', margin: 0 }}>{ __( 'No categories found', 'custom-categories-list' ) }</p>
					) : (
						<div
							style={{
								maxHeight: '250px',
								overflowY: 'auto',
								border: '1px solid #ddd',
								borderRadius: '3px',
								padding: '8px',
								backgroundColor: '#fafafa',
							}}
						>
							{categories.map((category) => (
								<div
									key={category.id}
									style={{
										padding: '6px 0',
										display: 'flex',
										alignItems: 'center',
									}}
								>
									<input
										type="checkbox"
										id={`cat-${clientId}-${category.id}`}
										checked={selectedCategories.includes(category.id)}
										onChange={() => handleCategoryToggle(category.id)}
										style={{ marginRight: '8px', cursor: 'pointer' }}
									/>
									<label
										htmlFor={`cat-${clientId}-${category.id}`}
										style={{
											cursor: 'pointer',
											margin: 0,
											fontSize: '14px',
											flex: 1,
										}}
									>
										{category.name} <span style={{ color: '#999' }}>({category.count})</span>
									</label>
								</div>
							))}
						</div>
					)}
				</div>

				<div style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #eee' }}>
					<h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 600, color: '#333' }}>
						{ __( 'Display Settings', 'custom-categories-list' ) }
					</h3>
					<div style={{ paddingLeft: '8px' }}>
						<div style={{ marginBottom: '12px' }}>
							<label style={{ fontSize: '14px', fontWeight: 500, display: 'block', marginBottom: '6px' }}>
								{ __( 'Heading:', 'custom-categories-list' ) }
							</label>
							<input
								type="text"
								value={heading}
								onChange={(e) => setAttributes({ heading: e.target.value })}
								placeholder={ __( 'e.g., Browse Categories', 'custom-categories-list' ) }
								style={{
									width: '100%',
									padding: '6px',
									fontSize: '13px',
									border: '1px solid #ddd',
									borderRadius: '3px',
									boxSizing: 'border-box',
								}}
							/>
						</div>
						<div style={{ marginBottom: '12px' }}>
							<label style={{ fontSize: '14px', fontWeight: 500, display: 'block', marginBottom: '6px' }}>
								{ __( 'Heading level:', 'custom-categories-list' ) }
							</label>
							<select
								value={headingLevel}
								onChange={(e) => setAttributes({ headingLevel: Number(e.target.value) })}
								style={{
									width: '100%',
									padding: '6px',
									fontSize: '13px',
									border: '1px solid #ddd',
									borderRadius: '3px',
								}}
							>
								<option value={2}>H2</option>
								<option value={3}>H3</option>
								<option value={4}>H4</option>
								<option value={5}>H5</option>
								<option value={6}>H6</option>
							</select>
						</div>
						<div style={{ marginBottom: '12px' }}>
							<label style={{ fontSize: '14px', fontWeight: 500, display: 'block', marginBottom: '6px' }}>
								{ __( 'Sort order:', 'custom-categories-list' ) }
							</label>
							<select
								value={sortOrder}
								onChange={(e) => setAttributes({ sortOrder: e.target.value })}
								style={{
									width: '100%',
									padding: '6px',
									fontSize: '13px',
									border: '1px solid #ddd',
									borderRadius: '3px',
								}}
							>
								<option value="none">{ __( 'Selection order', 'custom-categories-list' ) }</option>
								<option value="alpha-asc">{ __( 'Name A→Z', 'custom-categories-list' ) }</option>
								<option value="alpha-desc">{ __( 'Name Z→A', 'custom-categories-list' ) }</option>
								<option value="count-desc">{ __( 'Most posts first', 'custom-categories-list' ) }</option>
								<option value="count-asc">{ __( 'Fewest posts first', 'custom-categories-list' ) }</option>
							</select>
						</div>
						<div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center' }}>
							<input
								type="checkbox"
								id={`show-count-${clientId}`}
								checked={showCount}
								onChange={(e) => setAttributes({ showCount: e.target.checked })}
								style={{ marginRight: '8px', cursor: 'pointer' }}
							/>
							<label
								htmlFor={`show-count-${clientId}`}
								style={{
									cursor: 'pointer',
									margin: 0,
									fontSize: '14px',
								}}
							>
								{ __( 'Show post count', 'custom-categories-list' ) }
							</label>
						</div>
						<div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center' }}>
							<input
								type="checkbox"
								id={`exclude-empty-${clientId}`}
								checked={excludeEmpty}
								onChange={(e) => setAttributes({ excludeEmpty: e.target.checked })}
								style={{ marginRight: '8px', cursor: 'pointer' }}
							/>
							<label
								htmlFor={`exclude-empty-${clientId}`}
								style={{
									cursor: 'pointer',
									margin: 0,
									fontSize: '14px',
								}}
							>
								{ __( 'Exclude empty categories', 'custom-categories-list' ) }
							</label>
						</div>
						<div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center' }}>
							<input
								type="checkbox"
								id={`show-subcategories-${clientId}`}
								checked={showSubcategories}
								onChange={(e) => setAttributes({ showSubcategories: e.target.checked })}
								style={{ marginRight: '8px', cursor: 'pointer' }}
							/>
							<label
								htmlFor={`show-subcategories-${clientId}`}
								style={{
									cursor: 'pointer',
									margin: 0,
									fontSize: '14px',
								}}
							>
								{ __( 'Show subcategories', 'custom-categories-list' ) }
							</label>
						</div>
						<div>
							<label style={{ fontSize: '14px', fontWeight: 500, display: 'block', marginBottom: '6px' }}>
								{ __( 'List style:', 'custom-categories-list' ) }
							</label>
							<select
								value={listStyle}
								onChange={(e) => setAttributes({ listStyle: e.target.value })}
								style={{
									width: '100%',
									padding: '6px',
									fontSize: '13px',
									border: '1px solid #ddd',
									borderRadius: '3px',
								}}
							>
								<option value="ul">{ __( 'Unordered list', 'custom-categories-list' ) }</option>
								<option value="ol">{ __( 'Ordered list', 'custom-categories-list' ) }</option>
							</select>
						</div>
					</div>
				</div>

			</div>
		</>
	);
}

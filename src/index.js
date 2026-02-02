/**
 * Block registration entry point for Custom Categories List
 *
 * Registers the Gutenberg block with WordPress and imports required
 * styles. This block uses server-side rendering (dynamic block) so
 * the save function returns null.
 *
 * @package CustomCategoriesList
 * @since 1.0.0
 */

import { registerBlockType } from '@wordpress/blocks';
import Edit from './edit';
import metadata from '../block.json';
import './style.scss';
import './editor.scss';

/**
 * Register the Custom Categories List block
 *
 * Uses metadata from block.json for configuration and specifies
 * the Edit component. Save function returns null because this is
 * a dynamic block rendered server-side via render.php.
 */
registerBlockType(metadata.name, {
	edit: Edit,
	save: () => null, // Dynamic block, server-side rendering
});

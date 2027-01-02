/**
 * Block editor: a saved Gallery or Tour 360° block (free up to 1.9.1, now in Panorama Pro) shows the same note as on the
 * page, above WordPress' own "unsupported block" message. The block and its settings are not changed.
 */
( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var names = [ 'panorama/gallery', 'panorama/tour' ];

	wp.hooks.addFilter( 'editor.BlockEdit', 'panorama/pro-block-note', function ( BlockEdit ) {
		return function ( props ) {
			if ( 'core/missing' !== props.name || names.indexOf( props.attributes.originalName ) < 0 ) {
				return el( BlockEdit, props );
			}
			return el(
				wp.element.Fragment,
				null,
				el( wp.components.Notice, { status: 'info', isDismissible: false }, wp.i18n.__( 'This Gallery or Tour 360° block is part of Panorama Pro, so it is not shown. Its settings are kept as long as you leave the block as it is.', 'panorama' ) ),
				el( BlockEdit, props )
			);
		};
	} );
}( window.wp ) );

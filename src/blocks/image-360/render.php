<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
$id = wp_unique_id( 'bppiv-image-360-' );

$bppiv_resolved_attributes = $attributes;
if ( ! empty( $bppiv_resolved_attributes['imageUrl'] ) ) {
	$bppiv_resolved_attributes['imageUrl'] = bppiv_resolve_media_url( $bppiv_resolved_attributes['imageUrl'] );
}
if ( ! empty( $bppiv_resolved_attributes['cubeMap'] ) && is_array( $bppiv_resolved_attributes['cubeMap'] ) ) {
	foreach ( $bppiv_resolved_attributes['cubeMap'] as $bppiv_face => $bppiv_face_url ) {
		if ( ! empty( $bppiv_face_url ) ) {
			$bppiv_resolved_attributes['cubeMap'][ $bppiv_face ] = bppiv_resolve_media_url( $bppiv_face_url );
		}
	}
}
// Only the settings the free viewer uses are printed; Pro-only settings stay saved for Panorama Pro.
unset( $bppiv_resolved_attributes['previewImgUrl'], $bppiv_resolved_attributes['loadButtonText'], $bppiv_resolved_attributes['customControl'] );
if ( isset( $bppiv_resolved_attributes['options'] ) && is_array( $bppiv_resolved_attributes['options'] ) ) {
	$bppiv_resolved_attributes['options'] = array_intersect_key(
		$bppiv_resolved_attributes['options'],
		array_flip( array( 'hideDefaultCtrl', 'initialViewPosition', 'initialView', 'isRotate', 'autoRotateSpeed', 'orientation' ) )
	);
}
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> id='<?php echo esc_attr( $id ); ?>'></div>
<?php echo bppiv_viewer_data( $id, $bppiv_resolved_attributes, $block ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- an inline script made by wp_get_inline_script_tag() from JSON-encoded data.

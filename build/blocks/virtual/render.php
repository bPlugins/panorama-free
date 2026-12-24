<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
$id = wp_unique_id( 'bppiv-virtual-tour-' );

$bppiv_resolved_attributes = $attributes;
if ( ! empty( $bppiv_resolved_attributes['scenes'] ) && is_array( $bppiv_resolved_attributes['scenes'] ) ) {
	foreach ( $bppiv_resolved_attributes['scenes'] as $bppiv_scene_key => $bppiv_scene ) {
		if ( ! empty( $bppiv_scene['panorama'] ) ) {
			$bppiv_resolved_attributes['scenes'][ $bppiv_scene_key ]['panorama'] = bppiv_resolve_media_url( $bppiv_scene['panorama'] );
		}
		if ( ! empty( $bppiv_scene['cubeMap'] ) && is_array( $bppiv_scene['cubeMap'] ) ) {
			foreach ( $bppiv_scene['cubeMap'] as $bppiv_face => $bppiv_face_url ) {
				if ( ! empty( $bppiv_face_url ) ) {
					$bppiv_resolved_attributes['scenes'][ $bppiv_scene_key ]['cubeMap'][ $bppiv_face ] = bppiv_resolve_media_url( $bppiv_face_url );
				}
			}
		}
	}
}
$bppiv_resolved_attributes['_bppivPostId'] = (int) get_the_ID();
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> id='<?php echo esc_attr( $id ); ?>'></div>
<?php echo bppiv_viewer_data( $id, $bppiv_resolved_attributes, $block ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- an inline script made by wp_get_inline_script_tag() from JSON-encoded data.

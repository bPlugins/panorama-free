<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
$id = wp_unique_id( 'bppiv-video-360-' );

$bppiv_resolved_attributes = $attributes;
if ( ! empty( $bppiv_resolved_attributes['videoUrl'] ) ) {
	$bppiv_resolved_attributes['videoUrl'] = bppiv_resolve_media_url( $bppiv_resolved_attributes['videoUrl'] );
}
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> id='<?php echo esc_attr( $id ); ?>'></div>
<?php echo bppiv_viewer_data( $id, $bppiv_resolved_attributes, $block ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- an inline script made by wp_get_inline_script_tag() from JSON-encoded data.

<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
$id = wp_unique_id( 'bppiv-gutenberg-' );

$bppiv_resolved_attributes = $attributes;
if ( ! empty( $bppiv_resolved_attributes['panoImage']['url'] ) ) {
	$bppiv_resolved_attributes['panoImage']['url'] = bppiv_resolve_media_url( $bppiv_resolved_attributes['panoImage']['url'] );
}
if ( ! empty( $bppiv_resolved_attributes['panoVideo']['url'] ) ) {
	$bppiv_resolved_attributes['panoVideo']['url'] = bppiv_resolve_media_url( $bppiv_resolved_attributes['panoVideo']['url'] );
}
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> id='<?php echo esc_attr( $id ); ?>' data-attributes='<?php echo esc_attr( wp_json_encode( $bppiv_resolved_attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) ); ?>'></div>
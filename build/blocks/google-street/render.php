<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
$id = wp_unique_id( 'bppiv-google-street-' );

$bppiv_viewer_settings                  = $attributes;
$bppiv_viewer_settings['_bppivMapsKey'] = bppiv_get_google_maps_api_key();
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> id='<?php echo esc_attr( $id ); ?>'></div>
<?php echo bppiv_viewer_data( $id, $bppiv_viewer_settings, $block ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- an inline script made by wp_get_inline_script_tag() from JSON-encoded data.

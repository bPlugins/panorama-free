<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
$id = bppiv_viewer_id( 'bppiv-product-spot-' );

$bppiv_resolved_attributes = $attributes;
if ( ! empty( $bppiv_resolved_attributes['img']['url'] ) ) {
	$bppiv_resolved_attributes['img']['url'] = bppiv_resolve_media_url( $bppiv_resolved_attributes['img']['url'] );
}
?>
<div
    <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
    id='<?php echo esc_attr( $id ); ?>'
>
</div>
<?php bppiv_viewer_data( $id, $bppiv_resolved_attributes, $block ); // Prints the viewer's settings script.

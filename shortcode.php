<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
// Shortcode for Panorama (free).

function bppiv_image_viewer( $atts ) {
    $atts = shortcode_atts( array( 'id' => 0 ), $atts, 'panorama' );
    $id   = absint( $atts['id'] );

    if ( ! $id ) {
        return '';
    }

    $bppiv_block = null;
    // Check Post-Type.
    $post_type = get_post_type( $id );
    if ( 'bppiv-image-viewer' !== $post_type ) {
        return '';
    }

    // Security Check: Password Protection, Post Status & Read Capability
    if ( post_password_required( $id ) ) {
        return '';
    }

    // A trashed panorama is shown to no one, like the Virtual Tour and Product Spot shortcodes.
    if ( 'trash' === get_post_status( $id ) ) {
        return '';
    }

    if ( 'publish' !== get_post_status( $id ) && ! current_user_can( 'read_post', $id ) ) {
        return '';
    }

    // Meta Data.
    $bppiv_meta = get_post_meta( $id, '_bppivimages_', true );
    if ( ! is_array( $bppiv_meta ) ) {
        $bppiv_meta = array();
    }

    // A type this plugin does not include (Gallery and Tour 360° of earlier versions): the settings are kept, and
    // editors get a short note instead of an empty space. Visitors see nothing.
    $bppiv_type = isset( $bppiv_meta['bppiv_type'] ) ? sanitize_key( $bppiv_meta['bppiv_type'] ) : '';
    if ( '' !== $bppiv_type && ! in_array( $bppiv_type, bppiv_panorama_types(), true ) ) {
        if ( ! current_user_can( 'edit_post', $id ) ) {
            return '';
        }
        return '<p class="bppiv-unsupported-type">' . esc_html__( 'This panorama uses a type that this plugin does not include, so it is not shown. Its settings are kept.', 'panorama' ) . '</p>';
    }

    // Nothing added for the chosen type yet: editors get a note instead of an empty black viewer, visitors nothing.
    if ( class_exists( '\BPPIV\Base\LivePreview' ) && ! \BPPIV\Base\LivePreview::has_media( $bppiv_meta ) ) {
        return current_user_can( 'edit_post', $id ) ? bppiv_empty_panorama_notice( $bppiv_meta, $id ) : '';
    }

    return bppiv_render_panorama_meta( $bppiv_meta );
}
add_shortcode( 'panorama', 'bppiv_image_viewer' );

/**
 * Panorama types of the free plugin; each has its template in blocks/{type}.php.
 *
 * @return string[]
 */
function bppiv_panorama_types() {
    return array( 'image', 'image360', 'video', 'video2', 'gstreet' );
}

/**
 * A width or height from the settings box ({ width|height, unit }) as a CSS size, or $fallback when it is not one.
 *
 * @param mixed  $field    Saved field value.
 * @param string $key      'width' or 'height'.
 * @param string $fallback Default size.
 * @return string
 */
function bppiv_meta_size( $field, $key, $fallback ) {
    if ( ! is_array( $field ) || ! isset( $field[ $key ] ) || ! is_numeric( $field[ $key ] ) ) {
        return $fallback;
    }
    $unit = isset( $field['unit'] ) && is_string( $field['unit'] ) ? $field['unit'] : 'px';
    if ( ! in_array( $unit, array( 'px', '%', 'em', 'rem', 'vh', 'vw' ), true ) ) {
        $unit = 'px';
    }
    return ( 0 + $field[ $key ] ) . $unit;
}

/**
 * Renders a panorama from its settings (the `_bppivimages_` meta array).
 * Used by the [panorama] shortcode and the settings live preview.
 *
 * @param array $bppiv_meta Panorama settings.
 * @return string Block markup, or '' when no type or media is set.
 */
function bppiv_render_panorama_meta( $bppiv_meta ) {
    $bppiv_block = null;

    if ( ! is_array( $bppiv_meta ) ) {
        $bppiv_meta = array();
    }

    $bppiv_width  = '100%';
    $bppiv_height = '320px';

    $bppiv_width  = bppiv_meta_size( isset( $bppiv_meta['bppiv_image_width'] ) ? $bppiv_meta['bppiv_image_width'] : null, 'width', $bppiv_width );
    $bppiv_height = bppiv_meta_size( isset( $bppiv_meta['bppiv_image_height'] ) ? $bppiv_meta['bppiv_image_height'] : null, 'height', $bppiv_height );

    $pan_type  = isset( $bppiv_meta['bppiv_type'] ) ? sanitize_key( $bppiv_meta['bppiv_type'] ) : '';
    $get_value = bppiv_isset( $bppiv_meta );

    // Only the free types are loaded, so no other file in blocks/ can run.
    if ( in_array( $pan_type, bppiv_panorama_types(), true ) && file_exists( BPPIV_PATH . "blocks/{$pan_type}.php" ) ) {
        include BPPIV_PATH . "blocks/{$pan_type}.php";
    }

    if ( is_string( $bppiv_block ) ) {
        return $bppiv_block;
    }

    if ( ! $bppiv_block ) {
        return '';
    }

    return render_block( $bppiv_block );
}


// Shortcode for Product Spot Panorama viewer.
/**
 * [panorama_product_viewer] is a Pro shortcode. The free plugin only keeps the tag registered,
 * so a page that has it does not show the raw shortcode text; it prints nothing.
 *
 * @return string
 */
function bppiv_panorama_product_viewer_callback() {
    return '';
}
add_shortcode( 'panorama_product_viewer', 'bppiv_panorama_product_viewer_callback' );

/**
 * What a panorama shows its editors while the chosen type has no image / video yet.
 *
 * @param array $bppiv_meta Panorama settings.
 * @param int   $id         Panorama ID.
 * @return string
 */
function bppiv_empty_panorama_notice( $bppiv_meta, $id ) {
    $type     = isset( $bppiv_meta['bppiv_type'] ) ? sanitize_key( $bppiv_meta['bppiv_type'] ) : '';
    $messages = array(
        'image'    => __( 'No image has been added yet.', 'panorama' ),
        'image360' => __( 'No 360° image has been added yet.', 'panorama' ),
        'video'    => __( 'No video has been added yet.', 'panorama' ),
        'video2'   => __( 'No 360° video has been added yet.', 'panorama' ),
        'gstreet'  => __( 'No Street View Panorama ID has been added yet.', 'panorama' ),
    );
    $message  = isset( $messages[ $type ] ) ? $messages[ $type ] : __( 'No image or video has been added yet.', 'panorama' );
    $is_video = in_array( $type, array( 'video', 'video2' ), true );

    ob_start();
    ?>
    <div class="bppiv-empty-panorama" data-panorama-id="<?php echo esc_attr( $id ); ?>" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;width:100%;min-height:200px;margin:0 0 20px;padding:28px 20px;border:1px dashed #b7c8e4;background:#f6f9ff;text-align:center;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#146ef5" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><?php if ( $is_video ) : ?><rect x="2" y="5" width="15" height="14"/><path d="M17 10l5-3v10l-5-3z"/><?php else : ?><rect x="3" y="4" width="18" height="16"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/><?php endif; ?></svg>
        <p style="margin:0;color:#334155;font-size:15px;font-weight:500;line-height:1.5;"><?php echo esc_html( $message ); ?></p>
    </div>
    <?php
    return (string) ob_get_clean();
}

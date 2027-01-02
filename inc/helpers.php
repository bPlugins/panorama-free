<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// get values from csf
function bppiv_isset( $array ) {
	return function( $key1, $isBoolean = false, $default = false, $key2 = '' ) use ( $array ) {
		if ( is_array( $array ) && isset( $array[ $key1 ] ) && is_array( $array[ $key1 ] ) && isset( $array[ $key1 ][ $key2 ] ) ) {
			$value = $array[ $key1 ][ $key2 ];
		} elseif ( is_array( $array ) && isset( $array[ $key1 ] ) ) {
			$value = $array[ $key1 ];
		} else {
			return $default;
		}
		if ( $isBoolean ) {
			return (bool) $value;
		}
		// Every setting read here is a single value; anything else falls back to the default.
		return is_scalar( $value ) ? $value : $default;
	};
}

/**
 * Passes the saved address of a Media Library image through WordPress's attachment functions, so CDN and image
 * optimization plugins that filter `wp_get_attachment_image_src` can rewrite it.
 *
 * The viewer always shows the file that was chosen: an address that is not the attachment's own file (the original
 * upload next to a "-scaled" copy, or a file on another site) is returned unchanged.
 *
 * @param string $url Saved image/video URL.
 * @return string
 */
function bppiv_resolve_media_url( $url ) {
	if ( empty( $url ) || ! is_string( $url ) ) {
		return $url;
	}

	$attachment_id = attachment_url_to_postid( $url );
	if ( ! $attachment_id ) {
		return $url;
	}

	$file = (string) get_post_meta( $attachment_id, '_wp_attached_file', true );
	if ( wp_basename( $file ) !== wp_basename( (string) wp_parse_url( $url, PHP_URL_PATH ) ) ) {
		return $url;
	}

	$resolved_url = wp_get_attachment_image_url( $attachment_id, 'full' );

	return $resolved_url ? $resolved_url : $url;
}

/**
 * Keeps only safe SVG markup (hotspot icons are saved as SVG code): no scripts, event handlers or links.
 *
 * @param mixed $svg SVG code.
 * @return string Safe SVG code, or '' when it is not an SVG.
 */
function bppiv_kses_svg( $svg ) {
    if ( ! is_string( $svg ) || '' === trim( $svg ) ) {
        return '';
    }

    $svg = trim( wp_kses( $svg, bppiv_svg_allowed_html() ) );

    // fill, stroke and clip-path may point at a gradient or clip path inside the icon (url(#id)), never at a file.
    $svg = preg_replace_callback(
        '/\\s(fill|stroke|clip-path)\\s*=\\s*(["\'])(.*?)\\2/is',
        function ( $match ) {
            $value = html_entity_decode( $match[3], ENT_QUOTES | ENT_HTML5, 'UTF-8' );
            if ( false === stripos( $value, 'url' ) && false === strpos( $value, '(' ) ) {
                return $match[0];
            }
            return preg_match( '/^\\s*url\\(\\s*#[A-Za-z][\\w.-]*\\s*\\)\\s*$/', $value ) ? $match[0] : '';
        },
        $svg
    );

    return 0 === strpos( $svg, '<svg' ) ? $svg : '';
}

/**
 * The SVG elements and attributes the plugin's icons use (no scripts, event handlers, links or style).
 *
 * @return array wp_kses() allow-list.
 */
function bppiv_svg_allowed_html() {
    $common = array(
        'class'           => true,
        'id'              => true,
        'fill'            => true,
        'fill-rule'       => true,
        'fill-opacity'    => true,
        'clip-rule'       => true,
        'clip-path'       => true,
        'stroke'          => true,
        'stroke-width'    => true,
        'stroke-linecap'  => true,
        'stroke-linejoin' => true,
        'stroke-opacity'  => true,
        'opacity'         => true,
        'transform'       => true,
    );

    $allowed = array(
        'svg'            => array_merge(
            $common,
            array(
                'xmlns'       => true,
                'viewbox'     => true,
                'width'       => true,
                'height'      => true,
                'aria-hidden' => true,
                'role'        => true,
                'focusable'   => true,
            )
        ),
        'g'              => $common,
        'defs'           => array(),
        'clippath'       => array( 'id' => true ),
        'path'           => array_merge( $common, array( 'd' => true ) ),
        'circle'         => array_merge( $common, array( 'cx' => true, 'cy' => true, 'r' => true ) ),
        'ellipse'        => array_merge( $common, array( 'cx' => true, 'cy' => true, 'rx' => true, 'ry' => true ) ),
        'rect'           => array_merge( $common, array( 'x' => true, 'y' => true, 'width' => true, 'height' => true, 'rx' => true, 'ry' => true ) ),
        'line'           => array_merge( $common, array( 'x1' => true, 'y1' => true, 'x2' => true, 'y2' => true ) ),
        'polyline'       => array_merge( $common, array( 'points' => true ) ),
        'polygon'        => array_merge( $common, array( 'points' => true ) ),
        'lineargradient' => array( 'id' => true, 'x1' => true, 'y1' => true, 'x2' => true, 'y2' => true, 'gradientunits' => true, 'gradienttransform' => true ),
        'radialgradient' => array( 'id' => true, 'cx' => true, 'cy' => true, 'r' => true, 'fx' => true, 'fy' => true, 'gradientunits' => true, 'gradienttransform' => true ),
        'stop'           => array( 'offset' => true, 'stop-color' => true, 'stop-opacity' => true ),
        'title'          => array(),
    );

    return $allowed;
}

/**
 * Escapes viewer markup at the echo: the tags allowed in post content, the plugin's SVG icons and the password form a
 * protected item shows.
 *
 * Used as echo wp_kses( $html, bppiv_output_allowed_html() ).
 *
 * @return array Allowed tags and attributes for wp_kses().
 */
function bppiv_output_allowed_html() {
    static $allowed = null;
    if ( null === $allowed ) {
        $allowed          = array_merge( wp_kses_allowed_html( 'post' ), bppiv_svg_allowed_html() );
        $allowed['input'] = array( 'type' => true, 'name' => true, 'id' => true, 'value' => true, 'size' => true, 'class' => true, 'spellcheck' => true );
        $allowed['form']  = array( 'action' => true, 'method' => true, 'class' => true, 'id' => true );
    }
    return $allowed;
}

/**
 * One style value (a colour, size or similar) as it may be written into CSS. The characters that end a CSS rule are
 * removed, and a value that uses any CSS function other than colours, variables, maths, gradients and transforms
 * (so url(), image-set(), src(), expression() ...) is dropped: no style setting of the plugin needs one.
 *
 * @param mixed $value Saved style value.
 * @return string Safe value, or '' to use the default.
 */
function bppiv_sanitize_css_value( $value ) {
    if ( ! is_string( $value ) && ! is_numeric( $value ) ) {
        return '';
    }
    $value = trim( str_replace( array( '<', '>', '{', '}', ';', '\\' ), '', sanitize_text_field( (string) $value ) ) );
    if ( preg_match( '/@import|javascript:|expression/i', $value ) ) {
        return '';
    }
    $allowed = array( 'rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color', 'color-mix', 'light-dark', 'var', 'calc', 'min', 'max', 'clamp', 'linear-gradient', 'radial-gradient', 'conic-gradient', 'repeating-linear-gradient', 'repeating-radial-gradient', 'repeating-conic-gradient', 'cubic-bezier', 'steps', 'translate', 'translatex', 'translatey', 'rotate', 'scale' );
    preg_match_all( '/[a-z_-][a-z0-9_-]*(?=\s*\()/i', $value, $functions );
    foreach ( $functions[0] as $function ) {
        if ( ! in_array( strtolower( $function ), $allowed, true ) ) {
            return '';
        }
    }
    return $value;
}

/**
 * Loads the script and styles of the plugin's list and edit screens (the shortcode copy field), with the script
 * dependencies from its build/admin-post.asset.php file and its translations.
 */
function bppiv_enqueue_admin_post_assets() {
    $asset = include BPPIV_PATH . 'build/admin-post.asset.php';
    $deps  = isset( $asset['dependencies'] ) ? $asset['dependencies'] : array();
    wp_enqueue_script( 'bppiv-admin-post', BPPIV_PLUGIN_DIR . 'build/admin-post.js', $deps, BPPIV_VERSION, true );
    wp_set_script_translations( 'bppiv-admin-post', 'panorama', BPPIV_PATH . 'languages' );
    wp_enqueue_style( 'bppiv-admin-post', BPPIV_PLUGIN_DIR . 'build/admin-post.css', array(), BPPIV_VERSION );
    wp_style_add_data( 'bppiv-admin-post', 'rtl', 'replace' );
}

/**
 * The site owner's Google Maps API key for the Street View viewers (Help & Demos → Settings), or '' when none is set.
 * Google API keys are letters, digits, "-" and "_".
 *
 * @return string
 */
function bppiv_get_google_maps_api_key() {
    $key = (string) get_option( 'bppiv_google_maps_api_key', '' );
    return preg_match( '/^[A-Za-z0-9_-]{10,100}$/', $key ) ? $key : '';
}

/**
 * Element id of a viewer. The last part is random and changes with every page view, so nobody can type a box with the
 * id of a viewer into a post and take over its settings.
 *
 * @param string $prefix Start of the id, e.g. "bppiv-video-".
 * @return string
 */
function bppiv_viewer_id( $prefix ) {
    static $key = '';
    if ( '' === $key ) {
        $key = strtolower( wp_generate_password( 10, false ) );
    }
    return wp_unique_id( $prefix ) . '-' . $key;
}

/**
 * Hands a viewer's settings to its view script. The settings are printed by the plugin in an inline script keyed by
 * the viewer's element id, so the view script never reads settings, ids or keys from the page markup: markup typed
 * into a post cannot start a viewer or change its settings.
 *
 * The data goes with the block's view script when that script is still to be printed (normal pages, the live preview),
 * so escaped output paths never see a <script> tag. Otherwise the inline script is printed here, with
 * wp_print_inline_script_tag(). WordPress runs shortcodes over post content after blocks render, so the script
 * contains no [ or ]: the data goes in as one JSON string literal with every bracket written as \u005B / \u005D.
 * An element with the id "bppivViewers" typed into a post also answers to that global name, so only a plain object is kept.
 *
 * @param string        $id    Element id of the viewer (from bppiv_viewer_id()).
 * @param array         $data  Viewer settings.
 * @param WP_Block|null $block The block being rendered.
 */
function bppiv_viewer_data( $id, $data, $block = null ) {
    $flags   = JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT;
    $json    = wp_json_encode( (object) array( (string) $id => $data ), $flags );
    $literal = str_replace( array( '[', ']' ), array( '\u005B', '\u005D' ), (string) wp_json_encode( (string) $json, $flags ) );
    $script  = 'window.bppivViewers=Object.assign((window.bppivViewers||0).constructor===Object?window.bppivViewers:{},JSON.parse(' . $literal . '));';

    $registry   = &bppiv_viewer_data_registry();
    $registry[] = $script;

    $handles = ( $block instanceof WP_Block && $block->block_type ) ? (array) $block->block_type->view_script_handles : array();
    foreach ( $handles as $handle ) {
        if ( wp_script_is( $handle, 'registered' ) && ! wp_script_is( $handle, 'done' ) ) {
            wp_add_inline_script( $handle, $script, 'before' );
            return;
        }
    }

    wp_print_inline_script_tag( $script . 'document.dispatchEvent(new Event("bppiv:mount"));' );
}

/**
 * The viewer data scripts made during this request, in order.
 *
 * @return array
 */
function &bppiv_viewer_data_registry() {
    static $registry = array();
    return $registry;
}

/**
 * Prints the viewer data made since $start. Used after markup that was echoed through wp_kses() (Elementor widgets,
 * the live preview), where the view script may already be on the page and no footer follows.
 *
 * @param int $start Number of entries before the markup was rendered (count( bppiv_viewer_data_registry() )).
 */
function bppiv_print_viewer_data_since( $start ) {
    $registry = bppiv_viewer_data_registry();
    $scripts  = array_slice( $registry, (int) $start );
    if ( $scripts ) {
        wp_print_inline_script_tag( implode( '', $scripts ) . 'document.dispatchEvent(new Event("bppiv:mount"));' );
    }
}

/**
 * Keeps settings the free settings boxes do not show (galleries, tours and other options made with Panorama Pro or an
 * older version) when the post is saved. Without this, one click on "Update" would delete them.
 *
 * @param array  $data    Settings about to be saved.
 * @param int    $post_id Post ID.
 * @param object $box     The settings box.
 * @return array
 */
function bppiv_keep_hidden_settings( $data, $post_id, $box ) {
    $saved = get_post_meta( $post_id, $box->unique, true );
    if ( ! is_array( $data ) || ! is_array( $saved ) ) {
        return $data;
    }

    // Settings with no field in this box stay as they are.
    $shown = array();
    foreach ( $box->sections as $section ) {
        foreach ( isset( $section['fields'] ) ? $section['fields'] : array() as $field ) {
            if ( ! empty( $field['id'] ) ) {
                $shown[ $field['id'] ] = true;
            }
        }
    }
    $data += array_diff_key( $saved, $shown );

    // A gallery or tour has no type button here, so no type is sent. It keeps its type until another one is chosen.
    if ( empty( $data['bppiv_type'] ) && ! empty( $saved['bppiv_type'] ) ) {
        $data['bppiv_type'] = $saved['bppiv_type'];
    }

    return $data;
}
add_filter( 'csf__bppivimages__save', 'bppiv_keep_hidden_settings', 5, 3 );
add_filter( 'csf__bppiv_product__save', 'bppiv_keep_hidden_settings', 5, 3 );

<?php
namespace BPPIV\Base;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * A demo 360° image and a demo 360° video that come with the plugin, so a new user can try the
 * viewers without first looking for a panorama.
 *
 * Next to the image / video upload fields (panorama settings, WooCommerce product settings, block
 * editor and Elementor) a short sentence offers the file for download; the visitor uploads it to
 * the field to test. Credits: public/assets/demo/README.txt.
 */
class DemoMedia {

    /**
     * Demo files in public/assets/demo/.
     */
    private static function files() {
        return array(
            'image' => 'demo-360-image.jpg',
            'video' => 'demo-360-video.mp4',
        );
    }

    public function register() {
        add_action( 'enqueue_block_editor_assets', array( $this, 'enqueue_block_editor_data' ), 1 );
    }

    /**
     * Link and file name of a demo file.
     *
     * @param string $type image|video.
     */
    public static function file( $type ) {
        $files = self::files();
        $name  = $files['video' === $type ? 'video' : 'image'];

        return array(
            'url'  => BPPIV_PLUGIN_DIR . 'public/assets/demo/' . $name,
            'name' => $name,
        );
    }

    /**
     * The sentence under an image / video field, with the download link.
     *
     * @param string $type image|video.
     * @return string HTML.
     */
    public static function sentence( $type ) {
        $file = self::file( $type );

        if ( 'video' === $type ) {
            /* translators: %s: link "Download our demo video". */
            $text = __( 'No 360° video yet? %s and upload it here to test the viewer.', 'panorama' );
            $link = __( 'Download our demo video', 'panorama' );
        } else {
            /* translators: %s: link "Download our demo image". */
            $text = __( 'No 360° image yet? %s and upload it here to test the viewer.', 'panorama' );
            $link = __( 'Download our demo image', 'panorama' );
        }

        $anchor = sprintf(
            '<a class="bppiv-demo-link" href="%1$s" download="%2$s">%3$s</a>',
            esc_url( $file['url'] ),
            esc_attr( $file['name'] ),
            esc_html( $link )
        );

        return sprintf( esc_html( $text ), $anchor );
    }

    /**
     * Block editor: the React text reads window.bppivDemo.
     */
    public function enqueue_block_editor_data() {
        $data = array(
            'image' => self::file( 'image' ),
            'video' => self::file( 'video' ),
        );

        wp_register_script( 'bppiv-demo-media-data', '', array(), BPPIV_VERSION, false );
        wp_enqueue_script( 'bppiv-demo-media-data' );
        wp_add_inline_script( 'bppiv-demo-media-data', 'window.bppivDemo = ' . wp_json_encode( $data, JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before' );
    }
}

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
 * editor and Elementor) a short "Try our demo" row lets the user download the file or use it with
 * one click. "Use" copies the file into the Media Library once and returns that attachment, so the
 * panorama keeps working if the plugin folder changes (free <-> Pro) or the plugin is removed.
 */
class DemoMedia {

    const ACTION = 'bppiv_demo_media';

    const META_KEY = '_bppiv_demo_media';

    /**
     * Demo files in public/assets/demo/.
     */
    private static function files() {
        return array(
            'image' => array(
                'file'  => 'demo-360-image.jpg',
                'title' => __( 'Panorama demo: 360° image', 'panorama' ),
                'alt'   => __( 'A 360° demo panorama of green hills under a blue sky', 'panorama' ),
            ),
            'video' => array(
                'file'  => 'demo-360-video.mp4',
                'title' => __( 'Panorama demo: 360° video', 'panorama' ),
                'alt'   => '',
            ),
        );
    }

    public function register() {
        add_action( 'wp_ajax_' . self::ACTION, array( $this, 'ajax_use_demo' ) );
        add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_metabox_assets' ) );
        add_action( 'enqueue_block_editor_assets', array( $this, 'enqueue_block_editor_data' ), 1 );
        add_action( 'elementor/editor/after_enqueue_scripts', array( $this, 'enqueue_elementor_assets' ) );
    }

    private static function url( $file ) {
        return BPPIV_PLUGIN_DIR . 'public/assets/demo/' . $file;
    }

    private static function path( $file ) {
        return BPPIV_PATH . 'public/assets/demo/' . $file;
    }

    /**
     * What the scripts need: file links, the AJAX endpoint and the texts.
     */
    public static function data() {
        return array(
            'ajaxUrl' => admin_url( 'admin-ajax.php' ),
            'action'  => self::ACTION,
            'nonce'   => wp_create_nonce( self::ACTION ),
            'i18n'    => array(
                'working' => __( 'Adding…', 'panorama' ),
                'failed'  => __( 'Could not add the demo. Please try again.', 'panorama' ),
            ),
        );
    }

    /**
     * The sentence under an image / video field. The link adds the demo to the field with one click.
     *
     * @param string $type    image|image3d|video.
     * @param string $control Elementor control id the demo goes to (optional).
     * @return string HTML.
     */
    public static function strip( $type, $control = '' ) {
        /* translators: %s: link "demo image", "demo image 3D" or "demo video". */
        $text = __( 'Click our %s to see how it looks.', 'panorama' );
        if ( 'video' === $type ) {
            $link = __( 'demo video', 'panorama' );
        } elseif ( 'image3d' === $type ) {
            $link = __( 'demo image 3D', 'panorama' );
        } else {
            $link = __( 'demo image', 'panorama' );
        }

        // The demo file is the same for both image kinds.
        $type = 'video' === $type ? 'video' : 'image';

        $anchor = '<a href="#" class="bppiv-demo__use" role="button">' . esc_html( $link ) . '</a>';

        return '<span class="bppiv-demo" data-type="' . esc_attr( $type ) . '"' . ( $control ? ' data-control="' . esc_attr( $control ) . '"' : '' ) . '>'
            . sprintf( esc_html( $text ), $anchor )
            . ' <span class="bppiv-demo__error" role="alert" hidden></span></span>';
    }

    /**
     * Panorama and WooCommerce product edit screens.
     */
    public function enqueue_metabox_assets( $hook ) {
        if ( ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) ) {
            return;
        }

        $screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
        if ( ! $screen || ! in_array( $screen->post_type, array( 'bppiv-image-viewer', 'product' ), true ) ) {
            return;
        }

        $this->enqueue_script( array( 'jquery' ) );
    }

    public function enqueue_elementor_assets() {
        $this->enqueue_script( array( 'jquery' ) );
    }

    private function enqueue_script( $deps ) {
        wp_enqueue_script( 'bppiv-demo-media', BPPIV_PLUGIN_DIR . 'public/assets/js/demo-media.js', $deps, LivePreview::asset_version( 'public/assets/js/demo-media.js' ), true );
        wp_localize_script( 'bppiv-demo-media', 'bppivDemo', self::data() );
    }

    /**
     * Block editor: the React component reads window.bppivDemo.
     */
    public function enqueue_block_editor_data() {
        wp_register_script( 'bppiv-demo-media-data', '', array(), BPPIV_VERSION, false );
        wp_enqueue_script( 'bppiv-demo-media-data' );
        wp_add_inline_script( 'bppiv-demo-media-data', 'window.bppivDemo = ' . wp_json_encode( self::data(), JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before' );
    }

    /**
     * "Use demo": returns the demo as a Media Library attachment, adding it the first time.
     */
    public function ajax_use_demo() {
        check_ajax_referer( self::ACTION, 'nonce' );

        if ( ! current_user_can( 'upload_files' ) ) {
            wp_send_json_error( array( 'message' => __( 'You are not allowed to upload files.', 'panorama' ) ), 403 );
        }

        $type = isset( $_POST['type'] ) ? sanitize_key( wp_unslash( $_POST['type'] ) ) : '';
        $list = self::files();
        if ( ! isset( $list[ $type ] ) ) {
            wp_send_json_error( array( 'message' => __( 'Unknown demo.', 'panorama' ) ), 400 );
        }

        $id = $this->find_attachment( $type );
        if ( ! $id ) {
            $id = $this->import( $type, $list[ $type ] );
            if ( is_wp_error( $id ) ) {
                wp_send_json_error( array( 'message' => $id->get_error_message() ), 500 );
            }
        }

        $url = wp_get_attachment_url( $id );
        if ( ! $url ) {
            wp_send_json_error( array( 'message' => __( 'The demo file could not be found.', 'panorama' ) ), 500 );
        }

        $thumb = wp_get_attachment_image_src( $id, 'thumbnail', true );
        $meta  = wp_get_attachment_metadata( $id );

        wp_send_json_success( array(
            'id'          => (int) $id,
            'url'         => $url,
            'thumbnail'   => $thumb ? $thumb[0] : '',
            'width'       => ( is_array( $meta ) && isset( $meta['width'] ) ) ? (int) $meta['width'] : '',
            'height'      => ( is_array( $meta ) && isset( $meta['height'] ) ) ? (int) $meta['height'] : '',
            'alt'         => (string) get_post_meta( $id, '_wp_attachment_image_alt', true ),
            'title'       => get_the_title( $id ),
            'description' => '',
        ) );
    }

    /**
     * The demo attachment added before, if its file is still there.
     *
     * @param string $type image|video.
     * @return int
     */
    private function find_attachment( $type ) {
        $found = get_posts( array(
            'post_type'      => 'attachment',
            'post_status'    => 'inherit',
            'posts_per_page' => 1,
            'fields'         => 'ids',
            'meta_key'       => self::META_KEY, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- one lookup per click on "Use demo".
            'meta_value'     => $type, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
        ) );

        if ( $found ) {
            $file = get_attached_file( $found[0] );
            if ( $file && file_exists( $file ) ) {
                return (int) $found[0];
            }
        }

        return 0;
    }

    /**
     * Copies the demo file into the Media Library.
     *
     * @param string $type  image|video.
     * @param array  $demo  Entry of self::files().
     * @return int|\WP_Error Attachment id.
     */
    private function import( $type, $demo ) {
        $source = self::path( $demo['file'] );
        if ( ! file_exists( $source ) ) {
            return new \WP_Error( 'bppiv_demo_missing', __( 'The demo file could not be found.', 'panorama' ) );
        }

        require_once ABSPATH . 'wp-admin/includes/file.php';
        require_once ABSPATH . 'wp-admin/includes/media.php';
        require_once ABSPATH . 'wp-admin/includes/image.php';

        $tmp = wp_tempnam( $demo['file'] );
        if ( ! $tmp || ! copy( $source, $tmp ) ) {
            return new \WP_Error( 'bppiv_demo_copy', __( 'The demo file could not be copied.', 'panorama' ) );
        }

        $id = media_handle_sideload(
            array(
                'name'     => $demo['file'],
                'tmp_name' => $tmp,
            ),
            0,
            $demo['title']
        );

        if ( is_wp_error( $id ) ) {
            wp_delete_file( $tmp );
            return $id;
        }

        update_post_meta( $id, self::META_KEY, $type );
        if ( '' !== $demo['alt'] ) {
            update_post_meta( $id, '_wp_attachment_image_alt', $demo['alt'] );
        }

        return (int) $id;
    }
}

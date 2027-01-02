<?php
namespace BPPIV\Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class EnqueueAssets{

    public function register(){
        add_action('enqueue_block_assets', [$this, 'bppiv_registerFrontEndAssets']);
        add_action('admin_enqueue_scripts', [$this, 'bppiv_registerBackendAssets']);
        add_action('admin_enqueue_scripts', [$this, 'bppiv_registerFrontEndAssets']);
        // Only the block editor gets the analytics object, switched off, so previews in the editor are not counted.
        add_action('enqueue_block_editor_assets', [$this, 'printAnalyticsEditorData'], 1);
    }

    public function printAnalyticsEditorData() {
        $analytics_data = [
            'endpoint'   => esc_url_raw(rest_url('bppiv/v1/track-analytics')),
            'enabled'    => false,
        ];
        wp_register_script('bppiv-editor-analytics-data', '', [], BPPIV_VERSION, false);
        wp_enqueue_script('bppiv-editor-analytics-data');
        wp_add_inline_script('bppiv-editor-analytics-data', 'window.bppivAnalyticsData = ' . wp_json_encode( $analytics_data, JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before');
        // The site owner's Google Maps API key, for the Street View block in the editor (empty: Street View shows a notice).
        wp_add_inline_script('bppiv-editor-analytics-data', 'window.bppivMaps = ' . wp_json_encode( [ 'apiKey' => bppiv_get_google_maps_api_key() ], JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before');
    }

    public function bppiv_registerFrontEndAssets(){
        // Photo Sphere Viewer with three.js (built from src/vendor/photo-sphere-viewer.js): the viewer of the Image 3D,
        // Video, Video 360 and "Panorama – Gutenberg Block" blocks. The blocks load it by these handles (block.json).
        $psv_asset = include BPPIV_PATH . 'build/photo-sphere-viewer.asset.php';
        wp_register_script( 'bppiv-photo-sphere-viewer', BPPIV_PLUGIN_DIR . 'build/photo-sphere-viewer.js', $psv_asset['dependencies'], $psv_asset['version'], true );
        wp_register_style( 'bppiv-photo-sphere-viewer', BPPIV_PLUGIN_DIR . 'build/photo-sphere-viewer.css', array(), $psv_asset['version'] );
        wp_style_add_data( 'bppiv-photo-sphere-viewer', 'rtl', 'replace' );

        
        //Pannellum
        wp_register_script( 'bppiv-pannellum-js', BPPIV_PLUGIN_DIR . 'public/assets/js/library/pannellum.js', [], file_exists(BPPIV_PATH . 'public/assets/js/library/pannellum.js') ? filemtime(BPPIV_PATH . 'public/assets/js/library/pannellum.js') : BPPIV_VERSION, true);

        // The viewer library is a dependency of each view script, so it always comes first, also when a script optimizer
        // delays both files and keeps only their order.
        foreach ( \WP_Block_Type_Registry::get_instance()->get_all_registered() as $block_type ) {
            $handles = preg_match( '#^(panorama|bpgb)/#', $block_type->name ) ? (array) $block_type->view_script_handles : [];
            $library = array_intersect( $handles, [ 'bppiv-photo-sphere-viewer', 'bppiv-pannellum-js' ] );
            $script  = $library ? wp_scripts()->query( reset( $handles ) ) : false;
            if ( $script ) {
                $script->deps = array_values( array_unique( array_merge( $script->deps, $library ) ) );
            }
        }

        wp_register_script( 'bppiv-product', BPPIV_PLUGIN_DIR . 'public/assets/js/product.js', array( 'bppiv-pannellum-js' ), BPPIV_VERSION, true );
        wp_register_style( 'bppiv-product', BPPIV_PLUGIN_DIR . 'public/assets/css/product.css', array(), BPPIV_VERSION, 'all' );
        
        //Pannellum CSS
        wp_register_style( 'bppiv-pannellum-css', BPPIV_PLUGIN_DIR . 'public/assets/css/library/pannellum.min.css', [], '2.5.7' );
        // Pannellum places hotspots from the left edge; without this they start at the right edge on right-to-left sites.
        wp_add_inline_style( 'bppiv-pannellum-css', '.pnlm-container .pnlm-hotspot-base{left:0;right:auto}' );

        // Views are counted only on the front end, not in the admin or the Elementor editor preview. The post ID
        // lets the tracking endpoint accept counts for published posts only.
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only checks whether this is the Elementor preview.
        $is_preview = is_admin() || is_preview() || isset( $_GET['elementor-preview'] );
        $analytics_data = [
            'endpoint' => esc_url_raw(rest_url('bppiv/v1/track-analytics')),
            'enabled'  => ! $is_preview,
            'postId'   => is_singular() ? (int) get_queried_object_id() : 0,
        ];
        $handles = ['bppiv-product', 'panorama-virtual-tour-view-script'];
        foreach ($handles as $h) {
            wp_localize_script($h, 'bppivAnalyticsData', $analytics_data);
        }
    }
    
     public function bppiv_registerBackendAssets($screen){
        $current = function_exists('get_current_screen') ? get_current_screen() : null;
        $post_type = $current && isset($current->post_type) ? $current->post_type : '';
        $screen_id = $current && isset($current->id) ? $current->id : '';
        $is_bppiv_screen = ($post_type === 'bppiv-image-viewer') || ($screen_id === 'bppiv-image-viewer_page_bppiv-support')
            // On WooCommerce products only the edit screens use these files, not the product list, categories or tags.
            || ('product' === $post_type && in_array($screen, array('post.php', 'post-new.php'), true));

        if ( $is_bppiv_screen ) {
            wp_register_style( 'bppiv-custom-style', BPPIV_PLUGIN_DIR . 'public/assets/css/admin-style.css',[], LivePreview::asset_version( 'public/assets/css/admin-style.css' ) );
            wp_enqueue_style( 'bppiv-custom-style' );
            
            // Script
            wp_register_script( 'bppiv-admin-script', BPPIV_PLUGIN_DIR . 'public/assets/js/admin-scripts.js', ['jquery'], LivePreview::asset_version( 'public/assets/js/admin-scripts.js' ), true );
            wp_enqueue_script( 'bppiv-admin-script' );
            

            global $post;
            if ($screen === 'post.php' || $screen === 'post-new.php') {
                if ( isset( $post ) && in_array( $post->post_type, array( 'bppiv-image-viewer', 'product' ), true ) ) {
                    // Shortcode / embed code copy buttons, the embed dialog and the panorama type in the settings header.
                    wp_enqueue_script( 'bppiv-admin-share', BPPIV_PLUGIN_DIR . 'public/assets/js/admin-share.js', array( 'jquery' ), LivePreview::asset_version( 'public/assets/js/admin-share.js' ), true );
                    wp_localize_script( 'bppiv-admin-share', 'bppivShare', array(
                        'copied'     => __( 'Copied!', 'panorama' ),
                        'failed'     => __( 'Press Ctrl+C to copy', 'panorama' ),
                        'type'       => __( 'Type:', 'panorama' ),
                        'changeType' => __( 'Change the panorama type in Configuration', 'panorama' ),
                        'image'      => __( 'Image', 'panorama' ),
                        'video360'   => __( '360° Video', 'panorama' ),
                    ) );
                }
                if ( isset( $post ) && 'bppiv-image-viewer' === $post->post_type ) {
                    // Shows the settings tabs and fields of the chosen panorama type.
                    wp_enqueue_script( 'bppiv-metabox-fields', BPPIV_PLUGIN_DIR . 'public/assets/js/metabox-fields.js', array( 'jquery' ), BPPIV_VERSION, true );
                    // "How to find it?" help for the Google Street View Panorama ID.
                    wp_localize_script( 'bppiv-metabox-fields', 'bppivPanoIdHelp', array(
                        'title' => __( 'How to Find Google Street View Panorama ID', 'panorama' ),
                        'steps' => array(
                            __( 'Open Google Maps', 'panorama' ),
                            __( 'Search your location', 'panorama' ),
                            __( 'Drag the yellow Street View icon onto a road', 'panorama' ),
                            __( 'Copy the URL from your browser', 'panorama' ),
                            __( 'Find !1s in the URL (older links: panoid=)', 'panorama' ),
                            __( 'Copy the text after it, up to the next !', 'panorama' ),
                        ),
                        'example' => __( 'Example:', 'panorama' ),
                        'idLabel' => __( 'Panorama ID:', 'panorama' ),
                        'close'   => __( 'Close', 'panorama' ),
                    ) );
                }
            }
        }
    }
}




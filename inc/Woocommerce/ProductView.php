<?php
namespace BPPIV\Woocommerce;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ProductView{

    private $meta = null;

    public function register(){
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
        add_action('wp', [$this, 'woocommerce_loaded']);
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
        add_filter('woocommerce_product_tabs', [$this, 'add_panorama_product_tab']);
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
        add_action('bppiv_product_viewer_before', [$this, 'model']);
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
        add_action('bppiv_product_viewer_after', [$this, 'model']);
    }

    public function woocommerce_loaded(){
        $this->meta = get_post_meta(get_the_ID(), '_bppiv_product_', true);
        if ( ! is_array( $this->meta ) ) {
            return;
        }
        $viewer_position = $this->meta['viewer_position'] ?? 'none';
        // No image / video yet: keep the normal product images.
        if($viewer_position === 'none' || ! self::has_media( $this->meta )){
            return;
        }

        add_action('wp_enqueue_scripts', [$this, 'enqueue_assets']);
        // The theme layout fixes in product.css apply only on product pages that show the viewer.
        add_filter('body_class', function ($classes) {
            $classes[] = 'bppiv-has-product-viewer';
            return $classes;
        });

        if ( $viewer_position === 'tab' ) {
            return;
        }
        
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
        remove_action('woocommerce_before_single_product_summary', 'woocommerce_show_product_images', 20);
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
        add_action('woocommerce_before_single_product_summary',[$this, 'bppiv_product_viewer_gallery'], 25);
    }

    /**
     * The free settings of the product viewer. Video Panorama, Auto Rotate Speed, Show/Hide Controls,
     * Initial View and Title & Author are Pro features, so their saved values are not used:
     * the viewer always shows the image with its default view and controls.
     *
     * @param mixed $meta Saved product panorama settings.
     * @return array
     */
    public static function free_meta( $meta ) {
        $meta = is_array( $meta ) ? $meta : array();
        $keys = array(
            'panorama_format_360', 'image_src', 'haov_360', 'vaov_360', 'voffset_360', 'viewer_position', 'autoRotate',
            'cubemap_front_360', 'cubemap_right_360', 'cubemap_back_360', 'cubemap_left_360', 'cubemap_up_360', 'cubemap_down_360',
        );
        $free                 = array_intersect_key( $meta, array_flip( $keys ) );
        $free['type']         = 'image';
        $free['initialView']  = array( 'top' => 0, 'right' => 0, 'bottom' => 100 );
        $free['showControls'] = '1';
        return $free;
    }

    /**
     * Whether the product panorama settings have the image to show.
     *
     * @param array $meta Product panorama settings.
     * @return bool
     */
    public static function has_media( $meta ) {
        if ( ! is_array( $meta ) ) {
            return false;
        }
        $keys = array( 'image_src', 'cubemap_front_360' );
        foreach ( $keys as $key ) {
            $value = isset( $meta[ $key ] ) ? $meta[ $key ] : '';
            if ( is_array( $value ) ) {
                $value = isset( $value['url'] ) ? $value['url'] : '';
            }
            if ( '' !== trim( (string) $value ) ) {
                return true;
            }
        }
        return false;
    }

    public function add_panorama_product_tab( $tabs ) {
        $product_id = get_the_ID();
        if ( ! $product_id ) {
            return $tabs;
        }
        $meta = get_post_meta( $product_id, '_bppiv_product_', true );
        if ( is_array( $meta ) && isset( $meta['viewer_position'] ) && $meta['viewer_position'] === 'tab' && self::has_media( $meta ) ) {
            $tabs['bppiv_panorama_tab'] = array(
                'title'    => __( '360° View', 'panorama' ),
                'priority' => 25,
                'callback' => [$this, 'render_tab_panorama_content'],
            );
        }
        return $tabs;
    }

    public function render_tab_panorama_content() {
        $this->meta = get_post_meta( get_the_ID(), '_bppiv_product_', true );
        $this->model();
    }

    public function enqueue_assets(){
        wp_enqueue_script('bppiv-pannellum-js');
        wp_enqueue_style('bppiv-pannellum-css');

        wp_enqueue_script('bppiv-product');
        wp_enqueue_style('bppiv-product');
    }

    public function bppiv_product_viewer_gallery(){
        if ( ! function_exists( 'wc_get_gallery_image_html' ) ) {
            return;
        }
        
        $this->meta = get_post_meta(get_the_ID(), '_bppiv_product_', true);
        $viewer_position = $this->meta['viewer_position'] ?? 'none';

        if($viewer_position === 'none'){
            // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
            add_action('woocommerce_before_single_product_summary', 'woocommerce_show_product_images', 30);
            return;
        }

        global $product;

        if ( ! $product instanceof \WC_Product ) {
            return;
        }
        
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
        $columns           = apply_filters( 'woocommerce_product_thumbnails_columns', 4 );
        $post_thumbnail_id = $product->get_image_id();
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
        $wrapper_classes   = apply_filters( 'woocommerce_single_product_image_gallery_classes', array(
            'woocommerce-product-gallery',
            'woocommerce-product-gallery--' . ( $post_thumbnail_id ? 'with-images' : 'without-images' ),
            'woocommerce-product-gallery--columns-' . absint( $columns ),
            'images',
        ) );

        // Remove 'images' class from inner gallery to prevent nested double-shrinking
        if (($key = array_search('images', $wrapper_classes)) !== false) {
            unset($wrapper_classes[$key]);
        }
        
        ?>
        
        <div class="bppiv-product-panorama-wrap images<?php echo 'top' === $viewer_position ? ' bppiv-viewer-top' : ''; ?>">
            <div class="<?php echo esc_attr( implode( ' ', array_map( 'sanitize_html_class', $wrapper_classes ) ) ); ?>" data-columns="<?php echo esc_attr( $columns ); ?>">
                <!-- Panorama viewer above / instead of the product images -->
                <?php  
                if($viewer_position === 'top') {
                    // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
                    do_action( 'bppiv_product_viewer_before' );
                }
        
                if($viewer_position === 'replace') {
                    // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
                    add_filter( 'woocommerce_single_product_image_thumbnail_html',function($content){
                        return '';
                    }, 10, 2 );
                    // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
                    do_action( 'bppiv_product_viewer_before' ); 	
                }
                ?>
        
                <figure class="woocommerce-product-gallery__wrapper">
                    <?php
        
                    if ( $post_thumbnail_id ) {
                        $html = wc_get_gallery_image_html( $post_thumbnail_id, true );
                    } else {
                        $html  = '<div class="woocommerce-product-gallery__image--placeholder">';
                        $html .= sprintf( '<img src="%s" alt="%s" class="wp-post-image" />', esc_url( wc_placeholder_img_src( 'woocommerce_single' ) ), esc_html__( 'Awaiting product image', 'panorama' ) );
                        $html .= '</div>';
                    }

                    // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
                    echo wp_kses_post( apply_filters( 'woocommerce_single_product_image_thumbnail_html', $html, $post_thumbnail_id ) );
                    // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
                    do_action( 'woocommerce_product_thumbnails' );
                    ?>
                </figure>
            </div>
            <?php  
                if( $viewer_position === 'bottom') {
                    // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
                    do_action( 'bppiv_product_viewer_after' ); 
                }
            ?>
        
        </div> <!-- End of Product modal wrap --> 
        <?php
    }

    public function model(){
        $meta = self::free_meta( $this->meta );

        wp_enqueue_script('bppiv-pannellum-js');
        wp_enqueue_style('bppiv-pannellum-css');
        wp_enqueue_script('bppiv-product');
        wp_enqueue_style('bppiv-product');

        $resolved_meta = $meta;
        if ( ! empty( $resolved_meta['image_src'] ) ) {
            $resolved_meta['image_src'] = bppiv_resolve_media_url( $resolved_meta['image_src'] );
        }
        foreach ( array( 'cubemap_front_360', 'cubemap_right_360', 'cubemap_back_360', 'cubemap_left_360', 'cubemap_up_360', 'cubemap_down_360' ) as $bppiv_face_key ) {
            if ( ! empty( $resolved_meta[ $bppiv_face_key ] ) ) {
                $resolved_meta[ $bppiv_face_key ] = bppiv_resolve_media_url( $resolved_meta[ $bppiv_face_key ] );
            }
        }

       ?>
       <div id="bppiv_product_panorama" data-post-id="<?php echo esc_attr( (int) get_the_ID() ); ?>" data-settings="<?php echo esc_attr(wp_json_encode($resolved_meta)) ?>"></div>

       <?php
    }

    /**
     * Viewer markup for the settings live preview (settings are not saved).
     *
     * @param array $meta Product panorama settings.
     * @return string
     */
    public function render_preview( $meta ) {
        $this->meta = is_array( $meta ) ? $meta : array();
        ob_start();
        $this->model();
        return (string) ob_get_clean();
    }
}


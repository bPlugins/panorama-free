<?php
namespace BPPIV\Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class registerPostType{

    public function register(){
        add_action( 'init', [$this, 'init']);
        add_action( 'admin_menu', [$this, 'admin_menu']);
        add_shortcode('bppiv_virtual_tour', [$this, 'bppiv_virtual_tour_shortcode']);
        // Old shortcode name, kept so the shortcodes already in posts keep working.
        add_shortcode('virtual-tour', [$this, 'bppiv_virtual_tour_shortcode']);
        add_filter( 'manage_bppiv-image-viewer_posts_columns', [$this, 'bppiv_columns_head_only_panorama'], 10 );
        add_action( 'manage_bppiv-image-viewer_posts_custom_column', [$this, 'bppiv_columns_content_only_panorama'], 10, 2);
        add_filter( 'manage_virtual_tour_posts_columns', [$this, 'bppiv_columns_head_only_virtual_tour'], 10 );
        add_action( 'manage_virtual_tour_posts_custom_column', [$this, 'bppiv_columns_content_only_virtual_tour'], 10, 2);
        add_action( 'edit_form_after_title', [$this, 'bppiv_shortcode_area'] );
        add_filter( 'admin_footer_text', [$this, 'bppiv_admin_footer'] );
        add_filter( 'gettext', [$this, 'bppiv_change_publish_button'], 10, 3 );
        add_filter( 'post_updated_messages', [$this, 'bppiv_updated_messages'] );
        add_action( 'admin_enqueue_scripts', [$this, 'bppiv_hide_publishing_actions'] );
        if ( is_admin() ) {
            add_filter('post_row_actions', [$this, 'bppiv_remove_row_actions'],  10, 2 );
        }

        add_filter('template_include', [$this, 'bppiv_load_custom_template']);
        add_action( 'load-post.php', [$this, 'normalize_image_source'] );
    }

    /**
     * Panoramas made with version 1.7.3 or older store the Image 3D picture as an array (URL, ID, size). The upload field
     * on this screen reads a URL, so the value is changed to the picture's URL before the screen opens.
     */
    public function normalize_image_source() {
        $post_id = isset( $_GET['post'] ) && is_scalar( $_GET['post'] ) ? absint( wp_unslash( $_GET['post'] ) ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only reads which post is opened.
        if ( ! $post_id || 'bppiv-image-viewer' !== get_post_type( $post_id ) || ! current_user_can( 'edit_post', $post_id ) ) {
            return;
        }

        $meta = get_post_meta( $post_id, '_bppivimages_', true );
        if ( is_array( $meta ) && isset( $meta['bppiv_image_src'] ) && is_array( $meta['bppiv_image_src'] ) ) {
            $url                     = isset( $meta['bppiv_image_src']['url'] ) ? $meta['bppiv_image_src']['url'] : '';
            $meta['bppiv_image_src'] = is_string( $url ) ? esc_url_raw( $url ) : '';
            update_post_meta( $post_id, '_bppivimages_', wp_slash( $meta ) );
        }
    }

    public function bppiv_load_custom_template($template) {

        // Virtual Tour and Product Spot posts are not publicly queryable, so only panoramas have a single page.
        if (is_singular('bppiv-image-viewer')) {

            $plugin_template = BPPIV_PATH . 'inc/templates/single-bppiv-image-viewer.php';

            if (file_exists($plugin_template)) {
                return $plugin_template;
            }
        }

        return $template;
    }

    public function init(){
        require_once BPPIV_PATH . 'inc/Base/SavedItemsRestController.php';
        add_filter( 'rest_post_search_query', [ SavedItemsRestController::class, 'filter_search' ] );

        $labels = array(
            'name'           => __( 'Panorama Viewer', 'panorama' ),
            'menu_name'      => __( 'Panorama Viewer', 'panorama' ),
            'name_admin_bar' => __( 'Panorama Viewer', 'panorama' ),
            'add_new'        => __( 'Add New', 'panorama' ),
            'add_new_item'   => __( 'Add New', 'panorama' ),
            'new_item'       => __( 'New Panorama ', 'panorama' ),
            'edit_item'      => __( 'Edit Panorama ', 'panorama' ),
            'view_item'      => __( 'View Panorama ', 'panorama' ),
            'all_items'      => __( 'All Panoramas', 'panorama' ),
            'not_found'      => __( 'Sorry, we couldn\'t find the Panorama you are looking for.', 'panorama' ),
        );
        $args = array(
            'labels'          => $labels,
            'description'     => __( 'Panorama Options.', 'panorama' ),
            'public'          => true,
            'show_ui'         => true,
            'show_in_menu'    => true,
            'menu_icon'       => 'dashicons-welcome-view-site',
            'query_var'       => true,
            'rewrite'         => array(
            'slug' => 'panorama',
        ),
        'capability_type' => 'post',
        'has_archive'     => false,
        'hierarchical'    => false,
        // 21: right below Pages (20 is a core menu position; WordPress already moved the menu here).
        'menu_position'   => 21,
        'supports'        => array( 'title' ),
        );
        \register_post_type( 'bppiv-image-viewer', $args );

       
        register_post_type('virtual_tour', [
            'labels' => [
                'name' => __( '360° Virtual Tour', 'panorama' ),
                'singular_name' => __( 'Virtual Tour', 'panorama' ),
                'add_new' => __( 'Add New', 'panorama' ),
                'add_new_item' => __( 'Add New Tour', 'panorama' ),
                'edit_item' => __( 'Edit Tour', 'panorama' ),
                'not_found' => __( 'There was no tour please add one', 'panorama' ),
                'search_items' => __( 'Search Tour', 'panorama' ),
                'view_item' => __( 'View Tour', 'panorama' ),
                'not_found_in_trash' => __( 'No Tour found in trash', 'panorama' ),
                'item_updated' => __( 'Tour updated', 'panorama' ),
            ],
            'public' => true,
            'publicly_queryable' => false,
            // These have no page of their own, so a menu link to one would lead nowhere.
            'show_in_nav_menus' => false,
            'exclude_from_search' => true,
            'has_archive' => false,
            "show_in_rest" => true,
            // Only users who can edit posts may read them over REST.
            'rest_controller_class' => SavedItemsRestController::class,
            // A new tour starts with the Virtual Tour block; it is not locked, so other blocks can be used too.
            // [virtual-tour] only renders the Virtual Tour block.
            "template" => [["panorama/virtual-tour"]],
            'show_in_menu' => 'edit.php?post_type=bppiv-image-viewer', 
        ]);

        register_post_type('product_spot', [
            'labels' => [
                'name' => __( 'Product Spot', 'panorama' ),
                'singular_name' => __( 'Product Spot', 'panorama' ),
                'add_new' => __( 'Add New', 'panorama' ),
                'add_new_item' => __( 'Add New Product Spot', 'panorama' ),
                'edit_item' => __( 'Edit Product Spot', 'panorama' ),
                'not_found' => __( 'There was no product spot please add one', 'panorama' ),
                'search_items' => __( 'Search Product Spot', 'panorama' ),
                'view_item' => __( 'View Product Spot', 'panorama' ),
                'not_found_in_trash' => __( 'No Product Spot found in trash', 'panorama' ),
                'item_updated' => __( 'Product Spot updated', 'panorama' ),
            ],
            'public' => true,
            'publicly_queryable' => false,
            // These have no page of their own, so a menu link to one would lead nowhere.
            'show_in_nav_menus' => false,
            'exclude_from_search' => true,
            'has_archive' => false,
            'show_in_rest' => true,
            'rest_controller_class' => SavedItemsRestController::class,
            'menu_icon' => 'dashicons-products',
            // Not locked: other blocks can be added. [product_spot] only renders the Product Spot block.
            'template' => [['psb/product-spot']],
            'show_in_menu' => 'edit.php?post_type=bppiv-image-viewer', 
        ]);
    }

    function admin_menu(){
        remove_submenu_page(
            'edit.php?post_type=bppiv-image-viewer',
            'post-new.php?post_type=bppiv-image-viewer'
        );
    }

    function bppiv_virtual_tour_shortcode($atts){
        $atts    = shortcode_atts( array( 'id' => 0 ), $atts, 'virtual-tour' );
        $post_id = absint( $atts['id'] );
        $post    = $post_id ? get_post( $post_id ) : null;

        if ( ! $post || 'virtual_tour' !== $post->post_type ) {
            return '';
        }

        if ( post_password_required( $post ) ) {
            return get_the_password_form( $post );
        }

        switch ( $post->post_status ) {
            case 'publish':
                return $this->displayContent( $post );
                
            case 'private':
                if ( current_user_can( 'read_post', $post->ID ) ) {
                    return $this->displayContent( $post );
                }
                return '';
                
            case 'draft':
            case 'pending':
            case 'future':
                if ( current_user_can( 'edit_post', $post_id ) ) {
                    return $this->displayContent( $post );
                }
                return '';
                
            default:
                return '';
        }
    }

    // Renders only the Virtual Tour block of the post, and escapes the output.
    function displayContent( $post ){
        foreach ( parse_blocks( $post->post_content ) as $block ) {
            if ( 'panorama/virtual-tour' === $block['blockName'] ) {
                return wp_kses_post( render_block( $block ) );
            }
        }
        return '';
    }

    function bppiv_columns_head_only_panorama( $defaults ){
        unset($defaults['date']);
        $defaults['directors_name'] = __( 'Shortcode', 'panorama' );
        $defaults['date'] = __( 'Date', 'panorama' );
        return $defaults;
    }

    function bppiv_columns_content_only_panorama( $column_name, $post_ID ){
        if ($column_name == 'directors_name') {
            echo '<div class="bppiv-admin-shortcode">
                    <input value="[panorama id=' . esc_attr($post_ID) . ']" readonly>
                    <span class="bppiv-admin-shortcode__tooltip">' . esc_html__( 'Copy To Clipboard', 'panorama' ) . '</span>
                  </div>';
        }
    }

    function bppiv_columns_head_only_virtual_tour( $defaults ){
        unset($defaults['date']);
        $defaults['shortcode'] = __( 'Shortcode', 'panorama' );
        $defaults['date'] = __( 'Date', 'panorama' );
        return $defaults;
    }

    function bppiv_columns_content_only_virtual_tour( $column_name, $post_ID ){
        if ($column_name == 'shortcode') {
            echo '<div class="bppiv-admin-shortcode">
                    <input value="[bppiv_virtual_tour id=' . esc_attr($post_ID) . ']" readonly>
                    <span class="bppiv-admin-shortcode__tooltip">' . esc_html__( 'Copy To Clipboard', 'panorama' ) . '</span>
                  </div>';
        }
    }

    /**
     * Embed (iframe) code for a panorama: same output as before, now shared with the share bar.
     *
     * @param \WP_Post $post Panorama post.
     * @return array { type: panorama type, code: embed code }
     */
    private function bppiv_embed_code( $post ) {
        $meta   = get_post_meta( $post->ID, '_bppivimages_', true );
        $height = 600;
        $type   = ( is_array( $meta ) && isset( $meta['bppiv_type'] ) ) ? $meta['bppiv_type'] : '';

        if ( 'video2' !== $type && is_array( $meta ) && isset( $meta['bppiv_image_height']['height'] ) && is_numeric( $meta['bppiv_image_height']['height'] ) ) {
            $height = (int) $meta['bppiv_image_height']['height'];
        }

        if ( 'video2' === $type ) {
            $code = sprintf(
                '<iframe id="panorama_%s" src="%s" width="100%%" loading="lazy" frameborder="0" allow="accelerometer; gyroscope; magnetometer; fullscreen; xr-spatial-tracking" allowfullscreen></iframe>',
                esc_attr( $post->ID ),
                esc_url( get_permalink( $post->ID ) )
            );
            // The resizer keeps the iframe as tall as the video.
            $code .= "\n" . sprintf( '<script src="%s"></script>', esc_url( BPPIV_PLUGIN_DIR . 'public/assets/js/iframe-resizer.js' ) ); // phpcs:ignore WordPress.WP.EnqueuedResources.NonEnqueuedScript -- embed code shown to the user, not printed on the page.
        } else {
            $code = sprintf(
                '<iframe id="panorama_%s" src="%s" width="100%%" height="%d" loading="lazy" frameborder="0" allow="accelerometer; gyroscope; magnetometer; fullscreen; xr-spatial-tracking" allowfullscreen></iframe>',
                esc_attr( $post->ID ),
                esc_url( get_permalink( $post->ID ) ),
                $height
            );
        }

        return array( 'type' => $type, 'code' => $code );
    }

    function bppiv_shortcode_area() {
        global $post;

        if ( ! $post || $post->post_type !== 'bppiv-image-viewer' ) {
            return;
        }



            ?>

            <?php
            $bppiv_shortcode = sprintf( "[panorama id='%d']", $post->ID );
            $bppiv_embed     = $this->bppiv_embed_code( $post );
            ?>
            <div class="bppiv-share-bar">
                <div class="bppiv-share-bar__item">
                    <span class="bppiv-share-bar__icon" aria-hidden="true"><span class="dashicons dashicons-shortcode"></span></span>
                    <div class="bppiv-share-bar__body">
                        <span class="bppiv-share-bar__title"><?php esc_html_e( 'Shortcode', 'panorama' ); ?></span>
                        <span class="bppiv-share-bar__hint"><?php esc_html_e( 'Paste it in any post or page.', 'panorama' ); ?></span>
                    </div>
                    <code class="bppiv-copy-field__code" tabindex="0" title="<?php esc_attr_e( 'Click to select', 'panorama' ); ?>"><?php echo esc_html( $bppiv_shortcode ); ?></code>
                    <button type="button" class="bppiv-copy-btn" data-copy="<?php echo esc_attr( $bppiv_shortcode ); ?>">
                        <span class="dashicons dashicons-admin-page" aria-hidden="true"></span>
                        <span class="bppiv-copy-btn__text"><?php esc_html_e( 'Copy', 'panorama' ); ?></span>
                    </button>
                </div>
                <div class="bppiv-share-bar__item bppiv-share-bar__item--embed">
                    <span class="bppiv-share-bar__icon" aria-hidden="true"><span class="dashicons dashicons-share"></span></span>
                    <div class="bppiv-share-bar__body">
                        <span class="bppiv-share-bar__title"><?php esc_html_e( 'Embed', 'panorama' ); ?></span>
                        <span class="bppiv-share-bar__hint"><?php esc_html_e( 'Show this panorama on other websites.', 'panorama' ); ?></span>
                    </div>
                    <button type="button" class="bppiv-embed-btn" aria-haspopup="dialog" aria-controls="bppiv-embed-modal">
                        <span class="dashicons dashicons-editor-code" aria-hidden="true"></span><?php esc_html_e( 'Get Embed Code', 'panorama' ); ?>
                    </button>
                </div>
            </div>

            <div id="bppiv-embed-modal" class="bppiv-modal" role="dialog" aria-modal="true" aria-labelledby="bppiv-embed-title" hidden>
                <div class="bppiv-modal-content">
                    <button type="button" class="bppiv-close" aria-label="<?php esc_attr_e( 'Close', 'panorama' ); ?>"><span class="dashicons dashicons-no-alt" aria-hidden="true"></span></button>
                    <h3 id="bppiv-embed-title"><?php esc_html_e( 'Embed Panorama', 'panorama' ); ?></h3>
                    <p class="bppiv-modal-intro"><?php esc_html_e( 'Copy this code and paste it into an HTML or Custom HTML block on any website.', 'panorama' ); ?></p>
                    <div class="bppiv-code-box">
                        <textarea id="bppiv-iframe-code" rows="<?php echo 'video2' === $bppiv_embed['type'] ? 5 : 3; ?>" readonly><?php echo esc_html( $bppiv_embed['code'] ); ?></textarea>
                    </div>
                    <button type="button" class="bppiv-copy-btn bppiv-copy-btn--primary" data-copy-target="#bppiv-iframe-code">
                        <span class="dashicons dashicons-admin-page" aria-hidden="true"></span>
                        <span class="bppiv-copy-btn__text"><?php esc_html_e( 'Copy Embed Code', 'panorama' ); ?></span>
                    </button>
                    <?php if ( 'video2' === $bppiv_embed['type'] ) : ?>
                        <p class="bppiv-embed-note"><?php echo wp_kses( __( '<strong>Note:</strong> For Video 360°, the iframe and the height-resizer script work together. If the video looks misaligned on your page, wrap both inside a <code>&lt;div&gt;</code> container.', 'panorama' ), array( 'strong' => array(), 'code' => array() ) ); ?></p>
                    <?php else : ?>
                        <p class="bppiv-embed-note"><?php echo wp_kses( __( '<strong>Note:</strong> If the panorama looks misaligned on your page, wrap the iframe inside a <code>&lt;div&gt;</code> container. This fixes alignment in some editors.', 'panorama' ), array( 'strong' => array(), 'code' => array() ) ); ?></p>
                    <?php endif; ?>
                    <p class="bppiv-embed-note"><?php echo wp_kses( __( '<strong>Note:</strong> If the embedded panorama does not show, go to <em>Settings → Permalinks</em> in your WordPress dashboard and click <em>Save Changes</em> to refresh the URLs.', 'panorama' ), array( 'strong' => array(), 'em' => array() ) ); ?></p>
                </div>
            </div>
            <?php
    }


    function bppiv_admin_footer( $text ) {
        
        if ( 'bppiv-image-viewer' == get_post_type() ) {
            $url = 'https://wordpress.org/support/plugin/panorama/reviews/#new-post';
            $text = wp_kses(
                /* translators: %s: Rating URL. */
                sprintf( __( 'If you like <strong> Panorama Viewer </strong> please leave us a <a href="%s" target="_blank" rel="noopener noreferrer">&#9733;&#9733;&#9733;&#9733;&#9733;</a> rating. Your Review is very important to us as it helps us to grow more. ', 'panorama' ), esc_url( $url ) ),
                array(
                    'strong' => array(),
                    'a'      => array( 'href' => array(), 'target' => array(), 'rel' => array() ),
                )
            );
        }
        
        return $text;
    }

    /*-------------------------------------------------------------------------------*/
    /* Change publish button to save.
    /*-------------------------------------------------------------------------------*/
    function bppiv_change_publish_button( $translation, $text, $domain = 'default' )    {
        if ( 'default' === $domain && 'Publish' === $text && 'bppiv-image-viewer' === get_post_type() ) {
            return __( 'Save', 'panorama' );
        }
        return $translation;
    }

    /*-------------------------------------------------------------------------------*/
    // Remove post update massage and link
    /*-------------------------------------------------------------------------------*/
    function bppiv_updated_messages( $messages ){
        $messages['bppiv-image-viewer'][1] = __( 'Shortcode updated ', 'panorama' );
        return $messages;
    }

    // HIDE everything in PUBLISH metabox except Move to Trash & PUBLISH button
    function bppiv_hide_publishing_actions( $hook ) {
        global $post;
        if ( ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) ) {
            return;
        }
        if ( is_object($post) && in_array($post->post_type, array('bppiv-image-viewer', 'virtual_tour', 'product_spot'), true) ) {
            wp_register_style( 'bppiv-hide-publishing', false, [], BPPIV_VERSION );
            wp_enqueue_style( 'bppiv-hide-publishing' );
            wp_add_inline_style( 'bppiv-hide-publishing', '#misc-publishing-actions,#minor-publishing-actions,#edit-slug-box,#sample-permalink{display:none !important;}' );
        }
    }

    // Hide & Disabled View, Quick Edit and Preview Button
    function bppiv_remove_row_actions( $actions ) {
        global $post;

        if ( $post && in_array( $post->post_type, ['bppiv-image-viewer', 'virtual_tour', 'product_spot'], true ) ) {
            unset( $actions['view'] );
            unset( $actions['inline hide-if-no-js'] );
        }

        return $actions;
    }
    
}

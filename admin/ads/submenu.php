<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'admin_enqueue_scripts', 'bppiv_custom_admin_style' );
add_action('admin_menu', 'bppiv_add_submenu_page');
add_action( 'admin_enqueue_scripts', 'bppiv_adminEnqueueScripts' );

function bppiv_custom_admin_style() {
    $current = function_exists('get_current_screen') ? get_current_screen() : null;
    $post_type = $current && isset($current->post_type) ? $current->post_type : '';
    $screen_id = $current && isset($current->id) ? $current->id : '';

    $is_bppiv_screen = ( strpos( $screen_id, 'bppiv-image-viewer' ) !== false ) || in_array( $post_type, ['bppiv-image-viewer', 'virtual_tour', 'product_spot'], true );

    if ( $is_bppiv_screen ) {
        wp_register_style( 'bppiv_admin_custom_css', plugin_dir_url(__FILE__) . 'style.css', false, BPPIV_VERSION );
        wp_enqueue_style( 'bppiv_admin_custom_css' );
    }
}

function bppiv_add_submenu_page(){
    add_submenu_page(
        'edit.php?post_type=bppiv-image-viewer',
        __( 'Help & Demos', 'panorama' ),
        __( 'Help & Demos', 'panorama' ), 
        'manage_options', 
        'bppiv-support',
        'bppiv_dashboard_page'
    );
}

function bppiv_dashboard_page(){ ?>
    <div
        id='bppivCurrentDashboard'
        data-info='<?php echo esc_attr( wp_json_encode( [
            'version' => BPPIV_VERSION,
            'dir' => BPPIV_PLUGIN_DIR,
            'adminUrl' => admin_url(),
            'deleteDataOnUninstall' => (bool) get_option( 'bppiv_delete_data_on_uninstall', false ),
            'uninstallNonce'        => wp_create_nonce( 'bppiv_uninstall_nonce' ),
        ] ) ); ?>'
    ></div> 
<?php }

function bppiv_adminEnqueueScripts( $screen ) {

    if ( 'bppiv-image-viewer_page_bppiv-support' === $screen ) {
        wp_enqueue_style( 'bppiv-admin-dashboard-style', BPPIV_PLUGIN_DIR . 'build/style-admin-dashboard.css', [], BPPIV_VERSION );
        wp_enqueue_style( 'bppiv-admin-dashboard', BPPIV_PLUGIN_DIR . 'build/admin-dashboard.css', [], BPPIV_VERSION );
        // Right-to-left sites load the -rtl.css copy of each file.
        wp_style_add_data( 'bppiv-admin-dashboard-style', 'rtl', 'replace' );
        wp_style_add_data( 'bppiv-admin-dashboard', 'rtl', 'replace' );
        $bppiv_asset = include BPPIV_PATH . 'build/admin-dashboard.asset.php';
        wp_enqueue_script( 'bppiv-admin-dashboard', BPPIV_PLUGIN_DIR . 'build/admin-dashboard.js', array_merge( $bppiv_asset['dependencies'], [ 'wp-util' ] ), BPPIV_VERSION, true );
        wp_set_script_translations( 'bppiv-admin-dashboard', 'panorama', BPPIV_PATH . 'languages' );
    }

    $current = function_exists('get_current_screen') ? get_current_screen() : null;
    $post_type = $current && isset($current->post_type) ? $current->post_type : '';

    // On WooCommerce products only the edit screens use these files, not the product list, categories or tags.
    $is_product_edit = 'product' === $post_type && in_array( $screen, array( 'post.php', 'post-new.php' ), true );

    if ( $is_product_edit || in_array( $post_type, ['bppiv-image-viewer', 'virtual_tour', 'product_spot'], true ) ) {
        wp_enqueue_script('bppiv-admin-post', BPPIV_PLUGIN_DIR . 'build/admin-post.js', [], BPPIV_VERSION, true);
        wp_enqueue_style('bppiv-admin-post', BPPIV_PLUGIN_DIR . 'build/admin-post.css', [], BPPIV_VERSION);
        wp_style_add_data( 'bppiv-admin-post', 'rtl', 'replace' );
    }
}




  







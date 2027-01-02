<?php

/**
 * Plugin Name: Panorama – 360 Panorama Viewer, Virtual Tour Builder & 360 Video Player
 * Description: A lite Weight Plugin that helps you, Easily display panoramic 360 degree images / videos into WordPress Website in Post, Page, Widget Area using shortCode. 
 * Plugin URI:  https://bplugins.com/products/panorama
 * Version: 1.9.4
 * Author: bPlugins
 * Author URI: https://bplugins.com
 * License: GPLv2 or later
 * Text Domain: panorama
 * Domain Path: /languages
 * Requires at least: 6.6
 * Requires PHP: 7.1
 */

if ( !defined( 'ABSPATH' ) ) {
    exit;
}

if ( function_exists( 'panorama_fs' ) ) {
    panorama_fs()->set_basename( false, __FILE__ );
} else {
    // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedFunctionFound
    function panorama_fs() {
        global $panorama_fs;

        if ( ! isset( $panorama_fs ) ) {
            if ( ! defined( 'WP_FS__PRODUCT_8824_MULTISITE' ) ) {
                define( 'WP_FS__PRODUCT_8824_MULTISITE', true );
            }

            require_once dirname( __FILE__ ) . '/vendor/freemius/start.php';

            // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound
            $panorama_fs = fs_dynamic_init( array(
                'id'                  => '8824',
                'slug'                => 'panorama',
                'type'                => 'plugin',
                'public_key'          => 'pk_a112d1d1d66d3b480dbea5690d3ff',
                'is_premium'          => false,
                'premium_suffix'      => 'Pro',
                'has_premium_version' => true,
                'has_addons'          => false,
                'has_paid_plans'      => true,
                'has_affiliation'     => false,
                'menu'                => array(
                    'slug'           => 'edit.php?post_type=bppiv-image-viewer',
                    'first-path'     => 'edit.php?post_type=bppiv-image-viewer&page=bppiv-support#welcome',
                    // The opt-in replaces only the Panorama list; Help & Demos and Analytics stay reachable before it is answered.
                    'override_exact' => true,
                    'support'     => false,
                    'contact'     => false,
                    'affiliation' => false,
                    // Freemius's own pricing page loads remote scripts; the Help & Demos page has the pricing table.
                    'pricing'     => false,
                ),
            ) );
        }

        return $panorama_fs;
    }

    panorama_fs();
    // The opt-in screen uses the plugin's own icon, so Freemius does not download one from WordPress.org.
    panorama_fs()->add_filter( 'plugin_icon', function () {
        return dirname( __FILE__ ) . '/assets/images/dashboard/icon-128x128.png';
    } );
    // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
    do_action( 'panorama_fs_loaded' );

    define( 'BPPIV_PLUGIN_DIR', plugin_dir_url( __FILE__ ) );
    define( 'BPPIV_VERSION', '1.9.4' );
    defined( 'BPPIV_PATH' )     || define( 'BPPIV_PATH',     plugin_dir_path( __FILE__ ) );
    defined( 'BPPIV__FILE__' )  || define( 'BPPIV__FILE__',  __FILE__ );

    require_once BPPIV_PATH . 'vendor/csf/codestar-framework.php';
    require_once BPPIV_PATH . 'admin/ads/submenu.php';
    require_once BPPIV_PATH . 'product-spot.php';

    require_once BPPIV_PATH . 'inc/helpers.php';

    $bppiv_init_file = BPPIV_PATH . 'inc/Init.php';
    if ( file_exists( $bppiv_init_file ) ) {
        require_once $bppiv_init_file;
    }
    if ( class_exists( 'BPPIV\\Init' ) ) {
        \BPPIV\Init::instance();
    }
    
    // Deactivating the plugin stops its analytics cleanup task.
    register_deactivation_hook( __FILE__, 'bppiv_plugin_deactivate' );
    function bppiv_plugin_deactivate() {
        wp_clear_scheduled_hook( 'bppiv_analytics_cleanup' );
    }

    // Freemius's notices (the opt-in reminder and account messages) show only on this plugin's own screens and on the
    // Plugins screen, not on every admin page.
    panorama_fs()->add_filter( 'show_admin_notice', function ( $show, $msg ) {
        if ( ! $show || ! function_exists( 'get_current_screen' ) ) {
            return $show;
        }
        $screen = get_current_screen();
        if ( ! $screen ) {
            return $show;
        }
        return in_array( $screen->id, array( 'plugins', 'plugins-network' ), true )
            || in_array( $screen->post_type, array( 'bppiv-image-viewer', 'virtual_tour', 'product_spot' ), true );
    }, 10, 2 );

    // Without an opt-in nothing may go to Freemius, so the deactivation form is shown only after an opt-in.
    panorama_fs()->add_filter( 'show_deactivation_feedback_form', function () {
        return panorama_fs()->is_registered() && ! Freemius::is_deactivation_snoozed();
    } );

    // Freemius forgets a "Skip" when the same version is activated again and shows the opt-in once more. The choice is
    // read before Freemius's own activation code (priority 10) and given back after it.
    $bppiv_activate_hook = 'activate_' . plugin_basename( __FILE__ );
    add_action( $bppiv_activate_hook, function () {
        $GLOBALS['bppiv_fs_skipped'] = panorama_fs()->is_anonymous();
    }, 5 );
    add_action( $bppiv_activate_hook, function () {
        if ( ! empty( $GLOBALS['bppiv_fs_skipped'] ) && ! panorama_fs()->is_registered() && ! panorama_fs()->is_anonymous() ) {
            panorama_fs()->skip_connection();
        }
        // Activated with WP-CLI: no one is waiting in the browser, so the next admin page is not sent anywhere.
        if ( defined( 'WP_CLI' ) && WP_CLI ) {
            delete_transient( 'fs_plugin_panorama_activated' );
        }
    }, 20 );

    // Only the first activation on a site opens a page (the opt-in, then Help & Demos); later activations stay on the
    // Plugins screen. 1.9.1 and older had a redirect of their own; its leftover option is removed.
    panorama_fs()->add_filter( 'redirect_on_activation', function ( $redirect ) {
        if ( get_option( 'bppiv_fs_redirected' ) ) {
            return false;
        }
        update_option( 'bppiv_fs_redirected', 1, false );
        return $redirect;
    } );
    add_action( 'admin_init', function () {
        if ( false !== get_option( 'bppiv_do_activation_redirect', false ) ) {
            delete_option( 'bppiv_do_activation_redirect' );
        }
    } );

    require_once BPPIV_PATH . 'shortcode.php';
}
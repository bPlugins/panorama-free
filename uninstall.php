<?php
/**
 * Uninstall Panorama
 *
 * @package   panorama
 * @author    bPlugins
 * @license   GPLv2 or later
 */

// If uninstall not called from WordPress, exit.
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

// The analytics cleanup task always stops with the plugin.
wp_clear_scheduled_hook( 'bppiv_analytics_cleanup' );
delete_option( 'bppiv_do_activation_redirect' );
delete_option( 'bppiv_fs_redirected' );

// Panorama Pro uses the same panoramas, settings and analytics tables, so they are kept while Pro is installed.
if ( ! function_exists( 'get_plugins' ) ) {
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
}
$bppiv_pro_installed = false;
foreach ( get_plugins() as $bppiv_plugin_file => $bppiv_plugin_data ) {
	if ( WP_UNINSTALL_PLUGIN !== $bppiv_plugin_file && isset( $bppiv_plugin_data['TextDomain'] ) && 'panorama' === $bppiv_plugin_data['TextDomain'] ) {
		$bppiv_pro_installed = true;
		break;
	}
}

// Everything else is deleted only when the user chose "Delete data on uninstall".
if ( ! $bppiv_pro_installed && (bool) get_option( 'bppiv_delete_data_on_uninstall', false ) ) {
	global $wpdb;

	// Panoramas, virtual tours and product spots (their settings are post meta and go with them).
	foreach ( array( 'bppiv-image-viewer', 'virtual_tour', 'product_spot' ) as $bppiv_post_type ) {
		$bppiv_posts = get_posts(
			array(
				'post_type'   => $bppiv_post_type,
				'numberposts' => -1,
				// 'any' leaves out trashed posts and auto-drafts, so every registered status is listed.
				'post_status' => array_values( get_post_stati() ),
				'fields'      => 'ids',
			)
		);

		foreach ( $bppiv_posts as $bppiv_post_id ) {
			// Other plugins also use the post types "virtual_tour" and "product_spot". Only posts with this plugin's
			// block are its own; everything else stays.
			$bppiv_block = array(
				'virtual_tour' => '<!-- wp:panorama/virtual-tour',
				'product_spot' => '<!-- wp:psb/product-spot',
			);
			if ( isset( $bppiv_block[ $bppiv_post_type ] ) && false === strpos( (string) get_post_field( 'post_content', $bppiv_post_id, 'raw' ), $bppiv_block[ $bppiv_post_type ] ) ) {
				continue;
			}

			wp_delete_post( $bppiv_post_id, true );
		}
	}

	// Settings the plugin saved on WooCommerce products and on its demo images.
	foreach ( array( '_bppiv_product_', '_product_spot_blocks', '_product_spot_position', '_bppiv_demo_media' ) as $bppiv_meta_key ) {
		delete_post_meta_by_key( $bppiv_meta_key );
	}

	// The "don't show again" choice of the promo banner of earlier versions.
	delete_metadata( 'user', 0, 'panorama_promo_banner_dismissed_permanent', '', true );

	// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.SlowDBQuery
	// Analytics tables (plugin classes are not loaded during uninstall, so this is done directly).
	foreach ( array( 'bppiv_analytics_logs', 'bppiv_analytics_summary' ) as $bppiv_table ) {
		$wpdb->query( $wpdb->prepare( 'DROP TABLE IF EXISTS %i', $wpdb->prefix . $bppiv_table ) );
	}

	// Analytics request counters.
	$wpdb->query(
		$wpdb->prepare(
			"DELETE FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s",
			$wpdb->esc_like( '_transient_bppiv_rl_' ) . '%',
			$wpdb->esc_like( '_transient_timeout_bppiv_rl_' ) . '%'
		)
	);
	// phpcs:enable WordPress.DB.DirectDatabaseQuery, WordPress.DB.SlowDBQuery

	// Options. ("panoramaUtils" was registered by versions before 1.7 and may still be in the database.)
	delete_option( 'panoramaUtils' );
	delete_option( 'bppiv_analytics_db_version' );
	delete_option( 'bppiv_delete_data_on_uninstall' );
	delete_option( 'bppiv_google_maps_api_key' );
}

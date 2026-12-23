<?php
namespace BPPIV\Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Admin {

	public function register() {
		add_filter( 'plugin_action_links_' . plugin_basename( BPPIV__FILE__ ), [ $this, 'bppiv_plugin_action_links' ] );
		add_action( 'init', [ $this, 'bppiv_load_metaboxes' ], 0 );
	}

	public function bppiv_plugin_action_links( $links ) {
		$help_url  = admin_url( 'edit.php?post_type=bppiv-image-viewer&page=bppiv-support' );
		$help_link = '<a href="' . esc_url( $help_url ) . '" style="color:#FF7A00;font-weight:bold;">'
			. esc_html__( 'Help &amp; Demos', 'panorama' ) . '</a>';
		$links[]   = $help_link;
		return $links;
	}

	public function bppiv_load_metaboxes() {
		require_once BPPIV_PATH . 'inc/metabox-options-free.php';
	}
}

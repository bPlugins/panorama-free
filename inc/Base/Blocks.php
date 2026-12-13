<?php
namespace BPPIV\Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Blocks {

	public function register() {
		add_action( 'init', [ $this, 'bppiv_register_blocks' ] );
	}

	public function bppiv_register_blocks() {
		// The editor bundle (build/blocks/index.js) registers every block, so it is registered once here and the
		// block.json files use these handles. With "file:../index.js" in each block.json, WordPress made one copy per
		// block and the editor loaded the same bundle and styles eight times.
		$asset = file_exists( BPPIV_PATH . 'build/blocks/index.asset.php' ) ? include BPPIV_PATH . 'build/blocks/index.asset.php' : [];
		$deps  = isset( $asset['dependencies'] ) ? $asset['dependencies'] : [];
		$ver   = isset( $asset['version'] ) ? $asset['version'] : BPPIV_VERSION;
		wp_register_script( 'bppiv-blocks-editor', BPPIV_PLUGIN_DIR . 'build/blocks/index.js', $deps, $ver, false );
		wp_set_script_translations( 'bppiv-blocks-editor', 'panorama', BPPIV_PATH . 'languages' );
		wp_register_style( 'bppiv-blocks-editor', BPPIV_PLUGIN_DIR . 'build/blocks/index.css', [], $ver );
		wp_register_style( 'bppiv-blocks-style-index', BPPIV_PLUGIN_DIR . 'build/blocks/style-index.css', [], $ver );
		// Right-to-left sites load the -rtl.css copy of each file.
		wp_style_add_data( 'bppiv-blocks-editor', 'rtl', 'replace' );
		wp_style_add_data( 'bppiv-blocks-style-index', 'rtl', 'replace' );

		register_block_type( BPPIV_PATH . 'build/blocks/parent' );
		register_block_type( BPPIV_PATH . 'build/blocks/image-360' );
		register_block_type( BPPIV_PATH . 'build/blocks/image-3d' );
		register_block_type( BPPIV_PATH . 'build/blocks/video' );
		register_block_type( BPPIV_PATH . 'build/blocks/video-360' );
		register_block_type( BPPIV_PATH . 'build/blocks/google-street' );
		if ( ! class_exists( 'WP_Block_Type_Registry' ) || ! \WP_Block_Type_Registry::get_instance()->is_registered( 'bpgb/panorama' ) ) {
			register_block_type( BPPIV_PATH . 'build/blocks/gutenberg-block' );
		}
		register_block_type( BPPIV_PATH . 'build/blocks/virtual' );
		register_block_type( BPPIV_PATH . 'build/blocks/product-spot' );
	}
}

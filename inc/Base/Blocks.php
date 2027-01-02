<?php
namespace BPPIV\Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Blocks {

	public function register() {
		add_action( 'init', [ $this, 'bppiv_register_blocks' ] );
		add_action( 'wp_loaded', [ $this, 'register_pro_block_placeholders' ] );
		add_action( 'enqueue_block_editor_assets', [ $this, 'enqueue_pro_block_note' ] );
	}

	/**
	 * Shows the note about Gallery and Tour 360° in the block editor too.
	 */
	public function enqueue_pro_block_note() {
		wp_enqueue_script( 'bppiv-pro-block-note', BPPIV_PLUGIN_DIR . 'public/assets/js/pro-block-note.js', [ 'wp-hooks', 'wp-element', 'wp-components', 'wp-i18n' ], BPPIV_VERSION, true );
		wp_set_script_translations( 'bppiv-pro-block-note', 'panorama', BPPIV_PATH . 'languages' );
	}

	/**
	 * Gallery and Tour 360° were blocks of this plugin up to 1.9.1 and are now part of Panorama Pro. When Pro is not
	 * active, saved blocks of these types show editors a short note and visitors nothing (registered on wp_loaded, after any
	 * block registered on init). Their saved settings are not changed, so they show again when Pro is active.
	 */
	public function register_pro_block_placeholders() {
		$registry = \WP_Block_Type_Registry::get_instance();
		foreach ( [ 'panorama/gallery', 'panorama/tour' ] as $name ) {
			if ( ! $registry->is_registered( $name ) ) {
				register_block_type(
					$name,
					[
						'render_callback' => [ $this, 'render_pro_block_placeholder' ],
					]
				);
			}
		}
	}

	/**
	 * @return string The note for users who can edit the post, otherwise nothing.
	 */
	public function render_pro_block_placeholder() {
		if ( ! current_user_can( 'edit_post', (int) get_the_ID() ) ) {
			return '';
		}
		return '<p class="bppiv-unsupported-type">' . esc_html__( 'This Gallery or Tour 360° block is part of Panorama Pro, so it is not shown. Its settings are kept.', 'panorama' ) . '</p>';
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

		// A hotspot has its place on the picture, counted from the left, so this rule is not mirrored on right-to-left sites.
		if ( is_rtl() ) {
			wp_add_inline_style( 'psb-product-spot-style', '.wp-block-psb-product-spot .productSpotWrapper .productSpot .bppiv-hotspot{left:0;right:auto;transform:translate(-12px,-12px)}' );
		}
	}
}

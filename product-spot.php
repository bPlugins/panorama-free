<?php

if ( !defined( 'ABSPATH' ) ) { exit; }

class BPPIV_Product_Spot {
	function __construct(){
		add_action('init', [ $this, 'psb_init' ] );
		add_shortcode('bppiv_product_spot', [$this, 'psb_product_spotshortcode']);
		// Old shortcode name, kept so the shortcodes already in posts keep working.
		add_shortcode('product_spot', [$this, 'psb_product_spotshortcode']);
		add_filter('manage_product_spot_posts_columns', [$this, 'psb_ManageColumns'], 10);
		add_action('manage_product_spot_posts_custom_column', [$this, 'psb_ManageCustomColumns'], 10, 2);
		add_action('admin_enqueue_scripts', [$this, 'psb_admin_enqueue_script']);
		add_action('add_meta_boxes', [$this, 'psb_register_meta_boxes' ]);
		add_action('save_post_product', [$this, 'save_product_spot_meta'], 10, 2);
		add_action('wp_ajax_bppiv_save_product_spot', [$this, 'ajax_save_product_spot']);
		// Old action name, kept so an editor page opened before the update can still save.
		add_action('wp_ajax_psb_save_product_spot', [$this, 'ajax_save_product_spot']);
		add_action( 'wp_enqueue_scripts', [$this, 'psb_frontend_enqueue_styles']);
	}

	function psb_init(){
		// The product_spot post type is registered in inc/Base/registerPostType.php.

		add_action('wp', [$this, 'psb_woocommerce_loaded']);
	}

	function psb_woocommerce_loaded(){
		global $post;
		if ( ! $post ) return;
		
		$position = get_post_meta($post->ID, '_product_spot_position', true);
		if ($position === 'none') return;

		add_action( 'woocommerce_before_single_product_summary', [$this, 'psb_render_top_or_replace'], 15 );
		add_action( 'woocommerce_before_single_product_summary', [$this, 'psb_render_bottom'] , 35 );
	}

	function psb_render_top_or_replace() {
		global $post;
		if ( ! $post ) return;
	
		$position = get_post_meta($post->ID, '_product_spot_position', true);
	
		$saved_blocks = get_post_meta( $post->ID, '_product_spot_blocks', true );
		if (empty($saved_blocks)) return;
	
		$blocks = [
			[
				'blockName'  => 'psb/product-spot',
				'attrs'      => json_decode( $saved_blocks, true ),
				'innerBlocks'=> [],
				'innerHTML'  => '',
			]
		];
	
		if ( $position === 'replace' ) {
			echo '<div class="psb-product-spot-on-woo psb-replace-image">';
				echo wp_kses_post( render_block( $blocks[0] ) );
			echo '</div>';
		}

		if ($position === 'top') {
			echo '<div class="psb-product-spot-on-woo psb-top-image" style="margin-bottom: 20px;">';
				echo wp_kses_post( render_block( $blocks[0] ) );
			echo '</div>';
		}
	}
	
	function psb_render_bottom() {
		global $post;
		if ( ! $post ) return;
	
		$position = get_post_meta($post->ID, '_product_spot_position', true);
		if ($position !== 'bottom') return;
	
		$saved_blocks = get_post_meta( $post->ID, '_product_spot_blocks', true );
		if (empty($saved_blocks)) return;
	
		$blocks = [
			[
				'blockName'  => 'psb/product-spot',
				'attrs'      => json_decode( $saved_blocks, true ),
				'innerBlocks'=> [],
				'innerHTML'  => '',	
			]								
		];
	
		echo '<div class="psb-product-spot-on-woo psb-bottom-image" style="margin-top: 20px;">';
		echo wp_kses_post( render_block( $blocks[0] ) );
		echo '</div>';
	}

	function psb_frontend_enqueue_styles() {
		if ( ! class_exists( 'WooCommerce' ) ) return;
		if ( ! is_product() ) return;

		global $post;
		if ( ! $post ) return;

		$position     = get_post_meta( $post->ID, '_product_spot_position', true );
		$saved_blocks = get_post_meta( $post->ID, '_product_spot_blocks', true );
	
		if ( empty( $position ) || empty( $saved_blocks ) ) return;

		$inline_styles = "
			.psb-product-spot-on-woo .sidePanel{
				grid-template-columns: 1fr !important;
			}
			
		";
	
		wp_register_style( 'bppiv-psb-inline-style', false, [], BPPIV_VERSION );
		wp_enqueue_style( 'bppiv-psb-inline-style' );
		wp_add_inline_style( 'bppiv-psb-inline-style', $inline_styles );
	}

	function psb_sanitize_blocks_meta_recursive( $value, $key = '' ) {
		if ( is_array( $value ) ) {
			foreach ( $value as $sub_key => $sub_value ) {
				$value[ $sub_key ] = $this->psb_sanitize_blocks_meta_recursive( $sub_value, $sub_key );
			}
			return $value;
		}

		if ( is_string( $value ) ) {
			if ( $key === 'globalIcon' || $key === 'icon' ) {
				return bppiv_kses_svg( $value ); // Icons are SVG code: only safe SVG markup is kept.
			} elseif ( $key === 'description' ) {
				return wp_kses_post( $value );
			} else {
				return sanitize_text_field( $value );
			}
		}

		return $value;
	}

	function save_product_spot_meta( $post_id, $post ) {
        if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) return;

        // Nonce verification.
        if ( ! isset( $_POST['psb_meta_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['psb_meta_nonce'] ) ), 'psb_save_meta_' . $post_id ) ) {
            return;
        }

        if ( ! current_user_can( 'edit_post', $post_id ) ) return;

        if ( isset( $_POST['product_spot_blocks'] ) ) {
			$blocks_json = wp_unslash( $_POST['product_spot_blocks'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON decoded and each value sanitized below.

			$blocks = json_decode($blocks_json, true);
			// Only valid data is saved; invalid JSON keeps the previous value.
			if (is_array($blocks)) {
				$blocks = $this->psb_sanitize_blocks_meta_recursive($blocks);
				// update_post_meta() unslashes the value, so the JSON is slashed first to keep its escaped quotes.
				update_post_meta( $post_id, '_product_spot_blocks', wp_slash( wp_json_encode($blocks) ) );
			}
        }

        if ( isset( $_POST['position'] ) ) {
            $position = sanitize_key( wp_unslash( $_POST['position'] ) );
            if ( in_array( $position, array( 'top', 'bottom', 'replace', 'none' ), true ) ) {
                update_post_meta( $post_id, '_product_spot_position', $position );
            }
        }
    }

	public function ajax_save_product_spot() {
        check_ajax_referer( 'psb_nonce', 'nonce' );

        $post_id     = isset( $_POST['post_id'] ) ? absint( $_POST['post_id'] ) : 0;
        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
        $blocks_json = isset( $_POST['blocks'] )   ? wp_unslash( $_POST['blocks'] ) : '';
        $position    = isset( $_POST['position'] )  ? sanitize_key( wp_unslash( $_POST['position'] ) ) : '';
        if ( '' !== $position && ! in_array( $position, array( 'top', 'bottom', 'replace', 'none' ), true ) ) {
            $position = '';
        }

        if ( ! $post_id || ! $blocks_json ) {
            wp_send_json_error( array( 'message' => __( 'Invalid post ID or blocks data', 'panorama' ) ) );
        }

        // Product Spots are saved on WooCommerce products only.
        if ( 'product' !== get_post_type( $post_id ) ) {
            wp_send_json_error( array( 'message' => __( 'Invalid post ID or blocks data', 'panorama' ) ), 400 );
        }

        // Capability check: user must be able to edit this specific post.
        if ( ! current_user_can( 'edit_post', $post_id ) ) {
            wp_send_json_error( array( 'message' => __( 'You do not have permission to edit this post.', 'panorama' ) ), 403 );
        }

        $blocks = json_decode( $blocks_json, true );

        if ( JSON_ERROR_NONE !== json_last_error() || ! is_array( $blocks ) ) {
            wp_send_json_error( array( 'message' => __( 'Blocks data is not valid JSON', 'panorama' ) ) );
        }

        $blocks = $this->psb_sanitize_blocks_meta_recursive($blocks);

        $blocks_json = wp_json_encode( $blocks );
        // update_post_meta() unslashes the value, so the JSON is slashed first to keep its escaped quotes.
        $saved       = update_post_meta( $post_id, '_product_spot_blocks', wp_slash( $blocks_json ) );
        $savedPos    = false;

        if ( $position ) {
            $savedPos = update_post_meta( $post_id, '_product_spot_position', $position );
        }

        if ( $saved || $savedPos || get_post_meta( $post_id, '_product_spot_blocks', true ) === $blocks_json ) {
            wp_send_json_success( array(
                'message'    => __( 'Saved successfully!', 'panorama' ),
                'attributes' => $blocks,
                'post_id'    => $post_id,
                'position'   => $position,
            ) );
        } else {
            wp_send_json_error( array( 'message' => __( 'Failed to save', 'panorama' ) ) );
        }
    }
	
	function psb_register_meta_boxes() {
		add_meta_box( 
			'psb-meta-box-id',
			__( 'Product Spot', 'panorama' ),
			[ $this, 'psb_block_editor_display'],
			'product'
		 );
	}
	
	function psb_block_editor_display($post) {
		$saved_blocks = get_post_meta($post->ID, '_product_spot_blocks', true);
		$spotPosition = get_post_meta($post->ID, '_product_spot_position', true);
		wp_nonce_field( 'psb_save_meta_' . $post->ID, 'psb_meta_nonce' );

		?>
		<div 
			id="psb-block-editor-root" 
			data-blocks='<?php echo esc_attr($saved_blocks); ?>'
			spot-position='<?php echo esc_attr( $spotPosition ); ?>' 
		></div>
		<?php
	}

	function psb_admin_enqueue_script( $hook = '' ){
		global $typenow;
		
		if ('product_spot' === $typenow) {
			wp_enqueue_script( 'bppiv-admin-post', BPPIV_PLUGIN_DIR . 'build/admin-post.js', [], BPPIV_VERSION, true );
			wp_enqueue_style( 'bppiv-admin-post', BPPIV_PLUGIN_DIR . 'build/admin-post.css', [], BPPIV_VERSION );
			wp_style_add_data( 'bppiv-admin-post', 'rtl', 'replace' );
		}

		// Only the product edit screens show the Product Spot editor, not the product list, categories or tags.
		else if ( 'product' === $typenow && in_array( $hook, array( 'post.php', 'post-new.php' ), true ) ) {
			// The Product Spot block comes from the shared editor bundle ("bppiv-blocks-editor", registered in
			// inc/Base/Blocks.php). The old per-block handles stay registered as aliases of it.
			if ( ! wp_script_is( 'psb-product-spot-editor-script', 'registered' ) ) {
				wp_register_script( 'psb-product-spot-editor-script', false, [ 'bppiv-blocks-editor' ], BPPIV_VERSION, true );
			}
			if ( ! wp_style_is( 'psb-product-spot-editor-style', 'registered' ) ) {
				wp_register_style( 'psb-product-spot-editor-style', false, [ 'bppiv-blocks-editor' ], BPPIV_VERSION );
			}

			wp_enqueue_script(
				'bppiv-product-spot-dashboard-editor',
				BPPIV_PLUGIN_DIR . 'build/dashboardBlockEditor.js',
				[ 'react', 'react-dom', 'wp-block-library', 'wp-editor','wp-components',
				  'wp-block-editor', 'wp-i18n', 'wp-api', 'wp-util', 'media-upload',
				  'lodash', 'wp-media-utils' ,'wp-data','wp-core-data','wp-api-request',
				  'bppiv-blocks-editor', 'wp-tinymce' ],
				BPPIV_VERSION,
				true
			);

			$product_spot_data = [
				'ajaxUrl' => admin_url('admin-ajax.php'),
				'nonce'   => wp_create_nonce('psb_nonce'),
				'postId'  => get_the_ID(),
				'blocks'  => get_post_meta(get_the_ID(), '_product_spot_blocks', true),
			];
			wp_localize_script('bppiv-product-spot-dashboard-editor', 'bppivProductSpot', $product_spot_data);
			// Old name of the same data, kept for scripts that still read it.
			wp_localize_script('bppiv-product-spot-dashboard-editor', 'psb_ajax', $product_spot_data);

			$product_spot_style_deps = [ 'bppiv-blocks-editor', 'wp-block-library', 'wp-components', 'wp-block-editor', 'wp-edit-blocks', 'wp-format-library' ];
			// Front-end style of the block (generated by WordPress from block.json) so the preview looks like the product page.
			if ( wp_style_is( 'psb-product-spot-style', 'registered' ) ) {
				$product_spot_style_deps[] = 'psb-product-spot-style';
			}
			wp_enqueue_style(
				'bppiv-product-spot-dashboard-editor-style',
				BPPIV_PLUGIN_DIR . 'build/dashboardBlockEditor.css',
				$product_spot_style_deps,
				BPPIV_VERSION
			);
			// Right-to-left sites load the -rtl.css copy.
			wp_style_add_data( 'bppiv-product-spot-dashboard-editor-style', 'rtl', 'replace' );

		}

	}

	function psb_product_spotshortcode($atts){
		$atts    = shortcode_atts( array( 'id' => 0 ), $atts, 'product_spot' );
		$post_id = absint( $atts['id'] );
		$post    = $post_id ? get_post( $post_id ) : null;

		if ( ! $post || 'product_spot' !== $post->post_type ) {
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

	// Renders only the Product Spot block of the post, and escapes the output.
	function displayContent( $post ){
		foreach ( parse_blocks( $post->post_content ) as $block ) {
			if ( 'psb/product-spot' === $block['blockName'] ) {
				return wp_kses_post( render_block( $block ) );
			}
		}
		return '';
	}

	function psb_ManageColumns($defaults){
		unset($defaults['date']);
		$defaults['shortcode'] = 'ShortCode';
		$defaults['date'] = 'Date';
		return $defaults;
	}

	function psb_ManageCustomColumns($column_name, $post_ID){
		if ($column_name == 'shortcode') {
			echo '<div class="bPlAdminShortcode" id="bPlAdminShortcode-' . esc_attr($post_ID) . '">
					<input value="[bppiv_product_spot id=' . esc_attr($post_ID) . ']" readonly>
					<span class="tooltip">' . esc_html__( 'Copy To Clipboard', 'panorama' ) . '</span>
				  </div>';
		}
	}
}

new BPPIV_Product_Spot();

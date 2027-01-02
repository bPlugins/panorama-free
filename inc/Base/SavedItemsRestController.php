<?php
namespace BPPIV\Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * REST routes of Virtual Tours and Product Spots. They need these routes for the block editor, but the posts have no
 * page of their own, so only users who can edit posts may read them there. Shortcodes, blocks and Elementor widgets
 * read the posts in PHP and do not use these routes.
 */
class SavedItemsRestController extends \WP_REST_Posts_Controller {

	public function get_items_permissions_check( $request ) {
		$allowed = $this->can_read_saved_items();
		return true === $allowed ? parent::get_items_permissions_check( $request ) : $allowed;
	}

	public function get_item_permissions_check( $request ) {
		$allowed = $this->can_read_saved_items();
		return true === $allowed ? parent::get_item_permissions_check( $request ) : $allowed;
	}

	private function can_read_saved_items() {
		$post_type = get_post_type_object( $this->post_type );
		if ( $post_type && current_user_can( $post_type->cap->edit_posts ) ) {
			return true;
		}
		return new \WP_Error(
			'rest_cannot_read',
			__( 'Sorry, you are not allowed to read these items.', 'panorama' ),
			array( 'status' => rest_authorization_required_code() )
		);
	}

	/**
	 * Leaves Virtual Tours and Product Spots out of the REST search of everyone else.
	 *
	 * @param array $args WP_Query arguments of the search.
	 * @return array
	 */
	public static function filter_search( $args ) {
		if ( current_user_can( 'edit_posts' ) || empty( $args['post_type'] ) ) {
			return $args;
		}
		$types = array_values( array_diff( (array) $args['post_type'], array( 'virtual_tour', 'product_spot' ) ) );
		if ( $types ) {
			$args['post_type'] = $types;
		} else {
			$args['post__in'] = array( 0 );
		}
		return $args;
	}
}

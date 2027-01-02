<?php
namespace BPPIV\Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Ajax {

	public function register() {
		add_action( 'wp_ajax_bppivSaveUninstallOption', [ $this, 'save_uninstall_option' ] );
		add_action( 'wp_ajax_bppivSaveMapsApiKey', [ $this, 'save_maps_api_key' ] );
	}

	/**
	 * Saves the Google Maps API key of the Street View viewers (Help & Demos → Settings). An empty value removes it.
	 */
	public function save_maps_api_key() {
		$nonce = isset( $_POST['nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['nonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'bppiv_settings_nonce' ) ) {
			wp_send_json_error( array( 'message' => __( 'Invalid security token.', 'panorama' ) ) );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( array( 'message' => __( 'You do not have permission to manage options.', 'panorama' ) ) );
		}

		// Only an empty text removes the saved key; a list or a missing value changes nothing.
		if ( ! isset( $_POST['apiKey'] ) || ! is_string( $_POST['apiKey'] ) ) {
			wp_send_json_error( array( 'message' => __( 'This does not look like a Google API key. It has only letters, digits, "-" and "_".', 'panorama' ) ) );
		}

		$api_key = isset( $_POST['apiKey'] ) ? trim( sanitize_text_field( wp_unslash( $_POST['apiKey'] ) ) ) : '';

		if ( '' === $api_key ) {
			delete_option( 'bppiv_google_maps_api_key' );
			wp_send_json_success( array(
				'apiKey'  => '',
				'message' => __( 'The API key is removed. Street View viewers show a notice until a key is set.', 'panorama' ),
			) );
		}

		if ( ! preg_match( '/^[A-Za-z0-9_-]{10,100}$/', $api_key ) ) {
			wp_send_json_error( array( 'message' => __( 'This does not look like a Google API key. It has only letters, digits, "-" and "_".', 'panorama' ) ) );
		}

		update_option( 'bppiv_google_maps_api_key', $api_key, false );

		wp_send_json_success( array(
			'apiKey'  => $api_key,
			'message' => __( 'API key saved.', 'panorama' ),
		) );
	}

	public function save_uninstall_option() {
		// Check nonce.
		$nonce = isset( $_POST['nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['nonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'bppiv_uninstall_nonce' ) ) {
			wp_send_json_error( array( 'message' => __( 'Invalid security token.', 'panorama' ) ) );
		}

		// Check user capability.
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( array( 'message' => __( 'You do not have permission to manage options.', 'panorama' ) ) );
		}

		// Check enabled post value.
		$enabled = isset( $_POST['enabled'] ) && filter_var( wp_unslash( $_POST['enabled'] ), FILTER_VALIDATE_BOOLEAN );

		// Update option.
		update_option( 'bppiv_delete_data_on_uninstall', $enabled );

		wp_send_json_success( array(
			'enabled' => $enabled,
			'message' => $enabled 
				? __( 'Data will be deleted on uninstall.', 'panorama' ) 
				: __( 'Data will be preserved on uninstall.', 'panorama' )
		) );
	}
}

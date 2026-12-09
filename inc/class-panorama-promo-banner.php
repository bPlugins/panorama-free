<?php

namespace BPPIV\Admin;

if ( ! defined( 'ABSPATH' ) ) { exit; }

if ( ! class_exists( __NAMESPACE__ . '\Panorama_PromoBanner' ) ) {

    class Panorama_PromoBanner {
        const DISMISSED_KEY = 'panorama_promo_banner_dismissed_permanent';

        public function __construct() {
            add_action( 'admin_notices',                          [ $this, 'render' ] );
            add_action( 'admin_enqueue_scripts',                  [ $this, 'enqueue_styles' ] );
            add_action( 'wp_ajax_panorama_dismiss_promo_banner',  [ $this, 'ajax_dismiss' ] );

            // Action links on plugins.php page
            $basename = 'panorama/panorama.php';
            add_filter( 'plugin_action_links_' . $basename,         [ $this, 'add_plugin_action_link' ] );
            add_filter( 'network_admin_plugin_action_links_' . $basename, [ $this, 'add_plugin_action_link' ] );
            add_filter( 'plugin_action_links_panorama-pro/panorama.php', [ $this, 'add_plugin_action_link' ] );
        }

        /* ------------------------------------------------------------------ */
        /*  Screen, Expiration, Dismissal & Pro Helpers                       */
        /* ------------------------------------------------------------------ */

        /**
         * Check if current admin screen belongs to Panorama Viewer, excluding block editor
         */
        private function is_plugin_screen(): bool {
            $screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;

            if ( $screen ) {
                // 1. Exclude Block Editor / Post Editor (Add New / Edit Tour / Panorama)
                if ( 'post' === $screen->base || ( method_exists( $screen, 'is_block_editor' ) && $screen->is_block_editor() ) ) {
                    return false;
                }

                // 2. Match panorama post types
                if ( isset( $screen->post_type ) && in_array( $screen->post_type, [ 'bppiv-image-viewer', 'virtual_tour', 'product_spot' ], true ) ) {
                    return true;
                }

                $id   = $screen->id ?? '';
                $base = $screen->base ?? '';

                if (
                    strpos( $id, 'bppiv' ) !== false ||
                    strpos( $id, 'virtual_tour' ) !== false ||
                    strpos( $id, 'panorama' ) !== false ||
                    strpos( $base, 'bppiv' ) !== false ||
                    strpos( $base, 'virtual_tour' ) !== false ||
                    strpos( $base, 'panorama' ) !== false
                ) {
                    return true;
                }
            }

            // Fallback for direct query parameters (excluding post edit pages)
            global $pagenow;
            if ( in_array( $pagenow, [ 'post.php', 'post-new.php' ], true ) ) {
                return false;
            }

            // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            if ( isset( $_GET['post_type'] ) && in_array( sanitize_key( $_GET['post_type'] ), [ 'bppiv-image-viewer', 'virtual_tour', 'product_spot' ], true ) ) {
                return true;
            }

            // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            if ( isset( $_GET['page'] ) ) {
                // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                $page = sanitize_key( $_GET['page'] );
                if ( strpos( $page, 'bppiv' ) !== false || strpos( $page, 'panorama' ) !== false ) {
                    return true;
                }
            }

            return false;
        }

        /**
         * Check if current user has permanently dismissed the banner
         */
        private function is_dismissed(): bool {
            return (bool) get_user_meta( get_current_user_id(), self::DISMISSED_KEY, true );
        }

        /**
         * Determine if the dashboard banner should be omitted
         */
        private function should_skip(): bool {
            if ( ! $this->is_plugin_screen() ) {
                return true;
            }
            // The sale page itself needs no banner above it
            // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            if ( isset( $_GET['page'] ) && Deal::SLUG === sanitize_key( wp_unslash( $_GET['page'] ) ) ) {
                return true;
            }
            // Hide when the sale has ended or the site is on Pro
            if ( ! Deal::isActive() ) {
                return true;
            }
            if ( $this->is_dismissed() ) {
                return true;
            }
            return false;
        }

        /* ------------------------------------------------------------------ */
        /*  Plugins.php Row Action Link                                       */
        /* ------------------------------------------------------------------ */

        /**
         * Add promotional upgrade link under plugin name in plugins.php
         */
        public function add_plugin_action_link( array $links ): array {
            if ( ! Deal::isActive() ) {
                return $links;
            }

            $links['panorama_bfcm'] = sprintf(
                '<a href="%s">%s</a>',
                esc_url( Deal::url() ),
                sprintf(
                    /* translators: %s: The discount, e.g. "45%" or "up to 60%". */
                    esc_html__( 'Get Pro Now and Save %s in this BFCM!', 'panorama' ),
                    esc_html( Deal::offText() )
                )
            );

            return $links;
        }

        /* ------------------------------------------------------------------ */
        /*  Banner CSS and dismiss script (assets/css, assets/js)             */
        /* ------------------------------------------------------------------ */

        public function enqueue_styles(): void {
            if ( $this->should_skip() ) { return; }
            $base = plugin_dir_url( dirname( __DIR__ ) . '/panorama.php' );
            $ver  = defined( 'BPPIV_VERSION' ) ? BPPIV_VERSION : false;
            wp_enqueue_style( 'bppiv-promo-banner', $base . 'assets/css/promo-banner.css', [], $ver );
            wp_enqueue_script( 'bppiv-promo-banner', $base . 'assets/js/promo-banner.js', [], $ver, true );
            wp_localize_script( 'bppiv-promo-banner', 'bppivPromoBanner', [
                'ajaxUrl' => admin_url( 'admin-ajax.php' ),
                'nonce'   => wp_create_nonce( 'panorama_dismiss_promo' ),
            ] );
        }

        /* ------------------------------------------------------------------ */
        /*  Render Single Banner (Design 5 - Floating Card)                   */
        /* ------------------------------------------------------------------ */

        public function render(): void {
            if ( $this->should_skip() ) { return; }

            $icon_url   = esc_url( plugins_url( 'assets/images/promo-icon.png', dirname( __DIR__ ) . '/panorama.php' ) );
            ?>
            <div id="panorama-promo-banner" class="notice inline">

                <!-- Left Asymmetric Brand Ribbon -->
                <div class="panorama-brand-ribbon">
                    <img src="<?php echo esc_url( $icon_url ); ?>" alt="<?php esc_attr_e( 'Panorama Viewer', 'panorama' ); ?>" />
                    <span class="panorama-ribbon-title"><?php esc_html_e( 'Panorama Viewer', 'panorama' ); ?></span>
                </div>

                <!-- Main Content Zone -->
                <div class="panorama-content-zone">
                    <div class="panorama-text-stack">
                        <div class="panorama-headline">
                            <span>
                                <?php
                                echo esc_html(
                                    sprintf(
                                        /* translators: %s: The discount, e.g. "45%" or "up to 60%". */
                                        __( "Panorama Viewer's Biggest Black Friday Sale is Live – Save %s!", 'panorama' ),
                                        Deal::offText()
                                    )
                                );
                                ?>
                            </span>
                        </div>
                        <p class="panorama-desc">
                            <?php esc_html_e( 'The biggest deal of the year is here! This is your once-a-year opportunity to upgrade to Panorama Viewer Pro at an exclusive price.', 'panorama' ); ?> <br class="panorama-desc-break" /><?php esc_html_e( 'Unlock the floor plan mini-map, cinematic transitions, rich media hotspots, and everything you need for immersive virtual tours!', 'panorama' ); ?>
                        </p>
                        <div class="panorama-feature-chips">
                            <span><strong class="check-icon">✓</strong> <?php esc_html_e( 'Image & Video Hotspots', 'panorama' ); ?></span>
                            <span><strong class="check-icon">✓</strong> <?php esc_html_e( 'Floor Plan Mini-Map', 'panorama' ); ?></span>
                            <span><strong class="check-icon">✓</strong> <?php esc_html_e( 'Cinematic Scene Transitions', 'panorama' ); ?></span>
                            <span><strong class="check-icon">✓</strong> <?php esc_html_e( 'WooCommerce 360° Hotspots', 'panorama' ); ?></span>
                        </div>
                    </div>

                    <!-- CTA Button -->
                    <a href="<?php echo esc_url( Deal::url() ); ?>" class="panorama-btn-cta">
                        <?php esc_html_e( 'Unlock PRO Features →', 'panorama' ); ?>
                    </a>
                </div>

                <!-- Dismiss Button -->
                <button id="panorama-banner-close"
                        class="panorama-banner-dismiss-btn"
                        title="<?php esc_attr_e( 'Dismiss', 'panorama' ); ?>"
                        aria-label="<?php esc_attr_e( 'Dismiss banner', 'panorama' ); ?>">
                    &times;
                </button>

            </div>
            <?php
        }

        /* ------------------------------------------------------------------ */
        /*  AJAX Handler: Permanent Dismissal                                 */
        /* ------------------------------------------------------------------ */

        public function ajax_dismiss(): void {
            check_ajax_referer( 'panorama_dismiss_promo', 'nonce' );
            // The banner is shown only on the plugin's screens, which need edit_posts.
            if ( ! current_user_can( 'edit_posts' ) ) {
                wp_send_json_error( null, 403 );
            }
            update_user_meta( get_current_user_id(), self::DISMISSED_KEY, 1 );
            wp_send_json_success();
        }
    }

    new Panorama_PromoBanner();
}

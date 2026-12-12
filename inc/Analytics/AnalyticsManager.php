<?php

namespace BPPIV\Analytics;

if (!defined('ABSPATH')) {
    exit;
}

class AnalyticsManager {
    public function register() {
        // Initialize Database Tables
        add_action('admin_init', [$this, 'create_db_tables_if_needed']);

        // Register REST API Endpoints
        add_action('rest_api_init', [$this, 'register_rest_routes']);

        // Register Admin Menu
        add_action('admin_menu', [$this, 'register_analytics_admin_menu']);

        // Daily cleanup of old raw logs
        add_action('bppiv_analytics_cleanup', [$this, 'purge_old_logs']);
        if (!wp_next_scheduled('bppiv_analytics_cleanup')) {
            wp_schedule_event(time() + HOUR_IN_SECONDS, 'daily', 'bppiv_analytics_cleanup');
        }
    }

    public function create_db_tables_if_needed() {
        global $wpdb;
        $version_option = 'bppiv_analytics_db_version';
        $current_version = get_option($version_option);

        if ($current_version === '1.0.0') {
            return;
        }

        require_once ABSPATH . 'wp-admin/includes/upgrade.php';
        $charset_collate = $wpdb->get_charset_collate();

        // 1. Raw Event Logs Table
        $logs_table = $wpdb->prefix . 'bppiv_analytics_logs';
        $sql_logs = "CREATE TABLE {$logs_table} (
            id BIGINT(20) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            product_id BIGINT(20) UNSIGNED DEFAULT 0,
            tour_id VARCHAR(100) DEFAULT '',
            event_type VARCHAR(30) NOT NULL,
            hotspot_id VARCHAR(100) DEFAULT '',
            hotspot_label VARCHAR(255) DEFAULT '',
            dwell_time INT(11) DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            KEY product_id (product_id),
            KEY event_type (event_type),
            KEY created_at (created_at)
        ) {$charset_collate};";
        dbDelta($sql_logs);

        update_option($version_option, '1.0.0');
    }

    public function register_rest_routes() {
        // Visitors send these counts and pages are often fully cached, so no nonce can be required. Instead a
        // count is accepted only for a published, publicly viewable post (see can_track()); the handler accepts
        // only the three known events, ignores bots and is rate limited.
        register_rest_route('bppiv/v1', '/track-analytics', [
            'methods'             => 'POST',
            'callback'            => [$this, 'handle_track_analytics'],
            'permission_callback' => [$this, 'can_track'],
            'args'                => [
                'post_id' => [
                    'type'              => 'integer',
                    'sanitize_callback' => 'absint',
                    'default'           => 0,
                ],
            ],
        ]);
    }

    /**
     * A count is accepted only when it comes from a published post that anyone can view: the post ID the page
     * sends, or else the page the request came from (for pages cached before this check existed).
     *
     * @param \WP_REST_Request $request Request.
     * @return bool
     */
    public function can_track(\WP_REST_Request $request) {
        $post_id = absint($request->get_param('post_id'));

        if (!$post_id) {
            $referer = wp_get_referer();
            $post_id = $referer ? url_to_postid($referer) : 0;
        }

        if (!$post_id) {
            return false;
        }

        $post = get_post($post_id);

        return $post && 'publish' === $post->post_status && '' === $post->post_password && is_post_publicly_viewable($post);
    }

    public function handle_track_analytics(\WP_REST_Request $request) {
        global $wpdb;

        // Only what the free dashboard shows is saved: the event, the hotspot label of a click and the
        // seconds of a view. No product, tour or visitor data is stored.
        $event_type = sanitize_key($request->get_param('event_type'));
        $hotspot_label = 'hotspot_click' === $event_type ? mb_substr(sanitize_text_field($request->get_param('hotspot_label')), 0, 255) : '';
        $dwell_time = 'dwell_time' === $event_type ? max(0, min(86400, intval($request->get_param('dwell_time')))) : 0;

        // 1. Whitelist Valid Event Types
        $valid_events = ['impression', 'hotspot_click', 'dwell_time'];
        if (!in_array($event_type, $valid_events, true)) {
            return new \WP_REST_Response(['success' => false, 'message' => 'Invalid event type'], 400);
        }

        if ('dwell_time' === $event_type && $dwell_time < 1) {
            return new \WP_REST_Response(['success' => false, 'message' => 'Invalid dwell time'], 400);
        }

        $agent = isset($_SERVER['HTTP_USER_AGENT']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_USER_AGENT'])) : '';
        if ('' === $agent || preg_match('/bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|python-requests|curl\/|wget|httpclient|scrapy|phantomjs/i', $agent)) {
            // Bots and scripts are not counted.
            return new \WP_REST_Response(['success' => true], 200);
        }

        if ($this->is_rate_limited()) {
            return new \WP_REST_Response(['success' => false, 'message' => 'Too many requests'], 429);
        }

        // 2. Insert the event
        $table_name = $wpdb->prefix . 'bppiv_analytics_logs';
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
        $inserted = $wpdb->insert(
            $table_name,
            [
                'event_type'    => $event_type,
                'hotspot_label' => $hotspot_label,
                'dwell_time'    => $dwell_time,
                'created_at'    => current_time('mysql'),
            ],
            ['%s', '%s', '%d', '%s']
        );

        if ($inserted) {
            return new \WP_REST_Response(['success' => true], 200);
        }

        return new \WP_REST_Response(['success' => false], 500);
    }

    public function register_analytics_admin_menu() {
        $page_hook = add_submenu_page(
            'edit.php?post_type=bppiv-image-viewer',
            esc_html__('Interaction Analytics', 'panorama'),
            esc_html__('Analytics', 'panorama'),
            'manage_options',
            'bppiv-analytics',
            [$this, 'render_analytics_admin_page']
        );
        add_action('admin_print_styles-' . $page_hook, [$this, 'enqueue_analytics_assets']);
    }

    public function enqueue_analytics_assets() {
        wp_enqueue_style('bppiv-analytics-css', BPPIV_PLUGIN_DIR . 'inc/Analytics/assets/css/analytics.css', [], BPPIV_VERSION);
    }

    public function render_analytics_admin_page() {
        $template_file = BPPIV_PATH . 'inc/Analytics/templates/analytics-page.php';
        if (file_exists($template_file)) {
            require_once $template_file;
        } else {
            echo '<div class="wrap"><h2>' . esc_html__('Analytics Template Not Found', 'panorama') . '</h2></div>';
        }
    }

    /**
     * Limits tracking requests per visitor IP address so the public endpoint can't be flooded. A real visitor
     * sends a few events per page, far below this. The IP address is not stored: only a keyed hash of it is
     * used as the name of two counters, one for 10 minutes and one for the day.
     */
    protected function is_rate_limited() {
        $limit = (int) apply_filters('bppiv_analytics_rate_limit', 300);
        if ($limit <= 0) {
            return false;
        }

        // Keyed by IP only, so changing the browser name does not reset the count. The IP is only hashed here.
        $ip = isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : '';
        $window = (int) floor(time() / (10 * MINUTE_IN_SECONDS));
        $key = 'bppiv_rl_' . wp_hash($ip . '|' . $window);
        $day_key = 'bppiv_rl_d_' . wp_hash($ip . '|' . gmdate('Y-m-d'));
        $day_limit = (int) apply_filters('bppiv_analytics_daily_limit', 2000);

        $count = (int) get_transient($key);
        $day_count = (int) get_transient($day_key);
        if ($count >= $limit || ($day_limit > 0 && $day_count >= $day_limit)) {
            return true;
        }

        set_transient($key, $count + 1, 10 * MINUTE_IN_SECONDS);
        set_transient($day_key, $day_count + 1, DAY_IN_SECONDS);
        return false;
    }

    /**
     * Logs are kept for 90 days, as in earlier versions (the bppiv_analytics_log_retention_days filter changes it).
     */
    public function purge_old_logs() {
        global $wpdb;
        $logs_table = $wpdb->prefix . 'bppiv_analytics_logs';
        $days = max(1, (int) apply_filters('bppiv_analytics_log_retention_days', 90));
        // Logs use the site's time zone (current_time('mysql')), so the cutoff does too.
        $cutoff = gmdate('Y-m-d H:i:s', strtotime(current_time('mysql')) - $days * DAY_IN_SECONDS);

        // Small batches so a large table is never locked for long.
        // phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
        for ($i = 0; $i < 20; $i++) {
            $deleted = $wpdb->query($wpdb->prepare("DELETE FROM {$logs_table} WHERE created_at < %s LIMIT 5000", $cutoff));
            if (!$deleted) {
                break;
            }
        }
        // phpcs:enable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
    }
}

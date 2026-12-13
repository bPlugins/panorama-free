<?php
if (!defined('ABSPATH')) {
    exit;
}

global $wpdb;
$bppiv_upgrade_url = admin_url('edit.php?post_type=bppiv-image-viewer&page=bppiv-support#/pricing');
$bppiv_logs_table = $wpdb->prefix . 'bppiv_analytics_logs';

// Date ranges: today and the last 7, 30 or 90 days (90 days is how long logs are kept).
$bppiv_retention_days = max(1, (int) apply_filters('bppiv_analytics_log_retention_days', 90));
$bppiv_ranges = array(
    'today'  => array('days' => 0, 'label' => __('Today', 'panorama')),
    '7days'  => array('days' => 7, 'label' => __('7 Days', 'panorama')),
    '30days' => array('days' => 30, 'label' => __('30 Days', 'panorama')),
    '90days' => array('days' => 90, 'label' => __('90 Days', 'panorama')),
);
// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a read-only view filter, checked against the list above.
$bppiv_range = isset($_GET['range']) ? sanitize_key(wp_unslash($_GET['range'])) : '7days';
if (!isset($bppiv_ranges[$bppiv_range])) {
    $bppiv_range = '7days';
}

// Logs are saved in the site's time zone (current_time('mysql')), so the cutoff uses it too.
if ('today' === $bppiv_range) {
    $bppiv_cutoff = current_time('Y-m-d') . ' 00:00:00';
} else {
    $bppiv_days = min($bppiv_ranges[$bppiv_range]['days'], max(7, $bppiv_retention_days));
    $bppiv_cutoff = wp_date('Y-m-d H:i:s', time() - $bppiv_days * DAY_IN_SECONDS);
}

$bppiv_where_clause = "WHERE 1=1" . $wpdb->prepare(" AND created_at >= %s", $bppiv_cutoff);

// Fetch KPI Summaries
// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter
$bppiv_total_views = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$bppiv_logs_table} {$bppiv_where_clause} AND event_type = 'impression'");
$bppiv_total_clicks = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$bppiv_logs_table} {$bppiv_where_clause} AND event_type = 'hotspot_click'");
$bppiv_avg_dwell = (float) $wpdb->get_var("SELECT AVG(dwell_time) FROM {$bppiv_logs_table} {$bppiv_where_clause} AND event_type = 'dwell_time' AND dwell_time > 0");
$bppiv_unique_hotspots = (int) $wpdb->get_var("SELECT COUNT(DISTINCT hotspot_label) FROM {$bppiv_logs_table} {$bppiv_where_clause} AND event_type = 'hotspot_click' AND hotspot_label != ''");
// phpcs:enable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter

$bppiv_avg_clicks_per_view = $bppiv_total_views > 0 ? round($bppiv_total_clicks / $bppiv_total_views, 1) : ($bppiv_total_clicks > 0 ? $bppiv_total_clicks : 0);

?>

<div class="wrap bppiv-analytics-wrap">
    
    <!-- Top Header Banner -->
    <div class="bppiv-header-banner">
        <div>
            <h1><?php esc_html_e('360° Interaction Analytics Dashboard', 'panorama'); ?></h1>
            <p>
                <?php esc_html_e('Monitor customer engagement, hotspot interactions, and 360° tour view durations.', 'panorama'); ?>
            </p>
        </div>
        <!-- Date Range Tab Bar Navigation -->
        <div class="bppiv-date-tabs-container">
            <div class="bppiv-date-tabs-wrapper">
                <span class="bppiv-date-tabs-label"><?php esc_html_e('Date Range:', 'panorama'); ?></span>
                <div class="bppiv-date-tabs">
                
                <?php foreach ($bppiv_ranges as $bppiv_range_key => $bppiv_range_item) : ?>
                <a href="<?php echo esc_url(add_query_arg('range', $bppiv_range_key)); ?>" class="bppiv-tab-btn <?php echo $bppiv_range === $bppiv_range_key ? 'bppiv-tab-active' : ''; ?>">
                    <?php echo esc_html($bppiv_range_item['label']); ?>
                </a>
                <?php endforeach; ?>

            </div>
            </div>

        </div>
    </div>

    <!-- 4 KPI Summary Cards -->
    <div class="bppiv-kpi-grid">
        
        <!-- Impressions -->
        <div class="bppiv-kpi-card">
            <div class="bppiv-kpi-accent" style="background: #146ef5;"></div>
            <div class="bppiv-kpi-label"><?php esc_html_e('360° VIEWER IMPRESSIONS', 'panorama'); ?></div>
            <div class="bppiv-kpi-value"><?php echo esc_html(number_format_i18n($bppiv_total_views)); ?></div>
            <div class="bppiv-kpi-meta" style="color: #146ef5;">
                <span>👁️</span> <span><?php esc_html_e('Total 360 viewer loads', 'panorama'); ?></span>
            </div>
        </div>

        <!-- Hotspot Interactions -->
        <div class="bppiv-kpi-card">
            <div class="bppiv-kpi-accent" style="background: #8b5cf6;"></div>
            <div class="bppiv-kpi-label"><?php esc_html_e('HOTSPOT INTERACTIONS', 'panorama'); ?></div>
            <div class="bppiv-kpi-value"><?php echo esc_html(number_format_i18n($bppiv_total_clicks)); ?></div>
            <div class="bppiv-kpi-meta" style="color: #8b5cf6;">
                <span>🎯</span> <span><?php
                    /* translators: %s: average hotspot clicks per view. */
                    echo esc_html(sprintf(__('%s Avg Clicks / View', 'panorama'), number_format_i18n($bppiv_avg_clicks_per_view, 1)));
                ?></span>
            </div>
        </div>

        <!-- Unique Hotspots Clicked -->
        <div class="bppiv-kpi-card">
            <div class="bppiv-kpi-accent" style="background: #10b981;"></div>
            <div class="bppiv-kpi-label"><?php esc_html_e('UNIQUE HOTSPOTS CLICKED', 'panorama'); ?></div>
            <div class="bppiv-kpi-value"><?php echo esc_html(number_format_i18n($bppiv_unique_hotspots)); ?></div>
            <div class="bppiv-kpi-meta" style="color: #10b981;">
                <span>⚡</span> <span><?php esc_html_e('Distinct hotspots engaged', 'panorama'); ?></span>
            </div>
        </div>

        <!-- Avg Dwell Time -->
        <div class="bppiv-kpi-card">
            <div class="bppiv-kpi-accent" style="background: #f59e0b;"></div>
            <div class="bppiv-kpi-label"><?php esc_html_e('AVG. ENGAGEMENT TIME', 'panorama'); ?></div>
            <div class="bppiv-kpi-value"><?php echo esc_html(number_format_i18n($bppiv_avg_dwell, 1)); ?>s</div>
            <div class="bppiv-kpi-meta" style="color: #f59e0b;">
                <span>⏱️</span> <span><?php esc_html_e('Active 360 view duration', 'panorama'); ?></span>
            </div>
        </div>
    </div>

    <p class="bppiv-pro-note">
        <?php esc_html_e('The engagement trend chart, top clicked hotspots, content performance table, live activity stream, WooCommerce cart metrics and CSV export are available in Panorama Pro.', 'panorama'); ?>
        <a href="<?php echo esc_url($bppiv_upgrade_url); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e('Learn more', 'panorama'); ?></a>
    </p>
</div>

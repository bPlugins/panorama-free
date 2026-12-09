<?php
if (!defined('ABSPATH')) {
    exit;
}

global $wpdb;
$bppiv_upgrade_url = admin_url('edit.php?post_type=bppiv-image-viewer&page=bppiv-support#/pricing');
$bppiv_logs_table = $wpdb->prefix . 'bppiv_analytics_logs';

// The free dashboard shows Today and the last 7 days.
// phpcs:ignore WordPress.Security.NonceVerification.Recommended
$bppiv_range = (isset($_GET['range']) && 'today' === sanitize_key($_GET['range'])) ? 'today' : '7days';

// Logs are saved in the site's time zone (current_time('mysql')), so "today" is the site's day.
$bppiv_today = current_time('Y-m-d');

$bppiv_where_clause = "WHERE 1=1";

if ($bppiv_range === 'today') {
    $bppiv_where_clause .= $wpdb->prepare(" AND created_at >= %s", $bppiv_today . ' 00:00:00');
} elseif ($bppiv_range === '7days') {
    $bppiv_date_limit = gmdate('Y-m-d H:i:s', strtotime('-7 days'));
    $bppiv_where_clause .= $wpdb->prepare(" AND created_at >= %s", $bppiv_date_limit);
}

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
                
                <!-- Today Tab -->
                <a href="<?php echo esc_url(add_query_arg('range', 'today')); ?>" class="bppiv-tab-btn <?php echo $bppiv_range === 'today' ? 'bppiv-tab-active' : ''; ?>">
                    <?php esc_html_e('Today', 'panorama'); ?>
                </a>

                <!-- 7 Days Tab -->
                <a href="<?php echo esc_url(add_query_arg('range', '7days')); ?>" class="bppiv-tab-btn <?php echo $bppiv_range === '7days' ? 'bppiv-tab-active' : ''; ?>">
                    <?php esc_html_e('7 Days', 'panorama'); ?>
                </a>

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
        <?php esc_html_e('The engagement trend chart, top clicked hotspots, content performance table, live activity stream, longer date ranges, WooCommerce cart metrics and CSV export are available in Panorama Pro.', 'panorama'); ?>
        <a href="<?php echo esc_url($bppiv_upgrade_url); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e('Learn more', 'panorama'); ?></a>
    </p>
</div>

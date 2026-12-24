<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
add_action('wp_enqueue_scripts', function(){
    global $wp_scripts, $wp_styles;

    $wp_scripts->queue = [];
    $wp_styles->queue  = [];

}, 999);

// The embed page's own style and height script (added after the queue above is emptied).
add_action('wp_enqueue_scripts', function(){
    wp_register_style( 'bppiv-embed', false, [], BPPIV_VERSION );
    wp_enqueue_style( 'bppiv-embed' );
    wp_add_inline_style( 'bppiv-embed', '#wpadminbar{display:none;}body{margin:0;padding:0;}' );

    wp_register_script( 'bppiv-embed', false, [], BPPIV_VERSION, true );
    wp_enqueue_script( 'bppiv-embed' );
    wp_add_inline_script(
        'bppiv-embed',
        'function bppivSendHeight(){window.parent.postMessage({iframeHeight:document.body.scrollHeight,panoramaId:' . wp_json_encode( 'panorama_' . absint( get_the_ID() ) ) . '},"*");}window.addEventListener("load",bppivSendHeight);window.addEventListener("resize",bppivSendHeight);'
    );
}, 1000);
?>

<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo( 'charset' ); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex">
    <?php if ( ! current_theme_supports( 'title-tag' ) ) : ?>
    <title><?php echo esc_html( wp_get_document_title() ); ?></title>
    <?php endif; ?>
   <?php wp_head(); ?>
</head>
<body>

    <?php 
        $bppiv_post_type = get_post_type();
        if ($bppiv_post_type === 'virtual_tour') {
            echo wp_kses_post( do_shortcode('[bppiv_virtual_tour id="' . absint( get_the_ID() ) . '"]') );
        }
        elseif ($bppiv_post_type === 'product_spot') {
            echo wp_kses_post( do_shortcode('[bppiv_product_spot id="' . absint( get_the_ID() ) . '"]') );
        }
        else {
            echo wp_kses_post( do_shortcode('[panorama id="' . absint( get_the_ID() ) . '"]') ); 
        }
    ?>

    <?php wp_footer(); ?>
</body>
</html>
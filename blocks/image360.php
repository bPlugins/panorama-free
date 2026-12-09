<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$bppiv_block = call_user_func( function() use ( $get_value, $bppiv_meta, $bppiv_width, $bppiv_height ) {
    return [
        "blockName" => "panorama/image-360",
        "attrs" => [
            "imageUrl" => $bppiv_meta['image_src_360'] ?? '',
              "panoramaFormat" => $bppiv_meta['panorama_format_360'] ?? 'equirectangular',
              "haov" => (float) ($bppiv_meta['haov_360'] ?? 360),
              "vaov" => (float) ($bppiv_meta['vaov_360'] ?? 180),
              "vOffset" => (float) ($bppiv_meta['voffset_360'] ?? 0),
            "cubeMap" => [
                "front" => $bppiv_meta['cubemap_front_360'] ?? '',
                "right" => $bppiv_meta['cubemap_right_360'] ?? '',
                "back" => $bppiv_meta['cubemap_back_360'] ?? '',
                "left" => $bppiv_meta['cubemap_left_360'] ?? '',
                "up" => $bppiv_meta['cubemap_up_360'] ?? '',
                "down" => $bppiv_meta['cubemap_down_360'] ?? '',
            ],
            // Pro settings are not read from the saved meta: the free plugin always uses their default values.
            "previewImgUrl" => '',
            "loadButtonText" => 'Click to Load Panorama',
            "options" => [
                "isRotate" => $get_value('bppiv_auto_rotate', true, true),
                "autoRotateSpeed" => $bppiv_meta['bppiv_speed'] ?? 1,
                "autoRotateInactivityDelay" => 3000,
                "hideDefaultCtrl" => $get_value('control_show_hide', true),
                "initialView" => $get_value('initial_view', true),
                "initialViewPosition" => [
                    "pitch" => (float)$get_value('initial_view_property', false, 0, 'top'),
                    "yaw" => (float)$get_value('initial_view_property', false, 0, 'right'),
                    "hfov" => (float)$get_value('initial_view_property', false, 0, 'bottom')
                ],
                "autoLoad" => true,
                "draggable" => true,
                "compass" => false,
                "orientation" => $get_value('orientation_360', true),
                "titleAuthor" => false,
                "title" => '',
                "author" => '',
                "mouseZoom" => true,
                "disableKeyboardCtrl" => false,
                "doubleClickZoom" => true,
                "isByline" => true,
            ],
            "customControl" => false,
            "layout" => [
                "alignSl" => [
                    "desktop" =>$bppiv_meta['bppiv_alignment'] ?? "center",
                    "tablet" => $bppiv_meta['bppiv_alignment'] ?? "center",
                    "mobile" => $bppiv_meta['bppiv_alignment'] ?? "center"
                ],
                "width" => [
                    "desktop" => $bppiv_width,
                    "tablet" => $bppiv_width,
                    "mobile" => $bppiv_width
                ],
                "height" => [
                    "desktop" => $bppiv_height,
                    "tablet" => $bppiv_height,
                    "mobile" => $bppiv_height
                ]
            ]
        ],
        "innerBlocks" => [],
        "innerHTML" => "",
        "innerContent" => []
    ];
} );
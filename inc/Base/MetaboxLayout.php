<?php
namespace BPPIV\Base;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Layout of the "Panorama Settings" boxes of panoramas and WooCommerce products (only how
 * the fields are shown; field ids and saved data never change):
 * - settings defined as one long list are grouped into tabs (Configuration, Rotation &
 *   Controls, Dimensions, Styles), like the free version;
 * - a short line under each field says what the field does;
 * - the image / video upload fields get a "try our demo" row.
 */
class MetaboxLayout {

    const PREFIX = '_bppivimages_';

    const PRODUCT_PREFIX = '_bppiv_product_';

    /**
     * Cleans the settings of both boxes by field type when they are saved. Runs on the "csf_{box}_save" filters. The
     * saved format does not change; a value of the wrong kind becomes empty. Fields that are not listed here (for
     * example fields of Panorama Pro) are returned as they came.
     *
     * @param mixed $data Settings that are about to be saved.
     * @return mixed
     */
    public static function sanitize_settings( $data ) {
        if ( ! is_array( $data ) ) {
            return $data;
        }

        $types = array(
            'url'    => array( 'bppiv_image_src', 'image_src', 'image_src_360', 'cubemap_front_360', 'cubemap_right_360', 'cubemap_back_360', 'cubemap_left_360', 'cubemap_up_360', 'cubemap_down_360' ),
            'number' => array( 'haov_360', 'vaov_360', 'voffset_360', 'bppiv_speed', 'video_default_volume' ),
            'switch' => array( 'bppiv_auto_rotate', 'control_show_hide', 'orientation_360', 'initial_view', 'bppiv_auto_play', 'bppiv_video_mute', 'bppiv_video_loop', 'control_show_hide_video', 'video_volume_control', 'initial_view_video', 'bppiv_video_autoplay', 'video_play_pause_ctrl', 'video_progress_ctrl', 'video_volume_ctrl', 'autoRotate' ),
            'choice' => array( 'bppiv_type', 'panorama_format_360', 'bppiv_alignment', 'viewer_position' ),
            'text'   => array( 'bppiv_pano_id' ),
            'size'   => array( 'initial_view_property', 'initial_view_image_property', 'initial_view_video_property', 'bppiv_image_width', 'bppiv_image_height' ),
            'media'  => array( 'bppiv_video_src' ),
        );

        foreach ( $types as $type => $ids ) {
            foreach ( $ids as $id ) {
                if ( isset( $data[ $id ] ) ) {
                    $data[ $id ] = self::sanitize_setting( $type, $data[ $id ] );
                }
            }
        }

        return $data;
    }

    /**
     * @param string $type  One of the types in sanitize_settings().
     * @param mixed  $value Value from the form.
     * @return mixed
     */
    private static function sanitize_setting( $type, $value ) {
        if ( 'size' === $type || 'media' === $type ) {
            if ( ! is_array( $value ) ) {
                return array();
            }
            foreach ( $value as $key => $part ) {
                if ( ! is_scalar( $part ) ) {
                    $value[ $key ] = '';
                } elseif ( 'media' === $type && in_array( $key, array( 'url', 'thumbnail' ), true ) ) {
                    $value[ $key ] = esc_url_raw( $part );
                } elseif ( 'size' === $type && 'unit' !== $key ) {
                    $value[ $key ] = is_numeric( $part ) ? $part : '';
                } else {
                    $value[ $key ] = sanitize_text_field( $part );
                }
            }
            return $value;
        }

        if ( ! is_scalar( $value ) ) {
            return '';
        }

        switch ( $type ) {
            case 'url':
                return esc_url_raw( $value );
            case 'number':
                return is_numeric( $value ) ? $value : '';
            case 'switch':
                // Off is saved as "0" or as an empty text, and both are kept.
                return '0' === (string) $value ? '0' : ( $value ? '1' : '' );
            case 'choice':
                return sanitize_key( $value );
            default:
                return sanitize_text_field( $value );
        }
    }

    /**
     * Field id => tab. Fields not listed stay in Configuration.
     */
    private static function tab_map() {
        $tabs = array(
            'controls'   => array(
                'bppiv_auto_rotate', 'bppiv_speed', 'control_show_hide', 'initial_view', 'initial_view_property',
                'initial_view_image_property', 'initial_view_video', 'initial_view_video_property', 'orientation_360',
                'bppiv_auto_play', 'bppiv_video_mute', 'bppiv_video_autoplay', 'bppiv_video_loop',
                'control_show_hide_video', 'video_volume_control', 'video_default_volume', 'video_play_pause_ctrl',
                'video_progress_ctrl', 'video_volume_ctrl',
            ),
            'dimensions' => array(
                'bppiv_image_width', 'bppiv_image_height', 'bppiv_alignment',
            ),
        );

        $map = array();
        foreach ( $tabs as $tab => $ids ) {
            foreach ( $ids as $id ) {
                $map[ $id ] = $tab;
            }
        }
        return $map;
    }

    /**
     * Field id => what the field does, shown under the field.
     */
    private static function help_texts() {
        return array(
            'bppiv_type'                     => __( 'What to show: a 3D image, a 360° image or video or a Google Street View.', 'panorama' ),
            'bppiv_image_src'                => __( 'The image to show. Upload one or choose it from the Media Library.', 'panorama' ),
            'panorama_format_360'            => __( 'Equirectangular for a normal 360° photo, Cubemap for 6 cube face images, Cylindrical for a phone panorama.', 'panorama' ),
            'haov_360'                       => __( 'How many degrees the image covers left to right. A full 360° photo is 360.', 'panorama' ),
            'vaov_360'                       => __( 'How many degrees the image covers top to bottom. A full 360° photo is 180.', 'panorama' ),
            'voffset_360'                    => __( 'Moves a partial panorama up or down, in degrees. Usually 0.', 'panorama' ),
            'image_src_360'                  => __( 'The 360° (equirectangular) photo to show. Upload it or paste an image link.', 'panorama' ),
            'cubemap_front_360'              => __( 'The cube face that looks forward.', 'panorama' ),
            'cubemap_right_360'              => __( 'The cube face on the right.', 'panorama' ),
            'cubemap_back_360'               => __( 'The cube face behind the viewer.', 'panorama' ),
            'cubemap_left_360'               => __( 'The cube face on the left.', 'panorama' ),
            'cubemap_up_360'                 => __( 'The cube face above the viewer (sky or ceiling).', 'panorama' ),
            'cubemap_down_360'               => __( 'The cube face below the viewer (floor or ground).', 'panorama' ),
            'bppiv_video_src'                => __( 'The 360° video to play. Upload one or choose it from the Media Library.', 'panorama' ),
            'bppiv_pano_id'                  => __( 'The ID of the Google Street View panorama to show.', 'panorama' ),
            'bppiv_image_width'              => __( 'Width of the viewer, e.g. 100% or 800px.', 'panorama' ),
            'bppiv_image_height'             => __( 'Height of the viewer.', 'panorama' ),
            'bppiv_alignment'                => __( 'Places the viewer on the left, center or right of the page.', 'panorama' ),
            'bppiv_auto_rotate'              => __( 'The view turns by itself after the page loads.', 'panorama' ),
            'bppiv_speed'                    => __( 'How fast the view turns. A negative value turns the other way.', 'panorama' ),
            'control_show_hide'              => __( 'Hides the built-in zoom and fullscreen buttons.', 'panorama' ),
            'initial_view'                   => __( 'Choose the angle and zoom the panorama opens with.', 'panorama' ),
            'initial_view_property'          => __( 'Opening angle and zoom: Pitch = up/down, Yaw = left/right, HFOV = zoom (smaller is closer).', 'panorama' ),
            'initial_view_image_property'    => __( 'Opening position: X = left/right, Y = up/down, Z = zoom.', 'panorama' ),
            'initial_view_video'             => __( 'Choose the angle and zoom the video opens with.', 'panorama' ),
            'initial_view_video_property'    => __( 'Opening position: X = left/right, Y = up/down, Z = zoom.', 'panorama' ),
            'orientation_360'                => __( 'Phone and tablet visitors can look around by tilting their device.', 'panorama' ),
            'bppiv_auto_play'                => __( 'The video starts playing by itself. Browsers allow this only when the video is muted.', 'panorama' ),
            'bppiv_video_mute'               => __( 'The video starts without sound. Needed for Auto Play.', 'panorama' ),
            'bppiv_video_autoplay'           => __( 'The video starts playing by itself. Browsers allow this only when the video is muted.', 'panorama' ),
            'bppiv_video_loop'               => __( 'The video starts again when it ends.', 'panorama' ),
            'control_show_hide_video'        => __( 'Shows the video control bar.', 'panorama' ),
            'video_volume_control'           => __( 'Shows a volume button and slider, so visitors can turn the sound up or down.', 'panorama' ),
            'video_default_volume'           => __( 'The volume the video starts at. Visitors can change it with the volume control.', 'panorama' ),
            'video_play_pause_ctrl'          => __( 'Shows the play/pause button.', 'panorama' ),
            'video_progress_ctrl'            => __( 'Shows the bar to jump to any part of the video.', 'panorama' ),
            'video_volume_ctrl'              => __( 'Shows the volume button.', 'panorama' ),
        );
    }

    /**
     * WooCommerce product box: field id => tab. Fields not listed stay in Configuration.
     */
    private static function product_tab_map() {
        $tabs = array(
            'controls' => array(
                'autoRotate', 'speed', 'showControls', 'initialView',
                'video_autoplay', 'video_mute', 'video_loop', 'video_show_controls',
            ),
            'details'  => array( 'title', 'author' ),
        );

        $map = array();
        foreach ( $tabs as $tab => $ids ) {
            foreach ( $ids as $id ) {
                $map[ $id ] = $tab;
            }
        }
        return $map;
    }

    /**
     * WooCommerce product box: field id => what the field does.
     */
    private static function product_help_texts() {
        $panorama = self::help_texts();
        return array(
            'type'                => __( 'Show a 360° image or a video on the product page.', 'panorama' ),
            'panorama_format_360' => $panorama['panorama_format_360'],
            'image_src'           => __( 'The 360° (equirectangular) photo of the product. Upload it or paste an image link.', 'panorama' ),
            'cubemap_front_360'   => $panorama['cubemap_front_360'],
            'cubemap_right_360'   => $panorama['cubemap_right_360'],
            'cubemap_back_360'    => $panorama['cubemap_back_360'],
            'cubemap_left_360'    => $panorama['cubemap_left_360'],
            'cubemap_up_360'      => $panorama['cubemap_up_360'],
            'cubemap_down_360'    => $panorama['cubemap_down_360'],
            'haov_360'            => $panorama['haov_360'],
            'vaov_360'            => $panorama['vaov_360'],
            'voffset_360'         => $panorama['voffset_360'],
            'video_src'           => __( 'The video of the product. Upload one or choose it from the Media Library.', 'panorama' ),
            'video360'            => __( 'Turn on for a 360° video, so visitors can drag to look around.', 'panorama' ),
            'viewer_position'     => __( 'Where the viewer shows on the product page: above or below the product images, instead of the main image, or in a "360° View" tab. "None" does not show the viewer on the product page.', 'panorama' ),
            'autoRotate'          => $panorama['bppiv_auto_rotate'],
            'speed'               => $panorama['bppiv_speed'],
            'showControls'        => __( 'Shows the zoom and fullscreen buttons on the viewer.', 'panorama' ),
            'initialView'         => $panorama['initial_view_property'],
            'video_autoplay'      => $panorama['bppiv_auto_play'],
            'video_mute'          => $panorama['bppiv_video_mute'],
            'video_loop'          => $panorama['bppiv_video_loop'],
            'video_show_controls' => __( 'Shows the play, progress and volume controls on the video.', 'panorama' ),
            'title'               => __( 'A title shown in the top-left corner of the viewer.', 'panorama' ),
            'author'              => __( 'A credit name shown under the title.', 'panorama' ),
        );
    }

    public function register() {
        add_filter( 'csf__bppivimages__save', array( __CLASS__, 'sanitize_settings' ) );
        add_filter( 'csf__bppiv_product__save', array( __CLASS__, 'sanitize_settings' ) );
        add_filter( 'csf_' . self::PREFIX . '_args', array( $this, 'args' ), 20 );
        add_filter( 'csf_' . self::PREFIX . '_sections', array( $this, 'sections' ), 20 );
        add_filter( 'csf_' . self::PRODUCT_PREFIX . '_args', array( $this, 'args' ), 20 );
        add_filter( 'csf_' . self::PRODUCT_PREFIX . '_sections', array( $this, 'product_sections' ), 20 );
    }

    /**
     * Same light look in every version (the tabs are unreadable on the dark theme).
     *
     * @param array $args Metabox args.
     * @return array
     */
    public function args( $args ) {
        if ( is_array( $args ) ) {
            $args['theme'] = 'light';
        }
        return $args;
    }

    public function sections( $sections ) {
        $titles = array(
            'configuration' => array( __( 'Configuration', 'panorama' ), 'fas fa-cog' ),
            'controls'      => array( __( 'Rotation & Controls', 'panorama' ), 'fas fa-sliders-h' ),
            'dimensions'    => array( __( 'Dimensions', 'panorama' ), 'fas fa-expand' ),
            'styles'        => array( __( 'Styles', 'panorama' ), 'fas fa-paint-brush' ),
        );
        return $this->layout( $sections, self::tab_map(), $titles, self::help_texts() );
    }

    public function product_sections( $sections ) {
        $titles = array(
            'configuration' => array( __( 'Configuration', 'panorama' ), 'fas fa-cog' ),
            'controls'      => array( __( 'Rotation & Controls', 'panorama' ), 'fas fa-sliders-h' ),
            'details'       => array( __( 'Title & Author', 'panorama' ), 'fas fa-heading' ),
        );
        return $this->layout( $sections, self::product_tab_map(), $titles, self::product_help_texts() );
    }

    /**
     * @param array $sections Sections of the metabox.
     * @param array $map      Field id => tab.
     * @param array $titles   Tab => array( title, icon ); the first one is the default tab.
     * @param array $texts    Field id => help text.
     * @return array
     */
    private function layout( $sections, $map, $titles, $texts ) {
        if ( ! is_array( $sections ) || ! $sections ) {
            return $sections;
        }

        // One untitled section with every field: group it into tabs.
        if ( 1 === count( $sections ) && empty( $sections[0]['title'] ) && ! empty( $sections[0]['fields'] ) ) {
            $sections = $this->split( $sections[0]['fields'], $map, $titles );
        }

        foreach ( $sections as $index => $section ) {
            if ( ! empty( $section['fields'] ) && is_array( $section['fields'] ) ) {
                foreach ( $section['fields'] as $i => $field ) {
                    $sections[ $index ]['fields'][ $i ] = $this->field( $field, $texts );
                }
            }
        }

        return $sections;
    }

    /**
     * Groups one field list into tabs, keeping the original order inside each tab.
     *
     * @param array $fields Fields.
     * @param array $map    Field id => tab.
     * @param array $titles Tab => array( title, icon ).
     * @return array Sections.
     */
    private function split( $fields, $map, $titles ) {
        $groups  = array_fill_keys( array_keys( $titles ), array() );
        $default = key( $titles );
        $tab     = $default;

        foreach ( $fields as $field ) {
            if ( ! empty( $field['id'] ) ) {
                $tab = isset( $map[ $field['id'] ] ) ? $map[ $field['id'] ] : $default;
            }
            // A field without id (a notice) stays with the field before it.
            $groups[ $tab ][] = self::global_dependency( $field );
        }

        $sections = array();
        foreach ( $groups as $key => $list ) {
            if ( $list ) {
                $sections[] = array(
                    'title'  => $titles[ $key ][0],
                    'icon'   => $titles[ $key ][1],
                    'class'  => 'bppiv-auto-tab',
                    'fields' => $list,
                );
            }
        }
        return $sections;
    }

    /**
     * Dependencies on fields in another tab must look up their controller page-wide.
     *
     * @param array $field Field.
     * @return array
     */
    private static function global_dependency( $field ) {
        if ( empty( $field['dependency'] ) || ! is_array( $field['dependency'] ) ) {
            return $field;
        }

        $dependency = $field['dependency'];
        if ( is_array( reset( $dependency ) ) ) {
            foreach ( $dependency as $i => $rule ) {
                $rule              = array_pad( $rule, 4, '' );
                $rule[3]           = true;
                $dependency[ $i ] = $rule;
            }
        } else {
            $dependency    = array_pad( $dependency, 4, '' );
            $dependency[3] = true;
        }

        $field['dependency'] = $dependency;
        return $field;
    }

    /**
     * Field id => kind of demo media offered next to the field.
     */
    private static function demo_fields() {
        return array(
            'bppiv_image_src' => 'image3d',
            'image_src_360'   => 'image',
            'image_src'       => 'image',
            'bppiv_video_src' => 'video',
        );
    }

    /**
     * One short line under the field that says what it does (instead of a "?" icon), and the
     * "try our demo" row under the image / video upload fields.
     *
     * @param array $field Field.
     * @param array $texts Field id => help text.
     * @return array
     */
    private function field( $field, $texts ) {
        if ( ! is_array( $field ) ) {
            return $field;
        }

        if ( isset( $field['id'] ) && 'bppiv_type' === $field['id'] ) {
            $field['class'] = trim( ( isset( $field['class'] ) ? $field['class'] : '' ) . ' bppiv-type-field' );
        }

        $plain_types = array( 'content', 'notice', 'heading', 'subheading', 'submessage', 'callback' );
        $type        = isset( $field['type'] ) ? $field['type'] : '';
        if ( in_array( $type, $plain_types, true ) || empty( $field['id'] ) ) {
            return $field;
        }

        // A text with a link (e.g. "How to find it?") is kept as it is.
        $movable = function ( $text ) {
            return is_string( $text ) && '' !== trim( $text ) && false === stripos( $text, '<a' );
        };

        $desc     = isset( $field['desc'] ) ? $field['desc'] : '';
        $subtitle = isset( $field['subtitle'] ) ? $field['subtitle'] : '';

        if ( isset( $texts[ $field['id'] ] ) ) {
            $help = $texts[ $field['id'] ];
        } elseif ( ! empty( $field['help'] ) ) {
            $help = $field['help'];
        } elseif ( $movable( $desc ) ) {
            $help = $desc;
        } elseif ( $movable( $subtitle ) ) {
            $help = $subtitle;
        } else {
            $help = '';
        }

        if ( '' !== $help ) {
            // The text under the field says what the field does; the lines under the title go.
            unset( $field['help'] );
            if ( $movable( $subtitle ) ) {
                unset( $field['subtitle'] );
            }
            $field['desc'] = ( '' !== $desc && ! $movable( $desc ) ) ? $help . ' ' . $desc : $help;
        }

        $demos = self::demo_fields();
        if ( isset( $demos[ $field['id'] ] ) && class_exists( __NAMESPACE__ . '\DemoMedia' ) ) {
            $field['desc'] = ( isset( $field['desc'] ) ? $field['desc'] : '' ) . ' ' . DemoMedia::strip( $demos[ $field['id'] ] );
        }

        return $field;
    }
}

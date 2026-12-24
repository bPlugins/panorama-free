<?php if ( ! defined( 'ABSPATH' )  ) { die; } 

class BPPIV_MetaBox {
  private $prefix = '_bppivimages_';

  public function init() {
    $this->register_metabox();
  }

  public function register_metabox() {
    if ( class_exists( 'CSF' ) ) {
      CSF::createMetabox( $this->prefix, array(
        'title'        => __( 'Panorama Settings', 'panorama' ),
        'post_type'    => 'bppiv-image-viewer',
        'show_restore' => true,
        'theme'        => 'light',
      ) );

      $this->configure();
      $this->controls();
      $this->dymensions();
      // $this->upcoming_section('Ads');
    }
  }

  private function get_new_badge($text = 'NEW') {
    return ' <span style="background:#146ef5;color:#fff;padding:2px 6px;border-radius:0;font-size:9px;font-weight:700;margin-left:5px;vertical-align:middle;display:inline-block;line-height:1.2;text-transform:uppercase;letter-spacing:0.5px;white-space:nowrap;">' . $text . '</span>';
  }

  // private function get_upcoming_badge() {
  //   return ' <span style="background:#00d2ff;color:#fff;padding:2px 8px;border-radius:4px;font-size:10px;font-weight:bold;margin-left:5px;vertical-align:middle;display:inline-block;line-height:1.4;">UPCOMING</span>';
  // }

  public function configure() {
    CSF::createSection( $this->prefix, array(
      'title'  => __( 'Configuration', 'panorama' ),
      'icon'   => 'fa fa-cog',
      'fields' => array(
        array(
          'id'       => 'bppiv_type',
          'type'     => 'button_set',
          'title'    => __( 'Panorama Type', 'panorama' ),
          'subtitle' => __( 'Choose your panorama type.', 'panorama' ),
          'desc'     => __( 'Choose from 3D images, 360° photos/videos, or Google Street View.', 'panorama' ),
          'options'  => array(
            'image'   => __( 'Image 3D', 'panorama' ),
            'image360'=> __( 'Image 360°', 'panorama' ),
            'video'   => __( 'Video', 'panorama' ),
            'video2'   => __( 'Video 360°', 'panorama' ),
            'gstreet'  => __( 'Google Street View', 'panorama' ),
          ),
          'default'  => 'image'
        ),
        // --- CONTENT SOURCE ---
        array(
          'id'           => 'bppiv_image_src',
          'type'         => 'upload',
          'library'      => 'image',
          'title'        => __( 'Image Source', 'panorama' ),
          'desc'         => __( 'Upload your 360° panoramic image here.', 'panorama' ),
          'dependency'   => array( 'bppiv_type', '==', 'image' ),
        ),
        array(
          'id'           => 'panorama_format_360',
          'type'         => 'button_set',
          'title'        => __('Panorama Format', 'panorama') . ' <span style="background:#146ef5;color:#fff;font-size:9px;font-weight:700;padding:2px 6px;border-radius:0;text-transform:uppercase;line-height:1.2;display:inline-block;vertical-align:middle;letter-spacing:0.5px;margin-left:5px;">NEW</span>',
          'desc'         => __('Choose Equirectangular for standard 360° panoramic images, Cubemap to upload 6 cube face images, or Cylindrical for smartphone panoramas.', 'panorama'),
          'options'      => array(
            'equirectangular' => __('Equirectangular (Default)', 'panorama'),
            'cubemap'         => __('Cubemap (6 Faces)', 'panorama'),
            'cylindrical'     => __('Cylindrical', 'panorama'),
          ),
          'default'      => 'equirectangular',
          'dependency'   => array( 'bppiv_type', '==', 'image360' ),
        ),
        array(
          'id'           => 'haov_360',
          'type'         => 'spinner',
          'title'        => __('Horizontal Angle of View (HAOV)', 'panorama'),
          'desc'         => __('Horizontal coverage in degrees (e.g. 180° to 360°). Default is 360.', 'panorama'),
          'default'      => 360,
          'min'          => 60,
          'max'          => 360,
          'step'         => 1,
          'dependency'   => array( 'bppiv_type|panorama_format_360', '==|==', 'image360|cylindrical' ),
        ),
        array(
          'id'           => 'vaov_360',
          'type'         => 'spinner',
          'title'        => __('Vertical Angle of View (VAOV)', 'panorama'),
          'desc'         => __('Vertical coverage in degrees (e.g. 30° to 180°). Default is 180.', 'panorama'),
          'default'      => 180,
          'min'          => 20,
          'max'          => 180,
          'step'         => 1,
          'dependency'   => array( 'bppiv_type|panorama_format_360', '==|==', 'image360|cylindrical' ),
        ),
        array(
          'id'           => 'voffset_360',
          'type'         => 'spinner',
          'title'        => __('Vertical Offset (vOffset)', 'panorama'),
          'desc'         => __('Vertical offset in degrees (e.g. -30° to 30°). Default is 0.', 'panorama'),
          'default'      => 0,
          'min'          => -30,
          'max'          => 30,
          'step'         => 1,
          'dependency'   => array( 'bppiv_type|panorama_format_360', '==|==', 'image360|cylindrical' ),
        ),
        array(
          'id'           => 'image_src_360',
          'type'         => 'upload',
          'library'      => 'image',
          'button_title' => __('Upload Image', 'panorama'),
          'title'        => __('360° Image Source', 'panorama'),
          'desc'         => __('To create an image panorama, Panoramic image is Recommended. You can also use external Panoramic Image link here.', 'panorama'),
          'dependency'   => array( 'bppiv_type|panorama_format_360', '==|!=', 'image360|cubemap' ),
        ),
        array(
          'id'           => 'cubemap_front_360',
          'type'         => 'upload',
          'library'      => 'image',
          'button_title' => __('Upload Front Image', 'panorama'),
          'title'        => __('Front Face (f)', 'panorama'),
          'dependency'   => array( 'bppiv_type|panorama_format_360', '==|==', 'image360|cubemap' ),
        ),
        array(
          'id'           => 'cubemap_right_360',
          'type'         => 'upload',
          'library'      => 'image',
          'button_title' => __('Upload Right Image', 'panorama'),
          'title'        => __('Right Face (r)', 'panorama'),
          'dependency'   => array( 'bppiv_type|panorama_format_360', '==|==', 'image360|cubemap' ),
        ),
        array(
          'id'           => 'cubemap_back_360',
          'type'         => 'upload',
          'library'      => 'image',
          'button_title' => __('Upload Back Image', 'panorama'),
          'title'        => __('Back Face (b)', 'panorama'),
          'dependency'   => array( 'bppiv_type|panorama_format_360', '==|==', 'image360|cubemap' ),
        ),
        array(
          'id'           => 'cubemap_left_360',
          'type'         => 'upload',
          'library'      => 'image',
          'button_title' => __('Upload Left Image', 'panorama'),
          'title'        => __('Left Face (l)', 'panorama'),
          'dependency'   => array( 'bppiv_type|panorama_format_360', '==|==', 'image360|cubemap' ),
        ),
        array(
          'id'           => 'cubemap_up_360',
          'type'         => 'upload',
          'library'      => 'image',
          'button_title' => __('Upload Top Image', 'panorama'),
          'title'        => __('Top / Up Face (u)', 'panorama'),
          'dependency'   => array( 'bppiv_type|panorama_format_360', '==|==', 'image360|cubemap' ),
        ),
        array(
          'id'           => 'cubemap_down_360',
          'type'         => 'upload',
          'library'      => 'image',
          'button_title' => __('Upload Bottom Image', 'panorama'),
          'title'        => __('Bottom / Down Face (d)', 'panorama'),
          'dependency'   => array( 'bppiv_type|panorama_format_360', '==|==', 'image360|cubemap' ),
        ),
        array(
          'id'           => 'bppiv_original_resolution_notice',
          'type'         => 'content',
          'content'      => '
            <div style="background: linear-gradient(135deg, #f0f7ff 0%, #e6f0fa 100%); border: 1px solid #cce3f9; border-left: 4px solid #146ef5; border-radius: 0; padding: 14px 18px; margin: 15px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.03);">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                <strong style="font-size: 14px; color: #0d3d84; font-weight: 700;">' . esc_html__( 'Original Resolution Images', 'panorama' ) . '</strong>
              </div>
              <p style="font-size: 13px; line-height: 1.5; color: #334e68; margin: 0;">
                ' . esc_html__( 'With Pro, show your image at the size you uploaded it instead of the 2560px copy WordPress makes of big images, for a sharper panorama.', 'panorama' ) . '
              </p>
            </div>
          ',
          'dependency'   => array( 'bppiv_type', 'any', 'image,image360' ),
        ),
        array(
          'id'           => 'bppiv_video_src',
          'type'         => 'media',
          'library'      => 'video',
          'title'        => __( 'Video Source', 'panorama' ),
          'desc'         => __( 'Upload your 360° panoramic video here.', 'panorama' ),
          'dependency'   => array( 'bppiv_type', 'any', 'video,video2' ),
        ),

         array(
          'id'           => 'bppiv_pano_id',
          'type'         => 'text',
          'title'        => __('Panorama ID', 'panorama'),
          'desc' => __('Input here Google Street View Panorama Id. <a href="#" class="pano-help-link">How to find it?</a>', 'panorama'),
          'placeholder'  => __( 'Paste panorama ID here', 'panorama' ),
          'dependency'   => array('bppiv_type', '==', 'gstreet'),
        ),
      )
    ) );
  }

  public function controls() {
    CSF::createSection( $this->prefix, array(
      'title'  => __( 'Rotation & Controls', 'panorama' ),
      'icon'   => 'fa fa-sliders',
      'fields' => array(
        // --- Image/360 fields (hidden for video via CSS class) ---
        array(
          'id'       => 'bppiv_auto_rotate',
          'type'     => 'switcher',
          'title'    => __( 'Auto Rotate', 'panorama' ),
          'desc'     => __( 'Enable this to make the panorama rotate automatically when loaded.', 'panorama' ),
          'default'  => true,
          'class'    => 'bppiv-ctrl-image',
        ),
        array(
          'id'       => 'bppiv_speed',
          'type'     => 'spinner',
          'title'    => __( 'Auto Rotate Speed', 'panorama' ),
          'desc'     => __( 'Set the speed of rotation. Higher values mean faster rotation.', 'panorama' ),
          'default'  => 2.0,
          'dependency' => array( 'bppiv_auto_rotate', '==', 'true' ),
          'class'    => 'bppiv-ctrl-image',
        ),
        array(
          'id'       => 'control_show_hide',
          'type'     => 'switcher',
          'title'    => __( 'Hide Default Control', 'panorama' ),
          'desc'     => __( 'Turn this on to hide the built-in navigation and zoom buttons.', 'panorama' ),
          'default'  => false,
          'class'    => 'bppiv-ctrl-image',
        ),
        array(
          'id'       => 'orientation_360',
          'type'     => 'switcher',
          'title'    => __('Device Orientation', 'panorama') . ' <span style="white-space:nowrap;">' . __('(Gyroscope)', 'panorama') . $this->get_new_badge() . '</span>',
          'desc'     => __( 'Allow mobile and tablet visitors to look around by tilting and rotating their physical device.', 'panorama' ),
          'default'  => false,
          'class'    => 'bppiv-ctrl-image360',
        ),
        array(
          'id'       => 'initial_view',
          'type'     => 'switcher',
          'title'    => __( 'Initial View', 'panorama' ),
          'subtitle' => __( 'Choose Custom Angle of View for Initial Viewing ', 'panorama' ),
          'desc'     => __( 'Enable or Disable Initial View. Default "OFF"', 'panorama' ),
          'text_on'  => __( 'Yes', 'panorama' ),
          'text_off' => __( 'No', 'panorama' ),
          'default'  => false,
          'class'    => 'bppiv-ctrl-image',
        ),
        array(
          'id'       => 'initial_view_property',
          'type'     => 'spacing',
          'title'    => __( 'Initial Values', 'panorama' ),
          'subtitle' => __( 'Set The Custom values for Initial View. Default Initial Values are ("Pitch=0 Yaw=0 HFOV=120")', 'panorama' ),
          'desc'     => __( 'Set Your Desire Values. (Pitch= Vertical Angle, Yaw= Horizontal Angle, HFOV= Zoom Level)', 'panorama' ),
          'default'  => array(
            'top'    => 0,
            'right'  => 0,
            'bottom' => 120,
          ),
          'left'     => false,
          'show_units' => false,
          'top_icon'    => 'pitch',
          'right_icon'  => 'yaw',
          'bottom_icon' => 'hfov',
          'class'    => 'bppiv-ctrl-image-360-val',
        ),
        array(
          'id'       => 'initial_view_image_property',
          'type'     => 'spacing',
          'title'    => __( 'Initial Values', 'panorama' ),
          'subtitle' => __( 'Set The Custom values for Initial View. Default Initial Values are ("X=-61.42 Y=-8.95 Z=120")', 'panorama' ),
          'desc'     => __( 'Set Your Desire Values. (X= Horizontal Position, Y= Vertical Position, Z= Zoom Level/Position)', 'panorama' ),
          'default'  => array(
            'top'    => -61.42,
            'right'  => -8.95,
            'bottom' => 120,
          ),
          'left'     => false,
          'show_units' => false,
          'top_icon'    => 'x',
          'right_icon'  => 'y',
          'bottom_icon' => 'z',
          'class'    => 'bppiv-ctrl-image-3d-val',
        ),
        // --- Video only fields ---
        array(
          'id'       => 'bppiv_auto_play',
          'type'     => 'switcher',
          'title'    => __( 'Auto Play', 'panorama' ),
          'desc'     => __( 'Automatically start playing the video. Note: Most browsers require "Muted" for this to work.', 'panorama' ),
          'default'  => false,
          'class'    => 'bppiv-ctrl-video-only',
        ),
        array(
          'id'       => 'bppiv_video_mute',
          'type'     => 'switcher',
          'title'    => __( 'Video Mute', 'panorama' ),
          'desc'     => __( 'Mute the video audio by default. Recommended for autoplay compatibility.', 'panorama' ),
          'class'    => 'bppiv-ctrl-video-only',
        ),
        // --- Shared field (video & video2) ---
        array(
          'id'       => 'bppiv_video_loop',
          'type'     => 'switcher',
          'title'    => __( 'Video Loop', 'panorama' ),
          'desc'     => __( 'Restart the video automatically once it reaches the end.', 'panorama' ),
          'default'  => true,
          'class'    => 'bppiv-ctrl-video',
        ),
        array(
          'id'       => 'control_show_hide_video',
          'type'     => 'switcher',
          'title'    => __( 'Control Bar', 'panorama' ),
          'desc'     => __( 'Toggle the visibility of the video playback control bar.', 'panorama' ),
          'default'  => true,
          'class'    => 'bppiv-ctrl-video-only',
        ),
        array(
          'id'       => 'video_volume_control',
          'type'     => 'switcher',
          'title'    => __( 'Volume Control', 'panorama' ) . $this->get_new_badge(),
          'desc'     => __( 'Show a volume button and slider in the control bar, so visitors can turn the sound up or down.', 'panorama' ),
          'default'  => true,
          'class'    => 'bppiv-ctrl-video-only',
        ),
        array(
          'id'       => 'video_default_volume',
          'type'     => 'slider',
          'title'    => __( 'Default Volume', 'panorama' ) . $this->get_new_badge(),
          'desc'     => __( 'The volume the video starts at. Visitors can change it with the volume control.', 'panorama' ),
          'min'      => 0,
          'max'      => 100,
          'step'     => 5,
          'unit'     => '%',
          'default'  => 100,
          'class'    => 'bppiv-ctrl-video-only',
        ),
        array(
          'id'       => 'initial_view_video',
          'type'     => 'switcher',
          'title'    => __( 'Initial View', 'panorama' ),
          'subtitle' => __( 'Choose Custom Angle of View for Initial Viewing ', 'panorama' ),
          'desc'     => __( 'Enable or Disable Initial View. Default "OFF"', 'panorama' ),
          'text_on'  => __( 'Yes', 'panorama' ),
          'text_off' => __( 'No', 'panorama' ),
          'default'  => false,
          'class'    => 'bppiv-ctrl-video',
        ),
        array(
          'id'       => 'initial_view_video_property',
          'type'     => 'spacing',
          'title'    => __( 'Initial Values', 'panorama' ),
          'subtitle' => __( 'Set The Custom values for Initial View. Default Initial Values are ("X=0 Y=0 Z=120")', 'panorama' ),
          'desc'     => __( 'Set Your Desire Values. (X= Horizontal Position, Y= Vertical Position, Z= Zoom Level/Position)', 'panorama' ),
          'default'  => array(
            'top'    => 0,
            'right'  => 0,
            'bottom' => 120,
          ),
          'left'     => false,
          'show_units' => false,
          'top_icon'    => 'x',
          'right_icon'  => 'y',
          'bottom_icon' => 'z',
          'class'    => 'bppiv-ctrl-video-val',
        ),
        // --- Video2 only free fields ---
        array(
          'id'       => 'bppiv_video_autoplay',
          'type'     => 'switcher',
          'title'    => __( 'Auto Play', 'panorama' ),
          'desc'     => __( 'Enable or disable video auto play. Muting the video is often required for this.', 'panorama' ),
          'default'  => true,
          'class'    => 'bppiv-ctrl-video2',
        ),
        array(
          'id'       => 'video_play_pause_ctrl',
          'type'     => 'switcher',
          'title'    => __( 'Play/Pause Control', 'panorama' ),
          'desc'     => __( 'Toggle the visibility of the play and pause buttons on the player.', 'panorama' ),
          'default'  => true,
          'class'    => 'bppiv-ctrl-video2',
        ),
        array(
          'id'       => 'video_progress_ctrl',
          'type'     => 'switcher',
          'title'    => __( 'Progress Control', 'panorama' ),
          'desc'     => __( 'Show or hide the video seek/progress bar.', 'panorama' ),
          'default'  => true,
          'class'    => 'bppiv-ctrl-video2',
        ),
        array(
          'id'       => 'video_volume_ctrl',
          'type'     => 'switcher',
          'title'    => __( 'Volume Control', 'panorama' ),
          'desc'     => __( 'Show or hide the volume adjustment slider.', 'panorama' ),
          'default'  => true,
          'class'    => 'bppiv-ctrl-video2',
        ),

         // Pro features for Image 3D
         array(
           'type'    => 'content',
           'content' => $this->pro_feature_html( array(
             __( 'Smart Auto-Rotation', 'panorama' )   => __( 'Fine-tune the delay before rotation resumes after user interaction.', 'panorama' ),
             __( 'Device Motion', 'panorama' )         => __( 'Look around the panorama by moving the phone (gyroscope).', 'panorama' ),
             __( 'Custom UI Colors', 'panorama' )      => __( 'Set your own button colors and hover effects.', 'panorama' ),
           ), __( 'Panorama Pro adds to Image 3D:', 'panorama' ) ),
           'class'   => 'bppiv-pro-image',
         ),
         // Pro features for Google Street View
         array(
           'type'    => 'content',
           'content' => $this->pro_feature_html( array(
             __( 'Smart Auto-Rotation', 'panorama' )   => __( 'Fine-tune the delay before rotation resumes after user interaction.', 'panorama' ),
           ), __( 'Panorama Pro adds to Google Street View:', 'panorama' ) ),
           'class'   => 'bppiv-pro-image3d',
         ),
         // Pro features for Image 360 
         array(
           'type'    => 'content',
           'content' => $this->pro_feature_html( array(
             __( 'Smart Auto-Rotation', 'panorama' )   => __( 'Fine-tune the delay before rotation resumes after user interaction.', 'panorama' ),
             __( 'Custom Control Bar', 'panorama' )    => __( 'Replace the default controls with a fully customizable control bar.', 'panorama' ),
             __( 'Click to Load', 'panorama' )         => __( 'Turn auto-load off, so the panorama loads only when the visitor clicks it.', 'panorama' ),
             __( 'Drag Setting', 'panorama' )          => __( 'Turn off dragging with the mouse or touch.', 'panorama' ),
             __( 'Navigation Compass', 'panorama' )    => __( 'Display an interactive compass to help users orient themselves.', 'panorama' ),
             __( 'Title & Author Overlay', 'panorama' ) => __( 'Show a title and author credit over an Image 360 panorama. Virtual Tour scenes have it in the free plugin.', 'panorama' ),
             __( 'Zoom Settings', 'panorama' )         => __( 'Turn off scroll zoom or double-click zoom.', 'panorama' ),
             __( 'Keyboard Setting', 'panorama' )      => __( 'Turn off the keyboard arrow-key controls.', 'panorama' ),
           ), __( 'Panorama Pro adds to Image 360:', 'panorama' ) ),
           'class'   => 'bppiv-pro-image360',
         ),
         // Pro features for Video (normal)
         array(
           'type'    => 'content',
           'content' => $this->pro_feature_html( array(
             __( 'Fullscreen Button', 'panorama' )        => __( 'Hide the fullscreen button.', 'panorama' ),
             __( 'Settings Button', 'panorama' )          => __( 'Hide the playback settings button.', 'panorama' ),
             __( 'Seek Bar & Play/Pause', 'panorama' )    => __( 'Hide the seek bar and the play/pause button.', 'panorama' ),
           ), __( 'Panorama Pro adds to Video:', 'panorama' ) ),
           'class'   => 'bppiv-pro-video',
         ),
         // Pro features for Video 360 (only actual pro fields)
         array(
           'type'    => 'content',
           'content' => $this->pro_feature_html( array(
             __( 'Fullscreen Toggle', 'panorama' )     => __( 'Allow viewers to enter immersive fullscreen mode.', 'panorama' ),
             __( 'Remaining Time', 'panorama' )        => __( 'Display the remaining playback time on the player.', 'panorama' ),
             __( 'Picture in Picture', 'panorama' )    => __( 'Enable floating mini-player for multitasking.', 'panorama' ),
             __( 'Playback Speed', 'panorama' )        => __( 'Let viewers adjust video playback speed.', 'panorama' ),
           ), __( 'Panorama Pro adds to Video 360:', 'panorama' ) ),
           'class'   => 'bppiv-pro-video2',
         ),
      )
    ) );
  }

  public function dymensions() {
    CSF::createSection( $this->prefix, array(
      'title'  => __( 'Dimensions', 'panorama' ),
      'icon'   => 'fa fa-expand',
      'fields' => array(
         // --- DIMENSIONS ---
        array(
          'id'       => 'bppiv_image_width',
          'type'         => 'dimensions',
          'title'        => __( 'Width', 'panorama' ),
          'desc'         => __( 'Set the width of the viewer (e.g., 100% or 800px).', 'panorama' ),
          'default'      => array( 'width'  => '100', 'unit'   => '%' ),
          'height'       => false
        ),
        array(
          'id'           => 'bppiv_image_height',
          'type'         => 'dimensions',
          'title'        => __( 'Height', 'panorama' ),
          'desc'         => __( 'Set the fixed height of the viewer in pixels.', 'panorama' ),
          'default'      => array( 'height' => '320', 'unit'   => 'px' ),
          'width'        => false,
          'class'        => 'bppiv-dim-height',
        ),
        array(
          'id'       => 'bppiv_alignment',
          'type'     => 'select',
          'title'    => __( 'Viewer Alignment', 'panorama' ),
          'desc'     => __( 'Align the viewer container to the left, center, or right of the page.', 'panorama' ),
          'options'  => array( 'start' => __( 'Left', 'panorama' ), 'center' => __( 'Center', 'panorama' ), 'end' => __( 'Right', 'panorama' ) ),
          'default'  => 'center'
        ),
      )
    ) );
  }

  // public function upcoming_section($title) {
  //   CSF::createSection( $this->prefix, array(
  //     'title' => $title . $this->get_upcoming_badge(),
  //     'fields' => array(
  //       array(
  //         'type' => 'content',
  //         'content' => '
  //           <div style="text-align:center; padding: 40px 20px; background: #f9f9f9; border: 1px dashed #ccc; border-radius: 12px;">
  //             <h3 style="color:#146ef5; margin-bottom:10px;">🚀 Coming Soon</h3>
  //             <p style="color:#666;">We are working hard to bring <strong>' . $title . '</strong> features.</p>
  //           </div>
  //         ',
  //       ),
  //     ),
  //   ) );
  // }

  public function pro_feature_html( $features, $title = '' ) {
    $title = '' !== $title ? $title : __( 'Panorama Pro adds:', 'panorama' );
    $html  = '
    <div class="bppiv-pro-notice-box">
        <div class="bppiv-pro-notice-head">
            <h4 class="bppiv-pro-notice-title">' . esc_html( $title ) . '</h4>
        </div>
        <ul class="bppiv-pro-notice-list">';
    foreach ( $features as $title => $desc ) {
      // "(NEW)" in a feature name becomes a badge.
      $is_new = false !== strpos( $title, '(NEW)' );
      $title  = trim( str_replace( '(NEW)', '', $title ) );
      $html  .= '
            <li>
                <span class="bppiv-pro-notice-check dashicons dashicons-yes" aria-hidden="true"></span>
                <div>
                  <strong>' . esc_html( $title ) . '</strong>' . ( $is_new ? ' <span class="bppiv-pro-notice-new">' . esc_html__( 'NEW', 'panorama' ) . '</span>' : '' ) . ':
                  <span class="bppiv-pro-notice-desc">' . esc_html( $desc ) . '</span>
                </div>
            </li>';
    }
    $html .= '
        </ul>
        <div class="bppiv-pro-notice-foot">
            <a class="bppiv-pro-notice-btn" href="' . esc_url( admin_url( 'edit.php?post_type=bppiv-image-viewer&page=bppiv-support#/pricing' ) ) . '" target="_blank">' . esc_html__( 'Learn more about Pro', 'panorama' ) . '</a>
            <span class="bppiv-pro-notice-note">' . esc_html__( 'Your panoramas and settings are kept.', 'panorama' ) . '</span>
        </div>
    </div>';
    return $html;
  }
}

$bppiv_metabox = new BPPIV_MetaBox();
$bppiv_metabox->init();

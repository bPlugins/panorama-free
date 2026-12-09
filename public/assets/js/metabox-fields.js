/* Panorama Viewer: shows the metabox tabs and fields that belong to the chosen panorama type. */
jQuery(document).ready(function($) {
  function syncTabs() {
    var type = $('input[name="_bppivimages_[bppiv_type]"]:checked').val();
    if(!type) return;

    var $tabs = $('.csf-nav ul li');
    $tabs.show();

    // Finding tabs by their title text for 100% accuracy
    var $stylesTab = $tabs.filter(function() { return $(this).text().indexOf('Styles') !== -1; });
    var $controlsTab = $tabs.filter(function() { return $(this).text().indexOf('Rotation') !== -1; });
    var $dimensionsTab = $tabs.filter(function() { return $(this).text().indexOf('Dimensions') !== -1; });

    if (type === 'video' || type === 'video2') {
        $stylesTab.hide();
    } else if (type === 'gstreet') {
        $stylesTab.hide();
    } else if (type === 'image') {
    } else if (type === 'image360') {
        $stylesTab.hide();
    }
  }
  $(document).on('change', 'input[name="_bppivimages_[bppiv_type]"]', syncTabs);
  // Repeat check to ensure UI is ready
  setTimeout(syncTabs, 300);
  setTimeout(syncTabs, 1000);
});

jQuery(document).ready(function($) {
  function syncStylesTab() {
    var type = $('input[name="_bppivimages_[bppiv_type]"]:checked').val();
    if(!type) return;

    $('.bppiv-styles-image3d').show();
  }

  $(document).on('change', 'input[name="_bppivimages_[bppiv_type]"]', syncStylesTab);

  setTimeout(syncStylesTab, 300);
  setTimeout(syncStylesTab, 1000);
});

jQuery(document).ready(function($) {
  function isSwitcherOn(name) {
    var $input = $('input[name="_bppivimages_[' + name + ']"]');
    if (!$input.length) return false;
    return $input.val() == '1' || $input.closest('.csf--switcher').hasClass('csf--active');
  }

  function syncControlsTab() {
    var type = $('input[name="_bppivimages_[bppiv_type]"]:checked').val();
    if(!type) return;
    // Hide all groups first
    $('.bppiv-ctrl-image, .bppiv-ctrl-image360, .bppiv-ctrl-image-3d-val, .bppiv-ctrl-image-360-val, .bppiv-ctrl-video, .bppiv-ctrl-video-only, .bppiv-ctrl-video2, .bppiv-ctrl-video-val').hide();
    $('.bppiv-pro-image3d, .bppiv-pro-image360, .bppiv-pro-video, .bppiv-pro-video2').hide();

    var isInitialViewOn = isSwitcherOn('initial_view');
    var isVideoInitialViewOn = isSwitcherOn('initial_view_video');

    if (type === 'image') {
      $('.bppiv-ctrl-image').show();
      if (isInitialViewOn) { $('.bppiv-ctrl-image-3d-val').show(); }
      $('.bppiv-pro-image3d').show();
    } else if (type === 'image360') {
      $('.bppiv-ctrl-image').show();
      if (isInitialViewOn) { $('.bppiv-ctrl-image-360-val').show(); }
      $('.bppiv-ctrl-image360').show();
      $('.bppiv-pro-image360').show();
    } else if (type === 'gstreet') {
      $('.bppiv-ctrl-image').show();
      if (isInitialViewOn) { $('.bppiv-ctrl-image-3d-val').show(); }
      // Street View's only Pro option is the auto-rotation delay.
      $('.bppiv-pro-image3d').show();
    } else if (type === 'video') {
      $('.bppiv-ctrl-video').show();
      $('.bppiv-ctrl-video-only').show();
      if (isVideoInitialViewOn) { $('.bppiv-ctrl-video-val').show(); }
      $('.bppiv-pro-video').show();
    } else if (type === 'video2') {
      $('.bppiv-ctrl-video').show();
      $('.bppiv-ctrl-video2').show();
      if (isVideoInitialViewOn) { $('.bppiv-ctrl-video-val').show(); }
      $('.bppiv-pro-video2').show();
    }
  }
  $(document).on('change', 'input[name="_bppivimages_[bppiv_type]"], input[name="_bppivimages_[initial_view]"], input[name="_bppivimages_[initial_view_video]"]', syncControlsTab);
  $(document).on('click', '.csf-field-switcher .csf--switcher', function() {
    setTimeout(syncControlsTab, 20);
  });
  setTimeout(syncControlsTab, 300);
  setTimeout(syncControlsTab, 1000);
});

jQuery(document).ready(function($) {
  function syncDimensions() {
    var type = $('input[name="_bppivimages_[bppiv_type]"]:checked').val();
    if(!type) return;
    if (type === 'video2') {
      $('.bppiv-dim-height').hide();
    } else {
      $('.bppiv-dim-height').show();
    }
  }
  $(document).on('change', 'input[name="_bppivimages_[bppiv_type]"]', syncDimensions);
  setTimeout(syncDimensions, 300);
  setTimeout(syncDimensions, 1000);
});

// "How to find it?" link of the Google Street View Panorama ID field.
jQuery(document).ready(function ($) {
  var help = window.bppivPanoIdHelp;
  if (!help) return;

  $(document).on('click', '.pano-help-link', function (e) {
    e.preventDefault();
    var $modal = $('#pano-help-modal');
    if (!$modal.length) {
      var $box = $('<div class="bppiv-pano-help-box"/>');
      $box.append($('<h3/>').text(help.title));
      var $list = $('<ol/>');
      $.each(help.steps, function (i, step) { $list.append($('<li/>').text(step)); });
      $box.append($list);
      $box.append($('<p/>').text(help.example + ' ').append($('<code/>').text('https://www.google.com/maps/...panoid=JmSoPsBPhqWvaBmOqfFzgA')));
      $box.append($('<p/>').text(help.idLabel + ' ').append($('<code/>').text('JmSoPsBPhqWvaBmOqfFzgA')));
      $box.append($('<button type="button" id="pano-help-close" class="button"/>').text(help.close));
      $modal = $('<div id="pano-help-modal"/>').append($box).appendTo('body');
      $modal.on('click', function (ev) {
        if (ev.target.id === 'pano-help-modal' || ev.target.id === 'pano-help-close') { $modal.fadeOut(); }
      });
    }
    $modal.css('display', 'flex').hide().fadeIn();
  });
});

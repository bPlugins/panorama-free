// Photo Sphere Viewer 5 (https://photo-sphere-viewer.js.org, MIT) with the plugins the Image 3D, Video, Video 360 and
// "Panorama – Gutenberg Block" viewers use. Built once as build/photo-sphere-viewer.js (script handle
// "bppiv-photo-sphere-viewer"), so a page with several viewers loads the library and three.js only once.
import { Viewer } from '@photo-sphere-viewer/core';
import { AutorotatePlugin } from '@photo-sphere-viewer/autorotate-plugin';
import { VideoPlugin } from '@photo-sphere-viewer/video-plugin';
import { EquirectangularVideoAdapter } from '@photo-sphere-viewer/equirectangular-video-adapter';

import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/video-plugin/index.css';

window.bppivPhotoSphere = { Viewer, AutorotatePlugin, VideoPlugin, EquirectangularVideoAdapter };

import { __ } from '@wordpress/i18n';

// Helpers for the viewers built on Photo Sphere Viewer (window.bppivPhotoSphere, see src/vendor/photo-sphere-viewer.js).
//
// Blocks, shortcodes and Elementor widgets save the initial view as "initialPosition" {x, y, z}: the camera position
// of Panolens.js, the viewer of earlier versions (and of Panorama Pro). The view looks from that point through the
// centre of the sphere, so x/z give the direction around the panorama and y the height. These helpers turn it into
// Photo Sphere Viewer's yaw/pitch and back, so saved panoramas open at the same view as before.

const RADIUS = 120;

const toNumber = (value) => {
	const number = parseFloat(value);
	return Number.isFinite(number) ? number : 0;
};

// {x, y, z} → { yaw, pitch } in radians. Without a position the view is the one Panolens opened with (0, 0, 1).
export const positionToView = (position) => {
	let x = toNumber(position?.x);
	const y = toNumber(position?.y);
	let z = toNumber(position?.z);
	if (0 === x && 0 === z) {
		x = 0;
		z = 1;
	}
	return {
		yaw: Math.atan2(z, x) - Math.PI,
		pitch: Math.atan2(-y, Math.hypot(x, z)),
	};
};

// { yaw, pitch } in radians → {x, y, z}, in the format saved by earlier versions.
export const viewToPosition = ({ yaw, pitch }) => {
	const angle = yaw + Math.PI;
	const round = (value) => Math.round(value * 100) / 100;
	return {
		x: round(RADIUS * Math.cos(pitch) * Math.cos(angle)),
		y: round(-RADIUS * Math.sin(pitch)),
		z: round(RADIUS * Math.cos(pitch) * Math.sin(angle)),
	};
};

// Photo Sphere Viewer writes these texts with innerHTML, so a translation is shown as text and never as HTML.
const escapeHTML = (text) => String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

// Interface texts of the viewer, translatable with the plugin's text domain. The button names go into title
// attributes as they are, so only the texts shown inside the viewer are escaped.
const getLang = () => ({
	zoom: __('Zoom', 'panorama'),
	zoomOut: __('Zoom out', 'panorama'),
	zoomIn: __('Zoom in', 'panorama'),
	moveUp: __('Move up', 'panorama'),
	moveDown: __('Move down', 'panorama'),
	moveLeft: __('Move left', 'panorama'),
	moveRight: __('Move right', 'panorama'),
	fullscreen: __('Fullscreen', 'panorama'),
	loading: escapeHTML(__('Loading…', 'panorama')),
	menu: __('Menu', 'panorama'),
	close: __('Close', 'panorama'),
	twoFingers: escapeHTML(__('Use two fingers to navigate', 'panorama')),
	ctrlZoom: escapeHTML(__('Use ctrl + scroll to zoom the image', 'panorama')),
	loadError: escapeHTML(__('The panorama cannot be loaded', 'panorama')),
	webglError: escapeHTML(__('Your browser does not seem to support WebGL', 'panorama')),
	videoPlay: __('Play/Pause', 'panorama'),
	videoVolume: __('Volume', 'panorama'),
});

const clampVolume = (value) => {
	const level = parseFloat(value);
	return Number.isFinite(level) ? Math.min(1, Math.max(0, level)) : 1;
};

/**
 * Creates a viewer for an equirectangular image or video.
 *
 * @param {Object}      args
 * @param {HTMLElement} args.container       Element the viewer fills.
 * @param {string}      [args.image]         Image URL.
 * @param {string}      [args.video]         Video URL (instead of an image).
 * @param {Object}      [args.initialPosition] Saved {x, y, z} initial view.
 * @param {Object}      [args.startView]   { yaw, pitch } to open at instead of initialPosition.
 * @param {number}      [args.zoom]        Starting zoom, 0 (widest) to 100 (default 50).
 * @param {boolean}     [args.controls]      Show the control bar.
 * @param {boolean}     [args.fullscreen]    Fullscreen button in the control bar (default true).
 * @param {boolean}     [args.autoRotate]    Rotate on its own, and again 3 s after the visitor stops moving it.
 * @param {number}      [args.autoRotateSpeed] Rounds per minute.
 * @param {Object}      [args.videoOptions]  { autoplay, muted, loop, volume (0-1), play, progress, volumeButton }.
 * @return {{ viewer: Object|null, getPosition: Function, destroy: Function }}
 */
export const createPhotoSphere = ({ container, image, video, initialPosition, startView, zoom = 50, controls = true, fullscreen = true, autoRotate = false, autoRotateSpeed = 1, videoOptions = {} }) => {
	const lib = window.bppivPhotoSphere;
	const empty = { viewer: null, getPosition: () => null, destroy: () => { } };
	if (!lib || !container || !(image || video)) {
		return empty;
	}

	const { yaw, pitch } = startView || positionToView(initialPosition);
	const { autoplay = false, muted = false, loop = true, volume = 1, play = true, progress = true, volumeButton = true } = videoOptions;

	let navbar = false;
	if (controls) {
		navbar = video ? [play && 'videoPlay', volumeButton && 'videoVolume', progress && 'videoTime', 'caption', 'zoom', fullscreen && 'fullscreen'] : ['caption', 'zoom', fullscreen && 'fullscreen'];
		navbar = navbar.filter(Boolean);
	}

	const plugins = [];
	if (video) {
		plugins.push([lib.VideoPlugin, { progressbar: controls && progress, bigbutton: true }]);
	}
	if (autoRotate) {
		const speed = Math.max(0.1, toNumber(autoRotateSpeed) || 1);
		plugins.push([lib.AutorotatePlugin, { autostartDelay: 3000, autostartOnIdle: true, autorotateSpeed: `${speed}rpm`, autorotatePitch: pitch }]);
	}

	let viewer = null;
	try {
		viewer = new lib.Viewer({
			container,
			panorama: video ? { source: video } : image,
			adapter: video ? [lib.EquirectangularVideoAdapter, { autoplay: !!autoplay, muted: !!muted }] : undefined,
			defaultYaw: yaw,
			defaultZoomLvl: zoom,
			defaultPitch: pitch,
			navbar,
			plugins,
			lang: getLang(),
			loadingImg: null,
			touchmoveTwoFingers: false,
			mousewheelCtrlKey: false,
		});
	} catch (error) {
		// A viewer that fails must not stop the other viewers on the page from loading.
		console.error(error); // eslint-disable-line no-console
		return empty;
	}

	viewer.addEventListener('panorama-loaded', ({ data }) => {
		const media = data?.texture?.image;
		if (video && media instanceof HTMLVideoElement) {
			media.loop = !!loop;
			media.muted = !!muted;
			media.volume = clampVolume(volume);
		}
	});

	if (autoRotate) {
		viewer.addEventListener('ready', () => viewer.getPlugin(lib.AutorotatePlugin)?.start(), { once: true });
	}

	return {
		viewer,
		getPosition: () => viewToPosition(viewer.getPosition()),
		destroy: () => {
			try {
				viewer.destroy();
			} catch (error) {
				// Already destroyed.
			}
		},
	};
};

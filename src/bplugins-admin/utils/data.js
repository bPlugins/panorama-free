import { __, sprintf } from '@wordpress/i18n';
import { gutenbergTabIcon, shortcodeTabIcon, elementorTabIcon } from "./icons";

const slug = 'panorama';

export const dashboardInfo = (info) => {
	const { version, isPremium, hasPro, deleteDataOnUninstall, uninstallNonce, adminUrl = '' } = info;

	const proSuffix = isPremium ? ' Pro' : '';

	return {
		name: `Panorama Viewer${proSuffix}`,
		displayName: `Panorama Viewer${proSuffix} - Embed 360-Degree Images or Videos`,
		description: 'Panorama Viewer displays panoramic images/videos easily on your WordPress site. Supports various files like .png, .jpeg, .mp4, and more.',
		slug,
		version,
		isPremium,
		hasPro,
		deleteDataOnUninstall,
		uninstallNonce,
		adminUrl,
		displayOurPlugins: true,
		media: {
			logo: `https://ps.w.org/${slug}/assets/icon-256x256.png`,
			banner: `https://ps.w.org/${slug}/assets/banner-772x250.png`,
			thumbnail: `https://bplugins.com/wp-content/themes/b-technologies/assets/images/products/${slug}.png`,
			video: 'https://www.youtube.com/watch?v=bs-U13KtYEA',
			isYoutube: true
		},
		pages: {
			org: `https://wordpress.org/plugins/${slug}/`,
			landing: `https://bplugins.com/products/${slug}/`,
			docs: `https://bplugins.com/docs/${slug}/`,
			pricing: `https://bplugins.com/products/${slug}/pricing`,
		},
		freemius: {
			product_id: 8824,
			plan_id: 14971,
			public_key: 'pk_a112d1d1d66d3b480dbea5690d3ff'
		},
		startButton: {
			label: 'Start Now',
			url: `${adminUrl}post-new.php?post_type=bppiv-image-viewer`
		}
	}
}

export const demoInfo = {
	demos: [
		{
			icon: ``,
			title: 'Image 3D',
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-image-3d/'
		},
		{
			icon: ``,
			title: 'Image 360°',
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-image-360/'
		},
		{
			icon: ``,
			title: 'Video',
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-video/'
		},
		{
			icon: ``,
			title: 'Video 360°',
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-video-360/'
		},
		{
			icon: ``,
			title: 'Gallery',
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-gallery/'
		},
		{
			icon: ``,
			title: 'Tour 360°',
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-tour-360/'
		},
		{
			icon: ``,
			title: 'Google Street View',
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-google-street/'
		}
	]
}

export const pricingInfo = {
	logo: `https://ps.w.org/${slug}/assets/icon-128x128.png`,
	pluginId: 8824,
	planId: 14971,
	licenses: [
		1,
		3,
		null
	],
	button: {
		label: 'Buy Now ➜'
	},
	featured: {
		selected: 3,
	}
}

export const welcomeInfo = (adminUrl) => ({
	keywords: ['360° Image', '360° Video', 'Virtual Tour', 'Gutenberg Block', 'Shortcode', 'Google Street View', 'Product Spot'],
	keywordsLabel: 'Features',
	gettingStarted: {
		tabs: [
			{
				key: 'gutenberg',
				label: 'Gutenberg',
				icon: gutenbergTabIcon,
				steps: [
					{
						num: 1,
						title: 'Add the Panorama Block',
						body: 'Open the block editor on any page or post. Click the <strong>+</strong> icon in the top-left corner or search for <strong>Panorama</strong> blocks (like Image 360°, Video 360°, Tour 360°) to insert them.',
						link: { url: `${adminUrl}post-new.php?post_type=page`, label: 'Open Editor' }
					},
					{
						num: 2,
						title: 'Select Media Source',
						body: 'Choose your panoramic image or video file from your Media Library or upload a new one. For Tour 360°, configure scenes and hotspots.'
					},
					{
						num: 3,
						title: 'Configure Settings & Publish',
						body: 'Customize the viewer options like autoplay, speed, zoom, control bar, and full-screen options in the block sidebar. Save and publish your post/page.'
					}
				]
			},
			{
				key: 'shortcode',
				label: 'Shortcode',
				icon: shortcodeTabIcon,
				steps: [
					{
						num: 1,
						title: 'Create a New Panorama',
						body: 'Navigate to <strong>Panorama -> Add New</strong>. Give your panorama viewer a title and configure your media and options.',
						link: { url: `${adminUrl}post-new.php?post_type=bppiv-image-viewer`, label: 'Add New' }
					},
					{
						num: 2,
						title: 'Configure Settings',
						body: 'Upload your 360° image or video, set hotspot overlays, customize display options, and click <strong>Publish</strong>.'
					},
					{
						num: 3,
						title: 'Copy & Paste Shortcode',
						body: 'Copy the generated shortcode (e.g. <code>[panorama id="123"]</code>) from the viewer editing screen or the viewer list, and paste it into any page, post, or widget.'
					}
				]
			},
			{
				key: 'elementor',
				label: 'Elementor',
				icon: elementorTabIcon,
				steps: [
					{
						num: 1,
						title: 'Open Elementor Editor',
						body: 'Open the Elementor editor on any page or post and find the <strong>Panorama Viewer</strong> category in the widgets panel (or search for "Panorama").'
					},
					{
						num: 2,
						title: 'Add a Panorama Widget',
						body: 'Drag a widget such as <strong>Image 360°</strong>, <strong>Video 360°</strong>, <strong>360° Virtual Tour</strong> or <strong>Product Spot</strong> into your layout and set it up right in Elementor. For virtual tours, click <strong>Edit Hotspots</strong> to place hotspots visually.'
					},
					{
						num: 3,
						title: 'Reuse a Saved Panorama (Optional)',
						body: 'Already created panoramas in the dashboard? Use the <strong>Saved Panorama</strong> widget to pick one, or paste its shortcode (e.g. <code>[panorama id="123"]</code>) into Elementor\'s Shortcode widget.',
						link: { url: `${adminUrl}edit.php?post_type=bppiv-image-viewer`, label: 'All Panoramas' }
					}
				]
			}
		]
	},
	changelogs: [
		{
			type: 'new',
			version: '1.9.2 - 3 Dec, 2026',
			list: [
				'<strong>New:</strong> Demo 360° image and video: a "Try our demo" row next to the image and video fields in the panorama settings, the WooCommerce product settings, the block editor and Elementor. Use it with one click or download it to try the viewers.',
				'<strong>Improved:</strong> A short help text under every field in the panorama settings, instead of the "?" tooltip.',
				'<strong>Improved:</strong> Redesigned Shortcode and Embed boxes on the panorama edit screen, with the buttons on the right.',
				'<strong>Fixed:</strong> The control bar of the 360° Video block was cut off at the bottom for videos that are not 16:9.'
			]
		},
		{
			type: 'new',
			version: '1.9.0 - 18 Nov, 2026',
			list: [
				'<strong>New:</strong> Elementor widgets for all panorama types — 360° Image, 3D Image, Video, 360° Video, Google Street View, Virtual Tour, Product Spot and Saved Panorama.',
				'<strong>New:</strong> Live preview in the panorama settings and the WooCommerce product panorama settings.',
				'<strong>New:</strong> Volume control for Panorama Video: a volume button and slider in the player, and a Default Volume setting for the volume the video starts at.',
				'<strong>New:</strong> "Today" date range in the Analytics dashboard.',
				'<strong>Improved:</strong> Block settings show the help for each field in a "?" tooltip, like the panorama settings.',
				'<strong>Improved:</strong> Panorama Video player: the control bar sits at the bottom of the video and the progress bar uses the full width.',
				'<strong>Improved:</strong> Virtual Tour fullscreen keeps the scene and hotspot list and the hotspot popups on screen.',
				'<strong>Improved:</strong> The Virtual Tour hotspot editor lists scenes by their titles instead of their IDs.',
				'<strong>Improved:</strong> A panorama with no image or video yet shows a short note to people who can edit it, instead of an empty viewer.',
				'<strong>Fixed:</strong> Dragging a new Virtual Tour hotspot in the block editor: the "+" now stays under the cursor.',
				'<strong>Fixed:</strong> Google Street View shortcode caused a fatal error on PHP 7.1 and 7.2.',
				'<strong>Fixed:</strong> Gallery "Load More" could open the wrong item, and the popup close button went outside the viewer.',
				'<strong>Fixed:</strong> Some Google Street View and Video options were missing in the block editor and panorama settings.',
				'<strong>Fixed:</strong> Video 360° player controls stayed hidden when Autoplay was on.',
				'<strong>Fixed:</strong> A panorama in the Trash was still shown by its shortcode to logged-in admins.',
				'<strong>Fixed:</strong> The Upgrade to Pro button in the panorama settings opened a page that does not exist.',
				'<strong>Security:</strong> Hardened viewer output, the embed script, analytics tracking and the CSV export.'
			]
		}
	],
	changelogsLimit: 1,
	changelogsReadMoreLabel: 'View More Changelogs',
	proFeatures: [
		'Original Resolution Images — show large panoramas at the size you uploaded them for a sharper view.',
		'Scene Transitions — Crossfade, Zoom & Walk-Through, Dip to Black and Blur effects between tour scenes.',
		'Floor Plan Mini-Map — a dot for each scene, the visitor\'s view direction and click-to-go navigation.',
		'QR Code — a printable QR code for every page or panorama with a 360° view, to open the tour on a phone.',
		'Full Elementor support — unlock every panorama type and all Pro options in Elementor widgets.',
		'360° Interaction Analytics Dashboard with impression logs, click stats, and conversion metrics.',
		'Interactive WooCommerce Product Hotspots with price badges and instant Add to Cart.',
		'WooCommerce Single Product 360° Video & custom gallery placement options.',
		'Unlimited Multi-Scene Virtual Tours with rich Image, Video, and Product hotspots.',
		'Preview Cover Image with custom load button for faster page loading speed.',
		'Auto-Rotate Inactivity Delay resume and customizable panning speeds.',
		'Responsive Panorama Gallery & Grid layouts with Load More pagination.',
		'360° Video Picture-in-Picture mode and playback speed controls (0.5x to 2x).',
	]
})


// Sale page (the "Black Friday" submenu). Dates, discount and coupon come from PHP (BPPIV\Admin\Deal).
export const dealPageInfo = (info) => {
	const { version, endTime = 0, discount = 0, upTo = 0, coupon = '', dashboardUrl = '' } = info;
	const { media, freemius } = dashboardInfo({ version });
	const utm = 'utm_source=admin&utm_medium=deal-page&utm_campaign=bfcm2026';

	const endDate = new Date(endTime).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

	return {
		name: 'Panorama Viewer',
		version,
		media,
		freemius,
		deal: {
			endTime,
			discount,
			upTo,
			coupon,
			label: __('Black Friday · Cyber Monday', 'panorama'),
			licenses: [1, 3, null],
			featured: 3,
			hero: {
				description: __('You are on the free version. Upgrade at our lowest price of the year and unlock virtual tours with hotspots, Google Street View, 3D images and more.', 'panorama')
			},
			spotlight: {
				licenses: 1,
				cycle: 'lifetime',
				items: [
					{ title: __('Virtual Tours with Hotspots', 'panorama'), description: __('Link 360° scenes together with clickable hotspots', 'panorama') },
					{ title: __('Google Street View', 'panorama'), description: __('Show a Street View location with its panorama ID', 'panorama') },
					{ title: __('3D Images and 360° Video', 'panorama'), description: __('Play 3D images, 360° photos and 360° videos', 'panorama') },
					{ title: __('Auto-Rotate and Initial View', 'panorama'), description: __('Set the starting angle and rotate after inactivity', 'panorama') },
					{ title: __('Picture-in-Picture and Speed', 'panorama'), description: __('Picture-in-picture and playback speed for panorama videos', 'panorama') },
					{ title: __('Gallery Controls', 'panorama'), description: __('Columns, spacing, item limits and a Load More button', 'panorama') }
				]
			},
			secondaryBtn: {
				label: __('View Demos', 'panorama'),
				link: `https://bplugins.com/products/${slug}/#demos`
			},
			pricingUrl: `https://bplugins.com/products/${slug}/pricing/?${utm}`,
			supportUrl: 'https://bplugins.com/support/',
			dashboardUrl,
			terms: sprintf(
				/* translators: %s: Last day of the sale. */
				__('Sale ends %s. Prices are in USD.', 'panorama'),
				endDate
			)
		}
	};
};

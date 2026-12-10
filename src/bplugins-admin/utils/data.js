import { __, sprintf } from '@wordpress/i18n';
import { gutenbergTabIcon, shortcodeTabIcon, elementorTabIcon } from "./icons";

const slug = 'panorama';

// Images ship with the plugin, so the dashboard loads nothing from other servers.
const localImage = (dir, file) => `${dir || ''}assets/images/dashboard/${file}`;

export const dashboardInfo = (info) => {
	const { version, deleteDataOnUninstall, uninstallNonce, adminUrl = '', dir = '' } = info;

	return {
		name: 'Panorama Viewer',
		displayName: 'Panorama Viewer - Embed 360-Degree Images or Videos',
		description: 'Panorama Viewer displays panoramic images/videos easily on your WordPress site. Supports various files like .png, .jpeg, .mp4, and more.',
		slug,
		version,
		dir,
		deleteDataOnUninstall,
		uninstallNonce,
		adminUrl,
		displayOurPlugins: true,
		media: {
			logo: localImage(dir, 'icon-256x256.png'),
			banner: localImage(dir, 'banner-772x250.png'),
			thumbnail: localImage(dir, 'thumbnail.png'),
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

export const pricingInfo = (dir) => ({
	logo: localImage(dir, 'icon-128x128.png'),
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
})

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
			version: '1.9.3 - 9 Dec, 2026',
			list: [
				'<strong>Security:</strong> Product Spot icons are saved as safe SVG only, and Product Spots are saved on WooCommerce products only.',
				'<strong>Security:</strong> Panorama settings are saved only by users who can edit the post. The settings framework and the promo banner check user rights on their AJAX actions.',
				'<strong>Security:</strong> The [product_spot] and [virtual-tour] shortcodes show only their own block and escape the output.',
				'<strong>Security:</strong> Updated Pannellum to 2.5.7 (hotspot link security fix) and Video.js to 7.21.7.',
				'<strong>Privacy:</strong> Analytics saves only what the free dashboard shows (no product or tour data), skips bots, limits how many counts one visitor can send and adds no script to every page.',
				'<strong>Privacy:</strong> The dashboard images, settings icons and Product Spot previews load from the plugin, not from other servers. The 360° video player no longer asks a remote server for device data.',
				'<strong>Privacy:</strong> The Pricing and Feature Compare pages show the plans saved in the plugin, and the Our Plugins page lists plugins saved in the plugin, so the dashboard makes no request to another server for them.',
				'<strong>Improvement:</strong> Pro-only settings are no longer read by the free viewers, shortcodes, WooCommerce viewer and Elementor widgets. They use their default values.',
				'<strong>Improvement:</strong> Removed the locked Video, Image and WooCommerce Product hotspots, the Gallery and Tour 360° blocks, the Pro analytics charts and the Activation tab from the free plugin.',
				'<strong>Improvement:</strong> Virtual Tours and Product Spots have no limit on scenes or hotspots.',
				'<strong>Improvement:</strong> Virtual Tour and Product Spot posts can use other blocks too, and the admin menu no longer uses a core menu position.',
				'<strong>Improvement:</strong> No Pro trial notice, plain menu and plugin links, and scripts and styles load as files instead of inline code.',
				'<strong>Improvement:</strong> Deleting the plugin (with Delete Data on) removes all its data. Deactivating it stops its cleanup task.',
				'<strong>Improvement:</strong> The readme links to the source code on GitHub and lists the external services and third-party libraries.',
				'<strong>Fix:</strong> Every text uses the panorama text domain, including the settings boxes and the shared editor and dashboard components, so all of them can be translated.',
				'<strong>Fix:</strong> Product Spots on WooCommerce products are saved correctly when an icon or text has quotes.',
				'<strong>Fix:</strong> Two or more Google Street View viewers on one page all load, and the other viewers on the page keep working.',
				'<strong>Fix:</strong> The block editor loads the Panorama blocks once instead of once per block.',
				'<strong>Fix:</strong> Removed an invalid line from the Product Spot styles.',
			]
		},
		{
			type: 'new',
			version: '1.9.2 - 3 Dec, 2026',
			list: [
				'<strong>New:</strong> Demo 360° image and video: a "Click our demo image" link under the image and video fields (panorama settings, WooCommerce product settings, block editor and Elementor) that adds a demo with one click, to see how the viewer looks.',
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
		'Rich Image, Video, and Product hotspots in Multi-Scene Virtual Tours.',
		'Preview Cover Image with custom load button for faster page loading speed.',
		'Auto-Rotate Inactivity Delay resume and customizable panning speeds.',
		'Responsive Panorama Gallery & Grid layouts with Load More pagination.',
		'360° Video Picture-in-Picture mode and playback speed controls (0.5x to 2x).',
	]
})

/**
 * Copy of https://api.bplugins.com/wp-json/bpl/v1/products/8824 with only what the Pricing and Feature Compare
 * pages read. It is bundled so the pages need no request to another server. Refresh it when plans or prices change.
 * The checkout always shows the real price.
 */
export const productInfo = {
    "id": "8824",
    "plans": [
        {
            "id": "14800",
            "name": "free",
            "title": "Free",
            "description": null,
            "features": [
                {
                    "title": "Embed 360 photos, videos, or Google Street locations easily."
                },
                {
                    "title": "Create stunning galleries of your 360-degree photos."
                },
                {
                    "title": "Lightweight plugin that keeps your website running fast."
                },
                {
                    "title": "Supports external links or WordPress media library files."
                },
                {
                    "title": "Works seamlessly with Elementor using simple shortcodes."
                },
                {
                    "title": "Clean, easy-to-use interface for a great experience."
                },
                {
                    "title": "Shortcode API lets you embed anywhere easily."
                }
            ]
        },
        {
            "id": "14971",
            "name": "pro",
            "title": "Pro",
            "description": "Get All Premium Feature From Panorama",
            "pricing": [
                {
                    "licenses": 1,
                    "monthly": 4.99,
                    "annual": 49.99,
                    "lifetime": 199
                },
                {
                    "licenses": 3,
                    "monthly": 8.99,
                    "annual": 83.88,
                    "lifetime": 259.99
                },
                {
                    "licenses": 5,
                    "monthly": 12.99,
                    "annual": 119.88,
                    "lifetime": 359.99
                },
                {
                    "licenses": null,
                    "monthly": 33.99,
                    "annual": 323.88,
                    "lifetime": 979.99
                }
            ],
            "features": [
                {
                    "title": "Embed 360 photos, videos, or Google Street locations easily."
                },
                {
                    "title": "Create stunning galleries of your 360-degree photos."
                },
                {
                    "title": "Lightweight plugin that keeps your website running fast."
                },
                {
                    "title": "Supports external links or WordPress media library files."
                },
                {
                    "title": "Works seamlessly with Elementor using simple shortcodes."
                },
                {
                    "title": "Clean, easy-to-use interface for a great experience."
                },
                {
                    "title": "Shortcode API lets you embed anywhere easily."
                },
                {
                    "title": "Supports 3D images, 360&deg; photos, videos, and virtual tours."
                },
                {
                    "title": "Auto-rotate activates after inactivity for smooth viewing."
                },
                {
                    "title": "Set the initial view to define starting angle."
                },
                {
                    "title": "Add and customize navigation controls for panoramas easily."
                },
                {
                    "title": "Enable or disable fullscreen for videos and panoramas."
                },
                {
                    "title": "Includes picture-in-picture and playback speed options."
                },
                {
                    "title": "Show or hide titles and authors with customization."
                },
                {
                    "title": "Manage and organize galleries with image and video support."
                },
                {
                    "title": "Customize columns, spacing, and gallery item display limits."
                },
                {
                    "title": "Drag, zoom, and compass for better navigation."
                },
                {
                    "title": "Disable keyboard and double-click zoom for refined control."
                },
                {
                    "title": "Access Google Street View with panorama ID support."
                },
                {
                    "title": "Create 360&deg; tours with hotspots and default navigation."
                },
                {
                    "title": "Customize the Load More button for smoother galleries."
                },
                {
                    "title": "Enjoy smooth, user-friendly controls for immersive experiences."
                }
            ]
        }
    ]
};

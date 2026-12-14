import { __ } from '@wordpress/i18n';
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
			title: 'Gallery (Pro)',
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-gallery/'
		},
		{
			icon: ``,
			title: 'Tour 360° (Pro)',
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
						body: 'Open the block editor on any page or post. Click the <strong>+</strong> icon in the top-left corner or search for <strong>Panorama</strong> blocks (like Image 360°, Video 360° or 360° Virtual Tour) to insert them.',
						link: { url: `${adminUrl}post-new.php?post_type=page`, label: 'Open Editor' }
					},
					{
						num: 2,
						title: 'Select Media Source',
						body: 'Choose your panoramic image or video file from your Media Library or upload a new one. For a 360° Virtual Tour, add scenes and hotspots.'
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
			version: '1.9.3 - 14 Dec, 2026',
			list: [
				'<strong>New:</strong> The free Analytics page has 30 Days and 90 Days views next to Today and 7 Days, so all the counts the plugin keeps can be seen. The ranges use the site\'s time zone.',
				'<strong>New:</strong> Prefixed shortcodes [bppiv_virtual_tour] and [bppiv_product_spot]. The older [virtual-tour] and [product_spot] shortcodes keep working.',
				'<strong>Security:</strong> The settings framework\'s search for select options accepts only its built-in option types, and the search text is matched as plain text. Settings backup export, import and reset work only for the plugin\'s own settings panels.',
				'<strong>Fix:</strong> Video viewer: with Video Mute on, the volume button now shows the video as muted. It showed the sound as on, and clicking it turned the sound on.',
				'<strong>Fix:</strong> Video 360 viewer: with Play/Pause, Progress and Volume all turned off, no empty control bar shows at the bottom of the video.',
				'<strong>Fix:</strong> Plugin files load on the WooCommerce product edit screens only, not on the product list, categories or tags.',
				'<strong>Fix:</strong> The one-column style for a Product Spot side panel applies only to Product Spots on WooCommerce product pages.',
				'<strong>Fix:</strong> Right-to-left sites load the right-to-left stylesheets of the dashboard, the editor and the blocks.',
				'<strong>Tweak:</strong> The Pro lists say where Pro adds each feature. Virtual Tours already have the auto-rotate delay, drag on/off and scene title and author in the free plugin.',
				'<strong>Tweak:</strong> The readme says that embed code is available for saved panoramas, and names the Google Street View image servers.',
				'<strong>Tweak:</strong> The Freemius opt-in screen uses the plugin\'s own icon. Dashboard code that only the Pro version used is removed.',
				'<strong>Security:</strong> Product Spot icons are saved as safe SVG only, and Product Spots are saved on WooCommerce products only.',
				'<strong>Security:</strong> Panorama settings are saved only by users who can edit the post. The settings framework checks user rights on its AJAX actions and saves options only for users who can manage them.',
				'<strong>Security:</strong> The analytics endpoint accepts counts only for published posts that anyone can view. Views in the editors are not counted.',
				'<strong>Security:</strong> The [product_spot] and [virtual-tour] shortcodes show only their own block and escape the output.',
				'<strong>Security:</strong> Updated Pannellum to 2.5.7 (hotspot link security fix) and Video.js to 7.21.7.',
				'<strong>Security:</strong> Removed the PanoMoments code that came inside Panolens.js. It was obfuscated and could contact panomoments.com, and no Panorama viewer used it.',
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
				'<strong>Improvement:</strong> Pannellum and Panolens.js are shipped as readable library code instead of minified files, and every bPlugins change is marked in the code.',
				'<strong>Fix:</strong> Every text uses the panorama text domain, including the settings boxes and the shared editor and dashboard components, so all of them can be translated.',
				'<strong>Fix:</strong> Product Spots on WooCommerce products are saved correctly when an icon or text has quotes.',
				'<strong>Fix:</strong> Two or more Google Street View viewers on one page all load, and the other viewers on the page keep working.',
				'<strong>Fix:</strong> The block editor loads the Panorama blocks once instead of once per block.',
				'<strong>Fix:</strong> Removed an invalid line from the Product Spot styles.',
				'<strong>Privacy:</strong> Analytics counts are kept for 90 days.',
				'<strong>Fix:</strong> The WooCommerce Product Spot editor loads its scripts and styles again.',
				'<strong>Tweak:</strong> No lock icons, Pro badges or Pro-only panels in the settings, blocks and Elementor widgets. The Feature Compare lists show every free feature in the Free column.',
				'<strong>Tweak:</strong> The copy-shortcode fields work from the admin script instead of inline onclick attributes.',
				'<strong>Removed:</strong> The ended Black Friday sale page and banner, the QR Code upsell panel, and unused scripts, styles and images.',
				'<strong>Tweak:</strong> Product Spot classes, the editor box, its data object and its ids use the plugin prefix. The product page still prints the old classes as well, so custom theme CSS keeps working.',
				'<strong>Tweak:</strong> Animation names, the virtual tour hotspot icon, the shortcode box and the theme fixes on product pages use the plugin prefix or apply only where the viewer is shown. The spacing helpers of the shared editor components apply only in the block settings.',
				'<strong>Fix:</strong> The Virtual Tour and Product Spot editors no longer build admin or embed links by hand (no "undefined" link for Editors). They show the shortcode only.',
				'<strong>Fix:</strong> The free and Pro lists in the readme, Welcome page, Feature Compare and the WooCommerce help text describe the controls and the "None" position correctly.',
				'<strong>Removed:</strong> An old admin style sheet with styles of other plugins and Pro-only notices, and unused Pro-check code.',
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
		'Pro options in the Elementor widgets, the same as in the blocks.',
		'More analytics: engagement trend chart, top clicked hotspots, content performance table and CSV export.',
		'Interactive WooCommerce Product Hotspots with price badges and instant Add to Cart.',
		'WooCommerce product 360° video.',
		'Rich Image, Video, and Product hotspots in Multi-Scene Virtual Tours.',
		'Preview Cover Image with custom load button for faster page loading speed.',
		'Auto-rotate inactivity delay in Image 360, Image 3D, Street View and 360 video (Virtual Tours have it in the free plugin).',
		'Responsive Panorama Gallery & Grid layouts with Load More pagination.',
		'360° Video Picture-in-Picture mode and playback speed controls (0.5x to 2x).',
	]
})

// Texts of the Feature Compare page: everything in the Free column works in the free plugin.
export const compareHero = {
	eyebrow: __('Compare', 'panorama'),
	title: __('Free vs Pro at a glance', 'panorama'),
	description: __('Everything in the Free column works in this plugin. The Pro column shows what Panorama Pro adds.', 'panorama'),
};

export const compareCta = {
	title: __('Need the Pro features?', 'panorama'),
	description: __('Panorama Pro adds galleries, scene transitions, a floor plan, more analytics and more options, with updates and priority support and a 14-day money-back guarantee.', 'panorama'),
	ctaLabel: __('See Pro plans', 'panorama'),
};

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
                    "title": "Supports 3D images, 360&deg; photos, videos, and virtual tours."
                },
                {
                    "title": "Create 360&deg; tours with hotspots and default navigation."
                },
                {
                    "title": "Access Google Street View with panorama ID support."
                },
                {
                    "title": "Product Spot: hotspots on product images, also on WooCommerce product pages."
                },
                {
                    "title": "Set the initial view to define starting angle."
                },
                {
                    "title": "Drag, zoom and keyboard navigation in every panorama."
                },
                {
                    "title": "Virtual Tours: auto-rotate inactivity delay, drag on/off and a title and author for each scene."
                },
                {
                    "title": "Interaction analytics: views, hotspot clicks and viewing time for today and the last 7, 30 or 90 days."
                },
                {
                    "title": "Elementor widgets for every panorama type."
                },
                {
                    "title": "Lightweight plugin that keeps your website running fast."
                },
                {
                    "title": "Supports external links or WordPress media library files."
                },
                {
                    "title": "Clean, easy-to-use interface for a great experience."
                },
                {
                    "title": "Shortcode API lets you embed anywhere easily."
                },
                {
                    "title": "Enjoy smooth, user-friendly controls for immersive experiences."
                },
                {
                    "title": "Video control bar on/off, and Progress Bar and Play/Pause switches in Video 360."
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
                    "title": "Supports 3D images, 360&deg; photos, videos, and virtual tours."
                },
                {
                    "title": "Create 360&deg; tours with hotspots and default navigation."
                },
                {
                    "title": "Access Google Street View with panorama ID support."
                },
                {
                    "title": "Product Spot: hotspots on product images, also on WooCommerce product pages."
                },
                {
                    "title": "Set the initial view to define starting angle."
                },
                {
                    "title": "Drag, zoom and keyboard navigation in every panorama."
                },
                {
                    "title": "Virtual Tours: auto-rotate inactivity delay, drag on/off and a title and author for each scene."
                },
                {
                    "title": "Interaction analytics: views, hotspot clicks and viewing time for today and the last 7, 30 or 90 days."
                },
                {
                    "title": "Elementor widgets for every panorama type."
                },
                {
                    "title": "Lightweight plugin that keeps your website running fast."
                },
                {
                    "title": "Supports external links or WordPress media library files."
                },
                {
                    "title": "Clean, easy-to-use interface for a great experience."
                },
                {
                    "title": "Shortcode API lets you embed anywhere easily."
                },
                {
                    "title": "Enjoy smooth, user-friendly controls for immersive experiences."
                },
                {
                    "title": "Original resolution images for sharper large panoramas."
                },
                {
                    "title": "Auto-rotate inactivity delay in Image 360, Image 3D, Street View and 360 video."
                },
                {
                    "title": "Add and customize navigation controls for panoramas easily."
                },
                {
                    "title": "Separate on/off switches for the fullscreen, settings and seek-bar buttons of the Video player."
                },
                {
                    "title": "Includes picture-in-picture and playback speed options."
                },
                {
                    "title": "Title and author overlay in Image 360 panoramas."
                },
                {
                    "title": "Compass, and options to turn off zoom and keyboard controls (and dragging in Image 360)."
                },
                {
                    "title": "Scene transitions, floor plan and image, video and product hotspots in virtual tours."
                },
                {
                    "title": "Create stunning galleries of your 360-degree photos."
                },
                {
                    "title": "Manage and organize galleries with image and video support."
                },
                {
                    "title": "Customize columns, spacing, and gallery item display limits."
                },
                {
                    "title": "Customize the Load More button for smoother galleries."
                },
                {
                    "title": "WooCommerce product hotspots with price badges and Add to Cart."
                }
            ]
        }
    ]
};

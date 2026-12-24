import { __ } from '@wordpress/i18n';
import { gutenbergTabIcon, shortcodeTabIcon, elementorTabIcon } from "./icons";

const slug = 'panorama';

// Images ship with the plugin, so the dashboard loads nothing from other servers.
const localImage = (dir, file) => `${dir || ''}assets/images/dashboard/${file}`;

export const dashboardInfo = (info) => {
	const { version, deleteDataOnUninstall, uninstallNonce, googleMapsApiKey = '', settingsNonce = '', adminUrl = '', dir = '' } = info;

	return {
		name: 'Panorama Viewer',
		displayName: __('Panorama Viewer - Embed 360-Degree Images or Videos', 'panorama'),
		description: __('Panorama Viewer displays panoramic images/videos easily on your WordPress site. Supports various files like .png, .jpeg, .mp4, and more.', 'panorama'),
		slug,
		version,
		dir,
		deleteDataOnUninstall,
		uninstallNonce,
		googleMapsApiKey,
		settingsNonce,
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
			featureRequest: `https://bplugins.com/products/${slug}/roadmap-and-ideas/`,
		},
		freemius: {
			product_id: 8824,
			plan_id: 14971,
			public_key: 'pk_a112d1d1d66d3b480dbea5690d3ff'
		},
		startButton: {
			label: __('Start Now', 'panorama'),
			url: `${adminUrl}post-new.php?post_type=bppiv-image-viewer`
		}
	}
}

export const demoInfo = {
	demos: [
		{
			icon: ``,
			title: __('Image 3D', 'panorama'),
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-image-3d/'
		},
		{
			icon: ``,
			title: __('Image 360°', 'panorama'),
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-image-360/'
		},
		{
			icon: ``,
			title: __('Video', 'panorama'),
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-video/'
		},
		{
			icon: ``,
			title: __('Video 360°', 'panorama'),
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-video-360/'
		},
		{
			icon: ``,
			title: __('Gallery (Pro)', 'panorama'),
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-gallery/'
		},
		{
			icon: ``,
			title: __('Tour 360° (Pro)', 'panorama'),
			type: 'iframe',
			url: 'https://bblockswp.com/demo/panorama-tour-360/'
		},
		{
			icon: ``,
			title: __('Google Street View', 'panorama'),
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
		label: __('Buy Now ➜', 'panorama')
	},
	featured: {
		selected: 3,
	}
})

export const welcomeInfo = (adminUrl) => ({
	keywords: [__('360° Image', 'panorama'), __('360° Video', 'panorama'), __('Virtual Tour', 'panorama'), __('Gutenberg Block', 'panorama'), __('Shortcode', 'panorama'), __('Google Street View', 'panorama'), __('Product Spot', 'panorama')],
	keywordsLabel: __('Features', 'panorama'),
	gettingStarted: {
		tabs: [
			{
				key: 'gutenberg',
				label: __('Gutenberg', 'panorama'),
				icon: gutenbergTabIcon,
				steps: [
					{
						num: 1,
						title: __('Add the Panorama Block', 'panorama'),
						body: __('Open the block editor on any page or post. Click the <strong>+</strong> icon in the top-left corner or search for <strong>Panorama</strong> blocks (like Image 360°, Video 360° or 360° Virtual Tour) to insert them.', 'panorama'),
						link: { url: `${adminUrl}post-new.php?post_type=page`, label: __('Open Editor', 'panorama') }
					},
					{
						num: 2,
						title: __('Select Media Source', 'panorama'),
						body: __('Choose your panoramic image or video file from your Media Library or upload a new one. For a 360° Virtual Tour, add scenes and hotspots.', 'panorama')
					},
					{
						num: 3,
						title: __('Configure Settings & Publish', 'panorama'),
						body: __('Set the viewer options, such as auto-rotate, its speed and the control bar, in the block sidebar. Save and publish your post/page.', 'panorama')
					}
				]
			},
			{
				key: 'shortcode',
				label: __('Shortcode', 'panorama'),
				icon: shortcodeTabIcon,
				steps: [
					{
						num: 1,
						title: __('Create a New Panorama', 'panorama'),
						body: __('Navigate to <strong>Panorama -> Add New</strong>. Give your panorama viewer a title and configure your media and options.', 'panorama'),
						link: { url: `${adminUrl}post-new.php?post_type=bppiv-image-viewer`, label: __('Add New', 'panorama') }
					},
					{
						num: 2,
						title: __('Configure Settings', 'panorama'),
						body: __('Upload your 360° image or video, set the display options, and click <strong>Publish</strong>.', 'panorama')
					},
					{
						num: 3,
						title: __('Copy & Paste Shortcode', 'panorama'),
						body: __('Copy the generated shortcode (e.g. <code>[panorama id="123"]</code>) from the viewer editing screen or the viewer list, and paste it into any page, post, or widget.', 'panorama')
					}
				]
			},
			{
				key: 'elementor',
				label: __('Elementor', 'panorama'),
				icon: elementorTabIcon,
				steps: [
					{
						num: 1,
						title: __('Open Elementor Editor', 'panorama'),
						body: __('Open the Elementor editor on any page or post and find the <strong>Panorama Viewer</strong> category in the widgets panel (or search for "Panorama").', 'panorama')
					},
					{
						num: 2,
						title: __('Add a Panorama Widget', 'panorama'),
						body: __('Drag a widget such as <strong>Image 360°</strong>, <strong>Video 360°</strong>, <strong>360° Virtual Tour</strong> or <strong>Product Spot</strong> into your layout and set it up right in Elementor. For virtual tours, click <strong>Edit Hotspots</strong> to place hotspots visually.', 'panorama')
					},
					{
						num: 3,
						title: __('Reuse a Saved Panorama (Optional)', 'panorama'),
						body: __('Already created panoramas in the dashboard? Use the <strong>Saved Panorama</strong> widget to pick one, or paste its shortcode (e.g. <code>[panorama id="123"]</code>) into Elementor\'s Shortcode widget.', 'panorama'),
						link: { url: `${adminUrl}edit.php?post_type=bppiv-image-viewer`, label: __('All Panoramas', 'panorama') }
					}
				]
			}
		]
	},
	changelogs: [
		{
			type: 'new',
			version: '1.9.3 - 23 Dec, 2026',
			list: [
				__('<strong>Security:</strong> Viewers start only with the settings the plugin prints, so markup or shortcode text typed into a post cannot start a viewer, change its styles or load Google Maps. The settings script is escaped where it is printed. Colours, style values and hotspot icons can no longer load outside files, Virtual Tour and Image 360 texts are cleaned before they are shown, and form data is sanitized when it is read.', 'panorama'),
				__('<strong>Removed:</strong> The Gallery and Tour 360° blocks and panorama types moved to Panorama Pro in 1.9.2. Saved content and settings are kept: editors see a short note, and they show again with Pro.', 'panorama'),
				__('<strong>Update:</strong> Image 3D, Video, Video 360 and Panorama - Gutenberg Block use Photo Sphere Viewer 5.15.1 instead of Panolens.js, three.js r117 and Video.js. Product Spot tooltips use Floating UI.', 'panorama'),
				__('<strong>Update:</strong> Google Street View uses the Google Maps JavaScript API with your own API key (Help & Demos > Settings).', 'panorama'),
				__('<strong>Update:</strong> Font Awesome 7.3.1 and the latest npm libraries. Unused Codestar fields (Chosen, date pickers) are removed.', 'panorama'),
				__('<strong>Improvement:</strong> Help & Demos opens once after activation, and the Freemius notice shows only on the plugin\'s pages.', 'panorama'),
				__('<strong>Improvement:</strong> Front-end pages load no editor scripts, and the plugin\'s CSS applies only to its own blocks.', 'panorama'),
				__('<strong>Fix:</strong> Blocks in the Widgets editor, two Virtual Tours on one page, the Product Spot "Active Colors" setting, posts with the Gutenberg block showing unsaved changes, and texts that could not be translated.', 'panorama'),
				__('<strong>Tweak:</strong> Requires WordPress 6.6. Blocks, element ids and editor helpers get bppiv- names; the old block class names keep working.', 'panorama'),
			]
		},
		{
			type: 'new',
			version: '1.9.2 - 14 Dec, 2026',
			list: [
				__('<strong>New:</strong> Analytics shows Today, 7, 30 and 90 days. New prefixed shortcodes [bppiv_virtual_tour] and [bppiv_product_spot]; the old names keep working.', 'panorama'),
				__('<strong>New:</strong> A "Click our demo image" link adds a demo 360° image or video with one click, and every setting has a short help text.', 'panorama'),
				__('<strong>Security:</strong> Shortcodes render only their own block and escape the output. Settings are saved only by users who can edit them, and Product Spot icons are saved as safe SVG.', 'panorama'),
				__('<strong>Security:</strong> Updated Pannellum to 2.5.7 and Video.js to 7.21.7, and removed the obfuscated PanoMoments code from Panolens.js.', 'panorama'),
				__('<strong>Privacy:</strong> Dashboard images, plans and plugin lists are bundled, so nothing loads from other servers. Analytics keeps only what the free page shows, for 90 days, and skips bots.', 'panorama'),
				__('<strong>Improvement:</strong> No locked or Pro-only settings, lock icons or limits in the free plugin. Virtual Tours and Product Spots have unlimited scenes and hotspots.', 'panorama'),
				__('<strong>Improvement:</strong> Scripts and styles load only where they are needed, libraries ship as readable code, and the readme links the source code and lists every external service and library.', 'panorama'),
				__('<strong>Fix:</strong> Video mute button, the empty Video 360 control bar, the cut-off control bar on videos that are not 16:9, several Street View viewers on one page, and the WooCommerce Product Spot editor.', 'panorama'),
				__('<strong>Fix:</strong> Every text uses the panorama text domain, right-to-left styles load, and the "Save" button text can be translated.', 'panorama'),
				__('<strong>Tweak:</strong> CSS names and Product Spot classes and ids use the plugin prefix, and the free and Pro lists match what each version includes.', 'panorama'),
				__('<strong>Removed:</strong> The Black Friday page, the QR Code upsell panel, an old admin style sheet and unused Pro-only code.', 'panorama'),
			]
		},
		{
			type: 'new',
			version: '1.9.0 - 18 Nov, 2026',
			list: [
				__('<strong>New:</strong> Elementor widgets for all panorama types — 360° Image, 3D Image, Video, 360° Video, Google Street View, Virtual Tour, Product Spot and Saved Panorama.', 'panorama'),
				__('<strong>New:</strong> Live preview in the panorama settings and the WooCommerce product panorama settings.', 'panorama'),
				__('<strong>New:</strong> Volume control for Panorama Video: a volume button and slider in the player, and a Default Volume setting for the volume the video starts at.', 'panorama'),
				__('<strong>New:</strong> "Today" date range in the Analytics dashboard.', 'panorama'),
				__('<strong>Improved:</strong> Block settings show the help for each field in a "?" tooltip, like the panorama settings.', 'panorama'),
				__('<strong>Improved:</strong> Panorama Video player: the control bar sits at the bottom of the video and the progress bar uses the full width.', 'panorama'),
				__('<strong>Improved:</strong> Virtual Tour fullscreen keeps the scene and hotspot list and the hotspot popups on screen.', 'panorama'),
				__('<strong>Improved:</strong> The Virtual Tour hotspot editor lists scenes by their titles instead of their IDs.', 'panorama'),
				__('<strong>Improved:</strong> A panorama with no image or video yet shows a short note to people who can edit it, instead of an empty viewer.', 'panorama'),
				__('<strong>Fixed:</strong> Dragging a new Virtual Tour hotspot in the block editor: the "+" now stays under the cursor.', 'panorama'),
				__('<strong>Fixed:</strong> Google Street View shortcode caused a fatal error on PHP 7.1 and 7.2.', 'panorama'),
				__('<strong>Fixed:</strong> Gallery "Load More" could open the wrong item, and the popup close button went outside the viewer.', 'panorama'),
				__('<strong>Fixed:</strong> Some Google Street View and Video options were missing in the block editor and panorama settings.', 'panorama'),
				__('<strong>Fixed:</strong> Video 360° player controls stayed hidden when Autoplay was on.', 'panorama'),
				__('<strong>Fixed:</strong> A panorama in the Trash was still shown by its shortcode to logged-in admins.', 'panorama'),
				__('<strong>Fixed:</strong> The Upgrade to Pro button in the panorama settings opened a page that does not exist.', 'panorama'),
				__('<strong>Security:</strong> Hardened viewer output, the embed script, analytics tracking and the CSV export.', 'panorama')
			]
		}
	],
	changelogsLimit: 1,
	changelogsReadMoreLabel: __('View More Changelogs', 'panorama'),
	proFeatures: [
		__('Original Resolution Images — show large panoramas at the size you uploaded them for a sharper view.', 'panorama'),
		__('Scene Transitions — Crossfade, Zoom & Walk-Through, Dip to Black and Blur effects between tour scenes.', 'panorama'),
		__('Floor Plan Mini-Map — a dot for each scene, the visitor\'s view direction and click-to-go navigation.', 'panorama'),
		__('QR Code — a printable QR code for every page or panorama with a 360° view, to open the tour on a phone.', 'panorama'),
		__('Pro options in the Elementor widgets, the same as in the blocks.', 'panorama'),
		__('More analytics: engagement trend chart, top clicked hotspots, content performance table and CSV export.', 'panorama'),
		__('Interactive WooCommerce Product Hotspots with price badges and instant Add to Cart.', 'panorama'),
		__('WooCommerce product 360° video.', 'panorama'),
		__('Rich Image, Video, and Product hotspots in Multi-Scene Virtual Tours.', 'panorama'),
		__('Preview Cover Image with custom load button for faster page loading speed.', 'panorama'),
		__('Auto-rotate inactivity delay in Image 360, Image 3D, Street View and 360 video (Virtual Tours have it in the free plugin).', 'panorama'),
		__('Responsive Panorama Gallery & Grid layouts with Load More pagination.', 'panorama'),
		__('360° Video Picture-in-Picture mode and playback speed controls (0.5x to 2x).', 'panorama'),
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
                    "title": "Video control bar on/off, and Progress Bar and Play/Pause switches in Video 360."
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

import { __ } from '@wordpress/i18n';

export const panoTypes = [
	{ label: __('Image', 'panorama'), value: 'image' },
	{ label: __('Video', 'panorama'), value: 'video' }
]

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'panorama') },
	{ name: 'style', title: __('Style', 'panorama') }
];
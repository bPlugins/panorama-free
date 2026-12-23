import { __ } from '@wordpress/i18n';
import './post.scss';

// Shows a message in the field's tooltip for a moment.
const showTooltip = (tooltip, text) => {
	tooltip.textContent = text;
	setTimeout(() => {
		tooltip.textContent = __('Copy To Clipboard', 'panorama');
	}, 1500);
};

// Copies the shortcode of a field in the panoramas, virtual tours and product spots lists.
const copyShortcode = (wrapper) => {
	const input = wrapper.querySelector('input');
	const tooltip = wrapper.querySelector('.bppiv-admin-shortcode__tooltip');
	if (!input || !tooltip) {
		return;
	}
	const done = () => showTooltip(tooltip, __('Copied Successfully!', 'panorama'));
	const failed = () => showTooltip(tooltip, __('Press Ctrl+C to copy', 'panorama'));

	input.select();
	if (window.navigator.clipboard && window.isSecureContext) {
		window.navigator.clipboard.writeText(input.value).then(done, failed);
		return;
	}
	let copied = false;
	try {
		copied = document.execCommand('copy');
	} catch (e) {
		copied = false;
	}
	(copied ? done : failed)();
};

// The shortcode fields copy their shortcode on click (no inline onclick attribute).
document.addEventListener('click', (e) => {
	const wrapper = e.target.closest && e.target.closest('.bppiv-admin-shortcode');
	if (wrapper && e.target.closest('input')) {
		copyShortcode(wrapper);
	}
});

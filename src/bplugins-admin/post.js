import './post.scss';

const __ = (text) => (window.wp && window.wp.i18n ? window.wp.i18n.__(text, 'panorama') : text);

window.copyBPlAdminShortcode = id => {
	const input = document.querySelector('#bPlAdminShortcode-' + id + ' input');
	const tooltip = document.querySelector('#bPlAdminShortcode-' + id + ' .tooltip');
	if (!input || !tooltip) {
		return;
	}
	input.select();
	input.setSelectionRange(0, 30);
	document.execCommand('copy');
	tooltip.textContent = __('Copied Successfully!');
	setTimeout(() => {
		tooltip.textContent = __('Copy To Clipboard');
	}, 1500);
};

// The shortcode fields in the players lists copy their shortcode on click (no inline onclick attribute).
document.addEventListener('click', (e) => {
	const input = e.target.closest && e.target.closest('.bPlAdminShortcode input');
	if (!input) {
		return;
	}
	const wrapper = input.closest('.bPlAdminShortcode');
	const id = wrapper && wrapper.id ? wrapper.id.replace('bPlAdminShortcode-', '') : '';
	if (id) {
		window.copyBPlAdminShortcode(id);
	}
});

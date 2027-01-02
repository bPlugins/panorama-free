import DOMPurify from 'dompurify';

// Icons may be inline SVG or simple HTML (e.g. <i class="...">); scripts/handlers are stripped.
// Hotspot icons: shapes and text only. Nothing that loads a file (images, links, style, url() other than a gradient
// or clip path inside the icon) is kept.
const LOCAL_REF = /^\s*url\(\s*#[A-Za-z][\w.-]*\s*\)\s*$/;
const dropIconUrls = (node, data) => {
	// A backslash can hide "url" from this test (\75 rl), and no icon needs one.
	if (/url|\\/i.test(data.attrValue || '') && !LOCAL_REF.test(data.attrValue)) {
		data.keepAttr = false;
	}
};

export const sanitizeIcon = (html) => {
	DOMPurify.addHook('uponSanitizeAttribute', dropIconUrls);
	try {
		return DOMPurify.sanitize(typeof html === 'string' ? html : '', {
			USE_PROFILES: { html: true, svg: true, svgFilters: true },
			FORBID_TAGS: ['style', 'foreignObject', 'image', 'img', 'use', 'a', 'feImage', 'video', 'audio', 'source', 'picture'],
			FORBID_ATTR: ['style', 'href', 'xlink:href', 'src', 'srcset', 'action', 'formaction', 'background', 'poster'],
		});
	} finally {
		DOMPurify.removeHook('uponSanitizeAttribute', dropIconUrls);
	}
};

// For controls that compare the icon string (e.g. IconLibrary's active state): keeps the
// original string when it is already clean, otherwise falls back to the sanitized markup.
export const getSafeIconValue = (html) => {
	if (typeof html !== 'string' || !html) return html;
	const clean = sanitizeIcon(html);
	return DOMPurify.removed.length ? clean : html;
};

// Rich text (RichText output such as title, description, button text). A <style> element would style the whole page,
// so it is never kept, and a style attribute is dropped when it is not safe (see isSafeCss below); colours
// and other inline formatting stay.
export const sanitizeHTML = (html) => {
	DOMPurify.addHook('uponSanitizeAttribute', dropStyleThatLoadsFiles);
	try {
		return DOMPurify.sanitize(typeof html === 'string' ? html : '', {
			ADD_ATTR: ['target'],
			FORBID_TAGS: ['style'],
		});
	} finally {
		DOMPurify.removeHook('uponSanitizeAttribute', dropStyleThatLoadsFiles);
	}
};

// Allows http(s), mailto, tel and relative URLs; anything else (javascript:, data:, …) becomes ''.
export const safeUrl = (url) => {
	if (typeof url !== 'string') return '';
	const trimmed = url.trim();
	const compact = [...trimmed].filter((ch) => ch.charCodeAt(0) > 32).join('');
	const scheme = compact.match(/^([a-z][a-z0-9+.-]*):/i);
	return !scheme || /^(https?|mailto|tel)$/i.test(scheme[1]) ? trimmed : '';
};

// Pannellum writes title, author and hotspot `text` with innerHTML
// (its escapeHTML option is off), so these are cleaned before a config reaches it.
const escapeText = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const sanitizePannellumNode = (node) => {
	if (!node || typeof node !== 'object') return node;
	const clean = { ...node };
	// Not settings of this plugin, and Pannellum joins them into HTML (the byline label and the author link).
	delete clean.strings;
	delete clean.authorURL;
	// A value that is not a string (a list, an object) is never passed on.
	['title', 'previewTitle'].forEach((key) => {
		if (key in clean) clean[key] = sanitizeHTML(clean[key]);
	});
	// Pannellum inserts the author into the byline label ("by %s") with String.replace, so the author is plain text
	// and "$" is written as an entity (it would otherwise insert parts of the label).
	['author', 'previewAuthor'].forEach((key) => {
		if (key in clean) clean[key] = typeof clean[key] === 'string' ? escapeText(clean[key]).replace(/\$/g, '&#36;') : '';
	});
	if (Array.isArray(clean.hotSpots)) {
		clean.hotSpots = clean.hotSpots.map((spot) => {
			if (!spot || typeof spot !== 'object') return spot;
			// Pannellum copies hotspot.attributes onto the link element; the plugin never uses it.
			const { attributes, ...rest } = spot; // eslint-disable-line no-unused-vars
			return 'text' in rest ? { ...rest, text: sanitizeHTML(rest.text) } : rest;
		});
	}
	return clean;
};

export const sanitizePannellumConfig = (config) => {
	const clean = sanitizePannellumNode(config);
	if (clean?.default) clean.default = sanitizePannellumNode(clean.default);
	if (clean?.scenes && typeof clean.scenes === 'object') {
		clean.scenes = Object.fromEntries(Object.entries(clean.scenes).map(([id, scene]) => [id, sanitizePannellumNode(scene)]));
	}
	return clean;
};

// Returns window.pannellum with viewer() wrapped so every config is sanitized first.
export const guardPannellum = () => {
	const lib = window.pannellum;
	if (lib && !lib.bppivGuarded) {
		const viewer = lib.viewer;
		lib.viewer = function (container, config) {
			return viewer.call(this, container, sanitizePannellumConfig(config));
		};
		lib.bppivGuarded = true;
	}
	return lib;
};

// Characters that let a value escape its CSS declaration/rule or the <style> element (a backslash would also start a
// CSS escape, which could spell a function name in other letters).
const CSS_BREAKOUT_CHARS = /[<>{};\\]/g;

// The only CSS functions a style value may use: colours, variables, maths, gradients and transforms. Anything else
// (url(), image-set(), src(), element(), expression() ...) could make the browser load a file, so a value that uses
// another function is not used at all (an empty value falls back to the default).
const ALLOWED_CSS_FUNCTIONS = new Set(['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color', 'color-mix', 'light-dark', 'var', 'calc', 'min', 'max', 'clamp', 'linear-gradient', 'radial-gradient', 'conic-gradient', 'repeating-linear-gradient', 'repeating-radial-gradient', 'repeating-conic-gradient', 'cubic-bezier', 'steps', 'translate', 'translatex', 'translatey', 'rotate', 'scale']);

// True when a CSS value (a colour, size, inline style ...) uses only the allowed functions and no @import or javascript:.
export const isSafeCss = (value) => {
	const css = String(value).replace(/\\/g, '');
	if (/@import|javascript:|expression/i.test(css)) return false;
	const functions = css.match(/[a-z_-][a-z0-9_-]*(?=\s*\()/gi) || [];
	return functions.every((name) => ALLOWED_CSS_FUNCTIONS.has(name.toLowerCase()));
};

// One style value as it may be written into CSS: the breakout characters removed, and '' for a value that is not safe.
export const sanitizeCssValue = (value) => {
	if (typeof value !== 'string') return value;
	const clean = value.replace(CSS_BREAKOUT_CHARS, '');
	return isSafeCss(clean) ? clean : '';
};

// Deep-cleans attribute values before they are interpolated into a generated style sheet, and before the colour
// controls of the block settings show them (their colour swatches are styled with the value too).
export const sanitizeStyleAttributes = (value) => {
	if (typeof value === 'string') {
		return sanitizeCssValue(value);
	}
	if (Array.isArray(value)) {
		return value.map(sanitizeStyleAttributes);
	}
	if (value && typeof value === 'object') {
		return Object.fromEntries(Object.entries(value).map(([key, val]) => [key, sanitizeStyleAttributes(val)]));
	}
	return value;
};

// DOMPurify hook of sanitizeHTML: an inline style that is not safe (see isSafeCss) is removed.
function dropStyleThatLoadsFiles(node, data) {
	if (data.attrName === 'style' && !isSafeCss(data.attrValue || '')) {
		data.keepAttr = false;
	}
}

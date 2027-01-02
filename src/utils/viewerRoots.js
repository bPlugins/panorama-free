/**
 * Keeps track of mounted viewer roots so viewers whose element was removed
 * from the page can be unmounted.
 *
 * On a normal page nothing is ever removed, so this does nothing. In the
 * Elementor editor a widget is re-rendered on every settings change; without
 * this, the old viewers would keep their WebGL contexts and animation loops
 * running, and old videos would keep playing in the background.
 */
const roots = [];

export const trackRoot = (el, root) => {
	roots.push({ el, root });
	return root;
};

export const unmountDetachedRoots = () => {
	for (let i = roots.length - 1; i >= 0; i--) {
		if (!roots[i].el.isConnected) {
			try {
				roots[i].root.unmount();
			} catch (e) {
				// The root may already be gone; nothing else to clean up.
			}
			roots.splice(i, 1);
		}
	}
};

/**
 * Runs the function when the page is ready. A script optimizer can run a view script after the page has loaded; then
 * the "DOMContentLoaded" event is already over, and the function runs at once.
 */
export const onPageReady = (fn) => {
	if ('loading' === document.readyState) {
		document.addEventListener('DOMContentLoaded', () => fn());
	} else {
		fn();
	}
};

/** Element ids the plugin gives its viewers (bppiv_viewer_id) and editor previews (block-<clientId>). */
const SAFE_ID = /^[A-Za-z][\w-]{0,99}$/;

export const isSafeId = (id) => typeof id === 'string' && SAFE_ID.test(id);

// A plain object only: an element typed into a post with the same id as a global is not one.
const isPlainObject = (value) => Boolean(value) && value.constructor === Object;

const mountedEls = new WeakSet();
const usedData = new WeakSet();

/**
 * The settings the server printed for this viewer (window.bppivViewers, keyed by the element id), or null.
 *
 * Settings, ids and keys are never read from the page markup, so markup typed into a post cannot start a viewer or
 * change its settings. Each element and each printed settings object is used once.
 */
export const readAttributes = (el) => {
	const id = el?.id;
	if (!el || mountedEls.has(el) || !isSafeId(id)) {
		return null;
	}

	const viewers = window.bppivViewers;
	const data = isPlainObject(viewers) && Object.prototype.hasOwnProperty.call(viewers, id) ? viewers[id] : null;
	if (!isPlainObject(data) || usedData.has(data)) {
		return null;
	}

	mountedEls.add(el);
	usedData.add(data);
	return data;
};

// The editor's preview device ("desktop", "tablet" or "mobile"). The post editor and the site editor have the
// core/editor store; the Widgets and Customizer editors do not, so there the device is always "desktop".
export const getEditorDevice = (select) => {
	const device = select('core/editor')?.getDeviceType?.();
	return typeof device === 'string' && device ? device.toLowerCase() : 'desktop';
};

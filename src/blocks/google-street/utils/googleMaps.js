// Loads the Google Maps JavaScript API once per page, with the site owner's API key, and resolves with google.maps.
// Only Street View viewers call this, and only when a key is set.
let loading = null;

export const loadGoogleMaps = (apiKey) => {
	if (window.google?.maps?.StreetViewPanorama) {
		return Promise.resolve(window.google.maps);
	}
	if (loading) {
		return loading;
	}
	loading = new Promise((resolve, reject) => {
		window.bppivGoogleMapsLoaded = () => resolve(window.google.maps);
		const script = document.createElement('script');
		script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly&loading=async&callback=bppivGoogleMapsLoaded`;
		script.async = true;
		script.onerror = () => {
			loading = null;
			reject(new Error('Google Maps could not be loaded.'));
		};
		document.head.appendChild(script);
	});
	return loading;
};

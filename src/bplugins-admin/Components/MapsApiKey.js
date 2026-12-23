import { useState, useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import useWPAjax from '../../../../bpl-tools/hooks/useWPAjax';

// Settings card: the site owner's Google Maps API key, used by the Google Street View viewers.
const MapsApiKey = ({ googleMapsApiKey = '', settingsNonce }) => {
	const [apiKey, setApiKey] = useState(googleMapsApiKey);
	const [notice, setNotice] = useState(null);

	const { data, saveData, isLoading, error } = useWPAjax('bppivSaveMapsApiKey', { nonce: settingsNonce }, false);

	useEffect(() => {
		if (data) {
			setApiKey(data.apiKey);
			setNotice({ type: 'success', text: data.message });
		}
	}, [data]);

	useEffect(() => {
		if (error) {
			setNotice({ type: 'warning', text: error?.message || __('Failed to save setting.', 'panorama') });
		}
	}, [error]);

	const onSubmit = (e) => {
		e.preventDefault();
		setNotice(null);
		saveData({ apiKey: apiKey.trim() });
	};

	return <div className='bPlDashboardSettings bPlDashboardCard bppiv-maps-key'>
		<h2>{__('Google Maps API Key', 'panorama')}</h2>

		<p>{__('The Google Street View block, shortcode and Elementor widget show Street View with the Google Maps JavaScript API, which needs your own API key. Without a key, Street View viewers show a notice and nothing is loaded from Google.', 'panorama')}</p>

		<p>
			<a href='https://developers.google.com/maps/documentation/javascript/get-api-key' target='_blank' rel='noopener noreferrer'>{__('How to get a Google Maps API key', 'panorama')}</a>
		</p>

		<form className='settingsControl' onSubmit={onSubmit}>
			<input type='text' className='regular-text' value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder={__('Paste your API key', 'panorama')} aria-label={__('Google Maps API key', 'panorama')} autoComplete='off' spellCheck='false' />
			<button type='submit' className='button button-primary' disabled={isLoading}>{isLoading ? __('Saving…', 'panorama') : __('Save', 'panorama')}</button>
		</form>

		{notice && <div className={`settingsNotice ${notice.type}`}>{notice.text}</div>}
	</div>;
};
export default MapsApiKey;

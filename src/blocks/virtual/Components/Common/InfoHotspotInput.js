import { __ } from '@wordpress/i18n';
const InfoHotspotInput = ({ popupData, setPopupData }) => {
    return (
        <div className='infoWrap'>
            <h3>{__('Setup Info Hotspot', 'panorama')}</h3>
            <hr />
            <div className='infoChildWrap'>
                <label className='label' htmlFor="hotspotText">{__('Label:', 'panorama')}</label>
                <div>
                    <input
                        id="hotspotText"
                        type="text"
                        placeholder={__('Input text label...', 'panorama')}
                        value={popupData.text}
                        onChange={(e) => setPopupData({ ...popupData, text: e.target.value })}
                        className='infoInput'
                    />
                    <p>{__('Enter a label', 'panorama')}</p>
                </div>
            </div>
        </div>
    );
};

export default InfoHotspotInput;
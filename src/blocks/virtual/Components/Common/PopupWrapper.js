import { __ } from '@wordpress/i18n';
import TypeSelectionButtons from './TypeSelectionButtons';
import InfoHotspotInput from './InfoHotspotInput';
import SceneHotspotInput from './SceneHotspotInput';
import LinkHotspotInput from './LinkHotspotInput';
import SaveCancelButtons from './SaveCancelButtons';

const PopupWrapper = ({ scenes, setAttributes, currentScene, popupData, setPopupData, hotspotData, isDropdownOpen, setIsDropdownOpen, setTempHotspot, handleSaveHotspot }) => {
    return (
        <div className="popupWrapper">
            <div className='selectSceneOrInfo'>{__('What do you want to add at this point?', 'panorama')}</div>
            <TypeSelectionButtons {...{ popupData, setPopupData }} />

            {popupData.type === 'info' && <InfoHotspotInput {...{ popupData, setPopupData }} />}

            {popupData.type === 'scene' && (<SceneHotspotInput {...{ scenes, setAttributes, currentScene, popupData, setPopupData, hotspotData, isDropdownOpen, setIsDropdownOpen, setTempHotspot }} />)}

            {popupData.type === 'link' && <LinkHotspotInput {...{ popupData, setPopupData }} />}

            <SaveCancelButtons
                onSave={handleSaveHotspot}
                onCancel={() => {
                    setPopupData(null);
                    setTempHotspot(null);
                }}
                popupData={popupData}
            />
        </div>
    );
};

export default PopupWrapper;
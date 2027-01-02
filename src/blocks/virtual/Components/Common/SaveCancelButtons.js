import { __ } from '@wordpress/i18n';
const SaveCancelButtons = ({ onSave, onCancel, popupData }) => {

    return (
        <div className='saveAndCancelWrap'>
            {popupData.type && (
                <button onClick={onSave} className="saveBtn" >
                    {popupData.type === 'scene' ? __('Save Scene', 'panorama') : popupData.type === 'info' ? __('Save Info', 'panorama') : popupData.type === 'link' ? __('Save Link', 'panorama') : popupData.type === 'default-view' ? __('Save Default View', 'panorama') : __('Save', 'panorama')}
                </button>
            )}
            <button
                className="closeBtn"
                onClick={onCancel}
            >
                {__('Cancel', 'panorama')}
            </button>
        </div>
    );
};

export default SaveCancelButtons;
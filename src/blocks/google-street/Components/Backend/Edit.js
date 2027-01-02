import { __ } from '@wordpress/i18n';
import { useState } from "react";
import { useBlockProps } from "@wordpress/block-editor";
import { withSelect } from "@wordpress/data";
import Style from "../Common/Style";
import Settings from "./Settings/Settings";
import GoogleStreetViewer from "../Common/GoogleStreetViewer";
import { getEditorDevice } from "../../../../utils/editorDevice";

const Edit = (props) => {
  const { attributes, setAttributes, clientId, device, isSelected } = props;
  const { panoId } = attributes;
  const [inputValue, setInputValue] = useState("");

  return (
    <>
      <Settings {...{ attributes, setAttributes, device }} />

      <div {...useBlockProps()}>
        <Style
          attributes={attributes}
          id={`block-${clientId}`}
          device={device}
        />

        {!isSelected && <div className="bPlBlockBeforeSelect"></div>}

        <div className="bppiv-google-street-viewer bBlocksGoogleStreetViewer">
          {panoId ? (
            <GoogleStreetViewer attributes={attributes} setAttributes={setAttributes} apiKey={window.bppivMaps?.apiKey || ""} isButton={true} isBackend={true} isSelected={isSelected} />
          ) : (
            <div className="container">
              <div className="content">
                <div className="icon">🗺️</div>
                <p className="description">{__('Enter a panorama ID to get started.', 'panorama')}</p>
                <div className="input-group">
                  <input
                    type="text"
                    placeholder={__('Enter Google Street View Panorama ID', 'panorama')}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value.trim())}
                  />
                  <button
                    onClick={() => setAttributes({ panoId: inputValue.trim() })}
                    className={!inputValue ? "disabled-btn" : "active-btn"}
                  >
                    {__('Apply', 'panorama')}
                  </button>

                </div>
                <small className="exampleId">{__('Example Panorama ID:', 'panorama')} JmSoPsBPhqWvaBmOqfFzgA</small>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
export default withSelect((select) => {
  return {
    device: getEditorDevice(select),
  };
})(Edit);

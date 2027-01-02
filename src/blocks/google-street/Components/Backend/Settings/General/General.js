import { PanelBody, RangeControl, TextControl, ToggleControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { updateData } from "../../../../../../../../bpl-tools/utils/functions";
import { useState } from "@wordpress/element";

const General = ({ attributes, setAttributes }) => {
  const { panoId, options = {} } = attributes;
  const { initialView = false, hideDefaultCtrl = false, autoRotate = true, autoRotateSpeed = 1 } = options;
  const [showHelp, setShowHelp] = useState(false);

  return (<>
    <PanelBody
      className="bPlPanelBody"
      title={__("View Adjustment Controls", "panorama")}
    >
      <TextControl
        label={__("Panorama ID", "panorama")}
        placeholder={__("Enter Panorama ID", "panorama")}
        help={
          <span
            style={{
              color: "#2271b1",
              cursor: "pointer",
              fontSize: "12px",
              textDecoration: "underline",
            }}
            onClick={() => setShowHelp(true)}
          >
            {__('How to find Panorama ID?', 'panorama')}
          </span>
        }
        value={panoId}
        onChange={(v) =>
          setAttributes({ panoId: updateData(panoId, v.trim()) })
        }
      />

      {panoId && (
        <>
        <ToggleControl
          className="bPlMT15"
          checked={initialView}
          label={__("Set As Initial View Button", "panorama")}
          help={__(
            "Shows a button on the viewer that lets you save the current camera angle as the initial view.",
            "panorama"
          )}
          onChange={(v) =>
            setAttributes({
              options: updateData(options, v, "initialView"),
            })
          }
        />

        <ToggleControl
          className="bPlMT15"
          checked={hideDefaultCtrl}
          label={__("Hide Default Control", "panorama")}
          onChange={(v) =>
            setAttributes({
              options: updateData(options, v, "hideDefaultCtrl"),
            })
          }
        />

        <ToggleControl
          className="bPlMT10"
          checked={autoRotate}
          label={__("Auto Rotate", "panorama")}
          onChange={(v) =>
            setAttributes({
              options: updateData(options, v, "autoRotate"),
            })
          }
        />

        {autoRotate && (
          <RangeControl
            className="bPlMT20"
            label={__("Auto Rotate Speed", "panorama")}
            value={autoRotateSpeed}
            allowReset
            onChange={(v) =>
              setAttributes({
                options: updateData(options, v, "autoRotateSpeed"),
              })
            }
            min={-100}
            max={100}
            step={0.1}
          />
        )}
        </>
      )}

    </PanelBody>

    {showHelp && (
      <div className="panorama-help-modal">
        <div className="content">
          <h3>{__('How to Find Google Street View Panorama ID', 'panorama')}</h3>

          <ol>
            <li>{__('Open Google Maps', 'panorama')}</li>
            <li>{__('Search your location', 'panorama')}</li>
            <li>{__('Drag the yellow Street View icon onto a road', 'panorama')}</li>
            <li>{__('Copy the URL from your browser', 'panorama')}</li>
            <li>{__('Find !1s in the URL (older links: panoid=)', 'panorama')}</li>
            <li>{__('Copy the text after it, up to the next !', 'panorama')}</li>
          </ol>

          <p><b>{__('Example:', 'panorama')}</b></p>
          <code>
            https://www.google.com/maps/@...!1sJmSoPsBPhqWvaBmOqfFzgA!2e0...
          </code>

          <p><b>{__('Panorama ID:', 'panorama')}</b></p>
          <code>JmSoPsBPhqWvaBmOqfFzgA</code>

          <button
            className="close"
            onClick={() => setShowHelp(false)}
          >
            {__('Close', 'panorama')}
          </button>
        </div>
      </div>
    )}

  </>
  );
};

export default General;

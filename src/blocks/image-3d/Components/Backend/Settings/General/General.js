import { PanelBody, RangeControl, ToggleControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import DemoMedia from "../../../../../../components/DemoMedia/DemoMedia";
import { InlineMediaUpload, Notice } from "../../../../../../../../bpl-tools/Components";
import { updateData } from '../../../../../../../../bpl-tools/utils/functions';

const General = ({ attributes, setAttributes }) => {
  const { imageUrl, options } = attributes;
  const {
    autoRotate,
    autoRotateSpeed,
    hideDefaultCtrl,
    initialView = false,
  } = options;

  return (
    <PanelBody
      className="bPlPanelBody"
      title={__("View Adjustment Controls", "panorama")}
    >
      <InlineMediaUpload
        label={__("Image URL", "panorama")}
        placeholder={__("Enter or upload image URL", "panorama")}
        value={imageUrl}
        onChange={(v) => {
          setAttributes({ imageUrl: updateData(imageUrl, v) });
        }}
      />
      <DemoMedia type="image3d" onUse={(v) => setAttributes({ imageUrl: updateData(imageUrl, v) })} />

      <ToggleControl
        className="bPlMT20"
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

      <ToggleControl
        className={autoRotate ? "bPlMT15" : "bPlMT10"}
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

      <Notice status='info' isIcon={true}>
        {__('The Device Motion Button (with Colors and Hover Colors) is available in the Pro version.', 'panorama')}
      </Notice>
    </PanelBody>
  );
};

export default General;

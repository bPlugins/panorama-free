import { PanelBody, RangeControl, ToggleControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import DemoMedia from "../../../../../../components/DemoMedia/DemoMedia";
import NewBadge from "../../../../../../components/NewBadge/NewBadge";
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

      <Notice status='premium' isIcon={true} className="mt15">
        <strong>{__("Original Resolution", "panorama")}</strong><NewBadge />{" "}
        {__("With Pro, show your image at the size you uploaded it instead of the 2560px copy WordPress makes of big images, for a sharper panorama.", "panorama")}
      </Notice>

      <ToggleControl
        className="mt20"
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
          className="mt20"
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
        className={autoRotate ? "mt15" : "mt10"}
        checked={hideDefaultCtrl}
        label={__("Hide Default Control", "panorama")}
        onChange={(v) =>
          setAttributes({
            options: updateData(options, v, "hideDefaultCtrl"),
          })
        }
      />

      <ToggleControl
        className="mt10"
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

      <Notice status='premium' isIcon={true}>
        {__('Auto Rotate Inactivity Delay & Device Motion Button (with Colors, Hover Colors) are available in the Pro version.', 'panorama')}
      </Notice>
    </PanelBody>
  );
};

export default General;

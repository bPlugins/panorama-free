import { PanelBody, RangeControl, ToggleControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import DemoMedia from "../../../../../../components/DemoMedia/DemoMedia";
import { InlineMediaUpload } from "../../../../../../../../bpl-tools/Components";
import { updateData } from "../../../../../../../../bpl-tools/utils/functions";
import NewBadge from "../../../../../../components/NewBadge/NewBadge";

const General = ({ attributes, setAttributes }) => {
  const { videoUrl, options } = attributes;
  const {
    autoplay,
    loop,
    muted,
    controlBar,
    volume = true,
    defaultVolume = 100,
    initialView = false,
  } = options;

  return (
    <PanelBody
      className="bPlPanelBody"
      title={__("View Adjustment Controls", "panorama")}
    >
      <InlineMediaUpload
        className="bPlMT10"
        label={__("Video URL", "panorama")}
        placeholder={__("Enter or upload video URL", "panorama")}
        types={["video"]}
        value={videoUrl}
        onChange={(v) => {
          setAttributes({ videoUrl: updateData(videoUrl, v) });
        }}
      />
      <DemoMedia type="video" onUse={(v) => setAttributes({ videoUrl: updateData(videoUrl, v) })} />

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
        className="bPlMT10"
        checked={autoplay}
        label={__("Auto Play", "panorama")}
        help={__("To enable autoplay, please make sure 'Muted' is also turned on.", "panorama")}
        onChange={(v) =>
          setAttributes({
            options: updateData(options, v, "autoplay"),
          })
        }
      />

      <ToggleControl
        className="bPlMT10"
        checked={muted}
        label={__("Muted", "panorama")}
        onChange={(v) =>
          setAttributes({
            options: updateData(options, v, "muted"),
          })
        }
      />

      <ToggleControl
        className="bPlMT10"
        checked={loop}
        label={__("Loop", "panorama")}
        onChange={(v) =>
          setAttributes({
            options: updateData(options, v, "loop"),
          })
        }
      />

      <ToggleControl
        className="bPlMT10"
        checked={controlBar}
        label={__("Control Bar", "panorama")}
        onChange={(v) =>
          setAttributes({
            options: updateData(options, v, "controlBar"),
          })
        }
      />

      {controlBar && (
        <ToggleControl
          className="bPlMT10"
          checked={volume}
          label={<>{__("Volume Control", "panorama")}<NewBadge /></>}
          help={__("A volume button and slider in the control bar, so visitors can turn the sound up or down.", "panorama")}
          onChange={(v) => setAttributes({ options: updateData(options, v, "volume") })}
        />
      )}

      <RangeControl
        className="bPlMT15"
        label={<>{__("Default Volume", "panorama")}<NewBadge /></>}
        help={__("The volume the video starts at, from 0 to 100%.", "panorama")}
        value={defaultVolume}
        min={0}
        max={100}
        step={5}
        onChange={(v) => setAttributes({ options: updateData(options, v ?? 100, "defaultVolume") })}
      />

    </PanelBody>
  );
};

export default General;

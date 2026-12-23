import { useBlockProps } from "@wordpress/block-editor";
import { __ } from "@wordpress/i18n";
import DemoMedia from "../../../../components/DemoMedia/DemoMedia";
import { withSelect } from "@wordpress/data";
import { MediaPlaceholder } from "../../../../../../bpl-tools/Components/MediaControl/MediaControl";
import Style from "../Common/Style";
import Settings from "./Settings/Settings";
import { updateData } from "../../../../../../bpl-tools/utils/functions";
import Video360Viewer from "../Common/Video360Viewer";
import { getEditorDevice } from "../../../../utils/editorDevice";

const Edit = (props) => {
  const { attributes, setAttributes, clientId, device, isSelected } = props;
  const { videoUrl } = attributes;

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

        {videoUrl ? (
          <div className="bppiv-video-360-viewer bBlocksVideo360Viewer">
            <Video360Viewer {...{ attributes, setAttributes, isButton: true, isBackend: true, isSelected }} />
          </div>
        ) : (
          <>
            <MediaPlaceholder
              icon="format-video"
              type="video"
              placeholder={__("Paste or type a video URL", "panorama")}
              onChange={({ url }) =>
                setAttributes({ videoUrl: updateData(videoUrl, url) })
              }
            />
            <DemoMedia type="video" onUse={(url) => setAttributes({ videoUrl: updateData(videoUrl, url) })} />
          </>
        )}
      </div>
    </>
  );
};
export default withSelect((select) => {
  return {
    device: getEditorDevice(select),
  };
})(Edit);

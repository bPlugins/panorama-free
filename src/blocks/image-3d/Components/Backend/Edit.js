import { useBlockProps } from "@wordpress/block-editor";
import { __ } from "@wordpress/i18n";
import DemoMedia from "../../../../components/DemoMedia/DemoMedia";
import { withSelect } from "@wordpress/data";
import { MediaPlaceholder } from "../../../../../../bpl-tools/Components/MediaControl/MediaControl";
import PanoramicImageViewer from "../Common/PanoramicImageViewer";
import Style from "../Common/Style";
import Settings from "./Settings/Settings";
import { updateData } from '../../../../../../bpl-tools/utils/functions';
import { getEditorDevice } from "../../../../utils/editorDevice";


const Edit = (props) => {
  const { attributes, setAttributes, clientId, device, isSelected } = props;
  const { imageUrl } = attributes;

  return (
    <>
      <Settings {...{ attributes, setAttributes, device }} />

      <div {...useBlockProps({ draggble: false })}>
        <Style
          attributes={attributes}
          id={`block-${clientId}`}
          device={device}
        />

        {!isSelected && <div className="bPlBlockBeforeSelect"></div>}

        {imageUrl ? (
          <div className="bppiv-image-3d-viewer bBlocksImg3dViewer" >
            <PanoramicImageViewer {...{ attributes, setAttributes, isButton: true, isBackend: true, isSelected }} />
          </div>
        ) : (
          <>
            <MediaPlaceholder
              placeholder={__("Paste or type a image URL", "panorama")}
              onChange={({ url }) =>
                setAttributes({ imageUrl: updateData(imageUrl, url) })
              }
            />
            <DemoMedia type="image3d" onUse={(url) => setAttributes({ imageUrl: updateData(imageUrl, url) })} />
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

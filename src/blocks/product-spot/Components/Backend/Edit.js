import { __ } from '@wordpress/i18n';
import { useBlockProps } from "@wordpress/block-editor";
import { withSelect } from "@wordpress/data";
import Settings from "./Settings/Settings";
import Style from "../Common/Style";
import Theme from "../Common/theme";
import Title from "./TtitleDesBack/Title";
import Description from "./TtitleDesBack/Description";
import TippyDraggble from "./TippyDraggble/TippyDraggble";

const editorParts = { Title, Description, TippyDraggble };
import DraggableHotspot from "./DraggableHotspot/DraggableHotspot";
import { updateData } from '../../../../../../bpl-tools/utils/functions';
import { MediaPlaceholder } from '../Panels/MediaPlaceholder';
import ClipBoard from '../../../../components/ClipBoard/ShortcodeBox';


const Edit = (props) => {
  const { attributes, setAttributes, clientId, device, currentPostId, CPTType } = props;
  const { img = {} } = attributes || {};

  const settingprops = {
    attributes,
    setAttributes,
    device,
    clientId
  }

  const shortcode = `[bppiv_product_spot id=${currentPostId}]`;



  return (
    <>
      {img?.url && <Settings {...settingprops} />}

      {CPTType === "product_spot" && <ClipBoard {...{ shortcode, title: __('Product Spot', 'panorama') }} />}

      <div {...useBlockProps({ draggable: false })}>
        <Style {...{ attributes, id: `block-${clientId}`, device }} />

        <div className="productSpotWrapper">
          {
            img?.url ? <div className="productSpot">
              <Theme {...{ attributes, setAttributes, Hotspot: DraggableHotspot, editorParts }} />
            </div> : <MediaPlaceholder
              placeholder={__("Paste or type a image URL", "panorama")}
              onChange={(v) =>
                setAttributes({ img: updateData(img, v) })
              }
            />
          }
        </div>
      </div>
    </>
  );
};


export default withSelect((select) => {
  const coreEditor = select("core/editor");
  const { getDeviceType } = coreEditor || { getDeviceType: () => { return 'desktop'; } };
  const currentPostId = coreEditor ? coreEditor.getCurrentPostId() : null;
  const CPTType = coreEditor && coreEditor.getCurrentPostType ? coreEditor.getCurrentPostType() : null;
  return {
    device: getDeviceType()?.toLowerCase() || 'desktop',
    currentPostId,
    CPTType
  };
})(Edit);
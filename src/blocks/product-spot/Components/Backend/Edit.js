import { __ } from '@wordpress/i18n';
import { useBlockProps } from "@wordpress/block-editor";
import { withSelect } from "@wordpress/data";
import Settings from "./Settings/Settings";
import Style from "../Common/Style";
import Theme from "../Common/theme";
import DraggableHotspot from "./DraggableHotspot/DraggableHotspot";
import { updateData } from '../../../../../../bpl-tools/utils/functions';
import { MediaPlaceholder } from '../Panels/MediaPlaceholder';
import ClipBoard from '../../../../components/ClipBoard/ShortcodeBox';
import { freeAttributes } from '../../utils/functions';


const Edit = (props) => {
  const { attributes, setAttributes, clientId, device, currentPostId, CPTType, siteUrl } = props;
  const { img = {} } = attributes || {};
  const viewAttributes = freeAttributes(attributes);

  const settingprops = {
    attributes,
    setAttributes,
    device,
    clientId
  }

  const shortcode = `[bppiv_product_spot id=${currentPostId}]`;

  const iframeUrl = `${siteUrl}/?p=${currentPostId}`;

  const embedCode = `<iframe src="${iframeUrl}" width="100%" height="600" frameborder="0" loading="lazy" allow="accelerometer; gyroscope; magnetometer; fullscreen; xr-spatial-tracking" allowfullscreen></iframe>`;



  return (
    <>
      {img?.url && <Settings {...settingprops} />}

      {CPTType === "product_spot" && <ClipBoard {...{ shortcode, embedCode, title: 'Product Spot' }} />}

      <div {...useBlockProps({ draggable: false })}>
        <Style {...{ attributes: viewAttributes, id: `block-${clientId}`, device }} />

        <div className="productSpotWrapper">
          {
            img?.url ? <div className="productSpot">
              <Theme {...{ attributes: viewAttributes, setAttributes, Hotspot: DraggableHotspot }} />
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
  const siteUrl = select('core').getSite()?.url;
  return {
    device: getDeviceType()?.toLowerCase() || 'desktop',
    currentPostId,
    CPTType,
    siteUrl
  };
})(Edit);
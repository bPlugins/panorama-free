import { getSafeIconValue } from '../../../../../../utils/sanitize';
import { __ } from "@wordpress/i18n";
import { PanelBody, SelectControl } from "@wordpress/components";
import { IconLibrary, Label, Notice } from "../../../../../../../../bpl-tools/Components";
import { updateData } from "../../../../../../../../bpl-tools/utils/functions";
import { getNextId, themeSwitch } from "../../../../utils/functions";
import HotspotItemPanel from "../../itemPanel/HotspotItemPanel";
import { themeOptions } from "../../../../utils/options";
import { InlineDetailMediaUpload } from "../../../Panels/InlineDetailMediaUpload";
import CustomItemsPanel from "../panel/CustomItemPanel";

const General = ({ attributes, setAttributes }) => {
  const { globalIcon, themeSl, img = {}, hotspots = [], activeIndex = 0 } = attributes || {};

  return (
    <>
      <PanelBody
        className="bPlPanelBody"
        title={__("Product Configuration", "panorama")}
        initialOpen={false}
      >
        <SelectControl
          label={__("Select Theme", "panorama")}
          labelPosition="left"
          help={__(
            "Some settings will be change when you will change the theme.",
            "panorama"
          )}
          value={themeSl}
          options={themeOptions}
          onChange={(val) =>
            setAttributes(themeSwitch(val, attributes))
          }
        />

        <Label>{__("Image URL:", "panorama")}</Label>
        <InlineDetailMediaUpload
          types={["image"]}
          value={img}
          onChange={(v) => setAttributes({ img: updateData(img, v) })}
          placeholder={__("Enter Product Image URL", "panorama")}
        />
      </PanelBody>

      <PanelBody
        className="bPlPanelBody"
        title={__("Product Hotspots", "panorama")}
        initialOpen={false}
      >
        {hotspots?.length > 0 && <IconLibrary
          className="bPlMT10"
          label={__("Select Icon:", "panorama")}
          labelPosition="left"
          value={getSafeIconValue(globalIcon)}
          onChange={(val) => setAttributes({ globalIcon: val })}
        />}

        <CustomItemsPanel
          className="bPlMT15"
          {...{ attributes, setAttributes, activeIndex }}
          arrKey="hotspots"
          newItem={{
            id: getNextId(hotspots),
            icon: '',
            x: 20,
            y: 30,
            title: `hotspot title ${getNextId(hotspots)}`,
            description: `hotspot description ${getNextId(hotspots)}`
          }}
          ItemSettings={HotspotItemPanel}
          itemLabel={__('Spot', 'panorama')}
        />

        {hotspots?.length > 0 && <Notice status='info' isIcon={true} className="bPlMT10">
          {__('A different icon for each spot, hiding the title or description, and the index buttons column and gap are available in the Pro version.', 'panorama')}
        </Notice>}
      </PanelBody>
    </>
  );
};

export default General;

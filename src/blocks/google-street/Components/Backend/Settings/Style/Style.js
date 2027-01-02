import {
  PanelBody,
  PanelRow,
  __experimentalUnitControl as UnitControl,
} from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { Label, Device } from '../../../../../../../../bpl-tools/Components';
import { pxUnit, perUnit } from "../../../../../../../../bpl-tools/utils/options";
import { updateData } from '../../../../../../../../bpl-tools/utils/functions';


const Style = ({ attributes, setAttributes, device }) => {
  const { panoId, layout } = attributes;
  const { width, height } = layout || {};

  return (
    <>
      <PanelBody
        className="bPlPanelBody"
        title={__("Google Street Viewer Style", "panorama")}
      >
        {
          panoId ? <>
            <PanelRow>
              <Label>{__("Width", "panorama")}</Label>
              <Device />
            </PanelRow>
            <UnitControl
              value={width[device]}
              units={[pxUnit(), perUnit()]}
              onChange={(v) =>
                setAttributes({
                  layout: updateData(layout, v, "width", device),
                })
              }
            />

            <PanelRow>
              <Label>{__("Height", "panorama")}</Label>
              <Device />
            </PanelRow>
            <UnitControl
              value={height[device]}
              units={[pxUnit()]}
              onChange={(v) =>
                setAttributes({
                  layout: updateData(layout, v, "height", device),
                })
              }
            />
          </> : <p>{__('Please add panorama ID', 'panorama')}</p>
        }


      </PanelBody>
    </>
  );
};

export default Style;

import { __ } from "@wordpress/i18n";
import { produce } from "immer";
import { RangeControl, TextControl } from "@wordpress/components";

const HotspotItemPanel = ({ attributes = {}, setAttributes, arrKey, index, setActiveIndex = false }) => {
  const hotspots = attributes[arrKey];

  const updateHotspot = (property, val, childProperty = null) => {
    const newItems = produce(attributes[arrKey], (draft) => {
      if (null !== childProperty) {
        draft[index][property][childProperty] = val;
      } else {
        draft[index][property] = val;
      }
    });

    setAttributes({ [arrKey]: newItems });
    setActiveIndex && setActiveIndex(index);
  };

  return (
    <>
      <RangeControl
        className="bPlMT10"
        label={__("X Position", "panorama")}
        value={hotspots[index]?.x}
        onChange={(val) => updateHotspot("x", parseInt(val))}
      />
      <RangeControl
        label={__("Y Position", "panorama")}
        value={hotspots[index]?.y}
        onChange={(val) => updateHotspot("y", parseInt(val))}
      />
      <TextControl
        label={__("Title", "panorama")}
        value={hotspots[index]?.title}
        onChange={(val) => updateHotspot("title", val)}
      />
      <TextControl
        label={__("Description", "panorama")}
        value={hotspots[index]?.description}
        onChange={(val) => updateHotspot("description", val)}
      />

    </>
  );
};

export default HotspotItemPanel;

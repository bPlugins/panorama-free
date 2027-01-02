import { TextControl, __experimentalNumberControl as NumberControl, Button, SelectControl, ToggleControl, RangeControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { produce } from "immer";
import { InlineMediaUpload } from "../../../../../../../../bpl-tools/Components";
import { PanelRepeater } from "./PanelRepeater/PanelRepeater";
import { updateData } from "../../../../../../../../bpl-tools/utils/functions";
import CubeMapUpload from "../../../../../../components/CubeMapUpload/CubeMapUpload";

const Item = ({ attributes, setAttributes, arrKey, index, setActiveIndex = false }) => {
  const { scenes } = attributes;
  const items = attributes[arrKey][index];
  const hotspots = items.hotSpots;

  const updateHotspots = (val, ...props) => {
    setAttributes({ scenes: updateData(scenes, val, index, 'hotSpots', ...props) });
  };

  const handleDelete = (idx) => {
    const newItems = produce(scenes, (draft) => {
      draft[index].hotSpots.splice(idx, 1);
    });

    setAttributes({ scenes: newItems });
  };

  const handleCopy = (idx) => {
    const newItems = produce(scenes, (draft) => {
      const copyItem = JSON.parse(JSON.stringify(draft[index].hotSpots[idx]));
      draft[index].hotSpots.splice(idx + 1, 0, copyItem);
    });
    setAttributes({ scenes: newItems });
  };

  const addNewHotspot = () => {
    const newItems = produce(scenes, (draft) => {
      const tour_id = draft[index]?.tour_id;
      draft[index].hotSpots.push({
        pitch: 0,
        yaw: 0,
        type: "scene",
        text: `${tour_id} House-${draft[index].hotSpots.length + 1}`,
        sceneId: ""
      });
    });

    setAttributes({ scenes: newItems });
  }

  const updateTour = (property, val, childProperty = null) => {
    const newItems = produce(attributes[arrKey], (draft) => {
      if (property === "default_data") {
        draft.forEach((item) => {
          item.default_data = false;
        });
      }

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
      <TextControl
        disabled
        label={__("Scene ID", "panorama")}
        value={items.tour_id}
        onChange={(v) => updateTour("tour_id", v)}
      />

      <ToggleControl
        className="bPlMT20"
        label={__("Show Title & Author", "panorama")}
        checked={items?.isTitleAuthor}
        onChange={(v) => updateTour("isTitleAuthor", v)}
      />

      {items?.isTitleAuthor && (
        <>
          <TextControl
            className="bPlMT15"
            label={__("Title", "panorama")}
            value={items.title}
            onChange={(v) => updateTour("title", v)}
          />
          <TextControl
            className="bPlMT10"
            label={__("Author", "panorama")}
            value={items?.author}
            onChange={(v) => updateTour("author", v)}
          />
        </>
      )}

      <NumberControl
        className="bPlMT15"
        value={items.hfov}
        label={__("Hfov : ", "panorama")}
        labelPosition="left"
        min={-1000}
        max={1000}
        onChange={(v) => updateTour("hfov", parseFloat(v))}
      />

      <NumberControl
        className="bPlMT15"
        value={items.pitch}
        label={__("Pitch : ", "panorama")}
        labelPosition="left"
        min={-1000}
        max={1000}
        onChange={(v) => updateTour("pitch", parseFloat(v))}
      />

      <NumberControl
        className="bPlMT15"
        value={items.yaw}
        label={__("Yaw : ", "panorama")}
        labelPosition="left"
        min={-1000}
        max={1000}
        onChange={(v) => updateTour("yaw", parseFloat(v))}
      />

      <div style={{ marginTop: "16px", marginBottom: "14px" }}>
        <SelectControl
          label={
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              {__("Scene Format", "panorama")}
              <span style={{
                background: "#146ef5",
                color: "#ffffff",
                fontSize: "9px",
                fontWeight: "700",
                padding: "2px 6px",
                borderRadius: "4px",
                textTransform: "uppercase",
                lineHeight: "1.2",
                display: "inline-block",
                verticalAlign: "middle",
                letterSpacing: "0.5px"
              }}>
                {__("NEW", "panorama")}
              </span>
            </span>
          }
          value={items.panoramaFormat || "equirectangular"}
          options={[
            { label: __("Equirectangular (Default)", "panorama"), value: "equirectangular" },
            { label: __("Cubemap (6 Cube Faces)", "panorama"), value: "cubemap" },
            { label: __("Cylindrical (Smartphone Pano)", "panorama"), value: "cylindrical" },
          ]}
          help={__(
            "Choose 'Equirectangular' for standard 360° panoramic images, 'Cubemap' to upload 6 cube face images, or 'Cylindrical' for smartphone panoramas.",
            "panorama"
          )}
          onChange={(val) => updateTour("panoramaFormat", val)}
        />
      </div>

      {items.panoramaFormat === "cylindrical" && (
        <>
          <RangeControl
            className="bPlMT15"
            label={__("Horizontal Angle of View (HAOV)", "panorama")}
            value={items.haov ?? 360}
            min={60}
            max={360}
            step={1}
            allowReset
            resetFallbackValue={360}
            help={__("Degree of horizontal coverage (default 360°).", "panorama")}
            onChange={(v) => updateTour("haov", v)}
          />
          <RangeControl
            className="bPlMT20"
            label={__("Vertical Angle of View (VAOV)", "panorama")}
            value={items.vaov ?? 180}
            min={20}
            max={180}
            step={1}
            allowReset
            resetFallbackValue={180}
            help={__("Degree of vertical coverage (default 180°).", "panorama")}
            onChange={(v) => updateTour("vaov", v)}
          />
          <RangeControl
            className="bPlMT20 bPlMB15"
            label={__("Vertical Offset (vOffset)", "panorama")}
            value={items.vOffset ?? 0}
            min={-30}
            max={30}
            step={1}
            allowReset
            resetFallbackValue={0}
            help={__("Vertical offset in degrees (default 0°).", "panorama")}
            onChange={(v) => updateTour("vOffset", v)}
          />
        </>
      )}

      {items.panoramaFormat === "cubemap" ? (
        <CubeMapUpload
          value={items.cubeMap || {}}
          onChange={(val) => updateTour("cubeMap", val)}
        />
      ) : (
        <InlineMediaUpload
          className="bPlMT15"
          label={__("Enter or upload image URL", "panorama")}
          placeholder={__("Enter or upload image URL", "panorama")}
          value={items.panorama}
          onChange={(v) => updateTour("panorama", v)}
        />
      )}

      <div style={{ marginTop: '10px' }}>
        <label>{__('HotSpots', 'panorama')}</label>
        {hotspots?.map((val, i) =>
          <PanelRepeater
            className="bPlMT10"
            title={`${__('HotSpot', 'panorama')} - ${i + 1}`}
            index={i}
            handleDelete={handleDelete}
            handleCopy={handleCopy}
            key={i}
          >

            <NumberControl
              value={val?.pitch}
              label={__("Pitch : ", "panorama")}
              labelPosition="left"
              onChange={(value) => updateHotspots(parseFloat(value), i, 'pitch')}
              min={-1000}
              max={1000}
            />

            <NumberControl
              className="bPlMT10"
              value={val?.yaw}
              label={__("Yaw : ", "panorama")}
              labelPosition="left"
              onChange={(value) => updateHotspots(parseFloat(value), i, 'yaw')}
              min={-1000}
              max={1000}
            />

            <TextControl
              className="bPlMT10"
              label={__("Text", "panorama")}
              value={val?.text}
              onChange={(value) => updateHotspots(value, i, 'text')}
            />

            <SelectControl
              className="bPlMT20"
              label={__("Type :", "panorama")}
              labelPosition="left"
              value={val?.type}
              onChange={(value) => updateHotspots(value, i, 'type')}
              options={[
                { value: "scene", label: __('Scene', 'panorama') },
                { value: "info", label: __('Info', 'panorama') },
                { value: "link", label: __('Link', 'panorama') },
              ]}
            />

            {val?.type === 'scene' && <TextControl
              className="bPlMT10"
              label={__("Target ID", "panorama")}
              value={val?.sceneId}
              onChange={(value) => updateHotspots(value, i, 'sceneId')}
            />}

            {val?.type === 'link' && (
              <>
                <TextControl
                  className="bPlMT10"
                  label={__("Link URL", "panorama")}
                  value={val?.linkUrl || ''}
                  onChange={(value) => updateHotspots(value, i, 'linkUrl')}
                />
                <SelectControl
                  className="bPlMT10"
                  label={__("Target :", "panorama")}
                  labelPosition="left"
                  value={val?.linkTarget || '_blank'}
                  onChange={(value) => updateHotspots(value, i, 'linkTarget')}
                  options={[
                    { value: "_blank", label: __('New Tab', 'panorama') },
                    { value: "_self", label: __('Same Tab', 'panorama') },
                  ]}
                />
              </>
            )}

          </PanelRepeater>
        )}
        <Button
          style={{
            marginTop: hotspots?.length === 0 ? "10px" : undefined,
            background: "#363294",
            color: "white",
            width: "100%",
            display: "flex",
            justifyContent: "center"
          }}
          onClick={addNewHotspot}
        > {__('Add New Hotspot', 'panorama')}</Button>
      </div>



    </>
  );
};

export default Item;
               
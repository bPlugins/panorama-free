import { PanelBody, RangeControl, SelectControl, TabPanel, ToggleControl } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { useEffect, useState } from "react";
import CustomItemsPanel from "../../../CustomItemsPanel/CustomItemsPanel";
import Item from "../Panel/Item";
import { Notice } from "../../../../../../../../bpl-tools/Components";
import { updateData } from "../../../../../../../../bpl-tools/utils/functions";
import defaultImage from './../../../../../../default_panorama_image.png';

const General = ({ attributes, setAttributes, setCurrentScene }) => {
  const { scenes = [], options = {} } = attributes;
  const [activeIndex, setActiveIndex] = useState(0);
  const { isLabel, tabSl, isShowSceneHotspot, showSceneListAlign, isRotate, autoRotateSpeed, autoRotateInactivityDelay, hideDefaultCtrl, draggable, orientation = false } = options || {};

  useEffect(() => {
    setTimeout(() => {
      scenes[activeIndex] && setCurrentScene({ ...scenes[activeIndex], panorama: defaultImage });
    }, 100);
  }, [activeIndex])

  const getNextSceneId = () => {
    if (!scenes || scenes.length === 0) return 'scene_1';
    const maxId = scenes.reduce((max, scene) => {
      const id = parseInt(String(scene?.tour_id || '').split('_')[1], 10) || 0;
      return id > max ? id : max;
    }, 0);
    return `scene_${maxId + 1}`;
  };

  return (
    <>
      <PanelBody className="bPlPanelBody" title={__("Tours", "panorama")}>
        <CustomItemsPanel
          {...{ attributes, setAttributes, activeIndex, setActiveIndex }}
          arrKey="scenes"
          newItem={{
            "tour_id": getNextSceneId(),
            "isTitleAuthor": true,
            "title": `${getNextSceneId()} title`,
            "author": `${getNextSceneId()} author`,
            "hfov": 110,
            "pitch": -3,
            "yaw": 117,
            "type": "equirectangular",
            "panorama": "",
            "hotSpots": []
          }}
          ItemSettings={Item}
          itemLabel={__('Scene', 'panorama')}
          title="tour_id"
          design="sortable"
        />
      </PanelBody>

      <PanelBody className="bPlPanelBody" title={__("Options", "panorama")}>
        <ToggleControl
          className="bPlMT10"
          label={__("Always Show Label", "panorama")}
          checked={isLabel}
          onChange={(v) =>
            setAttributes({ options: updateData(options, v, "isLabel") })
          }
        />

        <ToggleControl
          className="bPlMT10"
          label={__("Show Scene and Hotspot Lists", "panorama")}
          checked={isShowSceneHotspot}
          onChange={(v) =>
            setAttributes({ options: updateData(options, v, "isShowSceneHotspot") })
          }
        />

        {isShowSceneHotspot && <TabPanel
          className="bPlTabPanel small bPlMT15"
          activeClass="activeTab"
          initialTabName={tabSl}
          tabs={[
            { name: "index", title: __("Index", "panorama") },
            { name: "hamMenu", title: __("Hamburger Menu", "panorama") },
          ]}
          onSelect={(tab) => setAttributes({ options: updateData(options, tab, "tabSl") })}
        >
          {(tab) => (
            <>
              {"index" === tab.name && <SelectControl
                className="bPlMT15"
                label={__("Scene List Align:", "panorama")}
                labelPosition="left"
                value={showSceneListAlign}
                onChange={(v) => setAttributes({ options: updateData(options, v, "showSceneListAlign") })}
                options={[{ value: "right", label: __('Right', 'panorama') }, { value: "left", label: __('Left', 'panorama') }]}
              />
              }
            </>
          )}
        </TabPanel>}

        <ToggleControl
          className="bPlMT10"
          label={__("Auto Rotate", "panorama")}
          checked={isRotate}
          onChange={(v) =>
            setAttributes({ options: updateData(options, v, "isRotate") })
          }
        />

        {isRotate && (
          <>
            <RangeControl
              className="bPlMT20"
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
            {autoRotateSpeed !== 0 && (
              <RangeControl
                className="bPlMT20"
                label={__("Auto Rotate Inactivity Delay", "panorama")}
                value={autoRotateInactivityDelay}
                allowReset
                onChange={(v) =>
                  setAttributes({
                    options: updateData(options, v, "autoRotateInactivityDelay"),
                  })
                }
                min={1000}
                max={60000}
                step={1000}
              />
            )}
          </>
        )}

        <ToggleControl
          className={isRotate ? "bPlMT15" : "bPlMT10"}
          checked={hideDefaultCtrl}
          label={__("Hide Default Control", "panorama")}
          onChange={(v) =>
            setAttributes({
              options: updateData(options, v, "hideDefaultCtrl"),
            })
          }
        />

        <ToggleControl
          className="bPlMT10"
          checked={draggable}
          label={__("Draggable", "panorama")}
          onChange={(v) =>
            setAttributes({
              options: updateData(options, v, "draggable"),
            })
          }
        />

        <ToggleControl
          className="bPlMT10"
          checked={Boolean(orientation)}
          label={
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              {__("Device Orientation (Gyroscope)", "panorama")}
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
          help={__(
            "Allow mobile and tablet visitors to look around by tilting and rotating their physical device.",
            "panorama"
          )}
          onChange={(v) =>
            setAttributes({
              options: updateData(options, v, "orientation"),
            })
          }
        />

        <Notice status='info' isIcon={true}>
          {__('Compass, Cinematic Scene Transitions and Floor Plan are available in the Pro version. Pro can also turn off mouse zoom, double-click zoom and the keyboard controls.', 'panorama')}
        </Notice>
      </PanelBody>

    </>
  );
};
export default General;

import { __ } from "@wordpress/i18n";
import {
  InspectorControls,
  AlignmentToolbar,
  BlockControls,
} from "@wordpress/block-editor";
import {
  PanelBody,
  __experimentalUnitControl as UnitControl,
  SelectControl,
  PanelRow,
  RangeControl,
  ToggleControl,
} from "@wordpress/components";
import {
  Label,
  InlineDetailMediaUpload,
  Notice
} from "../../../../../../../bpl-tools/Components";
import { panoTypes } from "../../../utils/options";
import { perUnit, pxUnit } from "../../../../../../../bpl-tools/utils/options";

const Settings = ({ attributes, setAttributes }) => {
  const {
    panoType,
    panoImage,
    panoVideo,
    initialView,
    autoRotate,
    rotateSpeed,
    hideControl,
    autoPlay,
    videoMute,
    videoLoop,
    width,
    height,
    alignment,
  } = attributes;


  return (
    <>
      <InspectorControls>

        <PanelBody
          className="bPlPanelBody"
          title={__("Panorama Settings", "panorama")}
        >
          <PanelRow>
            <Label className="">{__("Panorama Type:", "panorama")}</Label>

            <SelectControl
              value={panoType}
              onChange={(val) => setAttributes({ panoType: val })}
              options={panoTypes}
            />
          </PanelRow>

          {((panoType === "image" && panoImage?.url) || (panoType === "video" && panoVideo?.url)) && <Label>{__('Panorama Source:', 'panorama')}</Label>}

          {('image' === panoType && panoImage?.url) && <InlineDetailMediaUpload value={panoImage} types={['image']} onChange={val => setAttributes({ panoImage: val })} placeholder={__('Enter Image URL', 'panorama')} />}

          {('video' === panoType && panoVideo?.url) && <InlineDetailMediaUpload value={panoVideo} types={['video']} onChange={val => setAttributes({ panoVideo: val })} placeholder={__('Enter Video URL', 'panorama')} />}

          {(panoType === "image" && panoImage?.url) ||
            (panoType === "video" && panoVideo?.url) ? (
            <>
              <UnitControl
                className="bPlMT20"
                label={__("Width:", "panorama")}
                labelPosition="left"
                value={width}
                onChange={(val) => setAttributes({ width: val })}
                units={[pxUnit(), perUnit()]}
              />

              <UnitControl
                className="bPlMT20"
                label={__("height:", "panorama")}
                labelPosition="left"
                value={height}
                onChange={(val) => setAttributes({ height: val })}
                units={[pxUnit(), perUnit()]}
              />

              <ToggleControl
                className="bPlMT20"
                label={__("Set As Initial View Button", "panorama")}
                checked={initialView}
                onChange={(val) => setAttributes({ initialView: val })}
              />

              {"video" === panoType && (
                <>
                  <ToggleControl
                    className="bPlMT10"
                    label={__('Auto Play', 'panorama')}
                    checked={autoPlay}
                    onChange={(val) => setAttributes({ autoPlay: val })}
                  />

                  <ToggleControl
                    className="bPlMT10"
                    label={__('Video Mute', 'panorama')}
                    checked={videoMute}
                    onChange={(val) => setAttributes({ videoMute: val })}
                  />

                  <ToggleControl
                    className="bPlMT10"
                    label={__('Video Loop', 'panorama')}
                    checked={videoLoop}
                    onChange={(val) => setAttributes({ videoLoop: val })}
                  />
                </>
              )}

              <ToggleControl
                className={panoType === "video" ? "bPlMT10" : "bPlMT20"}
                label={__('Show/Hide Control Bar', 'panorama')}
                checked={hideControl}
                onChange={(val) => setAttributes({ hideControl: val })}
              />

              {"image" === panoType && (
                <>
                  <ToggleControl
                    className="bPlMT10"
                    label={__('Auto Rotate', 'panorama')}
                    checked={autoRotate}
                    onChange={(val) => setAttributes({ autoRotate: val })}
                  />

                  {autoRotate && (
                    <>
                      <Label>{__("Auto Rotate Speed", "panorama")}</Label>
                      <RangeControl
                        value={rotateSpeed}
                        onChange={(val) => setAttributes({ rotateSpeed: val })}
                        min={-100}
                        max={100}
                        step={0.1}
                      />
                    </>
                  )}
                </>
              )}
            </>
          ) : null}

          {"video" !== panoType && (
            <Notice status='info' isIcon={true}>
              {__("The Device Motion Button is available in the Pro version.", "panorama")}
            </Notice>
          )}
        </PanelBody>

      </InspectorControls>

      <BlockControls>
        <AlignmentToolbar
          value={alignment}
          onChange={(val) => setAttributes({ alignment: val })}
          describedBy={__("Panorama Alignment", "panorama")}
          alignmentControls={[
            {
              title: __("Panorama in left", "panorama"),
              align: "start",
              icon: "align-left",
            },
            {
              title: __("Panorama in center", "panorama"),
              align: "center",
              icon: "align-center",
            },
            {
              title: __("Panorama in right", "panorama"),
              align: "end",
              icon: "align-right",
            },
          ]}
        />
      </BlockControls>
    </>
  );
};

export default Settings;

import { sanitizeIcon } from '../../../../../utils/sanitize';
import HotspotTooltip from '../HotspotTooltip/HotspotTooltip';
import useHotspotManager from '../../../hooks/useHotspotManager';
import ProductImg from '../ProductImg/ProductImg';
import TitleF from '../../frontend/TitleDes/TitleF';
import DescriptionF from '../../frontend/TitleDes/DescriptionF';
import { getSpotIcon } from '../../../utils/functions';

// TippyDraggble (editor only) comes from Edit.js as editorParts.
export function TippyHotspots({ attributes, setAttributes, isBackend = true, editorParts = {} }) {
  const { TippyDraggble } = editorParts;
  const {
    containerRef,
    imageRef,
    containerSize,
    activeHotspot,
    setActiveHotspot,
    selectedHotspot,
    addSpot,
    handleStop,
    handleDeleteHotspot,
    img,
    hotspots = []
  } = useHotspotManager(attributes, setAttributes);


  const { globalIcon } = attributes || {};

 


  return (
    <div className="bppiv-tippy" ref={containerRef}>
      <div onClick={isBackend ? (e) => addSpot(e) : undefined}>
        <ProductImg {...{ imageRef, img }} />
      </div>

      {containerSize.width > 0 && hotspots?.map(hotspot => (
        isBackend && TippyDraggble ?
          <TippyDraggble
            key={hotspot.id}
            {...{
              hotspot,
              containerSize,
              activeHotspot,
              setActiveHotspot,
              selectedHotspot,
              setAttributes,
              hotspots,
              handleStop,
              handleDeleteHotspot,
              globalIcon
            }}
          /> :
          <div
            key={hotspot.id}
            className={`bppiv-hotspot ${activeHotspot === hotspot.id ? 'activeHotspot' : ''}`}
            style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
          >
            <HotspotTooltip
              content={
                <>
                  <TitleF {...{ selectedHotspot }} />
                  <DescriptionF {...{ selectedHotspot }} />
                </>
              }
              onShow={() => setActiveHotspot(hotspot.id)}
              onHide={() => setActiveHotspot(null)}
            >

              <span
                className="bppiv-icon"
                dangerouslySetInnerHTML={{ __html: sanitizeIcon(getSpotIcon(globalIcon)) }}
              />

            </HotspotTooltip>
          </div>
      ))
      }
    </div >
  );
}

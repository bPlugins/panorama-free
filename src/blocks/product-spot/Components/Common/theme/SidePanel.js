import { __ } from '@wordpress/i18n';
import { useRef, useLayoutEffect } from 'react';
import useHotspotManager from "../../../hooks/useHotspotManager";
import ProductImg from "../ProductImg/ProductImg";
import TitleF from "../../frontend/TitleDes/TitleF";
import DescriptionF from "../../frontend/TitleDes/DescriptionF";

// Editor-only parts (RichText title/description, draggable hotspot) come from Edit.js as editorParts, so the
// front-end bundle does not load the block editor.
const SidePanel = ({ attributes, setAttributes, isBackend = true, Hotspot, editorParts = {} }) => {
  const { Title, Description } = editorParts;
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

  const imageAndHotspotRef = useRef(null);
  const infoBoxRef = useRef(null);

  const { options } = attributes || {};
  const { isTitle, isDesc } = options || {};

  const backendHotspotProps = isBackend ? { containerSize, boundsTarget: ".imageAndHotspot", handleStop, handleDeleteHotspot } : {}
  
  useLayoutEffect(() => {
    if (imageRef.current) {
      const handleLoad = () => {
        if (infoBoxRef.current && imageAndHotspotRef.current) {
          const isWooProductPage = document.querySelector('.bppiv-product-spot-on-woo') !== null;
          if (window.innerWidth > 674 && !isWooProductPage) {
            const height = imageAndHotspotRef.current.clientHeight;
            infoBoxRef.current.style.maxHeight = `${height}px`;
          } else {
            infoBoxRef.current.style.maxHeight = 'none';
          }
        }
      };
  
      if (imageRef.current.complete) {
        handleLoad();
      } else {
        imageRef.current.addEventListener("load", handleLoad);
      }
  
      return () => {
        imageRef.current?.removeEventListener("load", handleLoad);
      };
    }
  }, [img]);

  return (
    <div className="sidePanel" ref={containerRef}>
      <div className="imageAndHotspot" ref={imageAndHotspotRef}>
        <div onClick={isBackend ? (e) => addSpot(e) : undefined}>
          <ProductImg {...{ imageRef, img }} />
        </div>

        {containerSize.width > 0 && hotspots?.map(hotspot => <Hotspot key={hotspot?.id} {...{ hotspot, activeHotspot, setActiveHotspot, attributes }} {...backendHotspotProps} />)}

      </div>

      <div className="infoBox" ref={infoBoxRef}>
        <div className="info">
          {
            hotspots?.length > 0 ? <>
              {
                isBackend ? (
                  <>
                    {isTitle && Title && <Title {...{ selectedHotspot, setAttributes, hotspots }} />}
                    {isDesc && Description && <Description {...{ selectedHotspot, setAttributes, hotspots }} />}
                  </>

                ) : (
                  <>
                    {isTitle && <TitleF {...{ selectedHotspot }} />}
                    {isDesc && <DescriptionF {...{ selectedHotspot }} />}
                  </>
                )
              }
            </> : isBackend ? <h4 className="noHotspot">{__("Please add a hotspot.", "panorama")}</h4> : <h4 className="noHotspot">{__("No hotspot found.", "panorama")}</h4>
          }


          <div className="btnGroup">
            {hotspots.map((hotspot) => (
              <button
                type="button"
                key={hotspot.id}
                className={`indexBtn ${activeHotspot === hotspot.id ? "activeIdx" : ""
                  }`}
                onClick={() => setActiveHotspot(hotspot.id)}
              >
                {hotspot.id}
              </button>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

export default SidePanel;

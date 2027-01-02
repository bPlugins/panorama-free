import useHotspotManager from '../../../hooks/useHotspotManager';
import TitleF from '../../frontend/TitleDes/TitleF';
import DescriptionF from '../../frontend/TitleDes/DescriptionF';
import ProductImg from '../ProductImg/ProductImg';

// Editor-only parts (RichText title/description, draggable hotspot) come from Edit.js as editorParts, so the
// front-end bundle does not load the block editor.
const Simple = ({ attributes, setAttributes, isBackend = true, Hotspot, editorParts = {} }) => {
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
    hotspots=[]
  } = useHotspotManager(attributes, setAttributes);


  const backendHotspotProps = isBackend ? { containerSize, handleStop, handleDeleteHotspot } : {}

  return (
    <>
      <div className="bppiv-simple" ref={containerRef} >

        <div onClick={isBackend ? (e) => addSpot(e) : undefined}>
          <ProductImg {...{ imageRef, img }} />
        </div>

        {containerSize.width > 0 && hotspots?.map(hotspot => <Hotspot key={hotspot?.id} {...{ hotspot, activeHotspot, setActiveHotspot, attributes  }} {...backendHotspotProps} />)}

      </div>

      {activeHotspot !== null && selectedHotspot && (
        <div className='simpleInfo'>
          {
            isBackend ? (
              <>
                {Title && <Title {...{ selectedHotspot, setAttributes, hotspots }} />}
                {Description && <Description {...{ selectedHotspot, setAttributes, hotspots }} />}
              </>

            ) : (
              <>
                <TitleF {...{ selectedHotspot }} />
                <DescriptionF {...{ selectedHotspot }} />
              </>
            )
          }
        </div>

      )
      }

    </>
  );
};

export default Simple;


import { sanitizeIcon } from '../../../../../utils/sanitize';
import SpotDraggable from "../SpotDraggable/SpotDraggable";
import HotspotTooltip from '../../Common/HotspotTooltip/HotspotTooltip';
import Title from '../../Backend/TtitleDesBack/Title';
import Description from '../../Backend/TtitleDesBack/Description';
import { getSpotIcon } from '../../../utils/functions';

const TippyDraggble = ({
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
}) => {
    const position = {
        x: (hotspot.x / 100) * containerSize.width - 12,
        y: (hotspot.y / 100) * containerSize.height - 12
    };

    return (
        <SpotDraggable
            key={hotspot.id}
            position={position}
            bounds=".image"
            onStop={(e, data) => handleStop(e, data, hotspot.id)}
        >
            <div className={`bppiv-hotspot ${activeHotspot === hotspot.id ? 'activeHotspot' : ''}`}>
                <HotspotTooltip
                    content={
                        <>
                            <Title {...{ selectedHotspot, setAttributes, hotspots }} />
                            <Description {...{ selectedHotspot, setAttributes, hotspots }} />
                        </>
                    }
                    onShow={() => setActiveHotspot(hotspot.id)}
                    onHide={() => setActiveHotspot(null)}
                >
                    <div>
                        <span
                            className="bppiv-icon"                  
                            dangerouslySetInnerHTML={{ __html: sanitizeIcon(getSpotIcon(globalIcon)) }}
                        />
                        <span
                            className="deleteIcon"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteHotspot(hotspot.id);
                            }}
                        >
                            x
                        </span>
                    </div>
                </HotspotTooltip>
            </div>
        </SpotDraggable>
    );
}

export default TippyDraggble;

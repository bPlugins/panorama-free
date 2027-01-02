import { sanitizeIcon } from '../../../../../utils/sanitize';
import SpotDraggable from "../SpotDraggable/SpotDraggable";
import { getSpotIcon } from "../../../utils/functions";

const DraggableHotspot = ({ attributes, hotspot, containerSize, boundsTarget = ".image", handleStop, activeHotspot, setActiveHotspot, handleDeleteHotspot }) => {
    const { globalIcon } = attributes;

    return (
        <SpotDraggable
            position={{
                x: (hotspot.x / 100) * containerSize.width - 12,
                y: (hotspot.y / 100) * containerSize.height - 12
            }}
            bounds={boundsTarget}
            onStop={(e, data) => handleStop(e, data, hotspot.id)}
        >
            <div
                className={`bppiv-hotspot ${activeHotspot === hotspot.id ? 'activeHotspot' : ''}`}
                onClick={() => setActiveHotspot(activeHotspot === hotspot.id ? null : hotspot.id)}
            >

                <span
                    className="bppiv-icon"
                    dangerouslySetInnerHTML={{ __html: sanitizeIcon(getSpotIcon(globalIcon)) }}
                />

                <p className="deleteIcon"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteHotspot(hotspot.id);
                    }}
                >
                    x
                </p>

            </div>

        </SpotDraggable>
    )
}

export default DraggableHotspot;
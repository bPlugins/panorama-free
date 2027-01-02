import { __ } from "@wordpress/i18n";
import React, { useEffect, useRef, useState } from "react";
import { UNKNOWN_HOTSPOT_TYPES, getHotspotTypeName } from "../../utils/functions";

const HotspotList = ({ scenes, viewerRef, setIsHamMenuOpen, tabSl, currentScene }) => {
    const [selectedSceneId, setSelectedSceneId] = useState(null);
    const [activeHotspotKey, setActiveHotspotKey] = useState(null);
    const hotspotRefs = useRef({});

    useEffect(() => {
        if (currentScene) {
            setSelectedSceneId(currentScene.tour_id);
        }
    }, [currentScene]);

    const handleSceneClick = (sceneId) => {
        setSelectedSceneId(sceneId);
        viewerRef.current?.loadScene(sceneId);
    };

    const handleHotspotClick = (spot) => {
        viewerRef.current?.lookAt(spot.pitch, spot.yaw);
    };

    return (
        <div className="hotspot-container">
           { tabSl !== "index" && <button className="bppiv-crossBtn" onClick={() => setIsHamMenuOpen(false)}>X</button> } 
            <div className="hotspot-scroll">
                {scenes?.map((scene) => {
                    const isSelected = selectedSceneId === scene.tour_id;

                    return (
                        <div key={scene.tour_id} className="hotspot-scene">
                            <div
                                className={`hotspot-scene-title ${isSelected ? "bppiv-active" : ""}`}
                                onClick={() => handleSceneClick(scene.tour_id)}
                            >
                                {scene.title === "" ? __("Untitled", "panorama") : scene.title}
                            </div>

                            {isSelected && (
                                <div className="hotspot-list">
                                    {Array.isArray(scene.hotSpots) && scene.hotSpots.some((spot) => spot && !UNKNOWN_HOTSPOT_TYPES.includes(spot.type)) ? (
                                        scene.hotSpots.map((spot, i) => {
                                            if (!spot || UNKNOWN_HOTSPOT_TYPES.includes(spot.type)) return null;
                                            const key = `${scene.tour_id}-${i}`;
                                            return (
                                                <div
                                                    key={key}
                                                    ref={(el) => (hotspotRefs.current[key] = el)}
                                                    onClick={() => {
                                                        setActiveHotspotKey(key);
                                                        handleHotspotClick(spot);
                                                    }}
                                                    className={`hotspot-item ${
                                                        activeHotspotKey === key ? "bppiv-active" : ""
                                                    }`}
                                                >
                                                    <span className={`hotspot-icon bppiv-${spot.type}`}>
                                                        {spot.type === 'scene' && '↑'}
                                                        {spot.type === 'link' && '🔗'}
                                                        {spot.type === 'info' && 'ⓘ'}
                                                    </span>
                                                    <span className="hotspot-text">{spot.text || getHotspotTypeName(spot.type)}</span>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p className="hotspot-empty">{__("No hotspots found.", "panorama")}</p>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default HotspotList;

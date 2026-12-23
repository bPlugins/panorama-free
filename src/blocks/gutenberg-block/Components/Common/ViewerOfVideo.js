import { useEffect, useRef } from "react";
import useGutenbergDragFix from "../../../../hooks/useGutenbergDragFix";
import { createPhotoSphere } from "../../../../utils/photoSphere";
import InitialViewButton from "../../../../components/InitialViewButton";

const ViewerOfVideo = ({ attributes, setAttributes, isButton = false, isBackend = false, isSelected = false }) => {
  // "hideControl" is on when the control bar is shown (the attribute name of earlier versions is kept).
  const { panoVideo, hideControl, initialView, initialPosition = {}, autoPlay, videoMute, videoLoop } = attributes;

  const { url } = panoVideo || {};

  const videoRef = useRef(null);
  const viewerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    viewerRef.current = createPhotoSphere({
      container: videoRef.current,
      video: url,
      initialPosition,
      controls: !!hideControl,
      videoOptions: {
        autoplay: autoPlay,
        muted: videoMute,
        loop: videoLoop,
      },
    });

    if (buttonRef.current && videoRef.current) {
      videoRef.current.appendChild(buttonRef.current);
    }

    return () => {
      viewerRef.current?.destroy();
      viewerRef.current = null;
    };
  }, [
    url,
    hideControl,
    initialView,
    autoPlay,
    videoMute,
    videoLoop,
  ]);

  useGutenbergDragFix(videoRef, videoRef, isBackend, isSelected);

  const handleSetInitialView = () => {
    const position = viewerRef.current?.getPosition();
    if (!position) {
      return false;
    }
    setAttributes({ initialPosition: position });
    return true;
  };

  return (
    <div
      ref={videoRef}
      className="bpgbPanorama"
      key={`${url}-${autoPlay}-${videoLoop}-${initialView}-${videoMute}-${hideControl}`}
    >
      {isButton && initialView && (
        <InitialViewButton ref={buttonRef} onSet={handleSetInitialView} />
      )}
    </div>
  );
};

export default ViewerOfVideo;

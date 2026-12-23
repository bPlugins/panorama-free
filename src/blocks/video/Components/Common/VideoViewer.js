import { useEffect, useRef } from "react";
import useGutenbergDragFix from "../../../../hooks/useGutenbergDragFix";
import { createPhotoSphere } from "../../../../utils/photoSphere";
import InitialViewButton from "../../../../components/InitialViewButton";

const VideoViewer = ({ attributes, setAttributes, isButton = true, isBackend = false, isSelected = false }) => {
  const { videoUrl, options = {} } = attributes;

  const {
    autoplay,
    loop,
    muted,
    controlBar,
    volume = true,
    defaultVolume = 100,
    initialView,
    initialPosition = {}
  } = options;

  const videoRef = useRef(null);
  const viewerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    viewerRef.current = createPhotoSphere({
      container: videoRef.current,
      video: videoUrl,
      initialPosition,
      controls: controlBar,
      videoOptions: {
        autoplay,
        muted,
        loop,
        volume: Number(defaultVolume) / 100,
        volumeButton: volume,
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
    videoUrl,
    autoplay,
    loop,
    muted,
    controlBar,
    volume,
    defaultVolume,
    initialView,
  ]);

  useGutenbergDragFix(videoRef, videoRef, isBackend, isSelected);

  const handleSetInitialView = () => {
    const position = viewerRef.current?.getPosition();
    if (!position) {
      return false;
    }
    setAttributes({
      options: {
        ...options,
        initialPosition: position
      },
    });
    return true;
  };

  return (
    <div
      ref={videoRef}
      className="panoramaVideoViewer"
      key={`${videoUrl}-${autoplay}-${loop}-${initialView}-${muted}-${controlBar}-${volume}-${defaultVolume}`}
    >
      {isButton && initialView && (
        <InitialViewButton ref={buttonRef} onSet={handleSetInitialView} />
      )}
    </div>
  );
};

export default VideoViewer;

import { useEffect, useRef } from "react";
import useGutenbergDragFix from "../../../../hooks/useGutenbergDragFix";
import { isEmbedFrame } from '../../../../utils/embed';
import { createPhotoSphere } from "../../../../utils/photoSphere";
import InitialViewButton from "../../../../components/InitialViewButton";

// The block default {0, 0, 120}: no initial view was set.
const isDefaultPosition = (position) =>
  !position || (0 === Number(position.x || 0) && 0 === Number(position.y || 0) && 120 === Number(position.z ?? 120));

const Video360Viewer = ({ attributes, setAttributes, isButton = true, isBackend = false, isSelected = false }) => {
  const { videoUrl, options } = attributes;
  const { autoplay = true, loop, initialView, initialPosition, play, progress, volume } = options || {};

  const containerRef = useRef(null);
  const viewerRef = useRef(null);
  const buttonRef = useRef(null);

  // In an embed frame the viewer fills the frame's height.
  useEffect(() => {
    if (!isEmbedFrame()) {
      return;
    }
    const setFrameHeight = () => {
      if (containerRef.current) {
        containerRef.current.style.aspectRatio = "auto";
        containerRef.current.style.height = window.innerHeight + "px";
      }
    };
    setFrameHeight();
    window.addEventListener("resize", setFrameHeight);
    return () => window.removeEventListener("resize", setFrameHeight);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const showControls = play || progress || volume;

    viewerRef.current = createPhotoSphere({
      container,
      video: videoUrl,
      initialPosition,
      // Earlier versions (Video.js VR) always opened at the centre of the video, so keep that unless the
      // Initial View option is on and a view was set.
      startView: initialView && !isDefaultPosition(initialPosition) ? null : { yaw: 0, pitch: 0 },
      // Video.js VR showed a wide view.
      zoom: 0,
      controls: showControls,
      fullscreen: false,
      videoOptions: {
        autoplay,
        // Browsers start a video on their own only when it is muted.
        muted: !!autoplay,
        loop,
        play,
        progress,
        volumeButton: volume,
      },
    });

    // The viewer takes the shape of the video (2:1 for most 360° videos), as in earlier versions.
    viewerRef.current.viewer?.addEventListener("panorama-loaded", ({ data }) => {
      const media = data?.texture?.image;
      if (container && !isEmbedFrame() && media?.videoWidth && media?.videoHeight) {
        container.style.aspectRatio = `${media.videoWidth} / ${media.videoHeight}`;
      }
    });

    if (buttonRef.current && container) {
      container.appendChild(buttonRef.current);
    }

    return () => {
      viewerRef.current?.destroy();
      viewerRef.current = null;
    };
  }, [
    autoplay,
    videoUrl,
    initialView,
    loop,
    play,
    progress,
    volume,
  ]);

  useGutenbergDragFix(containerRef, containerRef, isBackend, isSelected);

  const handleSetInitialView = () => {
    const position = viewerRef.current?.getPosition();
    if (!position) {
      return false;
    }
    setAttributes({
      options: {
        ...options,
        initialPosition: position,
      },
    });
    return true;
  };

  return (
    <div
      ref={containerRef}
      key={`${autoplay}-${videoUrl}-${initialView}-${loop}-${play}-${progress}-${volume}`}
      className="panoramaVideo360Viewer"
    >
      {isButton && initialView && (
        <InitialViewButton ref={buttonRef} onSet={handleSetInitialView} />
      )}
    </div>
  );
};

export default Video360Viewer;

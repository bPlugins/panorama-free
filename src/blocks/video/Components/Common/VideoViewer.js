import { useEffect, useRef } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import useGutenbergDragFix from "../../../../hooks/useGutenbergDragFix";
import { addVolumeControl } from "../../utils/volume";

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
    const { PANOLENS, THREE } = window;

    if (!PANOLENS || !THREE) return;

    const controlButtons = ["fullscreen", "setting", "video"];

    const panorama = new PANOLENS.VideoPanorama(videoUrl, {
      autoplay,
      loop,
      muted,
    });

    viewerRef.current = new PANOLENS.Viewer({
      container: videoRef.current,
      controlBar,
      controlButtons,
    });

    viewerRef.current.add(panorama);

    const videoElement = panorama.getVideoElement && panorama.getVideoElement();
    if (videoElement) {
      // Panolens mutes the video only later, when it loads it, and the browser sends no "volumechange"
      // then, so the volume button showed the sound as on. Set it here, before the button reads it.
      videoElement.muted = !!muted;
      const level = Number(defaultVolume);
      videoElement.volume = (Number.isFinite(level) ? Math.min(100, Math.max(0, level)) : 100) / 100;
    }
    const removeVolumeControl = controlBar && volume ? addVolumeControl(videoRef.current, videoElement) : () => { };

    if (initialPosition) {
      const { x, y, z } = initialPosition;
      viewerRef.current.camera.position.set(x, y, z);
    }


    if (buttonRef.current && videoRef.current) {
      videoRef.current.appendChild(buttonRef.current);
    }

    return () => {
      removeVolumeControl();
      if (viewerRef.current) {
        viewerRef.current.dispose();
      }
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

    try {
      if (viewerRef.current && viewerRef.current.camera) {
        const camera = viewerRef.current.camera;
        const { x, y, z } = camera.position;

        setAttributes({
          options: {
            ...options,
            initialPosition: { x, y, z }
          },
        });
        toast.success("Initial view set successfully", { position: "bottom-center" });
      } else {
        toast.error("VR view not initialized!", { position: "bottom-center" });
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to set initial view ⚠️", { position: "bottom-center" });
    }
  };

  return (
    <div
      ref={videoRef}
      className="panoramaVideoViewer"
      key={`${videoUrl}-${autoplay}-${loop}-${initialView}-${initialPosition}-${muted}-${controlBar}-${volume}-${defaultVolume}`}
    >
      <ToastContainer />

      {isButton && initialView && (
        <button
          ref={buttonRef}
          onClick={handleSetInitialView}
          className="setInitialViewButton"
        >
          Set as Initial View
        </button>
      )}
    </div>
  );
};

export default VideoViewer;

import { useEffect, useRef } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import useGutenbergDragFix from "../../../../hooks/useGutenbergDragFix";

const PanoramicImageViewer = ({ attributes, setAttributes, isButton = true, isBackend = false, isSelected = false }) => {
  const { imageUrl, options = {} } = attributes;
  // Only the options that have a control in the free version are read from the block.
  const { autoRotate, autoRotateSpeed, hideDefaultCtrl, initialView, initialPosition } = options;

  const imageContainerRef = useRef(null);
  const viewerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const { PANOLENS } = window;
    if (!PANOLENS) return;
    const panorama = new PANOLENS.ImagePanorama(imageUrl);

    viewerRef.current = new PANOLENS.Viewer({
      container: imageContainerRef.current,
      autoRotate,
      autoRotateSpeed,
      controlButtons: !hideDefaultCtrl ? ["setting", "fullscreen"] : [],
      autoRotateActivationDuration: 3000,
    });

    viewerRef.current.add(panorama);

    if (initialPosition) {
      const { x, y, z } = initialPosition;
      viewerRef.current.camera.position.set(x, y, z);
    }

    if (buttonRef.current && imageContainerRef.current) {
      imageContainerRef.current.appendChild(buttonRef.current);
    }

    return () => {
      viewerRef.current.dispose();
    };
  }, [
    imageUrl,
    autoRotate,
    autoRotateSpeed,
    initialView,
    hideDefaultCtrl,
  ]);

  useGutenbergDragFix(imageContainerRef, imageContainerRef, isBackend, isSelected);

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
        toast.error("VR view not initialized!", { position: "top-right" });
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to set initial view", { position: "top-right" });
    }
  };


  return (
    <>
      <ToastContainer />

      <div
        ref={imageContainerRef}
        className="panoramaImg3dViewer"
        key={`${imageUrl}-${autoRotate}-${autoRotateSpeed}-${initialView}-${hideDefaultCtrl}`}
      >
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
    </>
  );
};

export default PanoramicImageViewer;

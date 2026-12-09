import { useEffect, useRef } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import useGutenbergDragFix from "../../../../hooks/useGutenbergDragFix";

const ViewerOfImage = ({ attributes, setAttributes, isButton = false, isBackend = false, isSelected = false }) => {

  const { panoImage, autoRotate, rotateSpeed, hideControl, initialView, initialPosition } = attributes;

  const { url } = panoImage || {};

  const imageContainerRef = useRef(null);
  const viewerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const { PANOLENS } = window;
    const panorama = new PANOLENS.ImagePanorama(url);

    viewerRef.current = new PANOLENS.Viewer({
      container: imageContainerRef.current,
      autoRotate,
      autoRotateSpeed: rotateSpeed,
      controlButtons: hideControl ? ["setting", "fullscreen"] : [],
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
    url,
    autoRotate,
    rotateSpeed,
    hideControl,
    initialView
  ]);

  useGutenbergDragFix(imageContainerRef, imageContainerRef, isBackend, isSelected);

  const handleSetInitialView = () => {
    try {
      if (viewerRef.current && viewerRef.current.camera) {
        const camera = viewerRef.current.camera;
        const { x, y, z } = camera.position;
        setAttributes({
          initialPosition: { x, y, z }
        },
        );
        toast.success("Initial view set successfully", { position: "bottom-center" });
      } else {
        toast.error("VR view not initialized!", { position: "top-right" });
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to set initial view ⚠️", { position: "top-right" });
    }
  };

  return (
    <>
      <ToastContainer />

      <div
        ref={imageContainerRef}
        className="bpgbPanorama"
        key={`${url}-${autoRotate}-${rotateSpeed}-${initialView}-${hideControl}`}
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

export default ViewerOfImage;

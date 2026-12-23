import { useEffect, useRef } from "react";
import useGutenbergDragFix from "../../../../hooks/useGutenbergDragFix";
import { createPhotoSphere } from "../../../../utils/photoSphere";
import InitialViewButton from "../../../../components/InitialViewButton";

const PanoramicImageViewer = ({ attributes, setAttributes, isButton = true, isBackend = false, isSelected = false }) => {
  const { imageUrl, options = {} } = attributes;
  // Only the options that have a control in the free version are read from the block.
  const { autoRotate, autoRotateSpeed, hideDefaultCtrl, initialView, initialPosition } = options;

  const imageContainerRef = useRef(null);
  const viewerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    viewerRef.current = createPhotoSphere({
      container: imageContainerRef.current,
      image: imageUrl,
      initialPosition,
      controls: !hideDefaultCtrl,
      autoRotate,
      autoRotateSpeed,
    });

    if (buttonRef.current && imageContainerRef.current) {
      imageContainerRef.current.appendChild(buttonRef.current);
    }

    return () => {
      viewerRef.current?.destroy();
      viewerRef.current = null;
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
    <>
      <div
        ref={imageContainerRef}
        className="panoramaImg3dViewer"
        key={`${imageUrl}-${autoRotate}-${autoRotateSpeed}-${initialView}-${hideDefaultCtrl}`}
      >
        {isButton && initialView && (
          <InitialViewButton ref={buttonRef} onSet={handleSetInitialView} />
        )}
      </div>
    </>
  );
};

export default PanoramicImageViewer;

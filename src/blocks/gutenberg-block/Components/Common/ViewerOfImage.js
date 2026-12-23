import { useEffect, useRef } from "react";
import useGutenbergDragFix from "../../../../hooks/useGutenbergDragFix";
import { createPhotoSphere } from "../../../../utils/photoSphere";
import InitialViewButton from "../../../../components/InitialViewButton";

const ViewerOfImage = ({ attributes, setAttributes, isButton = false, isBackend = false, isSelected = false }) => {

  // "hideControl" is on when the control buttons are shown (the attribute name of earlier versions is kept).
  const { panoImage, autoRotate, rotateSpeed, hideControl, initialView, initialPosition } = attributes;

  const { url } = panoImage || {};

  const imageContainerRef = useRef(null);
  const viewerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    viewerRef.current = createPhotoSphere({
      container: imageContainerRef.current,
      image: url,
      initialPosition,
      controls: !!hideControl,
      autoRotate,
      autoRotateSpeed: rotateSpeed,
    });

    if (buttonRef.current && imageContainerRef.current) {
      imageContainerRef.current.appendChild(buttonRef.current);
    }

    return () => {
      viewerRef.current?.destroy();
      viewerRef.current = null;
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
    const position = viewerRef.current?.getPosition();
    if (!position) {
      return false;
    }
    setAttributes({ initialPosition: position });
    return true;
  };

  return (
    <div
      ref={imageContainerRef}
      className="bpgbPanorama"
      key={`${url}-${autoRotate}-${rotateSpeed}-${initialView}-${hideControl}`}
    >
      {isButton && initialView && (
        <InitialViewButton ref={buttonRef} onSet={handleSetInitialView} />
      )}
    </div>
  );
};

export default ViewerOfImage;

import { guardPannellum } from '../../../../utils/sanitize';
import { useEffect, useRef } from "react";
import useGutenbergDragFix from "../../../../hooks/useGutenbergDragFix";
import InitialViewButton from "../../../../components/InitialViewButton";

const ImageViewer = ({ attributes, setAttributes, isButton = true, isBackend = false, isSelected = false }) => {
  const { imageUrl, panoramaFormat = "equirectangular", haov = 360, vaov = 180, vOffset = 0, cubeMap = {}, options } = attributes || {};

  // Only the options that have a control in the free version are read from the block.
  const {
    hideDefaultCtrl,
    initialViewPosition,
    initialView,
    isRotate,
    autoRotateSpeed,
    orientation = false,
  } = options || {};

  const { pitch, yaw, hfov } = initialViewPosition || {};

  const panoramaRef = useRef(null);
  const viewerInstance = useRef(null);
  const buttonRef = useRef(null);

  useGutenbergDragFix(panoramaRef, panoramaRef, isBackend, isSelected);

  useEffect(() => {
    const { pannellum } = window || {};

    if (pannellum && panoramaRef.current) {
      const isCubemap = panoramaFormat === "cubemap";
      const isAllFacesUploaded = Boolean(
        cubeMap?.front &&
        cubeMap?.right &&
        cubeMap?.back &&
        cubeMap?.left &&
        cubeMap?.up &&
        cubeMap?.down
      );

      if (isCubemap && !isAllFacesUploaded) {
        return;
      }
      if (!isCubemap && !imageUrl) {
        return;
      }

      const config = {
        autoLoad: true,
        showZoomCtrl: !hideDefaultCtrl,
        draggable: true,
        mouseZoom: true,
        showFullscreenCtrl: !hideDefaultCtrl,
        pitch,
        yaw,
        hfov,
        disableKeyboardCtrl: false,
        doubleClickZoom: true,
        autoRotate: isRotate ? autoRotateSpeed : 0,
        compass: false,
        orientationOnByDefault: !isBackend && Boolean(orientation),
        autoRotateInactivityDelay: 3000,
      };

      if (isCubemap && isAllFacesUploaded) {
        config.type = "cubemap";
        config.cubeMap = [
          cubeMap.front,
          cubeMap.right,
          cubeMap.back,
          cubeMap.left,
          cubeMap.up,
          cubeMap.down
        ];
      } else if (panoramaFormat === "cylindrical") {
        const currentHaov = parseFloat(haov);
        const currentVaov = parseFloat(vaov);
        const currentVOffset = parseFloat(vOffset);
        config.type = "equirectangular";
        config.panorama = imageUrl;
        config.haov = currentHaov;
        config.vaov = currentVaov;
        config.vOffset = currentVOffset;
        if (currentVaov < 180) {
          config.maxPitch = currentVaov / 2;
          config.minPitch = -currentVaov / 2;
        }
        if (currentHaov < 360) {
          config.maxYaw = currentHaov / 2;
          config.minYaw = -currentHaov / 2;
        }
      } else {
        config.type = "equirectangular";
        config.panorama = imageUrl;
      }

      viewerInstance.current = guardPannellum().viewer(panoramaRef.current, config);

      // The free viewer shows no title or author box.
      setTimeout(() => {
        const infoBox = panoramaRef.current?.querySelector(".pnlm-panorama-info");
        if (infoBox) infoBox.remove();
      }, 50);

      if (buttonRef.current && panoramaRef.current) {
        panoramaRef.current.appendChild(buttonRef.current);
      }

      return () => {
        // Destroy Pannellum viewer
        if (viewerInstance.current) {
          viewerInstance.current.destroy();
        }

      };
    }
  }, [
    imageUrl,
    panoramaFormat,
    haov,
    vaov,
    vOffset,
    JSON.stringify(cubeMap),
    hideDefaultCtrl,
    initialView,
    initialViewPosition,
    isRotate,
    autoRotateSpeed,
    orientation,
  ]);


  const handleSetInitialView = () => {
    if (!viewerInstance.current) {
      return false;
    }
    setAttributes({
      options: {
        ...options,
        initialViewPosition: {
          pitch: viewerInstance.current.getPitch(),
          yaw: viewerInstance.current.getYaw(),
          hfov: viewerInstance.current.getHfov(),
        },
      },
    });
    return true;
  };

  return (
    <>
      <div
        key={`${panoramaFormat}-${JSON.stringify(cubeMap)}-${hideDefaultCtrl}`}
        ref={panoramaRef}
        className="panoramaImgViewer"
      >
        {isButton && initialView && (
          <InitialViewButton ref={buttonRef} onSet={handleSetInitialView} />
        )}
      </div>

    </>
  );
};

export default ImageViewer;
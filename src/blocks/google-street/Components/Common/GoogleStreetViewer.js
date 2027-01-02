import { useEffect, useRef, useState } from "react";
import { __ } from "@wordpress/i18n";
import useGutenbergDragFix from "../../../../hooks/useGutenbergDragFix";
import { positionToView, viewToPosition } from "../../../../utils/photoSphere";
import InitialViewButton from "../../../../components/InitialViewButton";
import { loadGoogleMaps } from "../../utils/googleMaps";

const toDegrees = (radians) => (radians * 180) / Math.PI;
const toRadians = (degrees) => (degrees * Math.PI) / 180;

// Street View through the Google Maps JavaScript API (google.maps.StreetViewPanorama), with the site owner's own
// API key (Panorama → Help & Demos → Settings). Without a key nothing is loaded from Google.
const GoogleStreetViewer = ({ attributes, setAttributes, apiKey = "", isButton = true, isBackend = false, isSelected = false }) => {
  const { panoId, options } = attributes;
  const { hideDefaultCtrl, autoRotate, autoRotateSpeed, initialView, initialPosition } = options || {};

  const viewerRef = useRef(null);
  const panoramaRef = useRef(null);
  const headingOffset = useRef(0);
  const [status, setStatus] = useState(apiKey ? "loading" : "no-key");

  useEffect(() => {
    if (!panoId || !apiKey || !viewerRef.current) {
      setStatus(apiKey ? "loading" : "no-key");
      return;
    }

    let cancelled = false;
    let frame = 0;
    let lastInteraction = 0;
    let pointerDown = false;
    const container = viewerRef.current;
    const { yaw, pitch } = positionToView(initialPosition);

    const onInteract = () => { lastInteraction = Date.now(); };
    const onPointerDown = () => { pointerDown = true; onInteract(); };
    const onPointerUp = () => { pointerDown = false; onInteract(); };
    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    container.addEventListener("wheel", onInteract, { passive: true });
    container.addEventListener("keydown", onInteract);

    setStatus("loading");
    loadGoogleMaps(apiKey).then((maps) => {
      if (cancelled || !maps?.StreetViewPanorama) return;

      const showControls = !hideDefaultCtrl;
      const panorama = new maps.StreetViewPanorama(container, {
        pano: panoId,
        pov: { heading: toDegrees(yaw), pitch: toDegrees(pitch) },
        zoom: 0,
        disableDefaultUI: !showControls,
        fullscreenControl: showControls,
        zoomControl: showControls,
        panControl: showControls,
        addressControl: false,
        linksControl: false,
        clickToGo: false,
        motionTracking: false,
        motionTrackingControl: false,
        showRoadLabels: false,
        enableCloseButton: false,
      });
      panoramaRef.current = panorama;

      // The saved view counts from the direction the photo was taken in, as the stitched image of earlier versions did.
      const statusListener = panorama.addListener("status_changed", () => {
        if ("OK" !== panorama.getStatus()) {
          setStatus("error");
          return;
        }
        setStatus("ready");
        headingOffset.current = panorama.getPhotographerPov()?.heading || 0;
        panorama.setPov({ heading: headingOffset.current + toDegrees(yaw), pitch: toDegrees(pitch) });
        maps.event.removeListener(statusListener);
      });

      if (autoRotate) {
        // A speed below 0 turns the other way; 0 or no number is the normal speed.
        const degreesPerSecond = (parseFloat(autoRotateSpeed) || 1) * 6;
        let previous = performance.now();
        const rotate = (now) => {
          const elapsed = (now - previous) / 1000;
          previous = now;
          if (!pointerDown && Date.now() - lastInteraction > 3000 && "OK" === panorama.getStatus()) {
            const pov = panorama.getPov();
            panorama.setPov({ heading: (pov.heading + degreesPerSecond * elapsed) % 360, pitch: pov.pitch });
          }
          frame = window.requestAnimationFrame(rotate);
        };
        frame = window.requestAnimationFrame(rotate);
      }
    }).catch(() => {
      if (!cancelled) setStatus("error");
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("wheel", onInteract);
      container.removeEventListener("keydown", onInteract);
      if (panoramaRef.current && window.google?.maps?.event) {
        window.google.maps.event.clearInstanceListeners(panoramaRef.current);
        panoramaRef.current.setVisible(false);
      }
      panoramaRef.current = null;
    };
  }, [
    panoId,
    apiKey,
    hideDefaultCtrl,
    autoRotate,
    autoRotateSpeed,
    initialView
  ]);

  useGutenbergDragFix(viewerRef, viewerRef, isBackend, isSelected);

  const handleSetInitialView = () => {
    const panorama = panoramaRef.current;
    if (!panorama || "OK" !== panorama.getStatus()) {
      return false;
    }
    const pov = panorama.getPov();
    setAttributes({
      options: {
        ...options,
        initialPosition: viewToPosition({ yaw: toRadians(pov.heading - headingOffset.current), pitch: toRadians(pov.pitch) }),
      },
    });
    return true;
  };

  if (!apiKey) {
    return (
      <div className="panoramaGoogleStreetViewer bppiv-street-view-notice">
        <p>
          {isBackend
            ? __("Street View needs your Google Maps API key. Add it in Panorama → Help & Demos → Settings.", "panorama")
            : __("Street View is not available: no Google Maps API key is set.", "panorama")}
        </p>
      </div>
    );
  }

  return (
    <div className="panoramaGoogleStreetViewer" key={`${panoId}-${apiKey}-${initialView}`}>
      <div ref={viewerRef} className="bppiv-street-view-canvas" />
      {"error" === status && (
        <p className="bppiv-street-view-error">{__("This Street View panorama cannot be loaded. Check the panorama ID and your Google Maps API key.", "panorama")}</p>
      )}
      {isButton && initialView && (
        <InitialViewButton onSet={handleSetInitialView} className="setInitialLookButton" />
      )}
    </div>
  );
};

export default GoogleStreetViewer;

import { createRoot } from "react-dom/client";
import { trackRoot, unmountDetachedRoots, readAttributes } from "../../utils/viewerRoots";
import { getElementorSetAttributes } from "../../utils/elementorBridge";
import Style from "./Components/Common/Style";
import "./style.scss";
import GoogleStreetViewer from "./Components/Common/GoogleStreetViewer";

// Also mounts on "bppiv:mount" (fired by the Elementor integration); already-mounted viewers are skipped.
const mountViewers = () => {
  unmountDetachedRoots();

  const PanoramicImageViewerEls = document.querySelectorAll(".wp-block-panorama-google-street[id]");
  PanoramicImageViewerEls.forEach((PanoramicImageViewerEl) => {
    const data = readAttributes(PanoramicImageViewerEl);
    if (!data) return;
    const { _bppivMapsKey: mapsKey = "", ...attributes } = data;
    const editorSetAttributes = getElementorSetAttributes(PanoramicImageViewerEl);

    trackRoot(PanoramicImageViewerEl, createRoot(PanoramicImageViewerEl)).render(
      <>
        <Style attributes={attributes} id={PanoramicImageViewerEl.id} />

        <div className="bppiv-google-street-viewer bBlocksGoogleStreetViewer">
          <GoogleStreetViewer attributes={attributes} apiKey={typeof mapsKey === "string" ? mapsKey : ""} isButton={Boolean(editorSetAttributes)} setAttributes={editorSetAttributes || undefined} />
        </div>
      </>
    );
  });
};

document.addEventListener("DOMContentLoaded", mountViewers);
document.addEventListener("bppiv:mount", mountViewers);

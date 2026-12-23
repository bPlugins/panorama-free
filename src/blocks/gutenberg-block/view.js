import { readAttributes } from "../../utils/viewerRoots";
import { createRoot } from "react-dom/client";
import ViewerOfImage from "./Components/Common/ViewerOfImage";
import ViewerOfVideo from "./Components/Common/ViewerOfVideo";
import "./style.scss";
import Style from "./Components/Common/Style";

document.addEventListener("DOMContentLoaded", () => {
  const panoramaEls = document.querySelectorAll(".wp-block-bpgb-panorama");

  panoramaEls.forEach((panoramaEl) => {
    const attributes = readAttributes(panoramaEl);
    if (!attributes) return;

    createRoot(panoramaEl).render(
      <>
        <Style attributes={attributes} id={panoramaEl.id} />

        <div className="bppiv-gutenberg-viewer bBlocksViewer">
          {attributes.panoType === "image" ? (
            <ViewerOfImage attributes={attributes} />
          ) : (
            <ViewerOfVideo attributes={attributes} />
          )}
        </div>
        
      </>
    );

    panoramaEl?.removeAttribute("data-attributes");
  });
});

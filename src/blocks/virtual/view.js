import { createRoot } from "react-dom/client";
import { trackRoot, unmountDetachedRoots, readAttributes } from "../../utils/viewerRoots";
import { useState } from "react";
import "./style.scss";
import Style from "./Components/Common/Style";
import TourViewer from "./Components/Common/TourViewer";

// Also mounts on "bppiv:mount" (fired by the Elementor integration); already-mounted viewers are skipped.
const mountViewers = () => {
  unmountDetachedRoots();

  const blockNameEls = document.querySelectorAll(".wp-block-panorama-virtual-tour[id]");
  blockNameEls.forEach((blockNameEl) => {
    const data = readAttributes(blockNameEl);
    if (!data) return;
    const { _bppivPostId: postId = 0, ...attributes } = data;

    const VirtualView = () => {
      const [currentScene, setCurrentScene] = useState((Array.isArray(attributes.scenes) && attributes.scenes[0]) || null);

      return (
        <>
          <Style {...{ attributes, id: blockNameEl.id }} />

          <TourViewer {...{ attributes, currentScene, setCurrentScene, postId: parseInt(postId, 10) || 0 }} />

        </>
      );
    }

    trackRoot(blockNameEl, createRoot(blockNameEl)).render(<VirtualView />);
  });

};

document.addEventListener("DOMContentLoaded", mountViewers);
document.addEventListener("bppiv:mount", mountViewers);

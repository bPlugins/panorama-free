import { createInterpolateElement, useState } from "@wordpress/element";
import { __ } from "@wordpress/i18n";

/**
 * Short text under an image / video field: clicking the link adds our demo file to the field.
 * "Use" asks the server for the demo as a Media Library file (added once) and hands its URL to
 * onUse. window.bppivDemo comes from inc/Base/DemoMedia.php.
 */
const DemoMedia = ({ type = "image", onUse }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const data = window.bppivDemo;

  if (!data) {
    return null;
  }

  const use = (event) => {
    event.preventDefault();
    if (busy) {
      return;
    }
    setBusy(true);
    setError("");

    const body = new window.FormData();
    body.append("action", data.action);
    body.append("nonce", data.nonce);
    body.append("type", type === "video" ? "video" : "image");

    window
      .fetch(data.ajaxUrl, { method: "POST", credentials: "same-origin", body })
      .then((response) => response.json())
      .then((json) => {
        if (!json || !json.success) {
          throw new Error(json && json.data && json.data.message ? json.data.message : data.i18n.failed);
        }
        onUse(json.data.url);
      })
      .catch((problem) => setError(problem && problem.message ? problem.message : data.i18n.failed))
      .then(() => setBusy(false));
  };

  let text = __("Click our <a>demo image</a> to see how it looks.", "panorama");
  if (type === "video") {
    text = __("Click our <a>demo video</a> to see how it looks.", "panorama");
  } else if (type === "image3d") {
    text = __("Click our <a>demo image 3D</a> to see how it looks.", "panorama");
  }

  return (
    <p className="bppivDemoText">
      {busy
        ? data.i18n.working
        : createInterpolateElement(text, {
            a: <a href="#" role="button" onClick={use} />,
          })}
      {error && (
        <span className="bppivDemoText__error" role="alert">
          {" "}
          {error}
        </span>
      )}
    </p>
  );
};

export default DemoMedia;

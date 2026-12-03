import { Button } from "@wordpress/components";
import { useState } from "@wordpress/element";
import { __ } from "@wordpress/i18n";

/**
 * "Try our demo" row under an image / video upload field. "Use" asks the server for the demo as a
 * Media Library file (added once) and hands its URL to onUse. window.bppivDemo comes from
 * inc/Base/DemoMedia.php.
 */
const DemoMedia = ({ type = "image", onUse }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const data = window.bppivDemo;

  if (!data || !data[type]) {
    return null;
  }

  const isVideo = type === "video";
  const demo = data[type];

  const use = () => {
    setBusy(true);
    setError("");

    const body = new window.FormData();
    body.append("action", data.action);
    body.append("nonce", data.nonce);
    body.append("type", type);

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

  return (
    <div className="bppivDemo">
      <img className="bppivDemo__thumb" src={demo.thumb} alt="" width="64" height="32" />
      <span className="bppivDemo__text">
        <strong>{isVideo ? __("No 360° video handy?", "panorama") : __("No 360° photo handy?", "panorama")}</strong>
        <span>{isVideo ? __("Try our demo video to see how it looks.", "panorama") : __("Try our demo image to see how it looks.", "panorama")}</span>
      </span>
      <span className="bppivDemo__actions">
        <Button className="bppivDemo__use" variant="primary" onClick={use} disabled={busy} isBusy={busy}>
          {busy ? data.i18n.working : isVideo ? __("Use demo video", "panorama") : __("Use demo image", "panorama")}
        </Button>
        <a className="bppivDemo__download" href={demo.download} download={demo.name}>
          {__("Download", "panorama")}
        </a>
      </span>
      {error && (
        <span className="bppivDemo__error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export default DemoMedia;

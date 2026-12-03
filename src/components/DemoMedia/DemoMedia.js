import { createInterpolateElement } from "@wordpress/element";
import { __ } from "@wordpress/i18n";

/**
 * Short text under an image / video field with a link to download a demo file to test the viewer
 * with. window.bppivDemo comes from inc/Base/DemoMedia.php.
 */
const DemoMedia = ({ type = "image" }) => {
  const demo = window.bppivDemo && window.bppivDemo[type];

  if (!demo) {
    return null;
  }

  const text =
    type === "video"
      ? __("No 360° video yet? <a>Download our demo video</a> and upload it here to test the viewer.", "panorama")
      : __("No 360° image yet? <a>Download our demo image</a> and upload it here to test the viewer.", "panorama");

  return (
    <p className="bppivDemoText">
      {createInterpolateElement(text, {
        a: <a href={demo.url} download={demo.name} />,
      })}
    </p>
  );
};

export default DemoMedia;

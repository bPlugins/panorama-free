import { isSafeId } from '../../../../utils/viewerRoots';
import { sanitizeStyleAttributes } from '../../../../utils/sanitize';
const Style = ({ attributes: rawAttributes, id }) => {
  if (!isSafeId(id)) return null;
  const attributes = sanitizeStyleAttributes(rawAttributes);
  const { panoType, alignment, width, height } = attributes || {};

  const blockSl = `#${id} .bppiv-gutenberg-viewer`;
  const panoramaSl = `${blockSl} .bpgbPanorama`;
  const initialBtnSl = `${panoramaSl} .setInitialViewButton`;

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `

			${blockSl}{
			  align-items: ${alignment};
			}

			${panoramaSl}{
			  width: ${width};
			  height: ${height};
			}

			${initialBtnSl}{
			  ${panoType === "image" ? "bottom: 0;" : "top: 0;"}
			}
			
		  `,
      }}
    />
  );
};
export default Style;

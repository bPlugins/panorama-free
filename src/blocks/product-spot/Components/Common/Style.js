import { isSafeId } from '../../../../utils/viewerRoots';
import { sanitizeStyleAttributes } from '../../../../utils/sanitize';
import { getBorderBoxCSS, getColorsCSS, getTypoCSS } from '../../../../../../bpl-tools/utils/getCSS';
import { mobileBreakpoint, tabBreakpoint } from '../../../../../../bpl-tools/utils/data';


const TITLE_TYPO = { fontSize: 16, fontWeight: '700', fontFamily: 'inter' };
const DESC_TYPO = { fontSize: 14, fontFamily: 'inter' };
const HOTSPOT_BORDER = { width: '2px', style: 'solid', color: '#fff', radius: '50%' };
const INDEX_COLORS = { color: '#4b5563', bg: '#f9f9f9' };
const INDEX_HOVER_COLORS = { color: '#4b5563', bg: '#c8c0c091' };
const ACTIVE_INDEX_COLORS = { color: '#ffffff', bg: '#0f34da' };

const Style = ({ attributes: rawAttributes, id, device = "desktop" }) => {
  if (!isSafeId(id)) return null;
  const attributes = sanitizeStyleAttributes(rawAttributes);
	const { alignment, styles, themeSl } = attributes || {};
	const { width, hotspot = {}, info = {}, title = {}, desc = {}, btnGroup } = styles || {};
	const { index = {}, activeIndex = {} } = btnGroup || {};

	const mainSl = `#${id}`;
	const productSpotWrapperSl = `${mainSl} .productSpotWrapper`;
	const productSpotSl = `${productSpotWrapperSl} .productSpot`;
	const imageSl = `${productSpotSl} .bppiv-image`;
	const hotspotSl = `${productSpotSl} .bppiv-hotspot`;
	const simpleInfoSl = `${productSpotSl} .simpleInfo`;
	const infoSl = `${productSpotSl} .bppiv-info`;
	const tippyInfoSl = `${productSpotSl} .bppiv-tooltip`;
	const titleSl = `${productSpotSl} .bppiv-title`;
	const descSl = `${productSpotSl} .bppiv-desc`;
	const btnGroupSl = `${productSpotSl} .btnGroup`;
	const iconSl = `${productSpotSl} .bppiv-icon svg`;


	const alignCSS = alignment === 'left' ? 'flex-start' : alignment === 'right' ? 'flex-end' : 'center';

	return <style dangerouslySetInnerHTML={{
		__html: `

		${getTypoCSS('', TITLE_TYPO)?.googleFontLink}
		${getTypoCSS('', DESC_TYPO)?.googleFontLink}

		${getTypoCSS(titleSl, TITLE_TYPO)?.styles}
		${getTypoCSS(descSl, DESC_TYPO)?.styles}

		
		${productSpotWrapperSl} {
			display: flex;
			justify-content: ${alignCSS};
		}

		${productSpotSl} {
			width: fit-content;
			max-width: ${width[device] || '100%'};
		}

		${imageSl} {
			border-radius: 8px;
		}

		${hotspotSl} {
			width: ${hotspot.width[device]};
			height: ${hotspot.height[device]};
			padding: 10px;
			background-color: ${hotspot.colors.bg};
			border-radius: ${HOTSPOT_BORDER.radius};
			${getBorderBoxCSS(HOTSPOT_BORDER)}
		}

		${iconSl} {
			width: ${hotspot.iconWidth};
			height: ${hotspot.iconHeight};
			fill: ${hotspot.colors.color};
		}

		${simpleInfoSl}, ${infoSl}, ${tippyInfoSl} {
			background-color: ${info.bg};
			border-radius: 8px;
			padding: ${'tippy' === themeSl ? '0px' : '15px'};
		}

		${titleSl} {
			color: ${title.color};
		}

		${descSl} {
			color: ${desc.color};
		}

		${btnGroupSl} {
			  grid-template-columns: repeat(6, minmax(30px, 55px));
			  gap: 10px;

			  .indexBtn {
				border-radius: 50%;
				${getColorsCSS({ ...INDEX_COLORS, ...index.colors })}

					&:hover{
						${getColorsCSS({ ...INDEX_HOVER_COLORS, ...index.hoverColors })}
					}
					&.activeIdx{
						${getColorsCSS({ ...ACTIVE_INDEX_COLORS, ...activeIndex.colors })}
					}
			   }
		}
		


		${tabBreakpoint}{
			${productSpotSl} {
				width: ${width.tablet};
			}
			
			${hotspotSl} {
				width: ${hotspot.width.tablet};
				height: ${hotspot.height.tablet};
			}
		}


		${mobileBreakpoint}{
			${productSpotSl} {
				width: ${width.mobile};
			}

			${hotspotSl} {
				width: ${hotspot.width.mobile};
				height: ${hotspot.height.mobile};
			}
		}
		

	`}} />;
}
export default Style;
// Theme preview images ship with the plugin (no remote files).
import simpleImg from '../images/simple.jpg';
import sidepanelImg from '../images/sidepanel.jpg';
import tippyImg from '../images/tippy.jpg';
import { __ } from '@wordpress/i18n';
import { produce } from 'immer';
import { defaultHotspotIcon } from './icons';

export const sanitizePerUnitValue = (value) => {
  if (typeof value === 'string') {
    if (value.endsWith('%')) {
      const num = parseFloat(value);
      if (num > 100) {
        return '100%';
      }
    }
  }
  return value;
}

export const getNextId = (hotspots) => {
  const ids = (hotspots || []).map((h) => Number(h?.id)).filter((id) => Number.isFinite(id));
  return ids.length ? Math.max(...ids) + 1 : 1;
};

export const updateHotspotField = (hotspots, setAttributes, hotspotId, field, value) => {
  const updatedHotspots = hotspots?.map(h =>
      h?.id === hotspotId ? { ...h, [field]: value } : h
  );
  setAttributes({ hotspots: updatedHotspots });
  
};

export const toolTipPresets = [
  {
    label: __("Simple", "panorama"),
    value: "simple",
    img: simpleImg,
    height: "auto",
    width: "160px"
  },
  {
    label: __("Side-Panel", "panorama"),
    value: "sidepanel",
    img: sidepanelImg,
    height: "auto",
    width: "160px"
  },
  {
    label: __("Tippy", "panorama"),
    value: "tippy",
    img: tippyImg,
    height: "auto",
    width: "160px"
  }
];

export const themeSwitch = (theme = 'simple', attributes) => produce(attributes, (draft) => {
	draft['themeSl'] = theme;

	switch (theme) {
		case 'simple':
			draft['align'] = "";
			draft['styles']['info']['bg'] = "#F6F6F6";
			draft['styles']['info']['radius'] = "8px";
			draft['styles']['info']['padding'] = "15px";
			draft['styles']['title']['color'] = "#111827";
			draft['styles']['desc']['color'] = "#374151";
			break;
		case 'sidepanel':
      draft['align'] = "wide";
      draft['styles']['info']['bg'] = "#F1F1F1";
			draft['styles']['info']['radius'] = "8px";
			draft['styles']['info']['padding'] = "15px";
			draft['styles']['title']['color'] = "#111827";
			draft['styles']['desc']['color'] = "#374151";
			break;
		case 'tippy':
      draft['align'] = "";
      draft['styles']['info']['bg'] = "#F1F1F1";
			draft['styles']['info']['radius'] = "8px";
			draft['styles']['info']['padding'] = "0px";
			draft['styles']['title']['color'] = "#111827";
			draft['styles']['desc']['color'] = "#374151";
			break;
	}
});

// Every hotspot shows the block's icon.
export const getSpotIcon = (globalIcon) => globalIcon || defaultHotspotIcon;

// Theme preview images ship with the plugin (no remote files).
import simpleImg from '../images/simple.jpg';
import sidepanelImg from '../images/sidepanel.jpg';
import tippyImg from '../images/tippy.jpg';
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
    label: "Simple",
    value: "simple",
    img: simpleImg,
    height: "auto",
    width: "160px"
  },
  {
    label: "Sidepanel",
    value: "sidepanel",
    img: sidepanelImg,
    height: "auto",
    width: "160px"
  },
  {
    label: "Tippy",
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

// A different icon for each hotspot (single icon mode) is a Pro feature: the free plugin uses the global icon.
export const getSpotIcon = (iconMode, globalIcon) => globalIcon || defaultHotspotIcon;

// Pro-only options always use their default values in the free plugin, whatever is saved:
// single icon mode, Show/Hide Title & Description, Image Radius, hotspot Border & Padding,
// info Radius & Padding (the theme's value), Typography and the Info Index Group's columns, gap and radius.
// The Info Index colours have free controls (block settings and Elementor), so the saved colours are used.
export const freeAttributes = (attributes) => produce(attributes || {}, (draft) => {
  draft.iconMode = 'global';
  draft.options = { ...(draft.options || {}), isTitle: true, isDesc: true };

  const styles = draft.styles;
  if (!styles) return;

  styles.imgRadius = '8px';
  if (styles.hotspot) {
    styles.hotspot.padding = '10px';
    styles.hotspot.border = { width: '2px', style: 'solid', color: '#fff', radius: '50%' };
  }
  if (styles.info) {
    styles.info.radius = '8px';
    styles.info.padding = 'tippy' === draft.themeSl ? '0px' : '15px';
  }
  if (styles.title) styles.title.typo = { fontSize: 16, fontWeight: '700', fontFamily: 'inter' };
  if (styles.desc) styles.desc.typo = { fontSize: 14, fontFamily: 'inter' };
  const savedGroup = styles.btnGroup || {};
  const pick = (saved, fallback) => (saved && typeof saved === 'object' ? { ...fallback, ...saved } : fallback);
  styles.btnGroup = {
    column: 6,
    gap: '10px',
    index: {
      colors: pick(savedGroup.index?.colors, { color: '#4b5563', bg: '#f9f9f9' }),
      hoverColors: pick(savedGroup.index?.hoverColors, { color: '#4b5563', bg: '#c8c0c091' }),
      radius: '50%',
    },
    activeIndex: { colors: pick(savedGroup.activeIndex?.colors, { color: '#ffffff', bg: '#0f34da' }) },
  };
});
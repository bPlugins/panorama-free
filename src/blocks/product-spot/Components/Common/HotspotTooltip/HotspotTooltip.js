import { cloneElement, useRef, useState } from 'react';
import { arrow, autoUpdate, flip, offset, safePolygon, shift, useDismiss, useFloating, useFocus, useHover, useInteractions, useRole } from '@floating-ui/react';

const STATIC_SIDE = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' };

// The info box of the "Tippy" theme, positioned with Floating UI. It opens on hover or focus, stays open while the
// pointer is on it (so its text can be edited or its links clicked) and closes on Escape or a click outside.
const HotspotTooltip = ({ content, onShow, onHide, children }) => {
	const [open, setOpen] = useState(false);
	const arrowRef = useRef(null);

	const { refs, floatingStyles, context, middlewareData, placement } = useFloating({
		open,
		onOpenChange: (next) => {
			setOpen(next);
			if (next) {
				onShow?.();
			} else {
				onHide?.();
			}
		},
		placement: 'top',
		whileElementsMounted: autoUpdate,
		middleware: [offset(10), flip(), shift({ padding: 8 }), arrow({ element: arrowRef })],
	});

	const { getReferenceProps, getFloatingProps } = useInteractions([
		useHover(context, { handleClose: safePolygon() }),
		useFocus(context),
		useDismiss(context),
		useRole(context, { role: 'dialog' }),
	]);

	const side = placement.split('-')[0];
	const { x: arrowX, y: arrowY } = middlewareData.arrow || {};

	return (
		<>
			{cloneElement(children, { ref: refs.setReference, ...getReferenceProps(children.props) })}
			{open && (
				<div ref={refs.setFloating} className='bppiv-tooltip' data-placement={side} style={floatingStyles} {...getFloatingProps()}>
					<div className='bppiv-tooltip__content'>{content}</div>
					<span
						ref={arrowRef}
						className='bppiv-tooltip__arrow'
						style={{ left: null != arrowX ? `${arrowX}px` : '', top: null != arrowY ? `${arrowY}px` : '', [STATIC_SIDE[side]]: '-5px' }}
					/>
				</div>
			)}
		</>
	);
};

export default HotspotTooltip;

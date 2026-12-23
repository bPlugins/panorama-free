import { forwardRef, useEffect, useRef, useState } from 'react';
import { __ } from '@wordpress/i18n';

// The "Set as Initial View" button of the viewers (shown in the editors only). onSet() saves the current view and
// returns false when the viewer is not ready; the button shows the result for two seconds.
const InitialViewButton = forwardRef(({ onSet, className = 'setInitialViewButton' }, ref) => {
	const [message, setMessage] = useState('');
	const timer = useRef(null);

	useEffect(() => () => clearTimeout(timer.current), []);

	const handleClick = () => {
		let saved = false;
		try {
			saved = false !== onSet();
		} catch (error) {
			saved = false;
		}
		setMessage(saved ? __('Initial view saved', 'panorama') : __('The viewer is not ready yet', 'panorama'));
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setMessage(''), 2000);
	};

	return (
		<button type='button' ref={ref} className={className} onClick={handleClick}>
			{message || __('Set as Initial View', 'panorama')}
		</button>
	);
});

export default InitialViewButton;

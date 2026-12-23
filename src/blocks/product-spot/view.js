import { createRoot } from 'react-dom/client';
import { trackRoot, unmountDetachedRoots, readAttributes } from '../../utils/viewerRoots';
import './style.scss';
import Style from './Components/Common/Style';
import Theme from './Components/Common/theme';
import Hotspot from './Components/frontend/Hotspot/Hotspot';
import { freeAttributes } from './utils/functions';

// Also mounts on "bppiv:mount" (fired by the Elementor integration); already-mounted viewers are skipped.
const mountViewers = () => {
	unmountDetachedRoots();

	const productSpotEls = document.querySelectorAll('.wp-block-psb-product-spot[data-attributes]');

	productSpotEls.forEach(productSpotEl => {
		const rawAttributes = readAttributes(productSpotEl);
		if (!rawAttributes) return;
		const attributes = freeAttributes(rawAttributes);

		trackRoot(productSpotEl, createRoot(productSpotEl)).render(<>
			<Style attributes={attributes} id={productSpotEl.id} />

			<div className="productSpotWrapper">
				{attributes?.img?.url && <div className="productSpot">
					<Theme {...{ attributes, isBackend: false, Hotspot }} />
				</div>}
			</div>

		</>);

		productSpotEl?.removeAttribute('data-attributes');
	});
};

document.addEventListener('bppiv:mount', mountViewers);

document.addEventListener('DOMContentLoaded', () => {
	mountViewers();

	// WooCommerce Product Page
	const productSpotOnWooEl = document.querySelector('.bppiv-product-spot-on-woo');

	if (productSpotOnWooEl) {
		const isOnTop = productSpotOnWooEl.classList.contains('bppiv-product-spot-top');
		const isOnBottom = productSpotOnWooEl.classList.contains('bppiv-product-spot-bottom');
		const isReplaced = productSpotOnWooEl.classList.contains('bppiv-product-spot-replace');

		const innerSpotEl = productSpotOnWooEl.querySelector('.wp-block-psb-product-spot');

		if (innerSpotEl?.classList.contains('alignwide')) {
			innerSpotEl.classList.remove('alignwide');
		}

		const containers = [
			document.querySelector('.woocommerce-product-gallery'),
			document.querySelector('.product-gallery')
		];


		containers.forEach(container => {
			if (!container) return;

			if (isReplaced) {
				const panoramaEl = container.querySelector('#bppiv_product_panorama');
				container.innerHTML = '';
				if (panoramaEl) {
					container.append(panoramaEl);
				}
				container.append(productSpotOnWooEl);
			} else {
				if (isOnTop) container.prepend(productSpotOnWooEl);
				if (isOnBottom) container.append(productSpotOnWooEl);
			}
		});

	}
});
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Welcome from './Welcome';
import Demos from '../../../../bpl-tools/Admin/Demos';
import PricingBase from '../../../../bpl-tools/Admin/Pricing/Base';
import FeatureCompareBase from '../../../../bpl-tools/Admin/FeatureCompare/Base';
import OurPlugins from '../../../../bpl-tools/Admin/OurPlugins';

import Layout from './Layout';
import Settings from './Settings';
import MapsApiKey from './MapsApiKey';

import { compareCta, compareHero, demoInfo, pricingInfo, productInfo, welcomeInfo } from '../utils/data';

const App = (props) => {
	const { adminUrl, dir } = props;

	return <Router>
		<Routes>
			<Route path='/' element={<Layout {...props} />}>
				<Route index element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />

				<Route path='welcome' element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />

				<Route path='demos' element={<Demos demoInfo={demoInfo} {...props} />} />

				<Route path='pricing' element={<PricingBase pricingInfo={pricingInfo(dir)} options={{}} product={productInfo} {...props} />} />

				<Route path='feature-comparison' element={<FeatureCompareBase plans={['free', 'pro']} product={productInfo} hero={compareHero} ctaBanner={compareCta} {...props} />} />

				<Route path='settings' element={<div className='bppiv-settings-stack'><Settings {...props} /><MapsApiKey {...props} /></div>} />

				<Route path='our-plugins' element={<OurPlugins {...props} />} />

				<Route path='*' element={<Navigate to='/welcome' replace />} />
			</Route>
		</Routes>
	</Router>
}
export default App;
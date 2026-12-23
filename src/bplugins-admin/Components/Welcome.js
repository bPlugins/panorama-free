import '../../../../bpl-tools/Admin/Welcome/style.scss';
import Overview from '../../../../bpl-tools/Admin/Welcome/Overview/Free';
import GettingStarted from '../../../../bpl-tools/Admin/Welcome/GettingStarted';
import Changelog from '../../../../bpl-tools/Admin/Welcome/Changelog';
import ProAds from '../../../../bpl-tools/Admin/Welcome/ProAds';
import Info from '../../../../bpl-tools/Admin/Welcome/Info';

// The shared Welcome page for the free plugin: the Free Plan overview, getting started, the changelog,
// what Pro adds and the help cards. It has no Pro plan code.
const Welcome = (welcomeProps) => {
	// "View Demos" (pages.landing) opens the Demos tab of this dashboard.
	const props = { ...welcomeProps, pages: { ...welcomeProps.pages, landing: '#/demos' } };
	const { gettingStarted, pages, changelogsLimit, changelogsReadMoreLabel } = props;
	const hasTabs = gettingStarted?.tabs?.length > 0;

	return <div className='bPlDashboardWelcome'>
		<div className={`heroRow ${hasTabs ? '' : 'singleCol'}`}>
			<Overview {...props} />

			{hasTabs && <GettingStarted {...gettingStarted} pages={pages} />}
		</div>

		<div className='contentRow'>
			<Changelog {...props} limit={changelogsLimit} loadMoreLabel={changelogsReadMoreLabel} />

			<ProAds {...props} />
		</div>

		<Info {...props} />
	</div>;
};
export default Welcome;

import BplWelcome from '../../../../bpl-tools/Admin/Welcome';

// The shared Welcome page. "View Demos" (pages.landing) opens the Demos tab of this dashboard.
const Welcome = (props) => <BplWelcome {...props} pages={{ ...props.pages, landing: '#/demos' }} />;
export default Welcome;

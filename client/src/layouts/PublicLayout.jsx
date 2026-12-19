import { Outlet } from 'react-router-dom';
import PublicNavbar from '../components/public/PublicNavbar';
import PublicFooter from '../components/public/PublicFooter';

export default function PublicLayout() {
  return <div className="public-site"><PublicNavbar/><Outlet/><PublicFooter/></div>;
}

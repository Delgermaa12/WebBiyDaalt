import { Outlet } from 'react-router-dom';

import Topbar from './Topbar';

export default function HomePage() {
  return (
    <div className='bg-[#f3f7fb] min-h-screen'>
      <Topbar />
      <div className='flex pt-14'>
        <div className='flex-1 ml-64 px-8 py-8'>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

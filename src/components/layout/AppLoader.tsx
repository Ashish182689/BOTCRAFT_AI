import { lazy, Suspense } from 'react';
import { useState } from 'react';
import type { FC } from 'react';
import WelcomePage from './WelcomePage';

const App = lazy(() => import('../../App'));

const AppLoader: FC = () => {
  const [entered, setEntered] = useState(false);

  const enterDashboard = () => {
    if (window.location.pathname !== '/') {
      window.history.replaceState(window.history.state, '', '/');
    }
    setEntered(true);
  };

  if (!entered) {
    return <WelcomePage onEnter={enterDashboard} />;
  }

  return (
    <div className="workspace-enter">
      <Suspense fallback={<div className="workspace-loading" role="status">Opening the engineering workspace…</div>}>
        <App />
      </Suspense>
    </div>
  );
};

export default AppLoader;

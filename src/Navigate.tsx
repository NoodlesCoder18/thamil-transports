import { Route, Switch, Redirect } from "react-router-dom";
import React, { useEffect } from "react";
import { App } from '@capacitor/app';
import { toast } from 'react-toastify';
import { useAuth } from "./common/context/AuthContext";
import { PageLinks } from "./common/Constants";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";


interface BackButtonEventDetail {
  register: (priority: number, callback: (processNextHandler: () => void) => void) => void;
}
interface BackButtonEvent extends CustomEvent {
  detail: BackButtonEventDetail;
}

const AuthGuard = ({ children }: { children: React.ReactElement }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#f8c525]"></div></div>;
  if (!isAuthenticated) return <Redirect to={PageLinks.LOGIN} />;
  return children;
};

const RootRedirect = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#f8c525]"></div></div>;
  return <Redirect to={isAuthenticated ? PageLinks.DASHBOARD : PageLinks.LOGIN} />;
};

const RoutesConfig: React.FC = () => {
  const { loading } = useAuth();

  let exitApp = false;
  useEffect(() => {
    document.addEventListener('ionBackButton', ((ev: BackButtonEvent) => {
      ev.detail.register(10, (processNextHandler: () => void) => {
        const path = window.location.pathname;
        if (path === PageLinks.DASHBOARD || path === PageLinks.LOGIN) {
          if (exitApp) {
            App.exitApp();
          } else {
            exitApp = true;
            toast.info("Tap on Back Button again to Exit");
            setTimeout(() => exitApp = false, 2000);
          }
        } else {
          processNextHandler();
        }
      });
    }) as EventListener);
  }, []);

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#f8c525]"></div></div>;

  return (
    <Switch>
      <Route exact path={PageLinks.LOGIN}>
        <Login />
      </Route>

      <Route exact path={[
        PageLinks.DASHBOARD,
        PageLinks.TRIPS,
        PageLinks.TRIP_LIST,
        PageLinks.VEHICLES,
        PageLinks.DRIVERS,
        PageLinks.DRIVER_SALARY,
        PageLinks.REPORTS,
      ]}>
        <AuthGuard><Dashboard /></AuthGuard>
      </Route>

      <Route exact path="/">
        <RootRedirect />
      </Route>

      <Route path="*">
        <RootRedirect />
      </Route>
    </Switch>
  );
};

export default RoutesConfig;

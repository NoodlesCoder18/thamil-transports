import React from 'react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from './common/context/AuthContext';
import Navigate from './Navigate';

const queryClient = new QueryClient();

const App: React.FC = () => {
  return (
    <IonApp>
      <QueryClientProvider client={queryClient}>
        <IonReactRouter>
          <AuthProvider>
            <Navigate />
          </AuthProvider>
        </IonReactRouter>
      </QueryClientProvider>
      <ToastContainer position="top-right" autoClose={3000} />
    </IonApp>
  );
};

export default App;
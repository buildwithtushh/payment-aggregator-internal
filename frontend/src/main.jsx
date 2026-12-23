import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { hydrateSecureStorage } from '&src/utils/secureStorage';
import './index.css';

async function bootstrap() {
  // Decrypt existing localStorage/sessionStorage (and migrate legacy plaintext)
  // before importing app modules that read auth/role synchronously.
  await hydrateSecureStorage();

  const [{ default: store }, { default: App }] = await Promise.all([
    import('&src/store'),
    import('&src/App.jsx'),
  ]);

  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
    </React.StrictMode>,
  );
}

bootstrap();

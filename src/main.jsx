import { createRoot } from 'react-dom/client';
import { PlopProvider } from '@plop-ui/react';
import '@plop-ui/fonts/fonts.css';
import '@fontsource/zcool-kuaile';
import '@plop-ui/react/styles.css';
import './layout.css';
import App from './App.jsx';

createRoot(document.getElementById('app')).render(
  <PlopProvider surface="poster" theme="light" className="app-shell" toaster={false}>
    <App />
  </PlopProvider>,
);

import React from 'react';
import { createRoot } from 'react-dom/client';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';
import { Theme } from '@astryxdesign/core/theme';
import { themes, defaultThemeSlug } from '../astryx-themes';
import './portal.css';
import { Portal } from './Portal.jsx';

createRoot(document.getElementById('root')).render(
  <Theme theme={themes[defaultThemeSlug]}>
    <Portal />
  </Theme>
);

import { app } from '../../scripts/app.js';
import { createPersonaExtension } from './selector.js';

app.registerExtension(createPersonaExtension(app));

// Designwerte für Vorlagen, z. B. die interne Seite /design.html
import { app, variables, web } from '../../scripts/lib/tokens.js';

const groups = {};
for (const [name, value, group] of variables) (groups[group] ??= []).push({ name, value });

export default { app, web, groups };

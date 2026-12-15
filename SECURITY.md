# Security policy

Security fixes target the latest main branch. Please [report a vulnerability privately](https://github.com/AleksChen/svg2video/security/advisories/new). Include the affected commit, environment, impact and minimal reproduction. Keep sensitive files and exploit details out of public issues.

SVG files can execute JavaScript. Render only trusted, self-contained files. Browser request filtering helps detect missing assets. Treat the renderer as a local development tool and keep untrusted uploads away from it.

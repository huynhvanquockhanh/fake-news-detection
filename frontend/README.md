# Native frontend

- `code.html` is the complete website UI and its original visual design.
- `component.js` handles the form, calls the same-origin `/api/analyze` endpoint, and stores recent checks in browser local storage.
- `shared.css` and `shared.js` provide the blue newsroom palette, light/dark toggle, cursor/particle effects, and navbar motion adapted from the supplied assets.
- `three_scene.js` renders the Three.js hero illustration.
- Static assets are served directly by FastAPI from `app.py`; no Streamlit component runtime is used.

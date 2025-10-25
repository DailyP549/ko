- [x] Update src/app/api/kolam/route.ts to add POST handler for image uploads, proxying to backend /analyze and /recreate endpoints
- [x] Handle POST /analyze: Forward image to backend, return JSON principles
- [x] Handle POST /recreate: Forward image and customization params (stroke_color, dot_color, etc.), return SVG
- [x] Keep existing GET for local generation if needed
- [x] Start Flask server (run backend/red/app.py)
- [x] Update KolamEditor.tsx to call backend API for analysis instead of simulation
- [x] Start Next.js development server (npm run dev)
- [ ] Test image upload integration via frontend
d f
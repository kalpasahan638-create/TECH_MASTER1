# TECH MASTER AI — Phase 07 Deployment Package

මෙම package එක ඔයා ලබාදුන් Original HTML එක වෙනම `ORIGINAL_BACKUP.html` ලෙස ආරක්ෂා කරගෙන, GitHub Pages සඳහා `index.html` පිටපතක් සහ Backend starter එකක් එක් කරයි. Original backup ගොනුව වෙනස් කර නැත.

## Folder map
- `index.html` — GitHub Pages entry file; original UI/feature markup රැකගෙන AI endpoint එක config එකෙන් ලබාගනී.
- `ORIGINAL_BACKUP.html` — ලබාදුන් මුල් ගොනුවේ නොවෙනස් පිටපත.
- `config.js` — public API base URL පමණක්. Secret keys දාන්න එපා.
- `backend/` — Node.js API starter; AI route එක Supabase Auth access token එකක් ඉල්ලයි.
- `backend/supabase/schema.sql` — profiles, progress, study sessions, announcements සහ private PDF bucket සඳහා ආරම්භක schema/policies.

## GitHub Pages publish
1. GitHub repository එකක් සාදන්න. Free plan එකේ Pages සඳහා repository එක public විය යුතු විය හැක; publish කළ website එක public ලෙස පෙනෙන බව මතක තබාගන්න.
2. ZIP එක extract කර එහි ඇතුළත සියලුම root files/folders repository root එකට upload කරන්න.
3. Repository → Settings → Pages → Build and deployment → Deploy from a branch තෝරන්න.
4. Branch `main`, folder `/(root)` තෝරා Save කරන්න.
5. Actions tab එකේ deployment සාර්ථක වූ පසු Settings → Pages හි Visit site බලන්න.

## Backend deploy
1. `backend/` folder එක වෙනම repository එකකට හෝ monorepo එකට push කරන්න.
2. Node 20+ සේවාවක් (උදා: Render Web Service) සාදා Root Directory `backend` ලෙස සකසන්න.
3. Build command `npm install`; Start command `npm start`.
4. Hosting dashboard එකේ `backend/.env.example` හි variables values දාන්න. `.env` file එක හෝ API keys GitHub වෙත upload නොකරන්න.
5. `FRONTEND_ORIGIN` එක GitHub Pages origin එකට සකසන්න.
6. Backend deploy වූ පසු `https://YOUR-API/api/health` විවෘත කර `ok: true` පරීක්ෂා කරන්න.
7. `config.js` හි `apiBaseUrl` එක Backend HTTPS origin එකට සකසා නැවත GitHub වෙත push කරන්න.

## AI / Authentication — වැදගත් අවහිරතාව
දැනට ලැබුණු HTML එකේ login එක DEMO MODE පමණි. සැබෑ user authentication එකක් නැත. ඒ නිසා backend AI route එක Supabase access token එකක් නැති විට 401 ලබාදීම හිතාමතා සකසා ඇත. Supabase Auth UI එක frontend එකට සම්බන්ධ කර access token එක `Authorization: Bearer ...` header එකෙන් යවන integration එක තවම අවශ්‍යයි. මේ නිසා මේ package එක upload කළ වහාම real AI chat හෝ real login සම්පූර්ණයෙන් ක්‍රියාත්මක යැයි නොසලකන්න.

## Database / Admin / PDF status
- SQL schema එක ආරම්භක ආරක්ෂිත පදනමකි; Supabase SQL Editor එකේ review කර apply කළ යුතුයි.
- Admin role provisioning සහ server-side authorization තවම අවශ්‍යයි. UI එකෙන් පමණක් Admin ආරක්ෂා කළ නොහැක.
- PDF bucket එක private ලෙස සකසා ඇත. Signed URL / authorized upload workflow එක තවම frontend එකට සම්බන්ධ කළ යුතුයි.
- දැනට තිබෙන dashboard/localStorage සහ local PDF picker හැසිරීම ඉවත් කර නැත; ඒවා multi-user cloud sync නොවේ.

## Security
- OpenAI API key එක backend hosting Environment Variables තුළ පමණක් තබන්න.
- Supabase service-role key එක browser එකට හෝ GitHub repository එකට කිසිවිටෙක දාන්න එපා.
- GitHub Pages static hosting එකට server-side code ධාවනය කළ නොහැක; Backend එක වෙනම host කළ යුතුය.

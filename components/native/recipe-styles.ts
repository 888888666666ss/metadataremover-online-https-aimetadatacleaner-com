// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
export const recipeStyles: string = ":root{--background:#101820;--surface:#1C2933;--text:#F4F7FA;--accent:#2458A6;--secondary:#A9BED0;--on-accent:#FFFFFF;--line:#637887;--radius:12px}html,body{background:var(--background);color:var(--text);font-family:Inter,Arial,sans-serif}h1,h2,h3{font-family:'Space Grotesk',Arial,sans-serif}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #A9BED0;outline-offset:3px}button:hover{filter:brightness(.9)}button:active{filter:brightness(.82)}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;animation:none!important;transition:none!important}}";

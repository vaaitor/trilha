# Trilha

A cena 3D fica em `fonte/trilha3d.js` (three.js) e vira `trilha3d.js` com:

    npm install three esbuild
    npx esbuild fonte/trilha3d.js --bundle --minify --format=iife --outfile=trilha3d.js

# Evolar Aqua4 · landingspagina

Conceptlandingspagina (schoolopdracht) voor de [Evolar Aqua4 waterdispenser](https://www.evolarshop.nl/evolar-aqua4-waterdispenser).

## Productanimatie
Gebouwd volgens de methode uit "How to Build $8K Website Scroll Animations":

1. **Start- en eindframe** met AI gemaakt op basis van de echte productfoto: zelfde product, zelfde navy studio, zelfde licht. Start: scherm uit, schuin van links. Eind: vooraanzicht, scherm aan, bruiswater in een glas met ijs.
2. **Frames-to-video**: een clip van 6 seconden tussen die twee frames.
3. **Frames**: `scripts/build-assets.sh` (draait als GitHub Action) knipt de clip op 24 fps in 145 WebP-frames van 1600 px breed, kwaliteit 78, samen ca. 4 MB.
4. **Scroll**: `main.js` tekent de frames op een `<canvas>`, laadt ze allemaal vooraf (met loader), pint de sectie met GSAP ScrollTrigger en koppelt scrollpositie 1-op-1 aan het frame (`scrub: true`, ook terug). Onder 768 px en bij reduced motion: één statisch frame.

## CRO
Prijs met doorgestreepte prijs en in3 in de hero, sticky koopbalk, USP-balk (vandaag verzonden, 14 dagen retour, 24 maanden garantie), echte Trusted Shops-beoordelingen van de webshop met bron, FAQ die bezwaren wegneemt (CO₂-cilinder, aansluiting, afmetingen, kinderslot) en CTA's met UTM-tags naar de productpagina.

## Huisstijl
Kleuren, font (Montserrat), logo, tone of voice ("je"), productfoto's en teksten komen van evolarshop.nl.

## Lokaal draaien
Statische site: `python3 -m http.server` in deze map. Geen build nodig; Vercel serveert de map zoals hij is.

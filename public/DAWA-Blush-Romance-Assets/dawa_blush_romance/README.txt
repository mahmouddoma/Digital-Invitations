DAWA | Blush Romance — asset pack

Copy the dawa_blush_romance folder into src/assets/ (or public/assets/ depending on Angular configuration).

Animation layers: animation-back.webp, animation-pocket.png and animation-flap.png share a 470 x 308 canvas. Stack back, invitation card, pocket, flap, then seal. Use transform-origin: top center on flap, and animate rotateX. Use champagne-botanical.png for an initials-free seal. The closed/open images are reference states, not aligned animation layers.

The assets were extracted from a single generated concept sheet, not independently rendered originals. PNG cutouts have approximate transparency; fine details and shadows may need touch-up. The animation layers reconstruct obscured paper areas and are approximate. Backgrounds and UI images are rectangular WebP crops. UI countdown and labels are visual references only: implement actual data and controls in Angular/HTML. Monogram seal includes M/A initials.

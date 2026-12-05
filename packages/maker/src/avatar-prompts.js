// The two prompts the maker page hands out. Step 1 goes to an image model together with a
// picture of the character; step 2 is sent in the same chat afterwards. The layer splitter
// (avatar-maker.js) relies on what they ask for: flat colors, a solid background, a
// symmetric front view, and a second image that differs ONLY by the missing front hair.
// The face is kept "bot" minimal like Rin's: two solid oval eyes, no mouth.
window.AVATAR_PROMPTS = {
  front: `Redraw the character from the attached image as a minimal chibi "bot" head avatar, seen straight from the FRONT.

Character
- Keep who they are: same hair color, hairstyle and bangs (including small details like an ahoge or tufts sticking out), same skin tone, same hair accessories (ribbons, clips, hats, animal ears).
- Head only: no neck, no body, no hands. Nothing in front of the face (no glasses, masks or hands).

Face (important: very minimal, like a bot / app icon avatar, NOT a detailed anime face)
- Eyes: two simple solid vertical ovals, each filled with ONE flat color: the character's own eye color as a clear, medium-dark tone, a bit darker than in the original picture and clearly darker than the skin so the eyes stand out. Keep its hue and keep it clearly colored (turquoise eyes → medium teal blue, blue eyes → medium blue, purple eyes → medium plum, green eyes → medium green, amber or brown eyes → medium-dark warm brown). Not near-black, not grayish or slate, and not a light pastel either.
- No white of the eye, no pupil, no iris rings, no highlight or shine dots, no eyelashes, no eyelid lines, no eyebrows.
- The eyes are BIG and plump, bigger than you would normally draw them: each one about 1/6 of the face width wide and about 1/4 of the face width tall (an upright oval like a jelly bean, not a thin slit or a small dot). Exactly the same size and height, about half the face width apart (center to center), at about the vertical middle of the face, fully visible below the bangs.
- No mouth. No nose.
- Optional: two soft flat pale-pink blush ovals just below and outside the eyes.
- Skin: everything else on the face is one single flat skin color. For fair-skinned characters use a very pale warm ivory, close to #FBF2E6 (almost white with just a hint of warmth) — NOT yellow, orange, peach or tan. Characters with medium or dark skin keep their own skin tone.

Pose
- Facing the viewer directly. Left/right symmetric: face centered.
- The bangs lie over the forehead; locks hanging down in front of the ears or beside the cheeks are fine.

Style (important: the image will be cut into layers automatically)
- Flat cel colors like a sticker: flat color fills, at most one flat darker shadow tone in the hair, no outlines or line art, no gradients, no texture, no glow, no shading on the face (also no shadow under the bangs: the skin between and below the bangs is the same flat skin color).
- Chibi "mochi" proportions: a big, wide, soft, round head with the face in its lower half.

Framing
- Only the head, centered, about 80% of the canvas width, nothing cropped: the whole hairstyle and all accessories visible.
- Hair length: chibi hair is short. Hair hanging down past the face (back hair, side locks, curls) ends at most about one third of a head height below the chin, even if the character's hair is much longer: shorten it and keep the style recognizable. Every hair tip must end inside the canvas, with a clear green margin of at least 5% on all four sides. Nothing may touch or run off the edge.
- Background: one solid, flat, pure green #00FF00 everywhere. If the character has green hair, eyes or accessories, use pure magenta #FF00FF instead. No shadow, no gradient, no checkerboard, no text, no border, no frame.
- Square 1:1, at least 1024×1024 pixels.`,

  noFrontHair: `Edit the image you just made with exactly ONE change: remove the front hair.

- Remove the bangs/fringe and every strand that lies in front of the face, forehead or cheeks.
- Also remove ALL the side locks that frame the face, on BOTH the left and the right: every lock, curl, ringlet or drill curl that hangs beside the cheeks, ears or jaw, along its WHOLE length down to its tip, even where it hangs below the chin or outside the face outline (for example a long spiral curl on one side). Leave no lock, curl or loose strand hanging beside or below the face. Where such a lock is removed, show the solid background (or, behind the face, the darkest hair shadow color).
- But do NOT remove the hair of the back of the head: the darker shadow-toned hair that shows under or behind the chin, between the two sides, is not a lock. Keep it exactly as it is (same shape, same color).
- Remove that hair completely: no faint, see-through or ghost traces of the strands, their outlines or their tips may remain on the skin.
- Check both sides of the face: wherever hair overlaps the left or right edge of the face, a cheek or a blush, remove the overlapping part, so the whole face outline from temple to chin and both blushes are fully visible. The big hair mass that forms the outline of the head behind the face stays.
- Where that hair was, show the face: plain flat skin in the same skin color, continuing the face shape, so the whole face is one clean rounded skin shape with the full forehead up to the hairline.
- Do not add anything to the uncovered forehead: no eyebrows, no lines, no new facial features.
- Where the head behind the removed hair becomes visible outside the face, fill it with the darkest hair shadow color.
- Keep EVERYTHING else pixel-identical: same canvas size, same position and scale of the head, same outline of the hair mass around the head (the removed locks are the only change to the silhouette), same ears, same eyes, same blush, same accessories, same colors, same flat style, same background. Do not redraw, recenter, zoom, crop or restyle anything.`,
};

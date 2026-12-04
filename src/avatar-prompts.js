// The two prompts the maker page hands out. Step 1 goes to an image model together with a
// picture of the character; step 2 is sent in the same chat afterwards. The layer splitter
// (avatar-maker.js) relies on what they ask for: flat colors, a solid background, a
// symmetric front view, and a second image that differs ONLY by the missing front hair.
window.AVATAR_PROMPTS = {
  front: `Redraw the character from the attached image as a chibi head avatar, seen straight from the FRONT.

Character
- Keep who they are: same hair color, hairstyle and bangs, same eye color, same skin tone, same hair accessories (ribbons, clips, hats, animal ears).
- Head only: no neck, no body, no hands. Nothing in front of the face (no glasses, masks or hands).

Pose
- Facing the viewer directly and looking straight at the viewer. Left/right symmetric: face centered, both eyes the same size at the same height.
- The bangs lie over the forehead; locks hanging down in front of the ears or beside the cheeks are fine.

Style (important: the image will be cut into layers automatically)
- Flat cel colors like a sticker: flat color fills, at most one flat darker shadow tone in the hair, no outlines or line art, no gradients, no texture, no glow, no shading on the face.
- Chibi "mochi" proportions: a big, wide, soft, round head with the face in its lower half, big simple eyes (solid shapes, a small highlight is fine), a tiny mouth or none, no nose, optional soft blush.
- The skin is one single flat color.

Framing
- Only the head, centered, about 80% of the canvas width, nothing cropped: the whole hairstyle and all accessories visible (very long hair may be shortened so it fits).
- Background: one solid, flat, pure green #00FF00 everywhere. If the character has green hair, eyes or accessories, use pure magenta #FF00FF instead. No shadow, no gradient, no checkerboard, no text, no border, no frame.
- Square 1:1, at least 1024×1024 pixels.`,

  noFrontHair: `Edit the image you just made with exactly ONE change: remove the front hair.

- Remove the bangs/fringe and every strand that lies in front of the face, forehead or cheeks, including locks hanging down beside the cheeks.
- Where that hair was, show the face: plain flat skin in the same skin color, continuing the face shape, so the whole face is one clean rounded skin shape with the full forehead up to the hairline.
- Where the head behind the removed hair becomes visible outside the face, fill it with the darkest hair shadow color.
- Keep EVERYTHING else pixel-identical: same canvas size, same position and scale of the head, same outer hair silhouette, same ears, same eyes, same blush, same accessories, same colors, same flat style, same background. Do not redraw, recenter, zoom, crop or restyle anything.`,
};

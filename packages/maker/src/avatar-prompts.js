// The prompts the maker page hands out. Step 1 goes to an image model together with a
// picture of the character; step 2 is sent in the same chat afterwards (step 3, optional, too). The layer splitter
// (avatar-maker.js) relies on what they ask for: flat colors, a solid background, a
// symmetric front view, and a second image that differs ONLY by the missing front hair.
// The face is kept "bot" minimal like Rin's: two solid oval eyes, no mouth.
window.AVATAR_PROMPTS = {
  front: `Redraw the character from the attached image as a minimal chibi "bot" head avatar, seen straight from the FRONT.

Character
- Keep who they are: same hair color, hairstyle (without its long back hair, see the next point) and bangs (including small details like an ahoge or tufts sticking out), same skin tone, same hair accessories (ribbons, clips, hats, animal ears).
- No long back hair (important): the long hair that hangs down BEHIND the head (the back of long straight hair, the back curtain of a hime cut, hair falling past the shoulders) is not drawn at all, however long it is in the original, and does not peek out at the sides of the head either. The hair covers only the top and the two sides of the head and stops there: it does not wrap around the jaw or the chin. Only the side locks hanging down IN FRONT, right beside the cheeks, and ponytails, twin tails or braids hang lower.
- The side locks on the left and right hang down as two separate parts with nothing between them under the chin: below the chin, from the left side lock to the right one, the chin's outline borders the background directly. The back of the hair and its darker inner side stay hidden behind the head: no dark band or crescent of hair hugs the chin from below.
- Head only: no neck, no body, no hands. Nothing in front of the face (no glasses, masks or hands).

Face (important: very minimal, like a bot / app icon avatar, NOT a detailed anime face)
- Face shape: wide, soft and round like a mochi, with full round cheeks and a broad, rounded chin, about as wide as it is tall. NOT a narrow face and NOT a pointed or V-shaped chin, even if the original character has one.
- Eyes: two simple solid vertical ovals, each filled with ONE flat color: the character's own eye color as a clear, medium-dark tone, a bit darker than in the original picture and clearly darker than the skin so the eyes stand out. Keep its hue and keep it clearly colored (turquoise eyes → medium teal blue, blue eyes → medium blue, purple eyes → medium plum, green eyes → medium green, amber or brown eyes → medium-dark warm brown). Not near-black, not grayish or slate, and not a light pastel either.
- No white of the eye, no pupil, no iris rings, no highlight or shine dots, no eyelashes, no eyelid lines, no eyebrows.
- The eyes are BIG and plump, bigger than you would normally draw them: each one about 1/6 of the face width wide and about 1/4 of the face width tall (an upright oval like a jelly bean, not a thin slit or a small dot). Exactly the same size, height and color (unless the character's two eyes really are different colors), about half the face width apart (center to center), at about the vertical middle of the face, fully visible below the bangs.
- No mouth. No nose.
- Optional: two soft flat pale-pink blush ovals just below and outside the eyes.
- Skin: everything else on the face is one single flat skin color. For fair-skinned characters use a very pale warm ivory, close to #FBF2E6 (almost white with just a hint of warmth) — NOT yellow, orange, peach or tan. Exception, very light hair: if the hair is white, silver, gray, platinum or another very pale color (nearly as light as that ivory), use a slightly deeper light beige close to #F2D6C4 instead, clearly darker than the hair, so that every strand of hair lying on the face stands out from the skin; the hair keeps its own color. Characters with medium or dark skin keep their own skin tone.

Pose
- Facing the viewer directly. Left/right symmetric: face centered.
- The bangs lie over the forehead; locks hanging down in front of the ears or beside the cheeks are fine.

Style (important: the image will be cut into layers automatically)
- Flat cel colors like a sticker: flat color fills, at most one flat darker shadow tone in the hair, no outlines or line art, no gradients, no texture, no glow, no shading on the face (also no shadow under the bangs: the skin between and below the bangs is the same flat skin color).
- Chibi "mochi" proportions: a big, wide, soft, round head with the face in its lower half.
- Hair is drawn in solid locks with simple tips. No thin single strands, wisps or flyaway hairs: every strand is at least about 2% of the canvas width wide (apart from its pointed tip). No strand curves away from the rest of the hair with a thin sliver of background between them.

Framing
- Only the head, centered, about 80% of the canvas width, nothing cropped: the whole hairstyle and all accessories visible.
- Hair length: chibi hair is short. Side locks, curls and tails hanging down at the sides of the face end at most about one third of a head height below the chin, even if the character's hair is much longer: shorten them and keep the style recognizable. Long back hair is not drawn at all (see "No long back hair" above). Every hair tip must end inside the canvas, with a clear background margin of at least 5% on all four sides. Nothing may touch or run off the edge.
- Under the chin: only background. Between the hair on the left and the hair on the right, the lower edge of the chin meets the background directly. No back hair (not even its darker inner side, and no dark band or crescent of hair hugging the chin), neck, collar or shadow shows under the chin.
- Background: one solid, flat, pure green #00FF00 everywhere. If the character has green hair, eyes or accessories, use pure magenta #FF00FF instead. No shadow, no gradient, no checkerboard, no text, no border, no frame.
- Square 1:1, at least 1024×1024 pixels.`,

  noFrontHair: `Edit the image you just made with exactly ONE change: remove the front hair.

Remove (this is the front hair)
- The bangs/fringe and every strand that lies in front of the face, forehead or cheeks.
- The side locks on BOTH sides of the face. On each side, the side lock is the hair closest to the face: it hangs down right beside the cheek, from the temple to its tip. It counts as a side lock whether it covers the edge of the face or only borders it, and however far below the chin it hangs. Every lock, curl, ringlet or drill curl beside the cheeks, ears or jaw is a side lock. Remove each one along its WHOLE length, down to its tip.
- Do the left side and the right side one at a time, and check both before you finish: in the result, no hair hangs beside either cheek. A ponytail, twin tail, braid or bun on one side does not protect that side's lock: remove the lock between it and the face, and keep the ponytail itself.
- Remove that hair completely: no faint, see-through or ghost traces of the strands, their outlines or their tips may remain.

Keep exactly as it is (this is not front hair)
- The hair on top of the head and the outline of the head above the eyes.
- Ponytails, twin tails, braids and buns, with their hair ties.
- Back hair that hangs further out, behind the side locks.
- The darker shadow-toned hair that shows under or behind the chin, between the two sides: it is the back of the head, not a lock. Same shape, same color.

Fill in where the hair was
- On the face: plain flat skin in the same skin color. The face keeps the size and shape it has in the first image: it does NOT get wider, taller or bigger, and the chin stays exactly where it is. Its sides continue the curve of the visible cheeks and jaw up to the temples, so the face ends up only a little wider than the skin you can see between the side locks in the first image. Fill the full forehead up to the hairline and make both blushes fully visible. Do not add anything to the uncovered forehead: no eyebrows, no lines, no new facial features.
- Between the face and the outer edge of each removed side lock, from the temple down to the jaw: the darkest hair shadow color. That is the side of the head behind the lock, covered with hair: it is never skin, even where the first image shows no other hair behind the lock.
- Below the jaw and outside the head: the solid background.

Everything else stays pixel-identical
- Same canvas size, same position and scale of the head, same ears, same eyes, same blush, same accessories, same colors, same flat style, same background. The outline of the hair stays the same except where side locks were removed. Do not redraw, recenter, zoom, crop or restyle anything.`,

  // Optional, also in the same chat, with picture ① attached again. The splitter can't tell a
  // dark stroke on a lock from the dark back hair showing between strands (② fills the removed
  // lock with that same tone); in this picture the model marks which is which. It also shows
  // back hair that ② took away along with a lock, and lock hair ② left. It only has to recolor:
  // asking it to keep the front hair alone on the background made it keep all the hair.
  recolor: `Make one more picture from the FIRST image you drew (the one WITH the bangs, attached again here), with exactly ONE change: recolor the front hair, which is the hair you removed in the second picture.

Recolor
- The bangs and the side locks you removed in the second picture, every pixel of them: their main hair color becomes pure magenta #FF00FF, and the darker shadow strokes and stripes drawn ON these strands become dark purple #800080. (If the background is magenta, use pure yellow #FFFF00 and dark olive #808000 instead.)
- A dark area seen THROUGH a gap between strands (the back hair or the back of the head behind a lock) is not part of the lock: leave it in its original color.

Keep exactly as it is
- Everything else: the face, eyes, blush, ears, the hair on top of the head, the back hair, curls hanging further out, accessories and the background. Same colors, same pixels.
- Same canvas size, same position and scale. Do not move, redraw, smooth or reshape any strand: only the colors change.`,
};

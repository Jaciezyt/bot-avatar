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

  // Pure AI per-layer prompts (New Maker / scheme B): after generating ① (front) and ② (noFrontHair),
  // ask the image model for the back hair, face and front hair layers directly. Eyes are extracted
  // from ① and vector-drawn sharply by code, so no separate eye picture is needed.
  layers: {
    back: `Edit the bangs-free image you just generated above (the version without bangs and side locks) with exactly ONE change: take away the face and the ears, so that only the hair remains, as one solid shape.

Take away
- The face with its eyes and blush, and the human ears on the sides of the face.

Fill in
- Where the main face oval was (ONLY the smooth oval of the face, without any ear-shaped bulges on the sides): fill with the darkest hair shadow color, one flat color. Its left and right sides curve smoothly along the cheeks, and its lower edge follows the curve of the chin, where the chin was. The head becomes one solid shape of hair, with no skin and no holes.
- Where the ears were: erase the ears and continue the surrounding side/back hair straight across where each ear used to be, matching the exact color and shading of the hair strand directly next to the ear (not the dark face-cavity color). There must be NO ear-shaped dark cutout or notch in the hair. If part of an ear extended outside the hair into the background, fill that outer part with the solid background color.

Keep exactly as it is
- All the hair and everything worn in it: the hair on top of the head and the outline of the head, the hair at the sides, the back hair, ponytails, twin tails, braids, buns, hats, ribbons, clips, flowers, earrings, animal ears and halos. Same shapes, same colors. Do not add any hair.

Same canvas size, same position and scale, same flat style, same solid background color as that image. Do not redraw, recenter, zoom or crop anything.`,

    face: `Go back to the bangs-free image from earlier in this conversation (the version without bangs and side locks, where the face and blush are still visible). Edit that bangs-free image with exactly ONE change: paint everything that is not the face's skin with the solid background color.

Paint with the background color
- All the hair: the hair on top of the head, the hair around and behind the head, side hair, ponytails, braids, buns, curls, and everything worn on the head or in the hair (hats, ribbons, clips, flowers, animal ears, halos).
- Everything else that isn't the face.

Paint with the plain flat skin color
- The two eyes, so the face is blank where they were. Keep the blush as it is.
- Any faint traces of hair left on the face: the face is one clean flat skin color.

The face keeps exactly its shape, size and position in that image, including the forehead up to the hairline. It is NOT a bald head: do not add skin where the hair is, do not draw a scalp or the top of the skull, and do not draw ears that the hair hides.

Colors: do not change any color. The skin keeps exactly its color in that image (not lighter, darker, warmer or more orange), the blush keeps its color, and the background is the same solid color as in that image, edge to edge.

Same canvas size, same position and scale, same flat style (no outlines, no shading). Do not redraw, recenter, zoom or crop anything.`,

    hair: `Compare the first two images you generated earlier in this conversation: image 1 is the original front-facing character WITH her front hair (bangs and side locks), and image 2 is the bangs-free version with the front hair removed.

Make a new version of image 1 in which ONLY the hair that is missing in image 2 remains, exactly as image 1 draws it: the bangs and the side locks, same strands, shapes, colors, shading strokes and position.

Compare the two images strand by strand:
- A strand that image 2 still shows is NOT front hair: paint it with the solid background color. That includes the hair on top of the head, the outer side hair, the back hair, ponytails, twin tails, braids, buns and curls, and the accessories on them.
- Only the strands that disappeared in image 2 stay. Clips or small accessories pinned on those strands stay with them.
- The face, the eyes, the blush and the ears also become the background color.

The result is only a few pieces of hair on the background: the bangs, cut off at the top where they meet the hair on top of the head, and the side locks. Do not redraw, move, extend or reshape any strand.

Same canvas size, same position and scale, same solid background color as image 1. Do not redraw, recenter, zoom or crop anything.`,
  },

  // Nano Banana 3 native layered SVG prompt: split a flat front-facing bot avatar into aligned
  // transparent RGBA layers (head layers + separate headwear/accessories) inside one SVG file.
  svg: {
    split: `Split this flat-colored front-facing chibi bot avatar into aligned transparent RGBA layers (from bottom to top), keeping the exact same canvas size, style, shapes, and colors without redrawing or reshaping:

1. "Back hair": ONLY the back hair and head hair silhouette behind the face as one solid shape. Remove the face, blush, eyes, bangs, hanging front side locks, and front headwear/accessories. Fill the smooth oval area behind the face with one flat darkest hair-shadow color (no skin, no holes).
2. "Face": ONLY the complete clean round flat-colored face and cheek blush. Inpaint the forehead smoothly with flat skin color behind the removed bangs (up to the natural hairline, NOT a bald scalp), and inpaint clean flat skin color where the two eyes were. No hair or accessories on this layer.
3. "Eyes": ONLY the two solid eyes in their exact original position, shape, and color on a transparent background.
4. "Front hair": ONLY the front bangs covering the forehead and the hanging front side locks framing the cheeks, in their exact original strand shapes, colors, and position on a transparent background (no crowns, chains, or headwear mixed in).
5. Headwear & accessories (if any — floral crowns, hats, ribbons, chains, ornaments, hairpins, halos): separate them cleanly onto their own transparent layer(s) above "Front hair" (or behind "Back hair" for halos and back ribbons), and cleanly inpaint the hair behind them on "Back hair" / "Front hair".`,
  },
};

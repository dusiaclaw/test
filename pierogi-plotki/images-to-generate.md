# Images to generate

95 pictures for Pierogi & Plotki. There are three ways to make them.

## A. 13 sheets on the Gemini website (no key)

Paste each prompt from `image-sheets.json` into Gemini, save the results in `sheets/` as
`sheet-01.png`, `sheet-02.png` and so on, then cut them up:

    pip install pillow
    python3 crop_sheets.py

## B. Let the script do it with a key

    export GEMINI_API_KEY=your-key
    python3 generate_images.py --only card/s4      # one picture first, to check the style
    python3 generate_images.py                     # then everything else

It saves into `art/`, skips what is already there, and can be stopped and restarted.

## C. Paste single prompts by hand

Paste a prompt into Nano Banana, save the picture in `art/` under the file name shown
(.png, .jpg or .webp all work), then run `python3 generate_images.py --scan`.
Make **Sunday Broth** first and attach it to the later prompts as the style reference.

The game uses whatever it finds and keeps its own drawings for the rest.

# Cards

## Sunday Broth

File: `card-s4.png`, shape 1:1

```
Subject: a wide bowl of golden chicken broth with noodles, carrot and parsley, a sun rising behind it. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Pot of Barszcz

File: `card-s1.png`, shape 1:1

```
Subject: a big red pot of steaming beetroot soup with a folk flower on its side. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Sourdough Starter

File: `card-s2.png`, shape 1:1

```
Subject: a glass jar of bubbling sourdough starter overflowing at the top, with a small contented smile. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Second Helping

File: `card-s3.png`, shape 1:1

```
Subject: a hand placing one more dumpling on an already full plate. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Secret Recipe

File: `card-s5.png`, shape 1:1

```
Subject: an open handwritten recipe book locked with a tiny golden padlock. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Borrowed Recipe

File: `card-s6.png`, shape 1:1

```
Subject: a sly cook copying a recipe while peeking over an older woman's shoulder. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Grated Horseradish

File: `card-s7.png`, shape 1:1

```
Subject: a grumpy white horseradish root with green leaves, surrounded by falling tears. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Uninvited Guests

File: `card-s8.png`, shape 1:1

```
Subject: a crowd of cheerful villagers squeezing through a doorway at once. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## The Good Tablecloth

File: `card-s9.png`, shape 1:1

```
Subject: a table with an embroidered white tablecloth, a pot and jars, treated like a treasure. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Mountain of Pierogi

File: `card-s10.png`, shape 1:1

```
Subject: an enormous mountain of pierogi with a tiny flag on the summit and red rays behind it. This is a legendary card: grander, more dramatic and more detailed than the rest. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Did You Hear?

File: `card-r1.png`, shape 1:1

```
Subject: two women in headscarves whispering across a picket fence. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Neighbourly Advice

File: `card-r2.png`, shape 1:1

```
Subject: a man with a black moustache leaning over a fence with one finger raised, giving advice. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Tall Hedge

File: `card-r3.png`, shape 1:1

```
Subject: a very tall flowering hedge with two eyes peeking out of it. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Garden Gnome

File: `card-r4.png`, shape 1:1

```
Subject: a garden gnome with a tall pointed blue hat and a knowing look. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## The Whole Village Knows

File: `card-r5.png`, shape 1:1

```
Subject: five small houses each with an empty speech bubble above the roof, all talking at once. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## The Truth Comes Out

File: `card-r6.png`, shape 1:1

```
Subject: a stern sun with a flat face rising over a fence, everything lit up. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## As I Was Saying

File: `card-r7.png`, shape 1:1

```
Subject: a woman in a headscarf mid-story with three ever larger empty speech bubbles. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Cat on the Fence

File: `card-r8.png`, shape 1:1

```
Subject: a black cat sitting on a white fence at dusk, looking superior. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Drawn Curtains

File: `card-r9.png`, shape 1:1

```
Subject: a window with drawn lace curtains, one corner lifted by a finger. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Chronicle of Everything

File: `card-r10.png`, shape 1:1

```
Subject: an enormous ornate old book with brass corners and a folk flower on its cover. This is a legendary card: grander, more dramatic and more detailed than the rest. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## A Lift into Town

File: `card-w1.png`, shape 1:1

```
Subject: a small red car with a white goose looking out of the window. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Bike with No Brakes

File: `card-w2.png`, shape 1:1

```
Subject: a man in a hat speeding downhill on a red bicycle towards a pond, feet off the pedals. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Runaway Hen

File: `card-w3.png`, shape 1:1

```
Subject: a white hen sprinting down a road with great determination. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Detour

File: `card-w4.png`, shape 1:1

```
Subject: a yellow detour arrow sign between two traffic cones on a country road. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Shortcut Through the Field

File: `card-w5.png`, shape 1:1

```
Subject: a narrow path through a poppy field with a bull watching from the side. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Crooked Signpost

File: `card-w6.png`, shape 1:1

```
Subject: a wooden signpost with three crooked arrows pointing in different directions. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## The 6:40 Bus

File: `card-w7.png`, shape 1:1

```
Subject: an old country bus full of passengers on a dusty road. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Grandpa's Tractor

File: `card-w8.png`, shape 1:1

```
Subject: a small red tractor puffing smoke, driven by a proud grandfather. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Harvest Parade

File: `card-w9.png`, shape 1:1

```
Subject: a huge harvest wreath of wheat, flowers and ribbons on a decorated trailer. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## The Stork Comes Back

File: `card-w10.png`, shape 1:1

```
Subject: a majestic white stork landing on its nest above the village rooftops with a sunrise behind. This is a legendary card: grander, more dramatic and more detailed than the rest. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Hush!

File: `card-f1.png`, shape 1:1

```
Subject: an old lady with a white bun holding a finger to her lips, very strict. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## False Note

File: `card-f2.png`, shape 1:1

```
Subject: a curly-haired singer with closed eyes holding a terrible note, bent musical notes flying off. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Very High C

File: `card-f3.png`, shape 1:1

```
Subject: a window pane cracking from one very high musical note. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Disapproving Look

File: `card-f4.png`, shape 1:1

```
Subject: one enormous disapproving eye with a raised eyebrow. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Brass Band

File: `card-f5.png`, shape 1:1

```
Subject: a village brass band with a huge tuba and a drum. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## My Usual Seat

File: `card-f6.png`, shape 1:1

```
Subject: a carved wooden church pew with one embroidered cushion, clearly reserved. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## The Big Bell

File: `card-f7.png`, shape 1:1

```
Subject: a great bronze bell mid-swing with sound waves. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Forty-Verse Song

File: `card-f8.png`, shape 1:1

```
Subject: an endless scroll of sheet music unrolling across the floor of a choir loft. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Sleeping Tenor

File: `card-f9.png`, shape 1:1

```
Subject: a bald tenor with a white moustache asleep on his chair in the middle of a concert. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## A Minute of Silence

File: `card-f10.png`, shape 1:1

```
Subject: a single candle in deep darkness with a ring of tiny lights and white flowers, silent and solemn. This is a legendary card: grander, more dramatic and more detailed than the rest. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Red Stamp

File: `card-t1.png`, shape 1:1

```
Subject: a giant red rubber stamp landing on a form. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## The Shredder

File: `card-t2.png`, shape 1:1

```
Subject: an office shredder eating a document, paper ribbons pouring out. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Missing Attachment

File: `card-t3.png`, shape 1:1

```
Subject: a form with an empty dashed rectangle where something should have been attached, and a paper clip. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Reorganisation

File: `card-t4.png`, shape 1:1

```
Subject: an organisation chart of little boxes, one of them crossed out. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Petty Cash

File: `card-t5.png`, shape 1:1

```
Subject: an old biscuit tin full of coins. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## The Committee

File: `card-t6.png`, shape 1:1

```
Subject: four bored officials sitting behind one long blue table. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Scapegoat

File: `card-t7.png`, shape 1:1

```
Subject: a dignified white goat with curved horns and a leaf in its mouth, sitting on an office chair. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Surprise Audit

File: `card-t8.png`, shape 1:1

```
Subject: an inspector in a dark hat looking through a large magnifying glass. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## New House Numbers

File: `card-t9.png`, shape 1:1

```
Subject: small houses swapping their number plates with arrows between them, plates left blank. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Decree Number One

File: `card-t10.png`, shape 1:1

```
Subject: an official parchment with a grand rosette and ribbon, golden rays behind it, held up by two storks. This is a legendary card: grander, more dramatic and more detailed than the rest. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Rumour

File: `card-rumour.png`, shape 1:1

```
Subject: a smiling empty speech bubble with little legs, running. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

# Neighbours

## Auntie Jadzia

File: `keeper-jadzia.png`, shape 1:1

```
Subject: head-and-shoulders portrait, facing the viewer, of a round, rosy-cheeked aunt in a red headscarf and white apron holding a ladle. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Zenon Next Door

File: `keeper-zenon.png`, shape 1:1

```
Subject: head-and-shoulders portrait, facing the viewer, of a nosy man in a green cap with a big black moustache peering over a white fence. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Rysiek from the Bus

File: `keeper-krysia.png`, shape 1:1

```
Subject: head-and-shoulders portrait, facing the viewer, of a cheerful bus driver with curly red hair, a red moustache and a yellow cap. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Walenty the Organist

File: `keeper-walenty.png`, shape 1:1

```
Subject: head-and-shoulders portrait, facing the viewer, of a bald, dreamy organist with closed eyes, black tailcoat and white bow tie. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Mrs Bożena, Window 3

File: `keeper-bozena.png`, shape 1:1

```
Subject: head-and-shoulders portrait, facing the viewer, of a clerk with ginger bun and round glasses behind an office window, unimpressed. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## The Gawron Sisters

File: `keeper-gawron.png`, shape 1:1

```
Subject: head-and-shoulders portrait, facing the viewer, of two nearly identical elderly sisters in black headscarves, one silent, one talking, a crow above them. Papers: bright blue #3fb7e8 background, pink #e8348b, pale blue #a5e3f7, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Miss Eulalia

File: `keeper-eulalia.png`, shape 1:1

```
Subject: head-and-shoulders portrait, facing the viewer, of a severe retired schoolteacher with a white bun, a black dress, a flower brooch and a pointer. Papers: lilac #b48be8 background, deep purple #5b2fb0, pale lilac #e2ccfa, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Inspector Dusza

File: `keeper-dusza.png`, shape 1:1

```
Subject: head-and-shoulders portrait, facing the viewer, of a night inspector in a blue hat and coat with a clipboard under a crescent moon. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## The Man from Warsaw

File: `keeper-warsaw.png`, shape 1:1

```
Subject: head-and-shoulders portrait, facing the viewer, of a city man with big curly black hair, sunglasses and an orange coat, looking for a phone signal in a meadow. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Onufry, the Village Head

File: `keeper-onufry.png`, shape 1:1

```
Subject: head-and-shoulders portrait, facing the viewer, of a proud village head with a white moustache, black hat and red sash holding a large stamp, sun rays behind him. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Stranger

File: `keeper-rival.png`, shape 1:1

```
Subject: head-and-shoulders portrait, facing the viewer, of a mysterious stranger in a red cap and green coat, plain background. Papers: salmon #ff8f6b background, office blue #1459a8, pale peach #ffd3bd, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

# Places

## Bus Stop

File: `place-stop.png`, shape 16:9

```
Subject: a wide view of a village bus stop shelter beside an empty road. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Allotments

File: `place-garden.png`, shape 16:9

```
Subject: a wide view of allotment gardens with cabbages, flowers and a tiny shed. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Village Radio

File: `place-radio.png`, shape 16:9

```
Subject: a wide view of a pole with old street loudspeakers sending out sound waves over the village. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Crossroads

File: `place-cross.png`, shape 16:9

```
Subject: a wide view of a crossroads seen from above between four flowering fields. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Fire Station Disco

File: `place-hall.png`, shape 16:9

```
Subject: a wide view of a village fire station decorated for a disco with coloured light beams and a mirror ball. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Water Tower

File: `place-tower.png`, shape 16:9

```
Subject: a wide view of an old brick water tower above the fields. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Post Office

File: `place-post.png`, shape 16:9

```
Subject: a wide view of a small yellow village post office with a red roof. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Roadside Chapel

File: `place-chapel.png`, shape 16:9

```
Subject: a wide view of a tiny white roadside chapel with flowers between two trees. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Culture Centre

File: `place-culture.png`, shape 16:9

```
Subject: a wide view of a culture centre with columns and a red theatre curtain in the doorway. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Football Pitch

File: `place-pitch.png`, shape 16:9

```
Subject: a wide view of a sloping village football pitch with a goal, a ball and a sheep. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Tiny Shop

File: `place-shop.png`, shape 16:9

```
Subject: a wide view of a tiny village shop with a striped awning. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Saturday Market

File: `place-market.png`, shape 16:9

```
Subject: a wide view of a Saturday market with three striped stalls full of vegetables. Keep the lower middle calm, because a label sits there. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

# Curios

## Clay Rooster Whistle

File: `curio-whistle.png`, shape 1:1

```
Subject: a painted clay whistle shaped like a rooster, one object on a flat yellow background. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Reading Glasses

File: `curio-glass.png`, shape 1:1

```
Subject: a pair of thick round reading glasses, one object on a flat yellow background. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Lucky Horseshoe

File: `curio-shoe.png`, shape 1:1

```
Subject: a red-painted lucky horseshoe, one object on a flat yellow background. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Party-Line Telephone

File: `curio-phone.png`, shape 1:1

```
Subject: an old black dial telephone with a red receiver, one object on a flat yellow background. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Bicycle Bell

File: `curio-bell.png`, shape 1:1

```
Subject: a shiny bicycle bell painted with a flower, one object on a flat yellow background. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Tuning Fork

File: `curio-fork.png`, shape 1:1

```
Subject: a steel tuning fork ringing, one object on a flat yellow background. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Extra Hen

File: `curio-hen.png`, shape 1:1

```
Subject: a white hen on a nest beside one egg, one object on a flat yellow background. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Piggy Bank

File: `curio-pig.png`, shape 1:1

```
Subject: a pink piggy bank painted with folk flowers, one coin above it, one object on a flat yellow background. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Porch Lantern

File: `curio-lantern.png`, shape 1:1

```
Subject: a glowing porch lantern, one object on a flat yellow background. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Hand-Drawn Map

File: `curio-map.png`, shape 1:1

```
Subject: a folded hand-drawn map with a red dotted route, one object on a flat yellow background. Papers: egg-yolk yellow #ffc21a background, red #e3262e, orange #ff9d2e, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

# Card backs

## Rooster

File: `cover-plain.png`, shape 3:4

```
Subject: a card back design: a proud red folk rooster among leaves. Symmetrical and simple. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Folk skirt

File: `cover-stripe.png`, shape 3:4

```
Subject: a card back design: vertical stripes of a traditional striped folk skirt with a band of flowers near the bottom. Symmetrical and simple. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Poppies

File: `cover-dots.png`, shape 3:4

```
Subject: a card back design: scattered large red poppies. Symmetrical and simple. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Kitchen oilcloth

File: `cover-checks.png`, shape 3:4

```
Subject: a card back design: a blue and white checked kitchen oilcloth with one big flower in the middle. Symmetrical and simple. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Zenon's windows

File: `cover-gossip.png`, shape 3:4

```
Subject: a card back design: six small house windows, one lit with a watching silhouette. Symmetrical and simple. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Walenty's score

File: `cover-notes.png`, shape 3:4

```
Subject: a card back design: flowing lines of sheet music with colourful notes. Symmetrical and simple. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Sisters' fence

File: `cover-fences.png`, shape 3:4

```
Subject: a card back design: three rows of picket fence with flowers between. Symmetrical and simple. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Received

File: `cover-stamps.png`, shape 3:4

```
Subject: a card back design: overlapping round postmark rings with check marks, no text. Symmetrical and simple. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

## Village Head

File: `cover-sun.png`, shape 3:4

```
Subject: a card back design: a smiling folk sun with flowers in the corners. Symmetrical and simple. Papers: orange #ff9d2e sky, red #e3262e, yellow #ffc21a, blue #3fb7e8, leaf green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

# The dog

## Pickle the dog

File: `dog-pickle.png`, shape 1:1

```
Subject: Pickle, a small scruffy white village mutt with one black ear standing up, a black patch over one eye and a green collar with a round yellow tag, sitting and hoping for food, tongue out, whole body visible. Plain flat meadow green background. Papers: meadow green #8fd14a background, orange-red #f0522b, pale lime #d9f09a, dark green #1f9a50, white, black #17131c.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

# Home page

## Home page

File: `hero-home.png`, shape 1:1

```
Subject: two original village women in flowered headscarves, one red and one blue, gossip over a huge plate of steaming pierogi. One whispers behind her hand, the other looks delightfully shocked. Two empty white speech bubbles float above them. In front sits Pickle, the same scruffy white dog with one black ear standing up, a black patch over one eye and a green collar with a round yellow tag, staring at the pierogi. Behind them a small white chapel with a red roof, two cottages and a picket fence, under a big egg-yolk yellow sun with red paper rays around the whole scene. A garland of folk flowers along the bottom. Round composition with empty space around it, on a plain flat very dark purple-black #1d1824 background.
Polish folk paper cut-out art (wycinanki): layered sheets of coloured paper glued on top of each other, crisp scissor-cut edges, each shape sitting on a slightly larger black paper silhouette, small white snipped details, tiny folk flowers and leaves as decoration, faint real paper texture and very soft shadows between layers. Bold, simple, a little funny and warm. One clear subject, large and centred, readable at thumbnail size. Original characters only: nobody should resemble a real person, an actor or a character from any film or series. Fill the whole frame edge to edge. No text, no letters, no numbers, no logo, no border, no frame.
```

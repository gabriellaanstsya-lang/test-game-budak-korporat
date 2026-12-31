# Visual Bible — Pull Request Checklist

## Visual consistency
- [ ] Muted warm / slate-blue / cream / natural-green palette is used consistently.
- [ ] Soft dark-brown outlines replace harsh pure-black outlines where new assets are added.
- [ ] Character, building and vehicle contact shadows are visible but not muddy.
- [ ] Pixel textures use nearest-neighbour sampling where appropriate.

## World and content
- [ ] Shop sign text is separate from NPC name tags.
- [ ] Shop exterior, display window, shelves and interior match the shop catalogue.
- [ ] NPC appearance is appropriate to residence, commercial, mall or village zones.
- [ ] Vehicle side/top sprites are visually consistent and use existing valid asset IDs.

## Engine
- [ ] Foot collision remains separate from sprite artwork.
- [ ] Axis-separated movement/slide behaviour is unchanged.
- [ ] Actor depth sorting uses the foot anchor.
- [ ] Contact shadows follow actors and vehicles.
- [ ] No new sprite or label overlaps interaction prompts.

## HUD and title screen
- [ ] Six needs remain available: Lapar, Haus, Energi, Bersih, Mood, Sehat.
- [ ] Top-left information and collapsible quest remain readable.
- [ ] Top-right contains notification and calendar only.
- [ ] Bottom dock contains six actions and no duplicate map button.
- [ ] Circular minimap is labelled Peta [M].
- [ ] Jakarta dusk artwork and menu actions remain visible on desktop and mobile.

## Security and validation
- [ ] No API key is committed or printed in logs.
- [ ] GEMINI_API_KEY is supplied through environment / GitHub Actions Secrets.
- [ ] staging/aistudio source assets are reviewed before use.
- [ ] npm run lint
- [ ] npm run build

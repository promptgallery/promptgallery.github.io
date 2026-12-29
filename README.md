# promptgallery

An image prompt composer.

**Use it: https://promptgallery.github.io**

Choose a subject, setting, light, lens or medium, mood, composition, palette and shape. The page writes the prompt and draws an abstract SVG swatch that follows your light, palette and framing.

- Copy the prompt, or download the swatch as SVG
- Save up to 60 favourites on a wall, in this browser only
- Shuffle for a starting idea

## Limits

- It writes prompts. It does not generate images or connect to an image tool.
- The swatch is a sketch made from your choices, not a preview of the result.
- Image tools read prompts differently, and some ignore lens or format wording.
- It does not offer artists' names as styles. Describe shapes, marks and materials instead.

## Develop

```sh
npm test        # needs Node 20 or later
npm start       # http://localhost:8000
```

Options and their wording are in `OPTIONS` in `core.js`. The swatch is drawn from plain data returned by `swatch()`.

## License

MIT

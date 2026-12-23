# Photo to Anime Scene

Give Claude Code one photo and one sentence. It rebuilds the place as a moving anime background, painted in code. It is a free skill, made by Code Frames.

![Six scenes made with this skill](previews/anime-scenes.jpg)

There is no AI image or video generator inside. Claude looks at your photo and writes a scene file, and the painter in this folder draws it. The photo itself is never copied into the picture.

## What you need

- **Claude Code** with a paid plan. A scene uses a fair amount of tokens.
- **Node.js 22 or newer**: https://nodejs.org
- **Google Chrome or Microsoft Edge**
- **ffmpeg**, only for films. On Windows, open PowerShell and type `winget install Gyan.FFmpeg`, then restart Claude Code.

Nothing else has to be installed. A graphics card makes it much faster.

## Install

1. On this page, click **Code**, then **Download ZIP**, and unzip it.
2. Rename the unzipped folder to `photo-to-anime-landscape`. Open it: you should see `SKILL.md` straight away, not one more folder.
3. In your project folder, make a folder called `.claude`, and inside it one called `skills`. Put the folder there:

```text
your-project/
  .claude/
    skills/
      photo-to-anime-landscape/
        SKILL.md
```

4. Start Claude Code in `your-project`. If it was already open, restart it.

## Make your first scene

Drop a photo into the chat and type:

> Turn this photo into a living anime scene.

**Pick an easy photo first:** one clear subject, something close to you, some distance behind it. Crowds and very busy streets are the hardest, because front, middle and back overlap. Leave people close to the camera to another tool: the skill removes them and builds what is behind them.

The first result is a start, not the end. Then change one thing at a time:

> Put something close to the camera, on the left.

> Make it a calm afternoon.

> Make it night, and turn the lights on inside.

Not happy, and can't say why?

> Run the blind critic on my last render.

All sentences are in [PROMPTS.md](PROMPTS.md). The full critic prompt is in [references/BLIND_CRITIC.md](references/BLIND_CRITIC.md).

## Try a finished scene

No tokens needed. Open a terminal in this folder:

```sh
node render.mjs shibuya.png "width=1920" scenes/shibuya_sunny.json
node film.mjs station.mp4 "width=1080&light=night" scenes/rural-station.json 8 30
node film.mjs roof.mp4 "width=1920" scenes/rooftop_west.json 8 30
```

The first picture can take a minute or more. Films take longer: every frame is painted. Use a new file name each time.

| Scene file | Place |
| --- | --- |
| `shibuya_sunny.json`, `shibuya.json` | The big crossing |
| `mountain_road.json` | Mountain road with an old barn |
| `rural-station.json` | Old wooden station, by day or with `light=night` |
| `lake_pier.json`, `valley_farm.json`, `autumn_bridge.json`, `forest_steps.json`, `flower_field.json` | Lake, farm, red bridge, red gates, flowers |
| `rooftop_*.json`, `town_*.json` | Eight school rooftop and town backgrounds |

`light` can be `clear-day`, `golden-hour`, `overcast`, `dusk` or `night`. It works for photo scenes, not for the rooftop and town views. More examples are in `scenes`; some are studies and less polished.

## If something goes wrong

| Problem | Try |
| --- | --- |
| Claude does not use the skill | Check that `SKILL.md` is directly inside `.claude/skills/photo-to-anime-landscape`, then restart Claude Code. Or type `Use the photo-to-anime-landscape skill.` |
| "Install Google Chrome or Microsoft Edge" | Install one, or set the `CHROME` environment variable to the browser file |
| "Install ffmpeg" | Stills work without it. For films, install it and restart the terminal |
| "Output already exists" | Use a new file name |
| Very slow, or it runs out of memory | Use a smaller `width`, such as 960 |
| No graphics card | Set `SOFTWARE_GL=1`. This is for stills only, and it is slow |

## Also inside

`viewer.html` opens in your browser without installing anything. It shows older still landscapes, rooftop views and a tree maker, with a **Save PNG** button.

## Changing the engine

```sh
npm ci
npm run build
npm test
```

Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE). Keep the [Three.js notice](THREE-LICENSE.txt) with the bundled files. Use photos you took or are allowed to use.

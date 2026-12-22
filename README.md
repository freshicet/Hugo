# benjamintaylor.me

Source for [my personal website](https://benjamintaylor.me/), built with [Hugo](https://gohugo.io/) and hosted on Cloudflare Pages.

## Run it locally

You need the Hugo **extended** edition. The site is tested with version 0.147.7.

```sh
git clone https://github.com/freshicet/Hugo.git
cd Hugo
hugo server -D
```

Then open <http://localhost:1313/>.

## Where things are

| Path | What it holds |
| --- | --- |
| `config.toml` | Site settings, menu and social links |
| `content/` | Pages, written in Markdown |
| `content/portfolio/` | One folder per project |
| `layouts/` | HTML templates (no external theme) |
| `assets/` | Stylesheet and the About page animation |
| `static/` | Images and other files copied as they are |

## Add a project

Create `content/portfolio/my-project/index.md`:

```yaml
---
title: My Project
description: One line shown on the project card.
jobDate: 2026
techs: [Hugo]
thumbnail: my-project/image.jpg
projectUrl: https://example.com/
---

What the problem was, what you did and how it turned out.
```

Put the image in the same folder.

## Deploy

Pushing to `main` deploys through Cloudflare Pages. The build command is `hugo` and the output directory is `public`.

## License

This project is licensed under the MIT License.

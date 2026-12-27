# coffeeroll.cafe

The source of [coffeeroll.cafe](https://coffeeroll.cafe): CoffeeRoll's blog, About page and the
[fursuit head designer](https://coffeeroll.cafe/fursuit/). It's a [Jekyll](https://jekyllrb.com) site,
built and published by GitHub Pages (`.github/workflows/jekyll-gh-pages.yml`) on every push to `main`.

## Where things live

| What | Where |
| --- | --- |
| Site name, description, top navigation, Ko-fi username, Disqus, WakaTime chart | `_config.yml` |
| Blog posts | `_posts/` (front matter: `title`, `date`, `category`, `summary`, `thumbnail`) |
| Projects on the home and About pages | `_data/projects.yml` |
| Skills on the About page | `_data/skills.yml` |
| The random line under the home page title | `assets/data/typetexts.json` |
| Page layouts and shared pieces | `_layouts/`, `_includes/` |
| Styles (light and dark theme colours at the top) | `assets/css/site.css` |
| Theme switch, phone menu, search, typewriter | `assets/js/site.js` |
| Logo and icons | `assets/img/logo.svg`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `og-image.png` |
| The fursuit head designer (a built app, copied in unchanged) | `fursuit/` |

New posts get comments automatically. Add a category page for a new category by copying
`categories/recipe.md` and changing its `category`, `title` and `permalink`.

## Running it locally

```sh
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.

The site started from the [devlopr-jekyll](https://github.com/sujaykundu777/devlopr-jekyll) template
(MIT licence, see `LICENSE`); the layouts and styles have since been rewritten.

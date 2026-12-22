# bund
bund book

Every page of the book is one file in `_book/`, ordered by `number`.
The contents page and the previous/next links update by themselves.

Each page also needs a picture in `assets/pages/` and a small copy for the contents page:

```bash
sips -Z 600 assets/pages/04.jpg --out assets/pages/thumbs/04.jpg
```

## Text page (open book with sidenotes)

`_book/10-some-slug.md`. Example to copy: `_book/04-pro-studentstvo.md`.

```
---
layout: text
number: 10                       # order in the book
label: 8                         # number shown in the contents (optional)
title: Назва тексту
image: /assets/pages/04.jpg      # picture shown on the contents page
description: Одне речення про текст
notes:
  - side: left                   # note 1; left on left-hand pages, right on right-hand pages
    draft: true                  # optional: shows the tag «пропозиція»; delete once approved
    text: |
      Текст примітки.
references:                      # optional list of sources at the end of the text
  - "Автор. Назва. Рік."
---
Перший абзац.{% include note.html n=1 %}

<!-- page -->

{% include figure.html image="/assets/pages/04.jpg" alt="Опис для незрячих" caption="Підпис" %}
```

- `<!-- page -->` starts the next book page. Pages alternate left, right, left, right.
- `{% include note.html n=1 %}` goes right after the word the note belongs to.
- A paragraph starting with `> ` is a long quotation, set in blue. Put its source in `<cite>…</cite>`.
- `clip="x% y%, …"` on a figure is optional: it cuts a document out along its paper edge.

## Blue page (no material yet)

`layout: blue` with `number`, `label`, `title` and optional `subtitle`. Example: `_book/09-dodatkovi-materialy.md`.
Inside a text, a blue leaf is `{% include blue-leaf.html text="Ілюстрації" %}` between two `<!-- page -->` marks.

Pages with a `permalink:` line keep the address they were first published at. Leave it as it is.

## Hand-drawn countermap

`_book/01-mapa-taimlain.md`, `layout: map`. All words on the map are in the front matter: `route` (the numbered reading route), `legend` (short names with explanations shown on hover), `cities`, `case860`, `far` (places beyond the sheet). The look follows the A3 countermap (cream paper, IBM Plex, blue, pink and black ink), with every line drawn by hand in `assets/js/map.js`; colours are at the top of that file.

## Picture page (map with clickable regions)

Example to copy: `_book/05-mapa-spravy-860.md`. `x`, `y`, `w`, `h` are percentages of the picture.

## Preview on this computer

```bash
.local-build/build.sh serve
```

Then open <http://localhost:4001/bund/>.

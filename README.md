# bund
bund book

Every page of the book is one file in `_book/`, ordered by `number`.
The contents page and the previous/next links update by themselves.

Each page also needs a picture in `assets/pages/` and a small copy for the contents page:

```bash
sips -Z 600 assets/pages/04.jpg --out assets/pages/thumbs/04.jpg
```

## Text page (open book with sidenotes)

`_book/04-some-slug.md`. Example to copy: `_book/03-vid-studentskoi-samoorhanizatsii.md`.

```
---
layout: text
number: 4
title: Назва тексту
image: /assets/pages/04.jpg      # picture shown on the contents page
description: Одне речення про текст
notes:
  - side: left                   # note 1; left on left-hand pages, right on right-hand pages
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

## Picture page (map with clickable regions)

Example to copy: `_book/01-spilna-diia.md`. `x`, `y`, `w`, `h` are percentages of the picture.

## Preview on this computer

```bash
.local-build/build.sh serve
```

Then open <http://localhost:4001/bund/>.

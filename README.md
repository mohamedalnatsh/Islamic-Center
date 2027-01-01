# المركز الإسلامي | Islamic Center Website

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=flat-square&logo=bootstrap&logoColor=white) ![Font Awesome](https://img.shields.io/badge/Font%20Awesome-528DD7?style=flat-square&logo=fontawesome&logoColor=white) ![Live Demo](https://img.shields.io/badge/Live%20Demo-2F855A?style=flat-square&logo=githubpages&logoColor=white)

🌐 [العربية](README.ar.md)

A static Arabic website for an Islamic center: a live prayer-time countdown, services, products, client testimonials and a contact section.

**[Open the live demo](https://mohamedalnatsh.github.io/Islamic-Center/)**

---

## Overview

One page, right to left, for a community Islamic center. It opens with a banner, lists the center's services and products, shows a set of client testimonials and closes with a contact block. The prayer countdown is computed in `js/js.js`: every time element carries its prayer time in a `data-time` attribute and the script finds the next one and counts down to it.

## Features

- **Prayer-time countdown**, `findNextPrayer()`, `tick()` and `formatCountdown()` in `js/js.js` read each `.time` element's `data-time="HH:MM"` and count down to the next prayer, then move on to the following one.
- **Sections**, hero banner, services (خدماتنا), products (منتجاتنا), client testimonials (عملاؤنا) and contact (تواصل معنا).
- **Arabic RTL layout** built on Bootstrap with Font Awesome icons and self-hosted webfonts.
- **Image-led design**, the artwork under `Images/` carries the visual identity of the center.

## Tech Stack

| Area | Stack |
| :--- | :--- |
| Markup | HTML5 |
| Styling | CSS3, Bootstrap |
| Logic | Vanilla JavaScript (`js/js.js`) |
| Icons and fonts | Font Awesome, local webfonts |
| Hosting | GitHub Pages |

## Getting Started

No build step and no dependencies. Clone the repository:

```bash
git clone https://github.com/mohamedalnatsh/Islamic-Center.git
cd Islamic-Center
```

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Pre-publish checklist

- [ ] `index.html` sits in the repository root.
- [ ] `js/js.js` exists and the `<script>` path in `index.html` points at it.
- [ ] Every `<div class="time">` carries `data-time="HH:MM"` in 24-hour format (`04:19`, `16:18`).
- [ ] Every file name in `Images/` matches the markup exactly, capital letters included.
- [ ] `css/style.css` and `css/all.min.css` load with no 404 in the console.
- [ ] `webfonts/` is committed if the stylesheet references it.

## Troubleshooting

**Images or CSS return 404.** GitHub Pages is case-sensitive: `Images/01.png` and `images/01.png` are two different paths.

**The countdown does not move.** Open the console. The usual cause is a `.time` element without `data-time`, or a value that is not in `HH:MM`.

**A section renders in the wrong place.** Look for a mismatched closing tag; one stray `</div>` shifts everything below it.

## Project Structure

```text
Islamic-Center/
├── index.html      # banner, services, products, testimonials, contact
├── css/
│   ├── style.css
│   └── all.min.css # icon font
├── js/
│   └── js.js       # prayer-time countdown and page behaviour
├── Images/         # artwork and photos
└── webfonts/
```

## Author

**Mohamed Abdalnabi (AL-Natsha)**, front-end and software developer.

- GitHub: [@mohamedalnatsh](https://github.com/mohamedalnatsh)
- Portfolio: [mohamedalnatsh.github.io/portfolio](https://mohamedalnatsh.github.io/portfolio/)
- Email: [mohamed.alnatsh@gmail.com](mailto:mohamed.alnatsh@gmail.com)

## License

No license file is included in this repository. Ask the author before reusing the code.

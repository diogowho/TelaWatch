// Shared styling for the TelaWatch docs (relatório + manual).

#let accent = rgb("#208AEF")
#let sans = ("SF Pro",)
#let logo = "figuras/logo.svg"

#let team = (
  ("Diogo Castro", "2024121780"),
  ("David Fernandes", "2025141513"),
  ("Christian Garcia", "2025138837"),
  ("Diogo H. Santos", "2025123451"),
)

// Placeholder box for a screenshot that still has to be pasted in
#let shot(caption, h: 7cm) = figure(
  rect(
    width: 70%,
    height: h,
    radius: 8pt,
    fill: rgb("#F0F0F3"),
    stroke: 0.5pt + gray,
  )[#align(center + horizon)[#text(9pt, fill: gray)[inserir captura aqui]]],
  caption: caption,
)

#let project(title, body) = {
  set document(title: title, author: "Grupo de Trabalho")
  set page(
    paper: "a4",
    margin: 2.5cm,
    header: align(right)[#text(9pt, fill: gray)[#title]],
    footer: context align(center)[
      #text(9pt, fill: gray)[página #counter(page).display()]
    ],
  )
  set text(lang: "pt", font: "SF Pro", size: 11pt)
  set par(justify: true, leading: 0.65em)
  show heading: it => {
    set text(
      font: sans,
      weight: "bold",
      fill: accent,
      size: 1.15em + it.level * 0.15em,
    )
    v(1.2em, weak: true)
    it
    v(0.6em, weak: true)
  }
  show link: set text(fill: accent)
  body
}

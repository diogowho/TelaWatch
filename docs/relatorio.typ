#import "common.typ": *

#show: project.with("TelaWatch — Relatório")

// Capa
#align(center)[
  #image(logo, width: 4.5cm)

  #v(0.8cm)

  #text(font: sans, 30pt, weight: "bold", fill: accent)[TelaWatch]

  #text(13pt, style: "italic")[Os teus filmes e séries, sempre contigo]

  #v(1.4cm)

  #text(font: sans, 13pt, weight: "bold")[
    Relatório do projeto prático — Aplicação Móvel (PAM)
  ]

  #v(0.8cm)

  #table(
    columns: (auto, auto),
    column-gutter: 2em,
    stroke: none,
    align: (left, right),
    table.header(
      text(font: sans, weight: "bold")[Nome],
      text(font: sans, weight: "bold")[Número],
    ),
    ..team.flatten(),
  )
]

#pagebreak()

= Descrição e objetivo principal

A TelaWatch é uma aplicação móvel (iOS e Android) para acompanhar filmes e séries:
registar o que já vimos ou estamos a ver, descobrir novos títulos e saber onde os
ver (streaming ou cinemas perto de nós).

O objetivo principal é dar a cada utilizador uma "watchlist" pessoal sincronizada
entre dispositivos (Firebase Firestore), com pesquisa e detalhe de cada título
alimentados pela API do TMDB, lembretes no ecrã de Agenda e cinemas próximos
obtidos via OpenStreetMap.

= Aplicações concorrentes e inspiração

- *IMDb* — pesquisa e fichas de filmes/séries, classificações. Inspirou o ecrã de
  detalhe (elenco, ano, classificação, sinopse).
- *Trakt.tv* — acompanhamento de progresso (vistos / a ver). Inspirou a watchlist
  com os estados "a ver" e "visto".
- *JustWatch* — onde ver cada título (streaming). Inspirou a secção "Onde ver" com
  os providers do TMDB por país.
- *TV Time* — calendário de estreias e lembretes. Inspirou o ecrã de Agenda com
  lembretes e notificações.

= Funcionalidades principais e requisitos

- Ecrã inicial interativo: pesquisa, destaque, populares da semana e cinemas
  próximos (com permissão de localização).
- Ecrã de detalhe: backdrop, trailer (YouTube), classificação, ano, duração,
  género, realizador, elenco e onde ver (streaming/aluguer/compra por país).
- Watchlist (a ver / visto) e favoritos, sincronizados em Firestore por utilizador.
- Agenda com estreias futuras e lembretes com notificações locais no dia da estreia
  (push remotas via FCM/APNs estão implementadas numa Cloud Function, ainda por
  validar em dispositivo real).
- Perfil com nome, handle único, bio e favoritos; início de sessão com Google e
  Apple (no iOS).
- Definições: tema (sistema/claro/escuro), idioma (PT/EN) e notificações.
- Suporte para iPad, ecrãs largos e modo escuro.

= Sensores e interações complexas previstas

- *Localização (GPS)*: usada para os cinemas perto de ti, via expo-location +
  OpenStreetMap (Overpass), abrindo direções no Apple Maps / Google Maps.
- *Notificações*: locais (expo-notifications) no dia de cada estreia. Push remotas
  via Firebase (FCM no Android, APNs no iOS a partir de uma Cloud Function) está
  implementada mas ainda não validada num dispositivo físico.
- Não está previsto usar câmara, acelerómetro ou giroscópio; como alternativa,
  poder-se-ia adicionar leitura de QR para partilhar a watchlist.

= Capturas de ecrã

#shot([Ecrã principal (Home) — destaque, populares e cinemas perto])
#shot([Ecrã de detalhe — trailer, ações e "Onde ver"])
#shot([Watchlist, agenda e perfil])

= Logótipo

#align(center)[#image(logo, width: 5cm)]

O logótipo da TelaWatch (acima) é o mesmo ícone da aplicação, desenhado como SVG em
`assets/app.icon`.

#import "common.typ": *

#show: project.with("TelaWatch")

#align(center)[
  #image(logo, width: 4.5cm)

  #v(0.8cm)

  #text(font: sans, 30pt, weight: "bold", fill: accent)[TelaWatch]

  #text(13pt, style: "italic")[Os teus filmes e séries, sempre contigo]

  #v(1.4cm)

  #text(font: sans, 13pt, weight: "bold")[Programação de Aplicações Móveis]

  #v(0.2cm)

  #text(12pt)[Docente: Bruno Miguel Campos Pereira]

  #v(0.8cm)

  #table(
    columns: (auto, auto),
    column-gutter: 2em,
    stroke: none,
    align: (left, right),
    table.header(
      text(font: sans, weight: "bold")[Aluno],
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
entre dispositivos (guardada no Firebase Firestore), com pesquisa e detalhe de cada título
alimentados pela API do TMDB, lembretes e cinemas próximos obtidos via OpenStreetMap.

= Aplicações concorrentes e inspiração

- *IMDb* — pesquisa e informações de filmes/séries, classificações. Inspirou o ecrã de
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
- Ecrã de detalhe: backdrop, trailer (YouTube in-app), classificação, ano, duração,
  género, realizador, elenco e onde ver (streaming/renting/compra por país).
- Watchlist (a ver / visto) e favoritos, sincronizados com Firestore por utilizador.
- Agenda com estreias futuras e lembretes com notificações locais no dia da estreia.
- Perfil com nome, handle único, bio e favoritos.
- Início de sessão com Google e Apple (no iOS).
- Definições: editar perfil (bio, handle e nome), tema (sistema/claro/escuro), idioma (PT/EN) e notificações.
- Suporte para iPad, ecrãs largos e modo escuro.

= Sensores e interações complexas

- *Localização (GPS)*: usada para os cinemas perto de ti, via expo-location +
  OpenStreetMap (Overpass), abrindo direções no Apple Maps / Google Maps.
- *Notificações*: locais (expo-notifications) no dia de cada estreia, com a
  permissão gerida nas Definições.
- *Acelerómetro*: usado para um easter egg no ecrã Home (agitar o telemóvel faz
  aparecer "67" no ecrã durante 2 segundos), detetado com expo-sensors (com
  limiar de força e um pequeno intervalo entre agitações para não disparar
  vezes seguidas).

#pagebreak()

= Decisões técnicas

Principais decisões de implementação.

*Arquitetura por funcionalidades.* Cada funcionalidade vive numa pasta própria em
`src/features/` (ecrãs, componentes, hooks e serviços), e as rotas em `src/app/` 
só fazem routing e re-export dos ecrãs. A interface fica separada da lógica de 
negócio e cada elemento do grupo trabalha numa funcionalidade sem tocar
nas outras.

*Estado: Context API + Zustand.* O estado de cada funcionalidade é gerido com
Context API e hooks. Só a preferência de tema, que é realmente global, usa Zustand.
Isto evita o "prop drilling" (passar dados por props através de vários componentes
intermédios que não os usam, só para chegar a um componente profundo que deles
precisa), sem criar um store global para estado que é local.

*Validação com Zod e cache de dois níveis.* Todas as respostas da API do TMDB são
validadas com schemas Zod antes de chegar à UI, uma resposta inesperada é tratada
como erro, nunca como dados válidos. As respostas ficam em cache de memória +
AsyncStorage com TTL (Time To Live), por isso a app abre instantaneamente 
e o conteúdo já visto (Home, pesquisa e detalhes) continua disponível mesmo sem
rede. Apenas as novas pesquisas e a sincronização da watchlist com o Firestore
precisam de ligação à internet.

*Firestore.* A watchlist, os favoritos e o perfil são guardados no Cloud Firestore 
por utilizador (`users/{uid}`), com regras de segurança que só permitem aceder 
aos próprios dados. A unicidade do \@handle é garantida no servidor com documentos
de reserva em `/handles`.

*OAuth.* Em vez de email/password, usámos Google Sign-In e Sign in with Apple 
ligados ao Firebase, menos fricção no registo, nenhuma password para gerir,
e a conta é criada automaticamente no primeiro início de sessão.

*UI nativa.* Usamos \@expo/ui e os controlos nativos de cada sistema (SwiftUI no iOS,
Jetpack Compose no Android): Liquid Glass com expo-glass-effect no iOS e Material You
no Android. As listas são FlatList, as imagens usam expo-image com cache em disco, e
o React Compiler está ativo para memorização automática (por isso não há React.memo
explícito). Reforçamos com useMemo e useCallback nas zonas onde o ecrã
renderiza a cada interação (as listas e os ecrãs com muitos componentes), para
evitar cálculos e renders repetidos.

*Internacionalização tipada.* As chaves de tradução são tipadas a partir do ficheiro
EN (Key-Value em PT-PT e EN), por isso uma tradução em falta é apanhada pelo
TypeScript ao compilar, em vez de aparecer texto em branco. O idioma segue o
dispositivo por omissão, com override nas Definições.

*Estados de erro sempre presentes.* Cada ecrã tem estados de loading, erro e vazio:
falhas de rede, respostas inválidas (Zod) e caches corrompidas são tratadas
explicitamente, nunca um ecrã em branco ou um spinner infinito.

*AI Generativa.* Todas as alterações de código feitas por ou com ajuda de IA
estão mencionadas na mensagem do commit correspondente.

= Imagens do produto

#figure(
  align(center)[
    #grid(
      columns: (auto, auto, auto, auto, auto),
      column-gutter: 6pt,
      image("figuras/Home (PT) - iPhone.png", height: 5cm),
      image("figuras/Home - iPhone.png", height: 5cm),
      image("figuras/Search - iPhone.png", height: 5cm),
      image("figuras/Details - iPhone.png", height: 5cm),
      image("figuras/Auth Gate - iPhone.png", height: 5cm),
    )
  ],
  caption: [Home (EN e PT), pesquisa, detalhe e início de sessão],
)

#figure(
  align(center)[
    #grid(
      columns: (auto, auto, auto, auto, auto),
      column-gutter: 6pt,
      image("figuras/Watchlist - iPhone.png", height: 5cm),
      image("figuras/Schedule - iPhone.png", height: 5cm),
      image("figuras/Profile - iPhone.png", height: 5cm),
      image("figuras/Notifications - iPhone.png", height: 5cm),
      image("figuras/Settings (White) - iPhone.png", height: 5cm),
    )
  ],
  caption: [Watchlist, agenda, perfil, notificações e definições],
)

#figure(
  align(center)[
    #grid(
      columns: (auto, auto, auto),
      column-gutter: 6pt,
      image("figuras/Home (Cinemas) - iPhone.png", height: 4.5cm),
      image("figuras/Home - iPad Pro.png", height: 4.5cm),
      image("figuras/Home - iPhone Duo.png", height: 4.5cm),
    )
  ],
  caption: [Cinemas perto de ti, e a Home em iPad e iPhone Duo],
)

#block(breakable: false)[
  = Logótipo

  #align(center)[#image(logo, width: 4cm)]

  O logótipo da TelaWatch (acima) é o mesmo ícone da aplicação, desenhado como SVG em
  `assets/app.icon`.
]

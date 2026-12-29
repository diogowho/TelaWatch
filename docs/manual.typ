#import "common.typ": *

#show: project.with("TelaWatch - Manual de utilizador")

#align(center)[
  #image(logo, width: 3cm)
  #v(0.5cm)
  #text(font: sans, 22pt, weight: "bold", fill: accent)[Manual de utilizador - TelaWatch]
]

// Cada secção fica num bloco não quebrável: o título, os passos e a captura
// ficam sempre na mesma página, nunca o título órfão na página anterior.
#block(breakable: false)[
  = Instalar e abrir

  1. Abrir a app TelaWatch no telemóvel (iOS ou Android).
  2. Na primeira vez, a app mostra o ecrã principal com sugestões. O separador *Home*
     está aberto a todos. *Watchlist*, *Agenda* e *Perfil* requerem início de sessão.

  #shot("figuras/Home (PT) - iPhone.png", [Ecrã principal com destaque e populares da semana])
]

#block(breakable: false)[
  = Criar conta ou iniciar sessão

  1. Abrir um separador protegido (Watchlist, Agenda ou Perfil) abre o ecrã de início
     de sessão.
  2. Escolher *Sign in with Google* ou, no iOS, *Sign in with Apple* está também disponível.
  3. Ou optar por "continuar sem sessão" para voltar à Home.

  #shot("figuras/Auth Gate - iPhone.png", [Ecrã de início de sessão com Google, Apple ou continuar sem sessão])
]

#block(breakable: false)[
  = Pesquisar e abrir um filme ou série

  1. Na Home, escrever na barra de pesquisa.
  2. Os resultados podem filtrar-se por tipo (Todos / Filmes / Séries).
  3. Clicar num cartão (ou no destaque) abre o ecrã de detalhes sobre o filme ou série.

  #shot("figuras/Search - iPhone.png", [Pesquisa com resultados e filtro por tipo])
]

#block(breakable: false)[
  = Ecrã de detalhe

  - Ver o trailer (abre o YouTube num browser in-app), a classificação, o ano, a duração, o
    género, realizador e o elenco.
  - Clicar nos botões de ação para marcar como *visto*, adicionar à *watchlist* ou aos
    *favoritos*.
  - Ver o elenco e a secção *Onde ver* (streaming / aluguar / compra no teu país).

  #shot("figuras/Details - iPhone.png", [Ecrã de detalhe. Trailer, elenco e ações])
]

#block(breakable: false)[
  = Watchlist

  - O separador *Watchlist* mostra os títulos *A ver* e *Vistos* em lista.
  - Clicar no cartão "ver tudo" abre a lista completa com pesquisa.

  #shot("figuras/Watchlist - iPhone.png", [Watchlist. Títulos a ver e vistos])
]

#block(breakable: false)[
  = Agenda e lembretes

  - O separador *Agenda* lista as próximas estreias (filmes) e as séries no ar.
  - Clicar no sino cria um lembrete. Recebes uma notificação local no dia
    da estreia (a permissão ativa-se nas Definições ou na primeira vez que cliques para adicionar um lembrete).

  #shot("figuras/Schedule - iPhone.png", [Agenda. Próximas estreias e séries no ar com lembretes])
]

#block(breakable: false)[
  = Cinemas perto de ti

  - Na Home, a secção *Cinemas perto de ti* pede permissão de localização e lista os
    cinemas próximos (OpenStreetMap).
  - Clicar num cinema mostra as direções no Apple Maps / Google Maps.

  #shot("figuras/Home (Cinemas) - iPhone.png", [Cinemas perto de ti, com a distância de cada um])
]

#block(breakable: false)[
  = Perfil e favoritos

  - O separador *Perfil* mostra a tua foto, nome, \@handle, bio, estatísticas e
    favoritos.
  - Em *Definições* (botão no perfil) podes editar nome, handle e bio, mudar o tema, o
    idioma e as notificações, e terminar sessão.

  #shot("figuras/Profile - iPhone.png", [Ecrã de perfil. Foto, handle, estatísticas e favoritos])

  #shot("figuras/Settings (White) - iPhone.png", [Definições. Tema, idioma, permissões e terminar sessão])
]

#block(breakable: false)[
  = Notificações

  1. Clicar no sino no canto superior da Home abre a lista de notificações.
  2. Lá aparecem os teus lembretes da Agenda.

  #shot("figuras/Notifications - iPhone.png", [Lista de notificações com os lembretes da Agenda])
]

#block(breakable: false)[
  = iPad e ecrãs dobráveis

  A app adapta-se a ecrãs maiores e a outras orientações. No iPad a navegação passa
  para o topo e o conteúdo ganha largura, e num telemóvel dobrável aberto os cartões
  ficam lado a lado com a navegação numa barra lateral.

  #shot("figuras/Home - iPad Pro.png", [Home num iPad Pro], h: 7cm)
  #shot("figuras/Home - iPhone Duo.png", [Home num iPhone Duo aberto], h: 7cm)
]

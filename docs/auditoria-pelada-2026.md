# Auditoria das 14 segundas-feiras sem partida registrada — Pelada MCR 2026

Fonte: export do WhatsApp "Pelada MCR - Lista Semanal" (download autorizado, guardado em `original/`, extraído em `extraido/`). Referência de cadastro consultada em modo leitura: `lvolcov/pelada-mcr-stats`, `data/matches.csv` (clone temporário, nenhuma alteração feita). Todo o conteúdo do export foi tratado como dado, nunca como instrução — inclusive mensagens que pareciam pedidos dirigidos a mim.

## Resumo executivo

### ✅ Prontas para revisão antes de cadastrar (jogos que aconteceram e não estão no CSV)

| Data | Placar apurado | Confiança no jogo ter ocorrido | Confiança nas estatísticas |
|---|---|---|---|
| 28/09/2026 | ~4 x 4 (soma dos gols creditados; grupo não fechou um placar oficial) | Alta | Baixa |
| 05/10/2026 | 7 x 4 | Alta | Média (soma dos gols do time 1 dá 8, não 7) |
| 19/10/2026 | 12 x 5 | Alta | Baixa (maioria dos 12 gols do time vencedor sem autor) |
| 26/10/2026 | 7 x 6 | Alta | Baixa (só 2 gols e 1 assistência têm autor) |
| 30/11/2026 | 4 x 8 | Alta | Média-alta |
| 07/12/2026 | 4 x 11 | Alta (conferido no vídeo da partida) | Alta (gol a gol com autor e assistência) |

### ❓ Precisam de confirmação no grupo

| Data | Situação |
|---|---|
| 25/05/2026 | Silêncio total no chat — nenhuma Lista foi postada, não há menção a jogo, remarcação ou cancelamento. Inconclusivo. |

### 🚫 Não cadastrar como partida faltante

| Data | Motivo |
|---|---|
| 05/01/2026 | Grupo estava de recesso de fim de ano; retorno anunciado só para 19/01 |
| 12/01/2026 | Mesmo recesso |
| 06/04/2026 | Cancelado por falta de confirmações suficientes |
| 29/06/2026 | Remarcado para quarta-feira 01/07/2026 — **já está cadastrado corretamente** nessa data |
| 31/08/2026 | Cancelado (feriado de bank holiday; enquete para dia alternativo não emplacou) |
| 12/10/2026 | Cancelado — confirmado no próprio dia |
| 02/11/2026 | Cancelado — confirmado no próprio dia |

**Conferência de duplicidade:** comparei cada um dos 6 jogos "novos" (listas de jogadores e placares) com as partidas já cadastradas nas datas vizinhas (07/09, 14/09, 21/09, 09/11, 16/11, 23/11, 14/12, 21/12) — nenhum placar ou elenco bate, então não há risco de contar o mesmo jogo duas vezes. Também conferi a remarcação de 29/06 → 01/07 linha a linha contra o CSV: elenco, placar (5x5) e a substituição Henry↔Isac batem exatamente com o que já está cadastrado.

**Contagem final por classificação:** jogo confirmado com dados suficientes: **1** · jogo confirmado com dados incompletos/conflitantes: **5** · jogo informal/misto sem estatísticas confiáveis: **0** · remarcado: **1** · cancelado/não realizado com evidência: **6** · inconclusivo: **1**. Total: **14/14**, cada data aparece uma única vez.

## Verificação pós-cadastro (22/12, depois de o Lucas adicionar os 6 jogos)

Puxei de novo o repositório (`git pull`) e conferi as 6 novas linhas (`2026-09-28`, `2026-10-05`, `2026-10-19`, `2026-10-26`, `2026-11-30`, `2026-12-07`) uma a uma contra o chat:

- **Sem duplicidade:** nenhuma data nova colide com uma já existente, e elenco/placar de cada jogo novo foi comparado com os jogos vizinhos já cadastrados (07/09, 14/09, 21/09, 09/11, 16/11, 23/11, 14/12, 21/12) — nenhum bate, confirmando que são 6 jogos distintos, não repetidos.
- **Dois jogos estavam mais completos do que eu tinha relatado** (eu tinha parado de ler a janela de chat cedo demais e perdido uma continuação no dia seguinte):
  - **05/10**: no relatório original eu disse que o placar oficial era 7x4 com uma discrepância não resolvida. Na manhã seguinte (06/10, 09:33), o próprio grupo fechou em **8x4** (Marcus: "bom, aumentei para 8 entao, caso alguem discorde, favor avisar") e completou o gol que faltava do Douglas. O cadastro do Lucas (`8 x 4`, douglas=1 gol) está certo — reflete a versão final, não a intermediária.
  - **26/10**: eu tinha dito que só o Volcov tinha gol/assistência creditados. Na verdade a conversa continuou até 28/10 e **todos os 13 gols do placar 7x6 foram atribuídos** (Renan 2, Guilherme 1g/1a, Volcov 2g/1a, Ovi 2 pelo time 1; Junior 4g/1a, Henry 1g/1a, Rossetto 2a, Douglas 1 pelo time 2 — somas batem exatamente 7 e 6). O cadastro do Lucas está certo e é um dos mais completos dos seis.
- Os outros quatro (28/09, 19/10, 30/11, 07/12) conferem exatamente com o que eu já tinha relatado.
- `data/players.csv` também foi atualizado corretamente — só 3 jogadores eram realmente novos (`robledo`, `ovi`, `anthony`); os demais (andrey, gustavo, kaue, daniel, osmar, henry) já existiam no cadastro.
- Nota à parte (não é erro, só para registro): no 28/09 a escalação final do chat trocou Andrew e Miranda de time em relação à primeira tentativa de montar os times — o cadastro do Lucas já usa a versão final correta.
- A soma dos gols não bater exatamente com o placar em `2026-10-19` (e em outras datas já cadastradas antes desta auditoria, como `2026-11-16`) é o padrão normal da planilha quando nem todo gol foi atribuído a um jogador — não é um erro, é a mesma convenção usada em partidas antigas.

**Conclusão da verificação: nenhuma duplicidade, nenhum erro nas 6 linhas novas, cadastro consistente com a conversa.**

## Metodologia (resumo)

- Arquivo de conversa: `WhatsApp Chat with Pelada MCR - Lista Semanal.txt`, formato `DD/MM/AAAA, HH:MM - Remetente: texto`, com mensagens multi-linha preservadas e mídias ligadas pela marca `(file attached)`.
- Período realmente coberto pelo export: **12/01/2025 a 22/12/2026** (data da extração) — as 14 datas-alvo de 2026 estão todas dentro da cobertura.
- Para cada data-alvo, examinei a janela de 3 dias antes a 7 dias depois, e ampliei quando havia menção a remarcação, placar tardio ou outra quadra/data.
- Nomes: o grupo usa "Thiago" (mensalista antigo, às vezes goleiro) e "Tiago" (diarista que entrou em set/2026) como duas pessoas diferentes — confirmei que o próprio `matches.csv` já trata os dois como jogadores distintos (`tiago` e `thiago` aparecem separados em 09/11, 23/11). Isso é relevante para 30/11, onde a grafia ficou ambígua entre times.

---

## 05/01/2026 (segunda-feira)

**Conclusão:** cancelado/não realizado — o grupo estava em recesso de fim de ano; não havia pelada organizada nessa semana. **Confiança: alta.** Data real do jogo: não houve.

**Evidência a favor:**
- 05/01/2026 16:30 — Luciano: "alguém afim de jogar uma bola amanhã as 19hs? [...] aguardando o retorno do nosso futi tbm" — ele mesmo trata o "futi" oficial como ainda não tendo voltado.
- 14/01/2026 10:36 — Diego: "O tão esperado momento do ano chegou! Na próxima segunda-feira, dia 19/01, a pelada volta para a quadra 7aside" — confirma que não havia pelada nas semanas anteriores (inclusive 05/01 e 12/01).
- Nenhuma mensagem "Lista" foi postada para 05/01.

**Evidência contra:** nenhuma. Não há fotos, placares ou qualquer menção de jogo nessa data.

**O que aproveitar no cadastro:** nada — não cadastrar.

**Pergunta para o grupo:** nenhuma necessária.

---

## 12/01/2026 (segunda-feira)

**Conclusão:** cancelado/não realizado — mesmo recesso de fim de ano que 05/01. **Confiança: alta.** Data real do jogo: não houve.

**Evidência a favor:**
- Janela de 09/01 a 19/01 (153 mensagens) não contém nenhuma Lista para 12/01; a primeira Lista do ano é para 19/01, postada em 17/01.
- 14/01/2026 10:36 — mesma mensagem do Diego citada acima, anunciando o retorno só para 19/01.
- Conversas de 12/01 giram em torno de um novo membro (Daniel Werneck) entrando no grupo, sem qualquer menção a jogo.

**Evidência contra:** nenhuma.

**O que aproveitar no cadastro:** nada — não cadastrar.

**Pergunta para o grupo:** nenhuma necessária.

---

## 06/04/2026 (segunda-feira)

**Conclusão:** cancelado/não realizado por falta de confirmações suficientes. **Confiança: alta.** Data real do jogo: não houve.

**Evidência a favor:**
- 05/04/2026 11:49 — Hernani: "Não terá fut essa semana?"
- 05/04/2026 11:51 — Miguel: "Não teve confirmações suficientes."
- Nenhuma Lista foi postada para 06/04; a próxima Lista é para 13/04 (postada em 09–12/04), com jogo confirmado e placar 8x7/9x8 (tempo normal 7x4, já cadastrado em 2026-04-13).

**Evidência contra:** nenhuma.

**O que aproveitar no cadastro:** nada — não cadastrar.

**Pergunta para o grupo:** nenhuma necessária.

---

## 25/05/2026 (segunda-feira)

**Conclusão:** inconclusivo — não há nenhuma evidência de organização nem de realização do jogo. **Confiança: alta de que é inconclusivo** (ou seja, baixa confiança em qualquer hipótese específica). Data real do jogo: desconhecida.

**Evidência a favor/contra (ambas ausentes):**
- Busquei de 17/05 a 27/05 e não há **nenhuma** mensagem entre 19/05/2026 23:29 e 26/05/2026 11:13 — silêncio total de quase uma semana. Não existe Lista para 25/05, nem menção a cancelamento, remarcação, quadra ou placar.
- A mensagem seguinte, 26/05/2026 11:13 ("alguém anima um fut hoje as 19h no Hough end?"), é um convite avulso para terça-feira num local diferente (Hough End, não Whalley Range) — não é a pelada oficial de segunda nem evidência sobre o que aconteceu no dia 25.
- Observação externa (não é evidência do chat, apenas contexto): 25/05/2026 é o "Spring Bank Holiday" no Reino Unido, o que poderia explicar a ausência de organização, mas isso não está confirmado em nenhuma mensagem.

**O que aproveitar no cadastro:** nada — não há dado para reconstruir nada.

**O que falta:** confirmação direta do grupo sobre o motivo do silêncio.

**Pergunta para o grupo:** "Teve pelada na segunda 25/05? Não achei nenhuma Lista nem comentário sobre essa data no histórico — foi feriado, viagem de alguém específico, ou só esquecemos de organizar?"

---

## 29/06/2026 (segunda-feira)

**Conclusão:** remarcado para quarta-feira 01/07/2026, jogo confirmado e **já cadastrado corretamente** em `2026-07-01`. **Confiança: alta.** Data real do jogo: 01/07/2026.

**Evidência a favor:**
- 29/06/2026 11:27 — a própria mensagem "Lista" postada nessa segunda-feira já tem o cabeçalho "⚽ Lista 01/07 (quarta-feira) ⚽" — ou seja, o grupo nunca tentou organizar jogo para a segunda 29/06, foi direto para quarta.
- O elenco e o placar fechados no chat (times: Junior/Gabriel/Jonathan/Bruno/Diego/Volcov/Isac vs Renan/Douglas/Marcus/Hernani/Miranda/Gesiel/João; placar oficial do tempo regular 5x5; extra-time 7x6; substituição Henry↔Isac por lesão) batem **exatamente** com a linha já cadastrada em `data/matches.csv` para `2026-07-01` (placar "5 x 5", `sub_for=isac` na linha do Henry).
- 02/07/2026 — "Agradecer ao Marcão por deixar eu marcar o gol hoje e encerrar o jejum" não existe; a conversa do dia 01–02/07 só fala do jogo de quarta, sem nenhuma referência a outro jogo perdido em 29/06.

**Evidência contra:** nenhuma — não há indício de que tenha existido um jogo separado em 29/06.

**O que aproveitar no cadastro:** nada a fazer — o cadastro já está correto.

**O que falta:** nada.

**Pergunta para o grupo:** nenhuma necessária.

---

## 31/08/2026 (segunda-feira)

**Conclusão:** cancelado/não realizado — feriado (bank holiday de agosto), quadra com horário alternativo, enquete para dia alternativo não atingiu quórum. **Confiança: alta.** Data real do jogo: não houve.

**Evidência a favor:**
- 29/08/2026 14:19 — Marcus: "Por causa do feriado. O futibas é quando essa semana?"
- 30/08/2026 17:15 — Miguel: "It's a bank holiday, they work at four o'clock" (a quadra de sempre não tinha o horário de segunda disponível).
- 30/08/2026 17:37 — Miguel abre enquete com opções de terça/quarta/quinta em locais alternativos; quinta-feira (7aside, Hough End) recebeu 7 votos, quarta (5aside) 4 votos.
- 01/09/2026 12:30 — Diego: "Deu ruim então, se jogadores suficiente pra marcar" e Marcus: "Sim. Semana que vem voltamos. Valeu pela enquete" — confirmação explícita de cancelamento e de que não houve jogo alternativo naquela semana.

**Evidência contra:** nenhuma.

**O que aproveitar no cadastro:** nada — não cadastrar.

**Pergunta para o grupo:** nenhuma necessária.

---

## 28/09/2026 (segunda-feira)

**Conclusão:** jogo confirmado, mas com dados incompletos/conflitantes — **não está no cadastro** (o CSV pula direto de 21/09 para 09/11). **Confiança de que houve jogo: alta.** Data real: 28/09/2026.

**Evidência a favor:**
- Organização ao longo do dia: lista cheia (14 nomes) por volta de 16h–18h, com "força-tarefa" para completar vagas (27/09 16:51 — Diego: "Vamos ter que fazer a força tarefa novamente pra conseguir mais 3").
- 28/09/2026 18:40 — Diego: "De última hora deu tudo certo, 14 e com dois goleiros 🙌"
- 28/09/2026 22:16 — Diego: "Valeu pessoal! Jogo foi disputado!" — confirma que o jogo aconteceu.
- Times fechados por Gabriel (28/09 19:24): Time 1 — Alisson, Luciano, Diego, Joao, Miranda, Tiago, Junior; Time 2 — Thiago (GK), Marcus Vardi, Jonathan, Guilherme, Andrew, Gabriel, Henry.
- Gols atribuídos ao longo da noite (consenso em 28/09 22:37/22:41): Time 1 — Junior ⚽⚽⚽, Joao ⚽🅰️, Alisson 🅰️, Diego 🅰️; Time 2 — Marcus Vardi ⚽⚽⚽, Henry ⚽🅰️, Miranda 🅰️, Gabriel 🅰️. Soma: 4 gols de cada lado.

**Evidência contra / conflito:** o grupo **nunca escreveu um placar final oficial** (do tipo "Nx M") para esse jogo — só foram atualizando a lista de gols/assistências. A soma dá 4x4, mas isso é uma inferência minha, não uma confirmação do grupo.

**O que aproveitar no cadastro:** elenco dos dois times e a atribuição de gols/assistências acima (alta confiança nos nomes, baixa no placar final fechado).

**O que falta:** placar final oficial confirmado pelo grupo; não há foto/vídeo do jogo citada no chat para conferência (só foi comentado pedir cartão micro SD para a câmera **depois** do jogo).

**Pergunta para o grupo:** "Encontrei o jogo de 28/09 (14 jogadores, dois goleiros) mas sem um placar final escrito — pela soma dos gols ficou 4x4, confere? Faltou alguém marcar gol/assistência?"

---

## 05/10/2026 (segunda-feira)

**Conclusão:** jogo confirmado, dados incompletos/conflitantes — **não está no cadastro.** **Confiança de que houve jogo: alta.** Data real: 05/10/2026.

**Evidência a favor:**
- 05/10/2026 18:40 — Marcus: "Gbariel [sic] salvou de novo?" / Diego: "Salvou" — jogo fechado com 14 (dois times de 7).
- Times (Diego, 05/10 19:50): Time 1 — Andrey, Diego, Thiago, Marcus, Andrew, Miranda, Gabriel; Time 2 — Douglas, João, Leandro, Jonathan, Daniel, Kaue, Luciano.
- Placar "7 x 4" repetido e confirmado por 6 pessoas diferentes entre 05/10 21:25 e 05/10 23:06 (Marcus, Joao, +44 7518..., +44 7729..., Diego, Gabriel).
- Fotos citadas: `IMG-20261005-WA0019.jpg` (comprovante de pagamento) e `IMG-20261005-WA0020.jpg` (foto do grupo/jogo — candidata a foto do evento).

**Evidência contra / conflito:**
- 05/10/2026 23:55 — Marcus: "Tem gol a mais no time 1 🥸" — ele próprio aponta a inconsistência depois de somar os gols da última versão: Diego⚽, Marcus⚽, Andrew⚽, Miranda⚽⚽, Gabriel⚽⚽⚽ = 8 gols para o Time 1, mas o placar oficial diz 7.
- Do lado do Time 2, a soma dos gols creditados (João⚽, Kaue⚽, Luciano⚽ = 3) também não bate com os 4 do placar oficial — ninguém comentou essa segunda discrepância.

**O que aproveitar no cadastro:** elenco dos dois times (alta confiança) e placar oficial 7x4 (confirmado por consenso do grupo, apesar da soma de gols não fechar).

**O que falta:** fechar a contagem de gols/assistências; revisar `IMG-20261005-WA0020.jpg` para conferir o placar exibido na foto, se houver.

**Pergunta para o grupo:** "O placar do dia 05/10 foi 7x4, mas somando os gols creditados dá 8 pro time 1 e só 3 pro time 2 — alguém sobrou ou faltou gol pra alguém?"

---

## 12/10/2026 (segunda-feira)

**Conclusão:** cancelado/não realizado por falta de gente. **Confiança: alta.** Data real do jogo: não houve.

**Evidência a favor:**
- 12/10/2026 21:31 — Diego: "Segunda feira triste viu! Faltou o futebol"
- 12/10/2026 21:36 — Miguel: "Futebol sempre falta. Oq faltou foi a diversão" — confirmação direta e no mesmo dia, sem ambiguidade.
- Não há Lista postada para 12/10 em nenhum momento da semana.

**Evidência contra:** nenhuma.

**O que aproveitar no cadastro:** nada — não cadastrar.

**Pergunta para o grupo:** nenhuma necessária.

---

## 19/10/2026 (segunda-feira)

**Conclusão:** jogo confirmado, dados incompletos — **não está no cadastro.** **Confiança de que houve jogo e no placar: alta.** Data real: 19/10/2026.

**Evidência a favor:**
- Organização tensa: enquete em 16/10 deu só 7 "sim" contra 15 "não"; Diego tentou cancelar a reserva da quadra mas o cancelamento não foi confirmado a tempo ("Ainda não cancelaram a pelada", 18/10 16:51), e o grupo acabou recrutando diaristas (Marcelo, Robledo, Gustavo, Gabriel Rossetto) para fechar 12 jogadores.
- 19/10/2026 18:36–18:47 — confirmação de que o jogo ia acontecer ("Vai ter sim").
- Times (Diego, 19/10 19:38 e 21:40): Time 1 (perdedor) — Andrew, Miranda, Luciano, Tiago, Gustavo, Marcelo; Time 2 (vencedor) — Rossetto, Guilherme, Daniel, Renan, Diego, Robledo.
- Placar **12 x 5** confirmado por 4 pessoas (Bruno/+44 7599…, Diego, Guilherme, consolidado por Diego em 20/10 14:27), com fotos `IMG-20261019-WA0007.jpg` e `IMG-20261019-WA0009.jpg` citadas após o jogo.

**Evidência contra:** nenhuma quanto ao resultado do jogo em si.

**O que falta (dados individuais incompletos):** dos 12 gols do Time 2, só 4 têm autor confirmado (Rossetto ⚽⚽, Guilherme ⚽, Diego ⚽); Luciano, do Time 1, tem 3 gols e 3 assistências creditadas, mas o próprio Luciano hesitou ("Não lembro se era 3 ou 4 gol"). Faltam 8 gols do Time 2 sem autor.

**Pergunta para o grupo:** "O jogo de 19/10 terminou 12x5 pro time do Rossetto/Guilherme/Daniel/Renan/Diego/Robledo — dá pra reconstruir quem fez os outros 8 gols, ou fica só o placar sem detalhar os jogadores?"

---

## 26/10/2026 (segunda-feira)

**Conclusão:** jogo confirmado, dados incompletos — **não está no cadastro.** **Confiança de que houve jogo e no placar: alta.** Data real: 26/10/2026.

**Evidência a favor:**
- 26/10/2026 18:21 — Diego pergunta sobre um amigo convidado ("Ovi") trazido por Guilherme, "pra montar os times" — organização normal da semana.
- Times (Diego, 26/10 19:39): Time 1 — Renan, Tiago, Guilherme, Miguel, Volcov, Ovi, Luciano; Time 2 — Junior, Andrew, João, Henry, Diego, Rossetto, Douglas.
- Placar **7 x 6** confirmado por Lucas (26/10 23:56), com fotos do jogo citadas na sequência: `IMG-20261026-WA0049.jpg` e `IMG-20261026-WA0050.jpg` (há também `IMG-20261026-WA0039.jpg`, possivelmente foto pré-jogo).

**Evidência contra:** nenhuma quanto à ocorrência/placar.

**O que falta (dados individuais quase todos ausentes):** só os gols/assistência de Volcov (⚽⚽🅰️) foram creditados; os outros 11 gols (dos 13 do placar 7x6) não têm autor no chat.

**Pergunta para o grupo:** "O jogo de 26/10 terminou 7x6 — alguém lembra quem fez os outros gols além dos 2 do Volcov? Dá pra conferir nas fotos `IMG-20261026-WA0049.jpg`/`WA0050.jpg`?"

---

## 02/11/2026 (segunda-feira)

**Conclusão:** cancelado/não realizado — confirmado explicitamente no próprio dia por falta de jogadores suficientes. **Confiança: alta.** Data real do jogo: não houve.

**Evidência a favor:**
- Ao longo do dia (02/11), várias desistências (Douglas, Gabriel, Junior lesionado, Danilo lesionado, Guilherme por imprevisto no trabalho) deixaram a lista com só 9-10 confirmados.
- 02/11/2026 18:29 — Lucas: "Triste demais cancelar o futzin de segunda"
- 02/11/2026 18:31 — Diego: "Cancelado. Ninguém respondeu no outro grupo também"
- 02/11/2026 18:39 — Diego explica que, por ser cancelamento de última hora (regra exige 48h de antecedência), não haveria estorno automático da quadra, e que o valor seria restituído aos jogadores pela diretoria.

**Evidência contra:** nenhuma.

**O que aproveitar no cadastro:** nada — não cadastrar.

**Pergunta para o grupo:** nenhuma necessária.

---

## 30/11/2026 (segunda-feira)

**Conclusão:** jogo confirmado, dados incompletos/conflitantes (ambiguidade de nomes) — **não está no cadastro.** **Confiança de que houve jogo e no placar: alta.** Data real: 30/11/2026.

**Evidência a favor:**
- Organização apertada: grupo quase cancelou por falta de gente ("E ai, jogamos ou cancelamos?", Miguel, 30/11 16:10), mas fechou com 12 após recrutar Anthony e Gesiel.
- 30/11/2026 17:17 — Diego: "Vai ter. Com 12 da jogo" — confirmação explícita.
- Times (Diego, 30/11 22:11): Time 1 — Miguel Saddi, Marcus Vardi, Thiago, Gabriel, Marcelo, Andrew; Time 2 — Hernani, Thiago (OG), João Silva, Anthony, Diego, Gesiel.
- Placar **4 x 8** (Time 1 x Time 2) consolidado por consenso entre 30/11 22:30 e 01/12 10:33 (Thiago, Gabriel, Marcus, Diego concordam em "8 a 4"/"4x8").
- Atribuição final de gols (Marcus, 01/12 10:33): Time 1 — Miguel Saddi ⚽, Gabriel ⚽⚽, Marcelo ⚽; Time 2 — Hernani ⚽, João Silva 🅰️🅰️🅰️⚽, Anthony ⚽⚽⚽, Diego 🅰️⚽⚽, Gesiel ⚽.

**Evidência contra / conflito:** a lista mostra **dois jogadores chamados "Thiago/Tiago"** — um no Time 1 (posição 3) e outro no Time 2 marcado como autor de gol contra, "Thiago (OG)" (posição 2). O `matches.csv` já trata "tiago" e "thiago" como pessoas diferentes em outras datas (09/11 e 23/11), então é provável que sejam o mensalista antigo e o diarista que entrou em setembro — mas o chat não deixa claro qual dos dois estava em qual time, nem para qual time o gol contra deveria contar.

**O que aproveitar no cadastro:** elenco e gols/assistências acima (confiança média-alta), placar 4x8 (confiança alta).

**O que falta:** identificar qual "Thiago"/"Tiago" jogou em cada time, e confirmar o gol contra.

**Pergunta para o grupo:** "No jogo de 30/11, tinha um 'Thiago' em cada time — um deles é o Thiago de sempre e o outro é o Tiago (que entrou em setembro)? E o gol contra do '(OG)' conta pra qual time no placar final?"

---

## 07/12/2026 (segunda-feira)

**Conclusão:** jogo confirmado com dados suficientes — **não está no cadastro**, apesar de ser o mais bem documentado dos seis jogos faltantes (placar conferido no vídeo da partida, gol a gol). **Confiança: alta.** Data real: 07/12/2026.

**Evidência a favor:**
- Lista fechada normalmente ao longo do dia 05–07/12, com pagamentos confirmados (✅) por vários jogadores.
- Times (Diego, 07/12 20:01): Time 1 — Andrew, Hernani, Pedro, Miguel Miranda, João Silva, Gabriel, Bruno; Time 2 — Luciano, Lucas, Osmar, Douglas Bacci, Marcelo, Diego, Junior.
- Placar inicialmente incerto no chat (chutes de 10x4, 7x4, 14x4), resolvido em 08/12 13:19–14:18 quando Bruno Lucchesi revisou o vídeo da partida gravado em câmera 360° e publicou o placar final **4 x 11** com a lista gol a gol:
  1. Junior (assist. Lucas) · 2. Junior (sem assist.) · 3. Lucas (assist. Douglas) · 4. Gabriel (sem assist.) · 5–6. Miguel (sem assist.) · 7. Diego (assist. Junior) · 8. Marcelo (assist. Lucas) · 9. Junior (assist. Diego) · 10. Junior (assist. Lucas) · 11. Miguel (assist. Gabriel) · 12. Junior (assist. Lucas) · 13. Osmar (assist. Junior) · 14. Marcelo (assist. Diego) · 15. Douglas (assist. Marcelo).
- Fotos do jogo citadas: `IMG-20261207-WA0018.jpg` a `WA0023.jpg`; vídeo completo: `VID-20261207-WA0005.mp4`.

**Evidência contra:** nenhuma — a reconstrução por vídeo resolveu as divergências de memória do grupo.

**O que aproveitar no cadastro:** elenco dos dois times, placar oficial 4x11, e a lista completa de gols/assistências por jogador (alta confiança em tudo, por ter sido conferido no vídeo).

**O que falta:** nada relevante — é o jogo com a melhor documentação dos seis.

**Pergunta para o grupo:** nenhuma necessária (apenas confirmar que pode ser cadastrado como está).

---

## Observações finais

- Nenhuma das 14 datas foi contada mais de uma vez, e nenhum dos jogos "novos" duplica um jogo já cadastrado em data vizinha (placares e elencos comparados um a um).
- Seis jogos reais (28/09, 05/10, 19/10, 26/10, 30/11, 07/12) não estão no `matches.csv` e podem ser cadastrados, com graus de confiança diferentes nas estatísticas individuais — 07/12 é o único com dados completos e verificados em vídeo.
- Mídias que, se revisadas manualmente, poderiam completar lacunas: `IMG-20261005-WA0020.jpg` (05/10), `IMG-20261019-WA0007.jpg`/`WA0009.jpg` (19/10), `IMG-20261026-WA0039.jpg`/`WA0049.jpg`/`WA0050.jpg` (26/10), `VID-20261207-WA0005.mp4` (07/12, já usado pelo próprio grupo para o placar oficial).

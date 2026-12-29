# Dissonância & Mácula — Ficha de Personagem Online
 
Sistema completo de gerenciamento de fichas para o RPG de mesa **Dissonância & Mácula**.
Acesse em: **https://brunomaciel-arch.github.io/Dissonancia-Macula/**
 
---
 
## Central de Personagens
 
A tela inicial exibe todos os personagens salvos em formato de cards, cada um mostrando foto, nome, título e barras de Vida, Barreira Mágica e Fonte em tempo real.
 
- **Modo Mestre** — abre a tela de mestre (veja *Campanhas e Modo Mestre*)
- **Novo Personagem** — cria uma ficha em branco e a abre automaticamente
---
 
## Ficha do Personagem
 
Cada ficha é dividida em seis abas acessíveis pelo menu superior: **ID**, **Status**, **Perícias**, **Arsenal**, **Habilidades** e **Logbook**.
 
---
 
### Aba ID
 
Informações de identidade do personagem:
 
- **Foto** — área clicável para adicionar uma imagem. Com foto carregada, dois botões aparecem no canto superior direito: **Trocar** (substitui a foto) e **Mover** (ativa o modo de reposicionamento e zoom). No modo Mover, arraste a imagem para reposicioná-la e use o slider ou o scroll do mouse para ajustar o zoom. Posição e zoom são salvos automaticamente. A imagem é reduzida antes de salvar (até 1000 px, JPEG) para caber no armazenamento do navegador, que é de cerca de 5 MB para todas as fichas juntas; a tela só confirma "Foto atualizada!" depois que a gravação realmente funcionou e, se o armazenamento estiver cheio, avisa em vez de falhar em silêncio. Fotos antigas muito pesadas são reduzidas sozinhas ao abrir o site.
- **Campos de identidade** — Nome, Título/Codinome, Idade e Ano de Nascimento
- **Forma Primária e Forma Secundária** — seletores com as 7 formas: Vanguarda Operacional, Purificador Clínico, Batedor de Perímetro, Sapeador Industrial, Oficial de Comando, Espectro Operacional e Engenheiro de Sistemas. Fichas antigas, com a Forma escrita à mão, mantêm o texto como uma opção extra marcada "(antigo)" até que uma das 7 seja escolhida
- **História** — campo de texto livre para a narrativa do personagem
- **Resumo lateral** — barras de Vida e BM, pips de Fonte e mini-grid de atributos, sempre atualizados conforme os valores da Aba Status
---
 
### Aba Status
 
Controle completo dos valores vitais, atributos e estado do personagem.
 
**Atributos** (0 a 12 cada):
- RAZ — Razão
- INS — Instinto
- PRE — Precisão
- PRS — Presença
- FIS — Físico

**Status Vitais:**
- **Vida** — valor atual pode chegar até −10, entrando na **Zona Crítica**, destacada na barra com padrão de listras vermelhas. Botões de atalho: Máximo (restaura ao total) e campo ±valor para adicionar ou remover uma quantidade específica
- **Barreira Mágica** — limite calculado automaticamente por (RAZ + INS) × 5. Mesmos atalhos da Vida
- **Tipo do Personagem** — seletor de Ordem, Adrenalina ou Ruína. Também define o tipo exibido na Fonte (nos exports e no Discord)
- **Fonte** — 0 a 10 pips interativos
- **Fontes de Ação** — 5 hexágonos de uso. Clicar numa caixa preenche também todas as anteriores; clicar numa caixa já preenchida esvazia ela e as seguintes. A quantidade liberada é automática: base 2 + 1 em 6 PD + 1 em 20 PD (Bônus de Progressão). O hexágono seguinte (tracejado em dourado) é o extra de Fluidez e os demais ficam bloqueados
- **Salvaguarda** — testes contra a morte: 3 hexágonos de Vida e 3 de Morte, com o mesmo preenchimento em sequência das Fontes de Ação
**Condições Ativas** — campo de texto livre para traumas de exposição e efeitos ativos em curso.
 
**Distribuição inicial (cartão Atributos, pág. 17 do livro):** assistente recolhível com os valores **4, 3, 2, 2 e 1**. Cada atributo recebe um valor (o 2 pode repetir uma vez; os demais não) e os restantes são mostrados na hora. Ao aplicar, a ficha define os cinco atributos, a **Vida inicial = 10 + Físico** (pág. 20) e a Barreira Mágica cheia. Se o personagem já tem atributos, o botão pede uma segunda confirmação antes de substituí-los. Depois do primeiro aumento de Potencial Latente a distribuição não pode mais ser refeita

**Desenvolvimento (pág. 13–14 e 46):**
- **PA → PD** — a cada 5 Pontos de Aprendizado, 1 PD é somado automaticamente
- **PD acumulados / gastos / disponíveis** — o acumulado pode ser ajustado à mão (concessões do mestre, correções), mas nunca fica abaixo do que já foi gasto nem passa do **limite de 30 PD** por personagem (pág. 34 do livro)
- **Gastar PD** — Traço Inicial (grátis), Novo Traço (2 PD, máx. 6 Traços contando o inicial), Refinamento de Traço (1 PD, 1 por Traço), **Proficiência** e **Refinamento** de cada Forma escolhida na aba ID (1 PD cada; a Forma Secundária libera com 10 PD), **Potencial Latente** (1 PD do 1º ao 6º, 2 PD do 7º ao 10º) e as **Doutrinas de Combate** (abaixo). Os limites e a falta de PD bloqueiam o botão. Compras antigas de "Refinamento ou Proficiência de Forma" sem Forma definida aparecem no histórico como registro antigo e podem ser desfeitas para recomprar com a Forma certa
- **Traços do Grimório** — *Escolher*, *Novo Traço* e *Refinamento* abrem o catálogo dos **45 Traços** do livro (15 do Grimório da Ordem, 15 do Grimório da Ruína e 15 dos Registros de Adrenalina, com Técnica, custo, duração, recarga e Refinamento). O catálogo mostra o Grimório do **Tipo** do personagem (aba Status). A compra cria a **Habilidade** na aba Habilidades: o Traço entra só com a Técnica e o texto do Refinamento aparece no card quando ele é comprado (etiqueta *adquirido*). **Imitação** (pág. 20): até 2 Traços de outro Grimório (Ordem e Ruína imitam os Registros de Adrenalina; Adrenalina imita o Grimório da Ordem), com o custo convertido para o recurso do personagem e a etiqueta *Imitação*. Não dá para ter o mesmo Traço duas vezes
- **Remover uma Habilidade comprada** na aba Habilidades devolve os PD gastos nela (Traço e Refinamento); o histórico também permite desfazer cada compra
- **Doutrinas de Combate** (D_M_6, pág. 28–31) — sete escolas: **Eixo**, **Fio**, **Égide**, **Contrapeso**, **Impulso**, **Síntese** e **Fratura**, cada uma com Princípio, Manobra, **Fragilidade** e Refinamento (o catálogo mostra os quatro). A **Primeira Doutrina** é grátis e libera com **3 PD** acumulados; a **Segunda** custa **2 PD** e libera com **14 PD**; o **Refinamento** de cada uma custa **1 PD**. Máximo de 2. A primeira já entra ativa. Só a última Doutrina pode ser desfeita (e só sem Refinamento), e o PD acumulado não desce abaixo dos marcos de 3 e 14 PD das Doutrinas adquiridas. Fichas com as escolas antigas são convertidas ao abrir: Agitação → Impulso, Serenidade → Égide, Ardil → Fratura (o Refinamento comprado acompanha a escola; dá para desfazer no histórico e escolher outra)
- **Familiaridade de Perfil Extra** (opcional, D_M_6 pág. 14) — 1 PD por perfil: libera a Assinatura daquele perfil mesmo sem a Proficiência da Forma. Não dá o +1 de dano do tipo (esse continua exclusivo da Proficiência). Os perfis já cobertos pela Proficiência das suas Formas aparecem bloqueados (*Forma*). Clicar num perfil só o seleciona: a compra acontece ao clicar em **Confirmar compra** (ou **Cancelar**). Cada compra pode ser desfeita no histórico
- **Potencial Latente** — abre um painel para escolher onde aplicar o ganho: compra **ímpar** = +2 Vida e +1 em um atributo; compra **par** = +2 Vida e +3 pontos em dois atributos diferentes (+2 e +1). Atributos no máximo (12) ficam bloqueados. A ficha atualiza atributos, Vida máxima, Barreira, perícias e Iniciativa
- **Histórico de compras** — cada compra pode ser desfeita (✕) e devolve os PD; no Potencial Latente só o último aumento, revertendo atributos e Vida. Fichas antigas com Potencial Latente anotado à mão aparecem como registro anterior à automação
- **Bônus de Progressão** — tabela da pág. 46 com marcos desbloqueados pelos **PD acumulados**. Aplica automaticamente: **+1 dado de dano base a cada 10 PD** (aparece no Arsenal e é usado na rolagem de dano), **+1 FA** em 6 e 20 PD, **Ações Maiores** (1 + 1 a cada 15 PD, máx. 3) a **Segunda Forma** em 10 PD e as **Escolas de Doutrina** em 3 e 14 PD. Os bônus com usos limitados (3, 6, 14, 20 e 30 PD) têm hexágonos de uso, renovados pelos botões **Nova cena** e **Nova sessão**
- A lógica das regras fica em `regras-dev.js` (funções puras) e a interface em `desenvolvimento.js`
---
 
### Aba Perícias
 
A aba abre com os blocos de **Iniciativa**, **Doutrina de Combate** e **Arsenal — Ataque e Dano** no topo, seguidos pelas 21 perícias organizadas por atributo base. Todos os blocos ocupam a largura total, com as perícias distribuídas em colunas dentro de cada um. Clique em qualquer perícia para rolar os dados.
 
**Grupos:**
- Físico: Atletismo, Força, Resistência Física
- Instinto: Sobrevivência, Intuição, Percepção
- Razão: Tecnologia, Raciocínio
- Precisão: Prestidigitação
- Presença: Furtividade, Engano, Presença
- Híbridos (média de dois atributos): Redirecionamento, Medicina, Confecção e Reparo, Resistência Mental, Concentração, Agilidade, Pilotagem, Investigação, Negociação
**Iniciativa** — calculada como 2d10 + Instinto + Peso da Arma. O Peso é o modificador de Iniciativa da arma, com sinal: Desarmado +1, Leve +0, Médio −1, Pesado −2. Um seletor permite escolher qual arma do Arsenal está em uso; sem arma selecionada, assume-se +0. Rola e envia ao Discord como as demais perícias. Com a **Doutrina do Impulso** ativa, a penalidade de Peso cai 1 ponto (máximo +1) automaticamente.

**Doutrina de Combate** — um clique no cabeçalho recolhe ou expande o bloco (a escolha fica salva no navegador, e o cabeçalho continua mostrando a Doutrina ativa). Alterna a Doutrina ativa (só uma por vez; trocar custa 1 Ação Menor, 1 FA, em combate) e mostra Princípio, Manobra, Fragilidade e Refinamento. Princípio e Fragilidade valem juntos enquanto a Doutrina está ativa. Uma linha **Valendo agora** resume os modificadores em vigor e as **Condições do turno** (caixas de marcar) dizem à ficha o que está acontecendo na mesa. Automatiza:
- **Eixo** — Base Firme: botão *Resistir a Empurrado/Agarrado · Força* com +1; **Varredura de Contenção** rola o ataque e tem um botão de dano do 2º alvo (só o dado); Quebra de Formação avisa na Fluidez; marcar *inimigo isolado* (Ângulos Abertos) desliga os benefícios
- **Fio** — *apenas um inimigo engajado* dá +1 no ataque e no Aparar; *dois ou mais me atacaram* (Guarda Estreita) anula o Princípio e dá −1 no Aparar; **Toque Cirúrgico** avisa o efeito de Fluidez; Desarme de Ritmo aparece no Aparar em duelo
- **Égide** — *não troquei de Zona* dá +1 em todas as Reações, perdido ao marcar *mais de uma ação de ataque* (Inércia Defensiva); com a Proficiência de Oficial de Comando aparece *Aparar disparo · Agilidade*; **Muralha Paciente** fica ativa até o próximo turno e aparece nas reações; Resiliência da Muralha avisa na Fluidez
- **Contrapeso** — Base Plantada (−1 em Esquivar) sempre; marcar *Impulso acumulado* dá +1 no próximo ataque (gasto nele) com o aviso de −2 no Aparar do agressor e o Impacto Esmagador na Fluidez; **Devolução Brutal** mostra Quebra de Guarda (corpo-a-corpo, com botão de dano +1d4) ou Fogo de Resposta (disparo) conforme a arma
- **Impulso** — Iniciativa ajustada; *não troquei de Zona* ou *Imobilizado/Agarrado* (Dependência de Espaço) dá −1 em todas as Reações; **Assalto em Trânsito** rola o ataque e tem botão de dano +1d4; Rebote Tático avisa no ataque
- **Síntese** — *usei um Traço/Drone/módulo* dá +1 no próximo ataque (gasto nele); sem isso a ficha avisa a Dependência Híbrida; com o Refinamento e *Concentração* marcada aparecem *Aparar · Razão* e *Aparar · Instinto*; **Cadência Integrada** rola o ataque
- **Fratura** — **Sobretensão** declarada antes do ataque (Vantagem no acerto ou +1d4 no dano), gasta na rolagem seguinte, avisa a Fonte de Dissonância do Guia Mestre e aplica −2 nas Reações até o **Novo turno**; com o **Instinto do Limiar** (Barreira zerada, Vida na metade ou Corrupção/Tensão 6+) a penalidade cai para −1 e *alvo já ferido na Vida* soma +1d4 no dano; a Manobra (**Quebra de Ritmo**) marca a margem de Axioma 10 e 9+ para o próximo golpe quando acerta com Atrito; a Espiral de Dissonância aparece em todo ataque e reação
- **Vantagem** — 1d10 extra, descarta o menor (3d10, ficam os 2 maiores); o descartado aparece riscado e vai ao Discord
- **Reações rápidas** — Esquivar (Agilidade), Aparar (Redirecionamento) e Aparar com Escudo (Força), já com os modificadores da Doutrina; **Novo turno** limpa as condições e penalidades que duram um turno
Os modificadores aparecem rotulados no resultado, e o efeito da Manobra/Assinatura aparece sob o total e no Discord. Os Refinamentos das Doutrinas só valem com a Doutrina ativa (regra confirmada).

**Assinaturas de Perfil** (D_M_6, pág. 31) — cada arma do Arsenal mostra, ao lado do nome, a Manobra do seu Perfil (Lâmina: Corte de Abertura, Haste: Varredura de Alcance, Maça: Quebra-Guarda, Punho: Combinação Curta, Flexível: Enlace, Cano: Rajada/Supressão, Arco: Tensão Crítica, Defesa: Muralha/Aríete). Ela fica liberada (◆) para armas **proficientes** de uma Forma cuja **Proficiência** foi comprada, ou (◆ dourado) pela **Familiaridade de Perfil Extra** daquele perfil. A proficiência é por **Perfil** (D_M_5): Vanguarda Operacional — Defesa e Lâmina; Purificador Clínico — Punho e Haste; Batedor de Perímetro — Haste e Arco; Sapeador Industrial — Maça e Defesa; Oficial de Comando — Cano; Espectro Operacional — Lâmina e Flexível; Engenheiro de Sistemas — Cano; senão aparece com cadeado (🔒) e o motivo. Clique no chip para abrir o painel com efeito, custo, recarga e as rolagens da Assinatura (ex.: Duplo Disparo com −1 no acerto e +1d4 no dano; Golpe secundário 1d4 do Punho; Axioma expandido para 10 e 9 do Arco). Armas da Forja já sabem Perfil, Classe e Tipo; para armas escritas à mão, defina-os no próprio painel.
 
**Arsenal (rolagem de ataque e dano)** — todo item do Arsenal que tiver uma expressão de dano válida (ex: `2d6+3`) aparece automaticamente nesta aba. Cada arma tem **um único seletor de atributo**, ao lado do nome, que vale para as duas rolagens, e dois blocos lado a lado (empilhados no celular), cada um com seu próprio campo de bônus extra:
- **Ataque** — `2d10 + atributo da arma + bônus extra` (soma também o Bônus do Painel de Rolagem, como nas perícias). Usa as mesmas qualidades de rolagem das perícias (Axioma, Absurdo, Fluidez, Atrito)
- **Dano** — expressão de dano da arma + atributo da arma + bônus extra + **+1 do tipo de dano** (Cortante, Impacto, Perfurante ou Balístico) automático quando a arma é proficiente (marcado como `+1` em verde no bloco de dano). Armas antigas da Forja que guardavam esse +1 no bônus extra foram ajustadas uma única vez para não somar duas vezes. O dano não leva Axioma, Absurdo, Fluidez ou Atrito (vale só o número): o total fica **vermelho** quando os dados saem no mínimo (todo dado em 1) e **dourado** no dano máximo possível (todo dado no máximo, somando atributo e bônus). No Discord, a cor do card segue a mesma regra
 
**Painel de Rolagem** (ao lado das perícias no desktop, abaixo no mobile):
- **Bônus** — valor fixo somado a cada rolagem enquanto a ficha estiver aberta. Útil para buffs temporários
- **Dados** — Vantagem e Desvantagem (pág. 49 do livro): **Vant.** rola 3d10 e ficam os 2 maiores; **Desv.** rola 3d10 e ficam os 2 menores; **Desv. ×2** (Desvantagem dupla da Execução) rola 4d10 e ficam os 2 menores. Vale para perícias, ataques, reações e Iniciativa até voltar a **Normal**. Somada a uma Vantagem da Doutrina (Sobretensão), uma Desvantagem a anula
- **Resultado** — exibe os dois dados, o modificador, o bônus e o total. A qualidade da rolagem é classificada em: ✦ Axioma (dois 10), ✖ Absurdo (dois 1), ~ Fluidez (total par) ou ~ Atrito (total ímpar)
- **Dado Livre** — campo de texto para rolar qualquer expressão de dado, como `4d6+2`, `3d8+1` ou `1d100`. Pressione Enter ou clique em Rolar
- **Histórico** — registro das últimas 50 rolagens da sessão atual. Salvo no perfil do personagem. Botão de limpar disponível
---
 
### Aba Arsenal
 
Recursos, equipamentos, veículos e consumíveis do personagem.
 
- **RD (Traje)** — presets rápidos: Comum (RD 0), Desenvolvido (RD 4) e Avançado (RD 8). Valor também editável manualmente
- **Créditos Universais** — contador numérico livre
- **Equipamentos** — tabela com Nome, Descrição, **Mercado** (lista: A — Aberto, R — Restrito, N/M — Negro/Militar), Dano, Alcance, **Módulos** (texto livre, ex.: "Acuidade, Alcance"), Preço, Quantidade e **Peso** (modificador de Iniciativa, formato `+N`/`-N`/`0`). Cada linha é editável diretamente; itens com dano válido alimentam automaticamente o painel de rolagem de arsenal na Aba Perícias
- **Forja das Armas** — monta a arma em cinco passos (Classe, Perfil, Mecanismo, Tipo de Dano e Módulos) e envia para o Arsenal. Conferida com a edição D_M_3 do livro: classes Pequena (1d6), Uma Mão (1d8), **Duas Mãos (1d10)** e Escudo (1d4); **Arremesso** (+120 CDU, zona média, sem desvantagem, Físico ou Precisão), **Versátil (CaC)** (com uma mão, ação menor para atacar com a arma secundária, em desvantagem) e os módulos de Grau II **Controle Remoto (+500 CDU)** e **Retorno (+200 CDU)**. A arma enviada ao Arsenal (ou concedida pelo mestre) guarda Perfil, Classe, Mecanismo e Tipo de Dano para as Assinaturas
- **Veículos** — cards com Nome/Modelo/Mercado, categoria (Leve, Médio, Pesado, Aéreo), Casco (atual/máximo), Blindagem (RD), Manobra, 3 hexágonos de Lesões Críticas e Propriedades
- **Consumíveis** — tabela com Nome, Função (Sobrevivência, Ofensiva ou Utilidade), Descrição e Quantidade ajustável por botões +/−
---
 
### Aba Habilidades
 
Cards individuais para cada habilidade ou traço do personagem. Cada card contém:
 
- Nome e tipo (Ordem, Ruína ou Adrenalina) — indicado por cor de borda
- Descrição da Técnica (nas habilidades compradas, inclui custo, duração e recarga)
- Refinamento (com a etiqueta *adquirido* ou *não adquirido* nos Traços do Grimório)

Traços e Refinamentos comprados com PD no cartão Desenvolvimento (aba Status) aparecem aqui automaticamente; os de Imitação levam a etiqueta *Imitação*. Também dá para criar habilidades à mão.

Os cards iniciam em modo leitura. Clique em **✎ Editar** para modificar os campos — os dados são salvos automaticamente ao sair do campo. Clique em **✕ Remover** para excluir a habilidade (se ela foi comprada com PD, os PD são devolvidos).
 
---
 
### Aba Logbook
 
Sistema de anotações em formato de entradas de diário, com navegação lateral.
 
- **Lista de entradas** — painel lateral com todas as anotações do personagem, numeradas e ordenadas
- **Visualização central** — abre a entrada selecionada com título editável, data de criação e corpo de texto livre
- Criação de novas entradas pelo botão dedicado; remoção individual por entrada
---
 
## Exportar

O botão **Exportar .txt** (no topo da ficha) baixa na hora uma cópia da ficha em texto, formatada para leitura: identidade, status vitais, atributos, desenvolvimento, arsenal, habilidades, anotações e história. Ideal para ler, imprimir ou colar no Discord e no WhatsApp.

O site não importa nem exporta mais arquivos `.json`. Para ter as fichas em outro aparelho ou guardar uma cópia de segurança, use a **Conta** (abaixo): com ela, cada ficha vai para a nuvem e volta em qualquer aparelho.
---
 
## Integração com Discord (Webhook)
 
Cada personagem pode ter dois webhooks do Discord configurados independentemente. Acesse pelo botão **⚙ Configurações** na ficha.
 
**Webhook de Rolagens** — toda rolagem de perícia, Iniciativa, item do arsenal ou dado livre é enviada automaticamente para o canal configurado, mostrando os dados individuais, modificador, bônus e total com o label de qualidade (Axioma, Absurdo, Fluidez ou Atrito).
 
**Webhook de Status** — alterações de Vida, BM ou Fonte são acumuladas por 5 segundos e enviadas em uma única mensagem mostrando o estado atual dos três campos e o resumo de todas as mudanças do período (ex: Vida ▼ 12 · Barreira ▼ 50).
 
Ambos os campos têm botão de **Testar** para confirmar que a URL está correta antes de usar em sessão.
 
**Como criar um webhook no Discord:**
1. Clicar com o botão direito no canal desejado → Editar Canal
2. Integrações → Webhooks → Criar Webhook
3. Copiar a URL e colar no campo correspondente nas Configurações da ficha
---
 
## Temas Visuais
 
O site oferece três temas visuais, configuráveis pelo botão **⚙ Configurações** e aplicados globalmente a toda a sessão:
 
- **Padrão** — estética cyberpunk original, tons de ciano e magenta sobre fundo escuro
- **Terminal** — visual de linha de comando retrô, verde sobre preto
- **Âmbar** — paleta quente em tons de âmbar e laranja
A preferência de tema é salva no navegador e persiste entre sessões, independentemente de qual personagem está aberto.
 
---
 
## Campanhas e Modo Mestre
 
Permite que o mestre acompanhe as fichas dos jogadores em tempo real, sem que ninguém precise exportar arquivos. Exige a configuração do Firebase (abaixo); sem ela, o site funciona normalmente, só sem estes recursos.
 
**Jogador — botão ⚑ Campanha (ao lado de Configurações, em cada ficha):**
1. Cole o código de 8 caracteres que o mestre passou (ex.: `K7QM-4TXD`) e clique em **Conectar**.
2. A ficha passa a ser sincronizada automaticamente (alterações são enviadas cerca de 3 segundos depois de feitas).
3. **Desconectar** remove a cópia da campanha. Excluir a ficha também a remove.
O que o mestre vê: toda a ficha, **exceto** Logbook, histórico de rolagens, webhooks do Discord e a foto original (ele recebe só uma miniatura).
 
**Mestre — botão ♛ Modo Mestre (na central de personagens):**
1. Entre com sua conta Google.
2. Dê um nome à campanha e clique em **Gerar código**. Entregue o código aos jogadores.
3. Os cards dos jogadores aparecem e atualizam sozinhos. Clique num card para ver a ficha completa em **somente leitura** (identidade com título, formas, idade e nascimento, história, atributos, status, perícias calculadas, arsenal e habilidades).
4. Use **+ Equipamento**, **+ Consumível** ou **+ Habilidade** para conceder algo ao jogador.
5. **🗑 Remover ficha** (no rodapé da ficha aberta) tira a cópia da campanha — útil para limpar duplicatas ou cópias antigas. A ficha do jogador, no aparelho dele, não é apagada; se ele ainda estiver conectado com o mesmo login, ela reaparece quando ele abrir ou editar a ficha.
O mestre **nunca altera a ficha do jogador**. A concessão vai para uma caixa de entrada; quando o jogador abre a ficha, o app a incorpora e avisa. Se o jogador estiver offline, recebe na próxima vez que abrir a ficha.
 
---
 
## Conta e Sincronização das Fichas

Botão **👤 Conta** na central de personagens. Funciona com **e-mail e senha** ou **Google**, e a mesma conta serve para jogador e para o Modo Mestre.

- **Sem conta:** tudo continua só no `localStorage` do navegador.
- **Com conta:** cada ficha é enviada para a nuvem poucos segundos depois de cada alteração (`users/{uid}/agents/{id}` no Firestore). Ao abrir o site ou voltar para a aba, as mudanças feitas em outros aparelhos são trazidas. Também há o botão **Sincronizar agora**.
- **Fichas que já existiam antes do login** são enviadas para a conta na primeira sincronização — nada precisa ser refeito.
- **Criar conta** num navegador que já tem fichas ligadas a uma campanha **promove o login anônimo** (mesmo uid): o vínculo com o mestre é preservado. Entrar numa conta que já existe troca a identidade — o app avisa antes; nesse caso o mestre usa **Remover ficha** na cópia antiga e o jogador abre a ficha de novo.
- **Conflito** (a mesma ficha editada em dois aparelhos offline): a versão mais recente vence e a mais antiga é guardada como uma cópia "(cópia dd/mm hh:mm)". Nada é descartado.
- **Excluir** uma ficha num aparelho a remove da nuvem. Uma ficha apagada em outro aparelho **não** some deste: ela é reenviada (preferimos duplicar a perder).
- **Foto:** a nuvem guarda uma versão reduzida (até 800 px). O aparelho de origem mantém a original.
- **Webhooks do Discord** também vão para a nuvem da própria conta, para acompanharem a ficha entre aparelhos. Só o dono da conta consegue ler (Regras do Firestore).

**Configuração (uma vez, no console do Firebase):**
1. *Authentication → Método de login:* ativar **E-mail/senha** (Google e Anônimo já devem estar ativos).
2. *Firestore → Regras:* substituir pelas regras de `firestore.rules` (já incluem `campaigns`, com o mestre podendo remover fichas, e `users`).

---

## Forja de Ameaças (Modo Mestre)

Botão **☠ Forja de Ameaças** no cabeçalho do Modo Mestre. Informe o número de PJs, o nível do grupo (por PD), a dificuldade (Fácil, Normal, Difícil, Mortal), a quantidade de ameaças e o tipo (Criatura Corrompida, Animal, Humano ou Adversário). A Forja distribui as ameaças entre as patentes (Incômodo, Perigo, Formidável, Imponente, Sublime) para fechar o orçamento de PA da dificuldade e sorteia uma ficha individual para cada ameaça.

- **Orçamento:** 1,25 × PJs (Fácil), 2 × (Normal), 3 × (Difícil) e 4 × (Mortal), com um fator quando a patente está acima ou abaixo do nível do grupo.
- **Fichas sorteadas:** os atributos variam por transferências de pontos dentro dos limites da patente, e só vale a ficha cujo poder (dano × resistência) fica a ±10% do valor da patente. Cada ficha mostra o seu poder e traz Vida, RD ou Barreira, Acerto, Dano, Reação, Fontes de Ação, ND de Execução e PA.
- **Criaturas Corrompidas e Animais / Humanos** usam o mesmo bloco de três atributos (Fúria, Carne, Instinto). **Adversários** são fichas de PJ.
- **Avançado:** uma lista manual de inimigos por patente calcula a dificuldade real.
- A configuração fica salva só neste navegador (`dm_forja_ameacas`). A Forja não altera nenhuma ficha.

---

## Persistência de Dados
 
Todos os dados são salvos automaticamente no `localStorage` do navegador. A ficha muda na memória na hora e é gravada no disco logo em seguida: campos de texto longo (História, Condições, Logbook) e o zoom da foto gravam ~0,4 s depois da última tecla, e os cliques gravam ~0,15 s depois, juntando cliques seguidos numa gravação só. Trocar de ficha, voltar à central, fechar ou esconder a aba grava na hora o que estiver pendente. Nada é enviado para a internet, exceto as mensagens de webhook do Discord (quando configurado), as fichas ligadas a uma campanha e, com conta, a cópia das fichas na nuvem.

---

## Desempenho, offline e instalação como app

- **Sem internet:** um service worker (`sw.js`) guarda o site no aparelho. Com internet ele sempre busca a versão mais nova; sem internet, abre a cópia guardada. As fichas já ficam no aparelho, então dá para jogar offline (Discord, campanha e nuvem voltam quando a conexão voltar).
- **Instalar como app:** no Android (Chrome) use "Instalar app"; no iPhone (Safari) use Compartilhar → "Adicionar à Tela de Início". O ícone e o nome vêm de `manifest.webmanifest` e da pasta `icons/`.
- **Carregamento:** as fontes vêm por `<link>` no `index.html` (antes eram `@import` dentro do CSS, em cadeia) e os módulos JS são pré-carregados em paralelo (`modulepreload`).
- Ao mudar a lista de arquivos do site, atualize a lista `SHELL` e a versão `CACHE` no topo de `sw.js`.

---

## Design

O visual fica em duas camadas: `style.css` (base) e `design.css` (ajuste fino, carregado depois). A camada de design só muda aparência, nunca regras ou campos.

- **Papéis de cor:** ciano = ação · magenta = magia/Fonte · ouro = valor (RD, Iniciativa, dano) · verde = vida · vermelho = perigo. Bordas e superfícies são neutras; o neon fica para o que se clica e para estados.
- **Papéis de tipo:** Rajdhani para títulos, rótulos e botões · Exo 2 para textos e campos · Share Tech Mono para números.
- **Tokens por tema:** `--line`, `--surface`, `--track` e os demais ficam no topo de `design.css`, com valores próprios para Padrão, Terminal e Âmbar.
- **Topo da ficha (`hud.js`):** monograma, Forma Primária no subtítulo, chip de Campanha (verde conectada, dourado se não sincronizou), status rápido (Vida, Barreira, Fonte, Fontes de Ação, RD e Condições) em todas as abas e ponto dourado na aba Status quando há PD para gastar. Tudo só exibe; edita-se nas abas como antes.
- **Menu ⋯:** guarda o Deletar. No celular, também Campanha, Exportar e Configurações (no tablet, Exportar). Abre com Enter, anda com as setas e fecha com Esc.
- **Celular:** as abas viram uma barra fixa no rodapé, com ícones; a faixa de rolagem e os avisos ficam acima dela.
- **Abas:** todos os cartões têm uma faixa de título com linha fina embaixo; o quadradinho colorido só aparece onde a cor tem papel (Vida, Condições, Desenvolvimento, RD e Créditos). Listas (Atributos, Desenvolvimento, Bônus, Logbook) usam linhas finas em vez de caixas soltas, e os controles de escolha (Tipo, Traje, Categoria do veículo) são segmentados.
- **ID:** cartões Identidade e História; o Resumo mostra cada atributo na cor dele.
- **Perícias:** Iniciativa e Doutrina lado a lado, Arsenal embaixo e as perícias em colunas (FIS · RAZ · PRE | INS · PRS | Híbridos), que viram 2 e depois 1 coluna em telas menores.

---

## Acessibilidade

O site segue as diretrizes WCAG 2.2 (nível AA) no que foi possível sem mudar o visual. A lógica fica em `a11y.js`:

- **Teclado:** todos os botões mostram o foco; as abas trocam com ← → Home End; os cards da central, os do Modo Mestre e a área da foto abrem com Enter ou Espaço; o link "Pular para o conteúdo" aparece ao apertar Tab.
- **Diálogos:** abrem com o foco no primeiro campo, o Tab fica dentro deles, Esc fecha e o foco volta ao botão que abriu.
- **Leitor de tela:** botões só com ícone, campos das tabelas (inclusive os criados pela Forja e pelo Rastreador de Iniciativa) e os hexágonos têm nome; botões de alternar anunciam se estão marcados; o resultado das rolagens e os avisos são lidos automaticamente.
- **Contraste:** o texto apagado (`--text-dim`) dos três temas passou a ter contraste mínimo de 4,5:1.
- **Celular:** quando o painel de rolagem está fora da tela, o resultado aparece numa faixa fixa no rodapé (toque para ir até o painel). No iPhone os campos usam 16 px para o Safari não dar zoom sozinho ao tocar; o site respeita o entalhe da tela e as áreas de toque têm tamanho mínimo.
- **Preferências do sistema:** com "reduzir movimento" ligado, o glitch e as animações param; o modo de alto contraste do Windows mantém bordas e foco visíveis.
 
Para não perder as fichas (limpar o navegador apaga o `localStorage`) e para usá-las em outros aparelhos, entre na **Conta**: as fichas ficam guardadas na nuvem e voltam sozinhas.

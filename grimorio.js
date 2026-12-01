/* ══════════════════════════════════════════════════════
   GRIMÓRIO DA ORDEM, GRIMÓRIO DA RUÍNA E REGISTROS DE ADRENALINA
   Catálogo de Traços (Técnica + Refinamento) — livro D_M_2, pp. 34–43.
   Sem dependências: usado pelo cartão de Desenvolvimento para
   "comprar" Traços e Refinamentos e criar as Habilidades da ficha.
   Campos: id, tipo, nome, custo, duracao, recarga, tecnica, refinamento
══════════════════════════════════════════════════════ */

export const GRIMORIOS = {
  ordem:      { nome: 'Grimório da Ordem',       recurso: 'Fonte de Poder' },
  ruina:      { nome: 'Grimório da Ruína',       recurso: 'Corrupção' },
  adrenalina: { nome: 'Registros de Adrenalina', recurso: 'Tensão' },
};

const T = (tipo, nome, custo, duracao, recarga, tecnica, refinamento) => ({
  id: `${tipo}-${nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
  tipo, nome, custo, duracao, recarga, tecnica, refinamento,
});

export const TRACOS = [
  /* ─────────── A ORDEM — traços defensivos e utilitários (custo em Fontes de Poder) ─────────── */
  T('ordem', 'Aprimoramento de Armamento', '1 FA e 1 Fonte de Poder', '3 Ataques', '2 Turnos',
    'Melhora temporariamente a sua arma, adicionando +2 ao dano final.',
    'Controla com maior precisão o aprimoramento. Aumente o dano final para +3 e sua duração para 4 ataques.'),
  T('ordem', 'Arquiteto de Barreiras', '1 FA e 2 Fonte de Poder', '10 Pts da Barreira ou Concentração, 3 Turnos', '2 Turnos',
    'Gera uma Barreira Mágica com "10" pontos em um local visível a distância curta pela duração, protegendo todos dentro dela.',
    'O valor da Barreira Mágica criada aumenta para "20" pontos.'),
  T('ordem', 'Ataque Divergente', '1 FA e 3 Fonte de Poder', '1 Ataque', '2 Turnos',
    'Próximo ataque contra uma Barreira Mágica ou objeto causa +1d6 de dano. Contra corpos, causa +1d4 de dano.',
    'Contra Barreiras e objetos, aumenta o dano para +2d6. Contra corpos, aumenta para +2d4.'),
  T('ordem', 'Cancelamento de Ruído', '1 FA e 2 Fonte de Poder', 'Concentração, 1 minuto', '3 Turnos',
    'Cria uma redoma invisível e imóvel de zona adjacente centrada no usuário que cancela todo o som dentro dela.',
    'Aumenta a área para uma zona curta e pode ser moldada conforme vontade, ou aplicada em entidades ou objetos além de si. A redoma invisível passa a ser móvel.'),
  T('ordem', 'Catalisador', '3 FA e Fontes de Poder', '1 Uso', 'Descanso Curto',
    'Imbui pequenos objetos com "5" Fontes de Poder. Apenas um objeto imbuído pode ser utilizado por vez até ser esgotado e destruído.',
    'Oferendas geram mais Fontes de Poder: Sucatas, "3". Ferramentas, "5". Complexas, "8". Além disso, objetos imbuídos passam a conter até "10" Fontes de Poder.'),
  T('ordem', 'Corte Distante', '1 FA e 2 Fonte de Poder', '1 Ataque', '2 Turnos',
    'Próximo ataque lança em até uma zona curta uma energia de Ordem, adicionando +2 ao dano final.',
    'Escolha: (1) 2 Usos da técnica, sem bônus; (2) Concentra por 1 turno, +2 em acerto e +3 em dano; (3) Aumenta o alcance para zona média, mantém dano extra em +2.'),
  T('ordem', 'Curar Ferimentos', '1 FA e 3 Fonte de Poder', '1 Uso', '2 Turnos',
    'Ao tocar uma entidade, a cura em "3d4" Pontos de Vida. Pode curar a si mesmo.',
    'Cura uma entidade em alcance curto por "4d4"; Pode rerrolar 1 dado de menor valor. Fora de combate, pode reverter todos os ferimentos leves sofridos em até 2 horas (Recarga de um Descanso Longo).'),
  T('ordem', 'Forma Improvisada', '1 FA e 2 Fonte de Poder', '1 Uso', '3 Turnos',
    'Reformula algum objeto inanimado, dando-lhe uma nova forma, mas mantendo tamanho e material.',
    'Objetos reformulados ganham +2 em seu uso.'),
  T('ordem', 'Interrupção', '1 FA e 3 Fonte de Poder', '1 Uso', '3 Turnos',
    'Um usuário de uma técnica de Ruína deve fazer teste de Resistência Mental ou Físico (ND 18). Em falha, sua técnica é interrompida.',
    'O Nível de Dificuldade da Interrupção sobe para "20".'),
  T('ordem', 'Movimentação Rápida', '1 FA e 2 Fonte de Poder', 'Concentração, 1 minuto', '3 Turnos',
    'Move-se rapidamente com até dois passos entre zonas até uma zona curta sem gastar FA. Aciona Ataque de Oportunidade ao sair de zona adjacente em combate.',
    'A movimentação torna-se ainda mais rápida e precisa. Não aciona mais ataques de oportunidade.'),
  T('ordem', 'Membrana de Contenção', '1 FA e 3 Fonte de Poder', '2 Rodadas', '3 Turnos',
    'Ergue uma membrana de Ordem numa zona adjacente à distância curta. Entidades que entrarem nela ou iniciarem o turno dentro dela fazem teste de Resistência Física (ND 15) ou ficam Imobilizadas. Afeta todos, menos o usuário.',
    'O Nível de Dificuldade sobe para 20 e o usuário escolhe quais entidades não são afetadas.'),
  T('ordem', 'Rastreio Tático', '1 FA e 2 Fonte de Poder', '1 Rodada', '3 Turnos',
    'Escaneia e marca uma entidade em até uma zona média com um pulso de Ordem e expõe seus pontos fracos. Salvo a entidade passe em um teste de Resistência Mental (ND 15), ela ficará Vulnerável.',
    'Pode escanear e marcar em até uma zona média três entidades com o pulso de Ordem. A duração sobe para 2 rodadas e as entidades marcadas não permanecem ocultas ou furtivas contra o usuário ao utilizar a habilidade.'),
  T('ordem', 'Suporte Mágico', '1 FA e 4 Fontes de Poder', '3 Ações/Reações', '3 Turnos',
    'Impulsiona a si ou a um aliado, ganhando +2 em ações e reações, podendo também mover-se até uma zona média sem gastar FA.',
    'Bônus aumenta para +3 e pode ser aplicado em até duas entidades.'),
  T('ordem', 'Sobrecarga de Sentidos', '1 FA e 3 Fonte de Poder', '1 Rodada', '3 Turnos',
    'Sobrecarrega os sentidos de uma entidade tocada fisicamente. A entidade faz um teste de Resistência Mental (ND 15) ou fica Desnorteada até o fim da próxima rodada.',
    'A sobrecarga atinge até duas entidades em uma zona curta.'),
  T('ordem', 'Visão Avançada', '1 FA e 3 Fonte de Poder', '1 Rodada', '3 Turnos',
    'Enxerga claramente no escuro em até uma zona curta, enquanto concentrado.',
    'Alcance evolui para zona média. Passa a detectar radiação térmica de entidades em até uma zona curta.'),

  /* ─────────── A RUÍNA — traços ofensivos e corruptores (custo em Corrupção) ─────────── */
  T('ruina', 'Aprimoramento de Armamento', '1 FA e 1 Ponto de Corrupção', '3 Ataques', '2 Turnos',
    'Melhora temporariamente a sua arma, adicionando +2 ao dano final. Em Fluidez, o primeiro ataque bem-sucedido aplica Intimidado.',
    'Controla com maior precisão o aprimoramento. Aumente o dano final para +3 e sua duração para 4 ataques.'),
  T('ruina', 'Controle de Vida Menor', '1 FA e 4 Pontos de Corrupção', 'Concentração, 1 minuto', '2 Turnos',
    'Usa a Corrupção para controlar animais pequenos ou de médio porte. Em sucesso, controla até um animal pela duração. Requer teste de Presença contra Resistência Mental.',
    'Aprende a controlar até dois animais simultaneamente. Reduz sutilmente a dificuldade para controlar animais.'),
  T('ruina', 'Corte Destrutivo', '1 FA e 2 Pontos de Corrupção', '1 Ataque', '2 Turnos',
    'Próximo ataque lança até uma zona curta uma energia corrupta, adicionando +2 ao dano final.',
    'Escolha: (1) 2 Usos da técnica, sem bônus; (2) Concentra por 1 turno, +2 em acerto e impacto em área adjacente, podendo ser desviado ou, em falha, empurrado; (3) Aumenta o alcance para zona média, mantém dano extra em +2.'),
  T('ruina', 'Dano Divergente', '1 FA e 3 Pontos de Corrupção', '1 Ataque', '2 Turnos',
    'Próximo ataque contra a Vida de uma entidade causa +1d4 extra, não afetado por Redução de Dano e retira "1" FA do alvo até o próximo turno dele.',
    'Dano extra aumenta para +2d4. Pode ser detonado em até 2 turnos com uma Ação Menor. Se detonado, alvo fica aleijado por um turno caso falhe em um teste de Resistência Física.'),
  T('ruina', 'Desestabilização de Barreira', '1 FA e 5 Pontos de Corrupção', '1 Uso', 'Descanso Longo',
    'Por uma rodada, enfraquece a Barreira Mágica de uma entidade em até uma zona curta, diminuindo seu valor total em 25%.',
    'Aumenta o enfraquecimento da Barreira Mágica em 50%.'),
  T('ruina', 'Espinhos da Ruína', '1 FA e 3 Pontos de Corrupção', '1 Uso', '3 Turnos',
    'Como Reação Global, ao ser atingido por um ataque corpo-a-corpo, a Corrupção irrompe em lâminas negras, fazendo o atacante sofrer 1d6 de dano mágico.',
    'Aumenta o dano para 2d4 e faz o atacante realizar um teste de Resistência Física (ND 15) ou fica Enfraquecido.'),
  T('ruina', 'Forma Forçada', '1 FA e 3 Pontos de Corrupção', '1 Uso', '3 Turnos',
    'Reformula um objeto inanimado com grande liberdade, mantendo apenas o material original do qual é formado.',
    'Objetos reformulados ganham +2 em seu uso e material pode ser alterado para algo de origem próxima.'),
  T('ruina', 'Pressão Forçada', '1 FA e 4 Pontos de Corrupção', '1 Uso', '3 Turnos',
    'Exerce pressão corrupta em zona adjacente numa distância curta por uma rodada: o centro tem seu movimento impedido, sendo obrigatório teste de Resistência Física para libertar-se; áreas adjacentes movem-se gastando 1 FA.',
    'Todos são forçados a realizar o teste de Resistência Física e, quem falhar sofre automaticamente a condição Exposto.'),
  T('ruina', 'Interrupção', '1 FA e 3 Pontos de Corrupção', '1 Uso', '2 Turnos',
    'Um usuário de uma técnica de Ordem deve fazer teste de Resistência Mental ou Físico (ND 15). Em falha, sua técnica é interrompida.',
    'O Nível de Dificuldade da Interrupção aumenta para "20".'),
  T('ruina', 'Intimidação Destrutiva', '1 FA e 2 Pontos de Corrupção', 'Concentração, até três rodadas', '2 Turnos',
    'Força o Teste de Presença contra a Resistência Mental de uma entidade. Em sucesso, aplica Intimidado à entidade.',
    'Ao ser Intimidado, o alvo sofre "1" ponto de dano direto à sua Vida por turno, enquanto o status durar.'),
  T('ruina', 'Mão Corrosiva', '1 FA e 2 Pontos de Corrupção', '1 Uso', '2 Turnos',
    'Ao tocar um objeto inanimado, corrói-o até a ruína: objetos de material comum (fechaduras, correntes, portas) são destruídos. Objetos reforçados ou protegidos por Ordem sofrem 4d4 de dano.',
    'O alcance sobe para uma zona curta e o dano a objetos reforçados ou protegidos por Ordem aumenta para 6d4.'),
  T('ruina', 'Mestre da Corrupção', '1 FA e até 5 Pontos de Corrupção', 'Concentração, até três rodadas', 'Descanso Longo',
    'Utiliza a Corrupção de seu corpo para potencializar sua resistência física. Pela duração, ganha Redução de Dano igual a quantidade de Corrupção usada. No fim, a quantidade é devolvida em dobro ao usuário.',
    'Enquanto ativa, pode tratar resultados de Atrito como Fluidez em testes de Resistência Mental e Física.'),
  T('ruina', 'Movimentação Rápida', '1 FA e 1 Ponto de Corrupção', '1 Uso', '2 Turnos',
    'Move-se rapidamente entre zonas até uma zona média sem gastar FA. Aciona Ataque de Oportunidade ao sair de zona adjacente em combate.',
    'Movimentação quase instantânea. Não aciona mais ataques de oportunidade.'),
  T('ruina', 'Recusa da Morte', '1 FA e até 5 Pontos de Corrupção', 'Fim da próxima rodada', 'Descanso Longo',
    'Como Reação Global, ao ser reduzido a "0" pontos de Vida, a Ruína recusa perecer: Permanece de pé, ativo e com "1" ponto de Vida até o fim da próxima rodada. Ao término, fica Incapacitado normalmente.',
    'Ao término da duração, realiza um teste de Resistência Física (ND 15) e recupera 2d4 pontos de Vida em vez de ficar Incapacitado.'),
  T('ruina', 'Transferência de Mácula', '1 FA e até 3 Pontos de Corrupção', '1 Uso', '2 Turnos',
    'Toca uma entidade e reduz sua Corrupção atual igual a quantidade de Corrupção usada. O alvo faz Teste Resistência Mental ou fica Confuso.',
    'A transferência torna-se violenta: além de tornar o alvo Confuso, também sofre dano mágico igual ao dobro de Corrupção usada.'),

  /* ─────────── A ADRENALINA — traços rápidos e reativos (custo em Adrenalina/Tensão) ─────────── */
  T('adrenalina', 'Ação Desesperada', '1 FA e 4 Pontos de Tensão', '1 Uso', '2 Turnos',
    'Ao declarar um objetivo específico, recebe Vantagem em uma rolagem do objetivo, mas sofre -3 em Reações até o início do próximo turno.',
    'Pode tratar qualquer resultado de Atrito como Fluidez. Penalidade reduzida para -2.'),
  T('adrenalina', 'Adrenalina Forçada', '2 FA', '1 Uso', '3 Turnos',
    'Ao início do turno, força seu coração a bater rapidamente, gerando "2" Pontos de Tensão.',
    'Aumenta a geração de Pontos de Tensão para "4" ao início do turno.'),
  T('adrenalina', 'Adrenalina Controlada', '2 FA', '1 Uso', '3 Turnos',
    'Ao final do combate, força seu coração a desacelerar o ritmo dos batimentos cardíacos, perdendo "2" Pontos de Tensão.',
    'Aumenta a perda de Pontos de Tensão para "4" ao final do combate.'),
  T('adrenalina', 'Alvo Favorito', '1 FA e 3 Pontos de Tensão', '1 minuto', '3 Turnos',
    'Ao acertar uma entidade, pode marcá-la pela duração; Cada acerto na entidade marcada adiciona +1d4 ao dano final.',
    'Especializa-se em um dos quatro tipos de entidades: Ordem, Ruína, Criaturas Corrompidas ou Adrenalina; Recebe +2 em Percepção, Intuição, Sobrevivência e Presença. Também recebe +1 em ataque e dano, além de subir o dano final para +2d4 contra alvos especializados.'),
  T('adrenalina', 'Ângulo Perfeito', '1 FA e 2 Pontos de Tensão', '2 turnos; o bônus vale por 3 ataques', '2 Turnos',
    'Analisa uma entidade visível, sem realizar ações de ataque, mantendo Concentração por até dois turnos. A cada turno concluído em Concentração, acumula +1 no ataque e +2 no dano final contra essa entidade. O bônus acumulado se perde em quebra de Concentração.',
    'Pode realizar ataques, com Desvantagem, enquanto analisa a entidade, sem quebrar a Concentração.'),
  T('adrenalina', 'Arrancada', '1 FA e 2 Pontos de Tensão', '1 Uso', '3 Turnos',
    'Reposiciona-se, correndo em uma linha reta até uma zona média sem gastar FA, recebe +2 em Esquivar e Aparar até o início do próximo turno. Aciona Ataque de Oportunidade.',
    'Não aciona Ataque de Oportunidade e aumenta o bônus para +3.'),
  T('adrenalina', 'Contra-Ataque Sobrecarregado', '1 FA e 2 Pontos de Tensão', 'Até 3 Usos', '2 Turnos',
    'No último segundo de um ataque sofrido, escolha entre Resistência Física ou Agilidade. Em um teste com dificuldade determinada bem sucedido, recebe os seguintes bônus: Resistência Física: nega metade do dano recebido e realiza um Ataque Sobrecarregado automático com bônus de +1d4. Agilidade: nega todo o dano recebido e realiza um Ataque Sobrecarregado automático.',
    'Recebe +2 de Redução de Dano para os testes desta técnica. O ataque automático recebe bônus extra de +1d4.'),
  T('adrenalina', 'Esquiva Reativa', '1 FA e 3 Pontos de Tensão', 'Concentração, 1 minuto', '2 Turnos',
    'Gaste até 3 pontos de Adrenalina para adicionar a mesma quantidade como bônus na reação de esquiva contra um ataque inimigo.',
    'Ao esquivar com esta habilidade contra um ataque, caso sua arma e alcance permitam, causa 1d4 de dano automático, sem direito a reação.'),
  T('adrenalina', 'Forma Absoluta', '1 FA e 3 Pontos de Tensão', 'Concentração, 1 minuto', '3 Turnos',
    'Entra em estado de clareza mental. Fica Focado pela duração.',
    'Durante a técnica, tem Vantagem em todos os testes de perícia e acerto vinculados a um Atributo escolhido no início dela.'),
  T('adrenalina', 'Golpe Cirúrgico', '1 FA e 3 Pontos de Tensão', '2 Usos', '3 Turnos',
    'Em um acerto bem sucedido, a entidade alvo perde 1 FA por 1 Rodada.',
    'Se o ataque for uma Fluidez, a entidade alvo também recebe o status Exposto.'),
  T('adrenalina', 'Interrupção Tática', '1 FA e 4 Pontos de Tensão', '1 Uso', '3 Turnos',
    'Como Reação Global, age contra uma técnica iniciada, forçando o alvo a um teste de Resistência Mental ou Concentração. Em sucesso, a técnica da entidade alvo é interrompida e os custos são gastos em vão.',
    'O Nível de Dificuldade aumenta para 20.'),
  T('adrenalina', 'Postura Defensiva', '1 FA e 3 Pontos de Tensão', '1 Uso', '2 Turnos',
    'Realiza um teste de Prestidigitação contra a reação inimiga. Em sucesso, desarma o oponente jogando sua arma em uma distância adjacente. Para recuperar sua arma, ele precisa gastar 1 FA ou esperar até seu turno.',
    'Recebe +2 no teste de Prestidigitação para desarmar. Em sucesso, causa 1d4 de dano automático.'),
  T('adrenalina', 'Reação Forçada', '1 FA e 3 Pontos de Tensão', '1 Uso', '2 Turnos',
    'Faz uma finta que força a reação da entidade alvo. Realiza um teste de Engano contra a Intuição do alvo. Em sucesso, ataca diretamente, sem direito à reação, recebendo +1d4 de dano extra.',
    'A reação forçada é mais precisa: o dano possui vantagem.'),
  T('adrenalina', 'Segundo Fôlego', '1 FA e 2 Pontos de Tensão', '1 Uso', '3 Turnos',
    'Recupera 25% da Vida total (arredondado para cima).',
    'Além da cura, recebe +2 em todas as reações até o início do próximo turno.'),
  T('adrenalina', 'Visão Acostumada', '1 FA e 3 Pontos de Tensão', 'Concentração, 1 minuto', '2 Turnos',
    'Após ativar a técnica, sempre que o inimigo utilizar a mesma Ação Maior ou Técnica contra você, pode reagir com Vantagem.',
    'Em sucesso, se estiver na distância de atacar a entidade alvo, ataca-a diretamente, sem direito de reação. Causa 2d4 de dano automático.'),
];

export const traco = id => TRACOS.find(t => t.id === id) || null;
export const tracosDoTipo = tipo => TRACOS.filter(t => t.tipo === tipo);

/**
 * Imitação (pág. 20): quem é de um Tipo pode ter até 2 Traços fixos de outro Grimório.
 *  · Ordem e Ruína imitam os Registros de Adrenalina
 *  · Adrenalina imita o Grimório da Ordem (usado via Catalisadores)
 */
export const IMITACAO_DE = { ordem: 'adrenalina', ruina: 'adrenalina', adrenalina: 'ordem' };
export const IMITACAO_MAX = 2;

/** Texto de custo/duração/recarga, trocando o recurso quando o Traço é imitado. */
export function linhaDeCusto(t, tipoUsuario = null) {
  let custo = t.custo;
  if (tipoUsuario && tipoUsuario !== t.tipo) {
    if (t.tipo === 'adrenalina' && tipoUsuario === 'ordem') custo = custo.replace(/Pontos? de Tensão/g, 'Fonte de Poder');
    if (t.tipo === 'adrenalina' && tipoUsuario === 'ruina') custo = custo.replace(/Pontos? de Tensão/g, 'Pontos de Corrupção');
  }
  return `Custo: ${custo} | Duração: ${t.duracao} | Recarga: ${t.recarga}`;
}

/** Texto que vai para o campo "Descrição da Técnica" da Habilidade. */
export function descricaoDaHabilidade(t, tipoUsuario = null) {
  const imitado = tipoUsuario && tipoUsuario !== t.tipo;
  return `${t.tecnica}\n${linhaDeCusto(t, tipoUsuario)}`
    + (imitado ? `\nImitação ${t.tipo === 'adrenalina' ? 'dos' : 'do'} ${GRIMORIOS[t.tipo].nome}.` : '');
}

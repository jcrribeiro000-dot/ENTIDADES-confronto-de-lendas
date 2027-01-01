// =================================================================
// ajuda.js — V1.0 — Sistema Completo de Ajuda e Perfil
// -----------------------------------------------------------------
// Acesso: Aldeia → card "👤 PERFIL"
// Perfil do jogador + busca + 8 categorias + ~45 tópicos
//
// ⚠️ PvP e Coop NÃO estão cobertos ainda (arquivos não fornecidos).
//    Basta adicionar novos tópicos em HELP_DATA['multiplayer'].
// =================================================================
(function ajudaSistemaV1() {
    if (window._ajudaV1) return;
    window._ajudaV1 = true;

    // ═══════════════════════════════════════════════════════════
    // DATA — TODO O CONTEÚDO DE AJUDA AQUI
    // ═══════════════════════════════════════════════════════════
    const HELP_DATA = {
        basico: {
            label: '📖 Básico',
            icon: '📖',
            topics: [
                { id: 'o_que_e', titulo: 'O que é Confronto de Lendas?',
                  html: `É um jogo de estratégia por turnos onde você controla heróis de mitologias indígenas em uma jornada para restaurar o equilíbrio da natureza. Cada herói tem um papel (Guerreiro, Mago ou Arqueiro), um elemento (Fogo, Água, Terra ou Ar) e habilidades únicas.
                        <br><br>
                        Sua missão principal é derrotar <b>Anhangá</b>, o Senhor do Abismo, que corrompeu as entidades guardiãs dos atos — do Saci ao confronto final.` },

                { id: 'modos', titulo: 'Modos de jogo',
                  html: `<b>🗺️ Modo História:</b> Jornada principal. 13 atos, 64 fases e os bosses de cada ato. A fonte de ouro, XP e materiais. Desbloqueia heróis, armas e amuletos.
                        <br><br>
                        <b>🌑 Evento Semanal (Sete Selados):</b> 7 bosses únicos, 1 por dia da semana. Boss final (Pesadelo) 1× ao mês. Dropa armas e fragmentos exclusivos.
                        <br><br>
                        <b>🌎 Sete Nações:</b> 7 panteões ancestrais (1 por dia da semana). 21 deuses no total. Sistema de 3 fases progressivas. Dropa equipamentos exclusivos das Nações.
                        <br><br>
                        <b>⛺ Expedições:</b> Envie heróis para farmar material em background enquanto você joga em outras telas.` },

                { id: 'moedas', titulo: 'Moedas e Recursos',
                  html: `<b>💰 Ouro:</b> Moeda principal. Ganha em fases, vende materiais no Escambo, recompensa de expedições. Usado pra forjar armas, upar níveis e pagar entrada de eventos.
                        <br><br>
                        <b>⭐ XP:</b> Experiência. Ganha nas mesmas fontes. Usado pra subir heróis de nível (1→10) e na Ascensão do nível 10→11.
                        <br><br>
                        <b>🌑 Essência Sombria:</b> Moeda do <b>Evento Semanal</b>. Dropa dos bosses dos Selados e do Pesadelo. Usada na Loja das Sombras e pra upar equipamentos dos Selados.
                        <br><br>
                        <b>🌎 Essência Ancestral:</b> Moeda do <b>Sete Nações</b>. Dropa dos deuses e do Pesadelo das Nações. Usada na Loja das Nações e pra upar equipamentos das Nações.
                        <br><br>
                        <b>⭐ Estrelas:</b> Conquista por fase (3 máx). Não é moeda — é progresso permanente. Desbloqueia heróis e slots de expedição.
                        <br><br>
                        <b>🌎 Fragmentos:</b> 7 Selados + 7 Nações = 14 fragmentos. Cada um desbloqueia um herói (Rudá e Abya).` },

                { id: 'progressao', titulo: 'Como progredir no jogo',
                  html: `Sugestão de progressão:
                        <br><br>
                        <b>1.</b> Complete o Ato 1 no Normal (fases 1-1 até 1-BOSS)
                        <br>
                        <b>2.</b> Use o ouro pra forjar a primeira arma (Tacape do Redemoinho, ~80 ouro)
                        <br>
                        <b>3.</b> Suba o herói pra nível 2-3 no Ritual
                        <br>
                        <b>4.</b> Complete 5-10 fases pra conseguir 20-30 estrelas → desbloqueia Kanarott e Juruá
                        <br>
                        <b>5.</b> Junte materiais pra forjar armas do Ato 2 (a partir do cap 2)
                        <br>
                        <b>6.</b> Entre em Expedições assim que tiver material suficiente pra enviar
                        <br>
                        <b>7.</b> Domine inimigos (Info 3) pra dobrar drops
                        <br>
                        <b>8.</b> Enfrente os eventos semanais quando tiver ouro e heróis de nível 5+` }
            ]
        },

        combate: {
            label: '⚔️ Combate',
            icon: '⚔️',
            topics: [
                { id: 'movimento', titulo: 'Movimento e alcance',
                  html: `Seu herói se move <b>ortogonalmente</b> (cima/baixo/esquerda/direita) e clica nos tiles pra traçar um caminho. O número de tiles no caminho determina o ataque.
                        <br><br>
                        <b>Guerreiro:</b> Precisa chegar <b>adjacente</b> ao inimigo pra atacar. Não tem alcance.
                        <br>
                        <b>Mago:</b> Alcance <b>3 a 4 tiles</b>. Precisa percorrer no mínimo 3-4 tiles no caminho pra atacar.
                        <br>
                        <b>Arqueiro:</b> Alcance <b>3 tiles</b>. Precisa percorrer no mínimo 3 tiles no caminho.
                        <br><br>
                        A <b>barra de preview</b> acima do tabuleiro mostra o dano estimado conforme você traça o caminho.` },

                { id: 'formas', titulo: 'Formas (Shapes)',
                  html: `Ao traçar exatamente <b>4 tiles</b>, o jogo detecta uma forma geométrica que dá bônus:
                        <br><br>
                        <b>🟦 LINHA</b> (4 em linha reta): +2 ATK e cura 1 HP
                        <br>
                        <b>🟪 L</b> (formato L): cura 2 HP
                        <br>
                        <b>🟨 ZIGZAG</b> (zigue-zague): +3 ATK
                        <br>
                        <b>🟪 QUADRADO</b> (2×2): recarrega o Solo Sagrado (skill)
                        <br><br>
                        As formas <b>se acumulam com o ATK base</b> — você não precisa sacrificar dano pra curar ou recarregar, ganha os dois.` },

                { id: 'bravely', titulo: '⚡ Poder Ancestral (PA)',
                  html: `Se você percorrer <b>9+ tiles</b> no caminho (ou o número configurado), o herói ativa o <b>Poder Ancestral</b>:
                        <br><br>
                        • Uma animação épica é mostrada
                        <br>
                        • O dano é multiplicado e área de efeito expandida (varia por herói)
                        <br>
                        • Todos os tiles afetados são <b>convertidos</b> para o elemento do herói
                        <br><br>
                        <b>Dica:</b> nas Configurações você pode ativar "Pular animações de Poder Ancestral" pra acelerar o combate.
                        <br><br>
                        Cada herói tem uma PA única — alguns empurram, outros curam, outros aplicam dano em área. Veja o mini-grid no painel "?" do herói.` },

                { id: 'solo_sagrado', titulo: 'Solo Sagrado',
                  html: `Cada herói tem uma habilidade de <b>Solo Sagrado</b> que pode ser usada <b>uma vez por fase</b>.
                        <br><br>
                        <b>Como funciona:</b>
                        <br>
                        1. Clique no botão ✨ SOLO SAGRADO
                        <br>
                        2. Clique num tile do tabuleiro
                        <br>
                        3. Um pulso elemental limpa a área ao redor
                        <br><br>
                        <b>Usos principais:</b>
                        <br>
                        • <b>Purificar corrupção</b> (tiles negros com ⛧ — vindos de inimigos corrompidos)
                        <br>
                        • Converter tiles pra seu elemento (bônus de dano depois)
                        <br><br>
                        <b>Como recarregar:</b> forme um QUADRADO no caminho.` },

                { id: 'corrupcao', titulo: 'Corrupção do Tabuleiro',
                  html: `Quando um <b>boss</b> cai a <b>50% de HP</b>, ele enfurece e <b>corrompe 12 tiles</b> aleatórios do tabuleiro.
                        <br><br>
                        Tiles corrompidos:
                        <br>
                        • Ficam <b>negros com ⛧</b>
                        <br>
                        • Não podem ser atravessados
                        <br>
                        • Podem ser limpos de graça com um clique (a purificação é obrigatória e pausa o turno)
                        <br>
                        • O <b>Solo Sagrado</b> também limpa um tile, mas guarde-o para outro momento
                        <br><br>
                        <b>Sem saída?</b> Se o herói ficar cercado (sem norte, sul, leste ou oeste), um <b>círculo vermelho pisca ao redor do boss</b>. Clique nele para <b>empurrar o boss 1 tile</b> na direção oposta e abrir caminho.
                        <br><br>
                        <b>Dica:</b> se estiver encurralado, a purificação gratuita só libera os tiles corrompidos ao seu lado — os que realmente abrem a saída.` },

                { id: 'elementos', titulo: 'Elementos e fraqueza',
                  html: `Todo inimigo, herói e arma tem um dos 4 elementos. O ciclo de fraqueza é:
                        <br><br>
                        <b>🔥 FOGO</b> vence ⛰️ TERRA
                        <br>
                        <b>⛰️ TERRA</b> vence 🌪️ AR
                        <br>
                        <b>🌪️ AR</b> vence 💧 ÁGUA
                        <br>
                        <b>💧 ÁGUA</b> vence 🔥 FOGO
                        <br><br>
                        <b>No combate:</b>
                        <br>
                        • <b>+30% de dano final</b> se o inimigo é fraco contra o seu elemento
                        <br>
                        • <b>-30% de dano final</b> se o inimigo é forte contra você (vale nos dois lados: ele também bate +30% em você)
                        <br>
                        • Começar o caminho em tile do <b>seu elemento</b> dá <b>+1 ATK</b> naquele turno
                        <br>
                        • A <b>arma</b> dá o bônus elemental dela quando o primeiro tile é do elemento da arma; não há -1 de contra-elemento
                        <br><br>
                        Herói do <b>seu elemento</b> ganha <b>+1 ATK</b>. O Anhangá é sombrio: sem vantagem nem desvantagem. Os bônus <b>se acumulam</b> com formas e PA.` },

                { id: 'passivas', titulo: 'Passivas dos heróis',
                  html: `Alguns heróis têm uma <b>passiva permanente</b> que funciona sempre que ele está vivo (não precisa ativar):
                        <br><br>
                        <b>Mãe da Mata:</b> +1 em toda cura que ela aplica
                        <br>
                        <b>Mãe-do-Ouro:</b> se o PA tiver menos de 4 tiles de caminho, vira explosão 3×3 no boss
                        <br>
                        <b>Matinta Pereira:</b> enquanto viva e adjacente ao boss, boss causa -1 dano
                        <br>
                        <b>Tupinambá:</b> reduz em 1 todo dano recebido
                        <br>
                        <b>Negrinho do Pastoreio:</b> 50% de chance de reviver com 1 HP (1× por batalha)
                        <br>
                        <b>Curupira:</b> 150% de dano em inimigos adjacentes
                        <br>
                        <b>Kianumanka-Manã:</b> 150% de dano se o inimigo está em tile de FOGO
                        <br>
                        <b>Rudá:</b> recupera 1 HP ao terminar turno em tile de AR
                        <br>
                        <b>Abya:</b> sobrevive com 1 HP (30% de chance, 1× por batalha)` },

                { id: 'lideranca', titulo: 'Liderança',
                  html: `Você escolhe <b>1 líder</b> na OCA. O líder gera um <b>buff passivo global</b> que funciona sempre (não precisa estar no time):
                        <br><br>
                        <b>Exemplos:</b>
                        <br>
                        • <b>Tupã:</b> +1 HP máximo a todos
                        <br>
                        • <b>Eru:</b> +1 ATK a todos
                        <br>
                        • <b>Pajé Anhanguera:</b> +2 ATK aos magos
                        <br>
                        • <b>Matinta Pereira:</b> +2 ATK aos arqueiros
                        <br>
                        • <b>Abya:</b> +5 HP e +5 ATK para heróis de Terra
                        <br>
                        • <b>Sume:</b> +8% XP em todas as batalhas
                        <br>
                        • <b>Mãe-do-Ouro:</b> +10% ouro em todas as batalhas
                        <br><br>
                        <b>Não afeta PvP nem Coop.</b> O bust do líder aparece em destaque na OCA.` }
            ]
        },

        itens: {
            label: '🎒 Itens',
            icon: '🎒',
            topics: [
                { id: 'armas', titulo: 'Armas',
                  html: `Cada herói usa <b>1 tipo</b> de arma conforme seu papel:
                        <br><br>
                        <b>🪓 Tacape</b> (Guerreiros)
                        <br>
                        <b>🏹 Flecha</b> (Arqueiros)
                        <br>
                        <b>🪄 Cajado</b> (Magos)
                        <br><br>
                        Cada arma tem:
                        <br>
                        • <b>ATK bônus</b> (soma direto no dano)
                        <br>
                        • <b>Elemento</b> (começar em tile do elemento da arma soma o bônus elemental dela em ATK)
                        <br>
                        • <b>Tier</b> (Simples / Aprimorado / Ancestral)
                        <br><br>
                        Armas dropam de bosses ou são forjadas na Tesouraria. Um herói só pode equipar 1 arma por vez, e do tipo compatível.` },

                { id: 'amuletos', titulo: 'Amuletos',
                  html: `Amuletos são <b>equipáveis por qualquer herói</b> (sem restrição de classe). Cada um dá um efeito único:
                        <br><br>
                        • <b>+X ATK</b> (dano extra)
                        <br>
                        • <b>+X HP</b> (vida extra)
                        <br>
                        • <b>Elemento fixo</b> (sobrescreve o elemento do herói)
                        <br>
                        • <b>Cura por turno</b> (regenera X HP cada turno)
                        <br>
                        • <b>Efeitos especiais</b> (ex: Coração do Vazio — sobrevive com 1 HP)
                        <br><br>
                        Cada herói pode equipar 1 amuleto por vez. Todos os amuletos dropam de bosses ou são forjados na Tesouraria.` },

                { id: 'tiers', titulo: 'Tiers de equipamento',
                  html: `Todo equipamento (arma e amuleto) tem 3 tiers possíveis:
                        <br><br>
                        <b>⚪ Simples</b> — tier 0 (padrão)
                        <br>
                        <b>🟣 Aprimorado</b> — +1 ATK / +1 HP / +1 em todos os bônus
                        <br>
                        <b>🟪 Ancestral</b> — +2 ATK / +2 HP / +2 em todos os bônus
                        <br><br>
                        <b>Como conseguir:</b>
                        <br>
                        • <b>Ao forjar:</b> 90% Simples, 9% Aprimorado, 1% Ancestral
                        <br>
                        • <b>Ao dropar:</b> o drop é sempre Simples (o RNG é só no craft)
                        <br>
                        • <b>Ao upar:</b> 100% garantido, mas custa muitos materiais
                        <br><br>
                        <b>Visual:</b> cada tier tem uma aura diferente (prata / lilás / roxa pulsante).` },

                { id: 'upgrade', titulo: 'Upgrade de equipamento',
                  html: `Na Tesouraria → Inventário, clique em <b>⬆️ UPAR</b> num item não equipado:
                        <br><br>
                        <b>Simples → Aprimorado:</b>
                        <br>
                        • Custa <b>10× a receita</b> + <b>10× o ouro</b>
                        <br>
                        • Se for item de evento/nação: <b>1000 Essências</b> (da moeda do evento)
                        <br><br>
                        <b>Aprimorado → Ancestral:</b>
                        <br>
                        • Custa <b>100× a receita</b> + <b>100× o ouro</b>
                        <br>
                        • Se for item de evento/nação: <b>10000 Essências</b> (da moeda do evento)
                        <br><br>
                        <b>⚠️ Regra:</b> precisa estar <b>desequipado</b> pra upar. Desequipe na OCA antes.
                        <br><br>
                        <b>Dica:</b> combine com <b>Conhecimento Info 3</b> (drop dobrado) pra acelerar o farm.` },

                { id: 'desmanchar', titulo: 'Desmanchar equipamento',
                  html: `Você pode <b>desmanchar</b> qualquer item não equipado pra recuperar <b>50% dos materiais</b> de todo o investimento (incluindo upgrades).
                        <br><br>
                        <b>Onde:</b>
                        <br>
                        • Tesouraria → Inventário → botão 🔥
                        <br>
                        • No painel do herói (se equipado)
                        <br><br>
                        <b>Exemplo:</b> se você upou uma arma pra Ancestral (investiu 111× a receita base), desmanchar devolve ~55× a receita.
                        <br><br>
                        <b>⚠️ Atenção:</b> o ouro investido <b>não é devolvido</b>. Só os materiais.` },

                { id: 'materiais', titulo: 'Materiais',
                  html: `Materiais são usados pra <b>forjar</b> e <b>upar</b> equipamentos. Vêm em 3 categorias:
                        <br><br>
                        <b>⚪ Comum:</b> chance de drop 70-80%. Ex: Espinho, Pele de Jacaré. Preço de venda: 2 ouro.
                        <br>
                        <b>🔵 Raro:</b> chance de drop 10-40%. Ex: Espinho Raro, Garra Lendária. Preço de venda: 8 ouro.
                        <br>
                        <b>🟣 Boss:</b> drop 100% de bosses. Ex: Gorro do Saci, Pelo do Mapinguari. Preço de venda: 30 ouro.
                        <br><br>
                        <b>Como conseguir:</b> derrote inimigos nas fases. Cada inimigo tem uma tabela de drop própria (veja no Bestiário com Info 3).
                        <br><br>
                        <b>Onde vender:</b> Escambo (antigo Curandeiro) na Aldeia.` },

                { id: 'itens_especiais', titulo: 'Itens especiais',
                  html: `<b>🌑 Núcleo do Abismo:</b> dropa em 13-4 no Difícil ou Pesadelo. Usado na Ascensão do nível 10→11 no Ritual. Também comprável na Loja das Sombras (1500 Essências).
                        <br><br>
                        <b>🖤 Coração do Vazio:</b> amuleto lendário da Loja das Sombras (10000 Essências) OU drop do Pesadelo. Sobrevive com 1 HP (1× por batalha, só solo/história). Durabilidade: 100% → 90% → 80% ... a cada uso. Quebra em 0%.
                        <br><br>
                        <b>🌪️ Semente do Vento:</b> consumível da Loja das Sombras (50 Essências). Reorganiza o tabuleiro inteiro sem afetar corrompidos. Máximo 1 por vez.
                        <br><br>
                        <b>🌎 Fragmentos:</b> 7 dos Selados + 7 das Nações. Cada conjunto completo desbloqueia um herói (Rudá / Abya).` }
            ]
        },

        herois: {
            label: '🦸 Heróis',
            icon: '🦸',
            topics: [
                { id: 'classes', titulo: 'Classes de herói',
                  html: `<b>⚔️ Guerreiro:</b> Alto HP, ataque corpo a corpo (adjacente). Bom pra tanque.
                        <br>
                        <b>🔮 Mago:</b> HP baixo, ataque à distância (3-4 tiles). Bom pra controle de área.
                        <br>
                        <b>🏹 Arqueiro:</b> HP médio, ataque à distância (3 tiles). Bom pra dano consistente.` },

                { id: 'desbloqueio', titulo: 'Como desbloquear heróis',
                  html: `Existem 4 formas de desbloquear heróis:
                        <br><br>
                        <b>1. Base (sempre disponíveis):</b> Tupã, Sumé, Caipora
                        <br><br>
                        <b>2. Por estrelas:</b> complete fases pra juntar estrelas. Kanarott (20⭐), Juruá (30⭐), Eru (60⭐), Teperesik (70⭐), Anduré (85⭐), Pajé Anhanguera (100⭐), Mãe da Mata (120⭐), Bicho Folharal (130⭐), Araci (140⭐), Tapyra-Yawara (170⭐)
                        <br><br>
                        <b>3. Por zerar dificuldade:</b> Curupira (zerar Normal), Kianumanka-Manã (zerar Difícil), Anhanga-Mirim (zerar Pesadelo)
                        <br><br>
                        <b>4. Por fragmentos:</b> Rudá (7 Fragmentos dos Selados), Abya (7 Fragmentos das Nações)
                        <br><br>
                        <b>Total: 26 heróis</b> jogáveis.` },

                { id: 'niveis', titulo: 'Níveis 1-10',
                  html: `Cada herói tem um nível individual (1 a 10). Subir de nível requer XP e ouro, e é feito no <b>Ritual de Ascensão</b> na Aldeia.
                        <br><br>
                        <b>Bônus por nível:</b>
                        <br>
                        • Nível 2: +1 HP
                        • Nível 4: +1 ATK
                        • Nível 6: +1 ATK em Formas
                        • Nível 8: +1 ATK no Poder Ancestral
                        • Nível 10: +2 HP
                        <br><br>
                        Os níveis <b>3, 5, 7, 9</b> são "degraus" (sem bônus direto) mas <b>não podem ser pulados</b> — você precisa deles pra chegar nos níveis 4, 6, 8, 10.
                        <br><br>
                        <b>Nível máximo: 11</b> (ver tópico próximo).` },

                { id: 'nivel11', titulo: 'Nível 11 — Stat Aleatório',
                  html: `Chegar ao nível 11 é um sistema especial de <b>Ascensão</b>:
                        <br><br>
                        <b>Requisitos:</b>
                        <br>
                        • Nível 10
                        <br>
                        • 3000 XP + 1800 ouro
                        <br>
                        • <b>1 Núcleo do Abismo</b>
                        <br><br>
                        <b>Recompensa:</b> um stat aleatório único e permanente. Pode ser:
                        <br>
                        • <b>Comum (60%):</b> +1 ATK, +2 HP, +1 Formas, -1 Alcance, +1 Elemento
                        <br>
                        • <b>Incomum (30%):</b> +2 ATK, +4 HP, +2 Formas
                        <br>
                        • <b>Raro (9%):</b> +3 ATK, +6 HP, +3 Formas, -1 PA, +1 Cura/turno
                        <br>
                        • <b>Jackpot (1%):</b> 2 stats aleatórios do Incomum
                        <br><br>
                        <b>Reroll:</b> se não gostou, gaste outro Núcleo pra sortear de novo. O stat anterior é <b>substituído</b>.
                        <br><br>
                        <b>Aura especial:</b> heróis nível 11 têm raios elétricos rotativos no tabuleiro.` }
            ]
        },

        historia: {
            label: '🗺️ História',
            icon: '🗺️',
            topics: [
                { id: 'estrutura', titulo: 'Estrutura do Modo História',
                  html: `São <b>13 atos</b>, cada um com <b>5 fases</b> = <b>65 fases por dificuldade</b>:
                        <br><br>
                        • 4 fases normais (inimigos comuns)
                        • 1 fase boss (boss principal do ato)
                        <br><br>
                        Cada fase pode ter <b>1 a 5 inimigos em sequência</b>. Você luta com todos, mas o dano persiste entre eles (não cura entre cada um).
                        <br><br>
                        Ao completar a <b>fase boss</b>, o próximo ato é desbloqueado automaticamente.` },

                { id: 'dificuldades', titulo: 'Dificuldades',
                  html: `Existem 3 dificuldades independentes:
                        <br><br>
                        <b>⚔️ Normal:</b> valores base. Desbloqueada desde o início.
                        <br><br>
                        <b>🔥 Difícil:</b> HP ×1.5, ATK ×1.3, recompensa ×1.5, +1 estrela de bônus. Desbloqueia ao zerar o Normal.
                        <br><br>
                        <b>💀 Pesadelo:</b> HP ×2.2, ATK ×1.6, recompensa ×2.5, +2 estrelas de bônus. Desbloqueia ao zerar o Difícil.
                        <br><br>
                        <b>⚠️ Atenção:</b> cada dificuldade tem <b>progresso independente</b> — complete o Ato 1 no Normal <b>não</b> desbloqueia o Ato 2 no Difícil. Você precisa rejogar tudo em cada dificuldade.
                        <br><br>
                        <b>Skills de boss:</b> valores fixos de dano em área e de cura sobem 10 por dificuldade (ex.: 30 no Normal, 40 no Difícil, 50 no Pesadelo).<br><br>
                        <b>Invocações:</b> a do Kurupí (e de quem usa a skill dele) é uma armadilha de tile, até 4 ao mesmo tempo: passar pelo tile causa 30/40/50 de dano conforme a dificuldade, ela some e libera vaga. O Caburé do Pombero é no máximo 2, causa 30/40/50 e some depois de atacar.
                        <br><br>
                        <b>Trocar dificuldade:</b> botão no topo da tela de Atos ou das fases.` },

                { id: 'estrelas', titulo: 'Sistema de estrelas',
                  html: `Cada fase dá até <b>3 estrelas</b>. A nota é calculada com base em:
                        <br>
                        • <b>Score de combate:</b> dano total causado, turnos usados, formas feitas, ultimates usados
                        <br>
                        • <b>Bônus de dificuldade:</b> Difícil +1 estrela, Pesadelo +2 estrelas
                        <br><br>
                        <b>Como funcionam:</b>
                        <br>
                        • <b>Progresso permanente:</b> a estrela recorde de cada fase fica salva
                        <br>
                        • <b>Não é moeda:</b> não pode ser "gasta"
                        <br>
                        • <b>Soma para desbloqueios:</b> heróis por estrelas + slots de expedição
                        <br><br>
                        <b>Total máximo:</b> 64 fases × 3 estrelas × 3 dificuldades = <b>576 estrelas</b>.` },

                { id: 'replay', titulo: 'Rejogar fases',
                  html: `Você pode <b>rejogar qualquer fase</b> completada pra:
                        <br>
                        • Ganhar <b>material</b> dos drops de novo
                        <br>
                        • Farmar <b>XP e ouro</b> (metade se for replay)
                        <br>
                        • Testar heróis e builds diferentes
                        <br>
                        • Praticar Poder Ancestral
                        <br><br>
                        <b>⚠️ Replay não dá estrela nova.</b> A nota recorde é mantida — se você tirou 2 estrelas, precisa fazer uma pontuação maior que a anterior pra subir pra 3.` }
            ]
        },

        eventos: {
            label: '🌎 Eventos',
            icon: '🌎',
            topics: [
                { id: 'sete_selados', titulo: 'Evento Semanal — Sete Selados',
                  html: `<b>7 bosses únicos</b>, um por dia da semana:
                        <br>
                        • <b>Segunda:</b> Teju Jagua (Lagarto de 7 Cabeças)
                        <br>
                        • <b>Terça:</b> Mbói Tu'ĩ (Serpente Papagaio)
                        <br>
                        • <b>Quarta:</b> Moñái (Serpente Alada)
                        <br>
                        • <b>Quinta:</b> Jasy Jaterê (Duende do Sol)
                        <br>
                        • <b>Sexta:</b> Kurupí (Guardião da Floresta)
                        <br>
                        • <b>Sábado:</b> Ao Ao (Ovelha Canibal)
                        <br>
                        • <b>Domingo:</b> Luison (Senhor da Morte)
                        <br><br>
                        Cada boss tem <b>5 fases acumulativas</b> (Fase 1 = 1 animal, Fase 2 = 2 animais, ... Fase 5 = 4 animais + boss).
                        <br><br>
                        <b>Progresso:</b> reseta <b>toda segunda-feira</b>. Você tem a semana toda pra completar o boss do dia.
                        <br><br>
                        <b>Drops (Fase 5 / Boss):</b>
                        <br>
                        • Armas exclusivas (5-20% dependendo da dificuldade)
                        <br>
                        • Fragmentos (5-20%)
                        <br>
                        • Essências Sombrias (sempre) + Ouro + XP` },

                { id: 'pesadelo_selados', titulo: 'Pesadelo — Sete Selados',
                  html: `<b>1 vez por mês</b>, num dia aleatório (determinístico pela data).
                        <br><br>
                        É a <b>fusão dos 7 bosses</b> — você luta em sequência contra todos, no mesmo combate. HP total, ATK absurdo.
                        <br><br>
                        <b>Recompensas:</b>
                        <br>
                        • 50-80 Essências Sombrias
                        <br>
                        • 35% chance de arma (de qualquer nação)
                        <br>
                        • 20% chance de fragmento
                        <br>
                        • 25% chance de amuleto
                        <br>
                        • <b>Coração do Vazio</b> (chance igual à de fragmento)
                        <br><br>
                        <b>⚠️ Não dropa Núcleo do Abismo.</b>` },

                { id: 'sete_nacoes', titulo: 'Sete Nações',
                  html: `<b>7 nações</b>, uma por dia:
                        <br>
                        • <b>Segunda:</b> Taínos (Yúcahu, Atabey, Juracán)
                        <br>
                        • <b>Terça:</b> Astecas (Quetzalcóatl, Tezcatlipoca, Huitzilopochtli)
                        <br>
                        • <b>Quarta:</b> Maias (Kukulkán, Chaac, Ixchel)
                        <br>
                        • <b>Quinta:</b> Incas (Illapa, Mama Quilla, Supay)
                        <br>
                        • <b>Sexta:</b> Mapuches (Antü, Pillán, Wekufe)
                        <br>
                        • <b>Sábado:</b> Chibchas (Bochica, Bachué, Chibchacum)
                        <br>
                        • <b>Domingo:</b> Navajos (Ma'ii, Na'ashjé'íí, Hashch'é'íí)
                        <br><br>
                        Cada nação tem <b>3 deuses</b> em <b>3 fases acumulativas</b>:
                        <br>
                        • Fase 1: só o deus 1
                        <br>
                        • Fase 2: deus 1 + deus 2
                        <br>
                        • Fase 3: deus 1 + deus 2 + deus 3
                        <br><br>
                        <b>Custo de entrada:</b>
                        <br>
                        • Normal: 500 ouro
                        <br>
                        • Difícil: 1000 ouro
                        <br>
                        • Pesadelo: 1500 ouro
                        <br><br>
                        <b>Restrição de raridade por dia:</b>
                        <br>
                        • Segunda: até 1⭐
                        <br>
                        • Terça: até 2⭐
                        <br>
                        • Quarta: até 3⭐
                        <br>
                        • Quinta: até 4⭐
                        <br>
                        • Sexta: até 5⭐
                        <br>
                        • Sáb/Dom: sem restrição
                        <br><br>
                        <b>Drops (Fase 3):</b>
                        <br>
                        • Essências Ancestrais (sempre, escalonado por fase)
                        <br>
                        • 5-20% arma
                        <br>
                        • 5-20% fragmento
                        <br>
                        • 5-20% amuleto` },

                { id: 'pesadelo_nacoes', titulo: 'Pesadelo — Sete Nações',
                  html: `<b>1 vez por mês</b>, num dia aleatório. Você luta contra <b>7 deuses finais</b> em sequência:
                        <br>
                        Juracán · Huitzilopochtli · Ixchel · Supay · Pillán · Chibchacum · Hashch'é'íí
                        <br><br>
                        <b>Custo:</b> 1000 / 2000 / 3000 ouro (Normal / Difícil / Pesadelo)
                        <br><br>
                        <b>Recompensas:</b>
                        <br>
                        • 50-80 Essências Ancestrais
                        <br>
                        • 35% chance de arma (qualquer nação)
                        <br>
                        • 20% chance de fragmento
                        <br>
                        • 25% chance de amuleto` },

                { id: 'chaves', titulo: 'Chaves (Sete Selados)',
                  html: `O sistema de chaves é usado SÓ no <b>Evento dos Sete Selados</b>:
                        <br>
                        • Você ganha <b>10 chaves por semana</b> (reseta segunda)
                        <br>
                        • Máximo acumulável: <b>30 chaves</b>
                        <br>
                        • Cada fase de boss custa <b>1 chave</b>
                        <br>
                        • Fases de animal <b>não gastam chave</b>
                        <br><br>
                        <b>Como ganhar mais:</b>
                        <br>
                        • Aguarde a próxima segunda-feira (reset)
                        <br>
                        • Compre na Loja das Sombras (100 Essências Sombrias cada)
                        <br><br>
                        <b>⚠️ As Nações NÃO usam chaves.</b> Lá o custo é ouro.` }
            ]
        },

        progressao: {
            label: '🏆 Progressão',
            icon: '🏆',
            topics: [
                { id: 'expedicoes', titulo: 'Expedições',
                  html: `Envie heróis pra <b>farmar material em background</b>.
                        <br><br>
                        <b>Slots:</b>
                        <br>
                        • 3 slots iniciais
                        <br>
                        • +1 slot a cada 100 estrelas totais
                        <br>
                        • Máximo: 5 slots
                        <br><br>
                        <b>Como funciona:</b>
                        <br>
                        1. Clique em ⛺ no card do herói (na OCA)
                        <br>
                        2. Escolha a fase (deve estar completada)
                        <br>
                        3. Escolha a dificuldade
                        <br>
                        4. Pague o custo em ouro
                        <br>
                        5. Aguarde o tempo
                        <br>
                        6. Volte pra coletar
                        <br><br>
                        <b>Tempo:</b>
                        <br>
                        • Normal: 30 min
                        <br>
                        • Difícil: 1h
                        <br>
                        • Pesadelo: 2h
                        <br><br>
                        <b>Chance de sucesso:</b> calculada com base no poder do herói vs. dificuldade da fase. Mín 15% (30% no boss 13-4).
                        <br><br>
                        <b>Recompensa (sucesso):</b> 50% do XP/ouro da fase + drops normais
                        <br>
                        <b>Recompensa (falha):</b> 15% do XP (consolação)` },

                { id: 'conhecimento', titulo: 'Conhecimento dos Inimigos',
                  html: `Cada inimigo tem 3 níveis de conhecimento:
                        <br><br>
                        <b>📖 Info 1 (100%):</b> desbloqueia ao derrotar o inimigo pela 1ª vez. Mostra nome, HP, ATK, elemento e lore.
                        <br><br>
                        <b>📖 Info 2 (15% por vitória):</b> mostra as skills do inimigo + mini-grid 8×8 com o padrão de tiles de cada ataque.
                        <br><br>
                        <b>🧠 Info 3 (5% por vitória) — DOMINADO:</b> mostra os drops e as chances de drop.
                        <br><br>
                        <b>Bônus ao dominar:</b>
                        <br>
                        • Material dropado ×2 (chance continua igual)
                        <br>
                        • Essências Ancestral/Sombria ×2
                        <br>
                        • +10% XP e ouro (se o BOSS da fase é dominado)
                        <br><br>
                        <b>⚠️ Só rola Info 2 se já tem Info 1. Só rola Info 3 se já tem Info 2.</b>` },

                { id: 'bestiario', titulo: 'Bestiário',
                  html: `O <b>Bestiário</b> é uma enciclopédia de todos os inimigos que você já derrotou.
                        <br><br>
                        <b>Acesso:</b> Aldeia → card 📖 Bestiário
                        <br><br>
                        <b>O que mostra:</b>
                        <br>
                        • Silhueta até o 1º kill (Lv 0)
                        <br>
                        • Nome, HP, ATK, elemento, lore (Lv 1)
                        <br>
                        • Skills + mini-grid (Lv 2)
                        <br>
                        • Drops + chances (Lv 3)
                        <br><br>
                        <b>Filtros:</b>
                        <br>
                        • Por Ato (1 a 13)
                        <br>
                        • Por tipo (animal, mini-boss, boss, espectro, boss final)
                        <br><br>
                        <b>Bônus visual:</b> quando um inimigo é dominado, ele ganha badge dourado <b>🧠 DOMINADO</b>.` },

                { id: 'missoes_diarias', titulo: '📆 Missões diárias e calendário',
                  html: `Todo dia há <b>uma missão diária</b> com objetivo único e atingível desde o início: derrotar inimigos ou boss, concluir fases, coletar materiais, fazer formas de 4 tiles, usar Poder Ancestral ou Solo Sagrado, entre outras. A missão é a mesma para todos naquele dia e muda no dia seguinte.
                        <br><br>
                        Ao concluir, <b>clique no próprio card da missão</b> para resgatar. Missões concluídas de dias anteriores também podem ser resgatadas clicando no dia correspondente no calendário. O botão do calendário mostra quantas recompensas estão esperando.
                        <br><br>
                        Completar os dias do mês rende recompensas do calendário e pode liberar a <b>aura temática</b> do período pelo fluxo normal do evento.` },

                { id: 'conquistas', titulo: '🏆 Conquistas e títulos',
                  html: `São <b>77 conquistas</b> em 9 categorias: Jornada, Heróis, Coleção, Combate, Sete Selados, Sete Nações, Social, Raids Regionais e Secretas.
                        <br><br>
                        Conquista desbloqueada não credita sozinha: quando estiver pendente, clique em <b>🎁 RESGATAR</b> no próprio card. Depois do resgate, o card mostra <b>✅ RESGATADO</b>.
                        <br><br>
                        Algumas conquistas lendárias desbloqueiam <b>títulos cosméticos</b> para o perfil.` },

                { id: 'raids', titulo: '🐉 Raids e raids temáticas',
                  html: `As <b>raids</b> são confrontos contra bosses especiais, com recompensas próprias, armas e amuletos de raid. Há raid solo, raid cooperativa e <b>raids temáticas</b> ligadas a datas e celebrações.
                        <br><br>
                        Antes de entrar, confira o elemento do boss, a restrição da sala e o custo de entrada. Quem cria a sala cooperativa paga a entrada; quem entra como convidado não paga de novo.` },

                { id: 'auras_encantos', titulo: '✨ Auras, encantos, heróis divinos e temas',
                  html: `<b>Auras temáticas</b> mudam o visual e podem acompanhar eventos do calendário. <b>Encantos temáticos</b> são efeitos/colecionáveis ligados a períodos especiais. <b>Heróis divinos</b> são formas avançadas de progressão, com requisitos próprios na tela deles.
                        <br><br>
                        <b>Temas</b> sazonais mudam apresentação, aura e recompensas do período. Se um tema estiver ativo, o calendário e a aldeia mostram o período e o que pode ser obtido nele.` },

                { id: 'ritual', titulo: 'Ritual de Ascensão',
                  html: `O <b>Ritual de Ascensão</b> é onde você sobe os níveis dos heróis.
                        <br><br>
                        <b>Acesso:</b> Aldeia → card ⚖️ Ritual
                        <br><br>
                        <b>O que faz:</b>
                        <br>
                        • Níveis 2-10: paga XP + ouro, sobe 1 nível
                        <br>
                        • Nível 10→11: paga XP + ouro + Núcleo, rola stat aleatório
                        <br>
                        • Nível 11 (já ascendido): reroll de stat por 1 Núcleo
                        <br><br>
                        <b>Filtro por classe:</b> botões Todos / Guerreiros / Magos / Arqueiros.
                        <br><br>
                        <b>Card do herói:</b> mostra sprite, nível atual, bônus acumulados, próximo custo.` },

                { id: 'oca', titulo: 'OCA — Seleção de heróis',
                  html: `A <b>OCA</b> é onde você gerencia seus heróis.
                        <br><br>
                        <b>Acesso:</b> Aldeia → card 🏠 OCA
                        <br><br>
                        <b>O que faz:</b>
                        <br>
                        • Escolher o herói da próxima batalha (1 por fase)
                        <br>
                        • Ver todos os heróis desbloqueados
                        <br>
                        • Ver heróis bloqueados (com requisito de desbloqueio)
                        <br>
                        • Escolher o líder global
                        <br>
                        • Equipar armas e amuletos (botão ⚔️)
                        <br>
                        • Abrir painel de detalhes (botão ?)
                        <br>
                        • Ver as Expedições (botão ⛺)
                        <br>
                        • Filtrar por classe
                        <br><br>
                        <b>Bônus do líder:</b> veja tópico "Liderança" em Combate.` }
            ]
        },

        extras: {
            label: '💡 Extras',
            icon: '💡',
            topics: [
                { id: 'consumo', titulo: 'Recursos consumíveis em combate',
                  html: `<b>Corrupção de tabuleiro:</b> a primeira limpeza de cada corrupção é grátis (e obrigatória). Guarde o Solo Sagrado para depois.
                        <br><br>
                        <b>Semente do Vento:</b> reorganiza o tabuleiro sem afetar corrompidos. Bom pra forçar tiles que você precisa.
                        <br><br>
                        <b>Coração do Vazio:</b> sobrevive com 1 HP em dano fatal. Vale a pena equipar em heróis de HP baixo.
                        <br><br>
                        <b>⚠️ Esses consumíveis <u>não funcionam</u> em PvP nem Coop.</b>` },

                { id: 'dicas', titulo: 'Dicas rápidas',
                  html: `• <b>Formas não custam nada:</b> sempre tente fazer LINHA, L, ZIGZAG ou QUADRADO antes de atacar
                        <br><br>
                        • <b>Prepara o PA:</b> 9 tiles é o gatilho. Alinhe o caminho com o boss antes de confirmar
                        <br><br>
                        • <b>Use a purificação grátis:</b> a corrupção libera uma limpeza gratuita; guarde o Solo Sagrado para emergências
                        <br><br>
                        • <b>Combine elementos:</b> comece no tile do elemento da arma e ataque um boss fraco ao seu elemento — o bônus de ATK empilha e o dano final ganha +30%
                        <br><br>
                        • <b>Faça forma antes de PA:</b> LINHA/ZIGZAG dão +ATK, e o PA multiplica o total
                        <br><br>
                        • <b>Salve ouro:</b> o Ritual e o upgrade comem MUITO ouro. Priorize upar heróis pra nível 4 e 6 (bônus relevantes)
                        <br><br>
                        • <b>Domine os inimigos que você rejoga:</b> Info 3 dobra drops, e você rejoga toda fase pra farmar
                        <br><br>
                        • <b>Use expedições:</b> mesmo heróis fracos valem — a recompensa é passiva
                        <br><br>
                        • <b>Corrupção acontece só no boss:</b> não guarde Solo Sagrado em fases de animal` },

                { id: 'idiomas', titulo: 'Símbolos que você vai ver',
                  html: `• <b>⭐</b> = Estrelas (progresso)
                        <br>
                        • <b>💰</b> = Ouro
                        <br>
                        • <b>⭐ (com contador)</b> = XP
                        <br>
                        • <b>🌑</b> = Essência Sombria (Selados)
                        <br>
                        • <b>🌎</b> = Essência Ancestral (Nações)
                        <br>
                        • <b>🧠</b> = Conhecimento dominado (Info 3)
                        <br>
                        • <b>📖</b> = Conhecimento parcial (Info 1-2)
                        <br>
                        • <b>👑</b> = Líder / Rei / Boss
                        <br>
                        • <b>🧿</b> = Amuleto
                        <br>
                        • <b>⚔️</b> = Arma / Guerreiro
                        <br>
                        • <b>🏹</b> = Arqueiro / Flecha
                        <br>
                        • <b>🔮</b> = Mago / Cajado
                        <br>
                        • <b>✧ PA</b> = Poder Ancestral pronto (9+ tiles)
                        <br>
                        • <b>⛧</b> = Corrupção ativa no tile
                        <br>
                        • <b>?</b> = Botão de detalhes` },

                { id: 'salvamento', titulo: '💾 Salvamento e saves',
                  html: `O jogo salva automaticamente a cada ação relevante (drop, up, kill, compra).
                        <br><br>
                        <b>Múltiplos saves:</b> você pode ter vários saves paralelos. Cada um tem seu próprio progresso, ouro, heróis e estrelas.
                        <br><br>
                        <b>Trocar save:</b> Aldeia → botão 🔄 TROCAR SAVE no topo.
                        <br><br>
                        <b>Como salvar é feito:</b> o nome do save determina o elemento dos heróis base (Tupã, Sumé, Caipora). Ex: "Aline" pode dar ÁGUA, "Bruno" pode dar FOGO, dependendo do hash do nome.
                        <br><br>
                        <b>⚠️ Não apague o localStorage do navegador.</b> Você perde tudo.` }
            ]
        },

        multiplayer: {
            label: '👥 Multiplayer',
            icon: '👥',
            topics: [
                { id: 'pvp', titulo: '⚔️ PvP (Jogador vs Jogador)',
                  html: `No <b>PvP</b>, dois jogadores se enfrentam em turnos no mesmo tabuleiro, cada um controlando seus heróis. Crie uma sala ou entre numa sala aberta; quando for seu turno, monte o caminho, confira a prévia e clique em <b>▶ JOGAR TURNO</b>.
                        <br><br>
                        O posicionamento importa ainda mais que contra boss: quem termina o turno exposto pode ser punido no turno seguinte. Poder Ancestral funciona normalmente. Confira na tela da sala se há aposta, recompensa ou regra especial antes de começar.` },

                { id: 'coop', titulo: '👥 Coop (Cooperativo)',
                  html: `No <b>Coop</b>, dois jogadores enfrentam o mesmo boss em turnos alternados. Quem cria a sala joga o primeiro turno e a sala fica aberta para um amigo entrar; o convidado não paga a entrada de novo.
                        <br><br>
                        Depois do seu turno, aguarde o turno do parceiro e o turno do boss. Herói caído fica no tabuleiro e é pulado até poder voltar. Combine quem vai curar, quem vai segurar o Solo Sagrado e quem vai guardar o Poder Ancestral para a janela certa.` }
            ]
        }
    };

    const HELP_DATA_EN = {
        basico: {
            label: '📖 Basics',
            icon: '📖',
            topics: [
                { id: 'o_que_e', titulo: 'What is Clash of Legends?',
                  html: `It is a turn-based strategy game where you control heroes from Indigenous mythologies on a journey to restore the balance of nature. Each hero has a role (Warrior, Mage or Archer), an element (Fire, Water, Earth or Air) and unique abilities.
                        <br><br>
                        Your main mission is to defeat <b>Anhangá</b>, the Lord of the Abyss, who corrupted the guardian entities of the acts — from Saci to the final confrontation.` },

                { id: 'modos', titulo: 'Game modes',
                  html: `<b>🗺️ Story Mode:</b> The main journey. 13 acts, 64 stages and the boss of each act. The source of gold, XP and materials. Unlocks heroes, weapons and amulets.
                        <br><br>
                        <b>🌑 Weekly Event (Seven Seals):</b> 7 unique bosses, 1 for each day of the week. Final boss (Nightmare) 1× a month. Drops exclusive weapons and fragments.
                        <br><br>
                        <b>🌎 Seven Nations:</b> 7 ancestral pantheons (1 for each day of the week). 21 gods in total. A system of 3 progressive stages. Drops exclusive Nations equipment.
                        <br><br>
                        <b>⛺ Expeditions:</b> Send heroes to farm materials in the background while you play on other screens.` },

                { id: 'moedas', titulo: 'Currencies and Resources',
                  html: `<b>💰 Gold:</b> The main currency. Earned in stages, by selling materials at the Trade, and as expedition rewards. Used to forge weapons, level up and pay event entry fees.
                        <br><br>
                        <b>⭐ XP:</b> Experience. Earned from the same sources. Used to raise heroes' levels (1→10) and in the Ascension from level 10→11.
                        <br><br>
                        <b>🌑 Dark Essence:</b> Currency of the <b>Weekly Event</b>. Drops from the Seals bosses and from the Nightmare. Used in the Shadow Shop and to upgrade Seals equipment.
                        <br><br>
                        <b>🌎 Ancestral Essence:</b> Currency of the <b>Seven Nations</b>. Drops from the gods and from the Nations Nightmare. Used in the Nations Shop and to upgrade Nations equipment.
                        <br><br>
                        <b>⭐ Stars:</b> Earned per stage (3 max). Not a currency — it is permanent progress. Unlocks heroes and expedition slots.
                        <br><br>
                        <b>🌎 Fragments:</b> 7 Seals + 7 Nations = 14 fragments. Each set unlocks a hero (Rudá and Abya).` },

                { id: 'progressao', titulo: 'How to progress in the game',
                  html: `Suggested progression:
                        <br><br>
                        <b>1.</b> Complete Act 1 on Normal (stages 1-1 to 1-BOSS)
                        <br>
                        <b>2.</b> Use your gold to forge your first weapon (Whirlwind Tacape, ~80 gold)
                        <br>
                        <b>3.</b> Raise your hero to level 2-3 in the Ritual
                        <br>
                        <b>4.</b> Complete 5-10 stages to earn 20-30 stars → unlocks Kanarott and Juruá
                        <br>
                        <b>5.</b> Gather materials to forge Act 2 weapons (from chapter 2 on)
                        <br>
                        <b>6.</b> Start Expeditions as soon as you have enough material to send heroes
                        <br>
                        <b>7.</b> Master enemies (Info 3) to double drops
                        <br>
                        <b>8.</b> Face the weekly events once you have gold and heroes at level 5+` }
            ]
        },

        combate: {
            label: '⚔️ Combat',
            icon: '⚔️',
            topics: [
                { id: 'movimento', titulo: 'Movement and range',
                  html: `Your hero moves <b>orthogonally</b> (up/down/left/right) and you click tiles to trace a path. The number of tiles in the path determines the attack.
                        <br><br>
                        <b>Warrior:</b> Must get <b>adjacent</b> to the enemy to attack. No range.
                        <br>
                        <b>Mage:</b> Range of <b>3 to 4 tiles</b>. Must cross at least 3-4 tiles in the path to attack.
                        <br>
                        <b>Archer:</b> Range of <b>3 tiles</b>. Must cross at least 3 tiles in the path.
                        <br><br>
                        The <b>preview bar</b> above the board shows the estimated damage as you trace the path.` },

                { id: 'formas', titulo: 'Shapes',
                  html: `By tracing exactly <b>4 tiles</b>, the game detects a geometric shape that grants a bonus:
                        <br><br>
                        <b>🟦 LINE</b> (4 in a straight line): +2 ATK and heals 1 HP
                        <br>
                        <b>🟪 L</b> (L shape): heals 2 HP
                        <br>
                        <b>🟨 ZIGZAG</b> (zigzag): +3 ATK
                        <br>
                        <b>🟪 SQUARE</b> (2×2): recharges Sacred Ground (skill)
                        <br><br>
                        Shapes <b>stack with your base ATK</b> — you don't have to sacrifice damage to heal or recharge, you get both.` },

                { id: 'bravely', titulo: '⚡ Ancestral Power',
                  html: `If you cross <b>9+ tiles</b> in your path (or the configured number), the hero unleashes their <b>Ancestral Power</b>:
                        <br><br>
                        • An epic animation is shown
                        <br>
                        • Damage is multiplied and the area of effect expands (varies by hero)
                        <br>
                        • Every affected tile is <b>converted</b> to the hero's element
                        <br><br>
                        <b>Tip:</b> in Settings you can enable "Skip Ancestral Power animations" to speed up combat.
                        <br><br>
                        Each hero has a unique Ancestral Power — some push, others heal, others deal area damage. Check the mini-grid in the hero's "?" panel.` },

                { id: 'solo_sagrado', titulo: 'Sacred Ground',
                  html: `Each hero has a <b>Sacred Ground</b> ability that can be used <b>once per stage</b>.
                        <br><br>
                        <b>How it works:</b>
                        <br>
                        1. Click the ✨ SACRED GROUND button
                        <br>
                        2. Click a tile on the board
                        <br>
                        3. An elemental pulse cleanses the area around it
                        <br><br>
                        <b>Main uses:</b>
                        <br>
                        • <b>Purify corruption</b> (black tiles with ⛧ — left by corrupted enemies)
                        <br>
                        • Convert tiles to your element (damage bonus afterwards)
                        <br><br>
                        <b>How to recharge:</b> form a SQUARE in your path.` },

                { id: 'corrupcao', titulo: 'Board Corruption',
                  html: `When a <b>boss</b> drops to <b>50% HP</b>, it becomes enraged and <b>corrupts 12 tiles</b> at random on the board.
                        <br><br>
                        Corrupted tiles:
                        <br>
                        • Turn <b>black with ⛧</b>
                        <br>
                        • Cannot be crossed
                        <br>
                        • Can be cleansed for free with a click (purification is mandatory and pauses the turn)
                        <br>
                        • <b>Sacred Ground</b> also cleanses a tile, but save it for another moment
                        <br><br>
                        <b>No way out?</b> If the hero is surrounded (no north, south, east or west), a <b>red circle pulses around the boss</b>. Click it to <b>push the boss 1 tile</b> in the opposite direction and open a path.
                        <br><br>
                        <b>Tip:</b> if you are cornered, the free purification only frees the corrupted tiles beside you — the ones that actually open the way out.` },

                { id: 'elementos', titulo: 'Elements and weakness',
                  html: `Every enemy, hero and weapon has one of the 4 elements. The weakness cycle is:
                        <br><br>
                        <b>🔥 FIRE</b> beats ⛰️ EARTH
                        <br>
                        <b>⛰️ EARTH</b> beats 🌪️ AIR
                        <br>
                        <b>🌪️ AIR</b> beats 💧 WATER
                        <br>
                        <b>💧 WATER</b> beats 🔥 FIRE
                        <br><br>
                        <b>In combat:</b>
                        <br>
                        • <b>+30% final damage</b> if the enemy is weak against your element
                        <br>
                        • <b>-30% final damage</b> if the enemy is strong against you (it works both ways: it also hits you for +30%)
                        <br>
                        • Starting your path on a tile of <b>your element</b> gives <b>+1 ATK</b> that turn
                        <br>
                        • A <b>weapon</b> grants its elemental bonus when the first tile matches the weapon's element; there is no counter-element -1
                        <br><br>
                        A hero of <b>your element</b> gains <b>+1 ATK</b>. Anhangá is darkness: no advantage and no disadvantage. Bonuses <b>stack</b> with shapes and Ancestral Power.` },

                { id: 'passivas', titulo: 'Hero passives',
                  html: `Some heroes have a <b>permanent passive</b> that works whenever they are alive (no need to activate it):
                        <br><br>
                        <b>Mãe da Mata:</b> +1 to every heal she applies
                        <br>
                        <b>Mãe-do-Ouro:</b> if her Ancestral Power path has fewer than 4 tiles, it becomes a 3×3 blast on the boss
                        <br>
                        <b>Matinta Pereira:</b> while alive and adjacent to the boss, the boss deals -1 damage
                        <br>
                        <b>Tupinambá:</b> reduces all damage taken by 1
                        <br>
                        <b>Negrinho do Pastoreio:</b> 50% chance to revive with 1 HP (1× per battle)
                        <br>
                        <b>Curupira:</b> 150% damage to adjacent enemies
                        <br>
                        <b>Kianumanka-Manã:</b> 150% damage if the enemy is on a FIRE tile
                        <br>
                        <b>Rudá:</b> recovers 1 HP when ending his turn on an AIR tile
                        <br>
                        <b>Abya:</b> survives with 1 HP (30% chance, 1× per battle)` },

                { id: 'lideranca', titulo: 'Leadership',
                  html: `You choose <b>1 leader</b> in the OCA. The leader grants a <b>global passive buff</b> that always works (they don't need to be on the team):
                        <br><br>
                        <b>Examples:</b>
                        <br>
                        • <b>Tupã:</b> +1 max HP to everyone
                        <br>
                        • <b>Eru:</b> +1 ATK to everyone
                        <br>
                        • <b>Pajé Anhanguera:</b> +2 ATK to mages
                        <br>
                        • <b>Matinta Pereira:</b> +2 ATK to archers
                        <br>
                        • <b>Abya:</b> +5 HP and +5 ATK for Earth heroes
                        <br>
                        • <b>Sume:</b> +8% XP in every battle
                        <br>
                        • <b>Mãe-do-Ouro:</b> +10% gold in every battle
                        <br><br>
                        <b>Does not affect PvP or Coop.</b> The leader's bust is highlighted in the OCA.` }
            ]
        },

        itens: {
            label: '🎒 Items',
            icon: '🎒',
            topics: [
                { id: 'armas', titulo: 'Weapons',
                  html: `Each hero uses <b>1 type</b> of weapon according to their role:
                        <br><br>
                        <b>🪓 Tacape</b> (Warriors)
                        <br>
                        <b>🏹 Arrow</b> (Archers)
                        <br>
                        <b>🪄 Staff</b> (Mages)
                        <br><br>
                        Each weapon has:
                        <br>
                        • <b>Bonus ATK</b> (adds directly to damage)
                        <br>
                        • <b>Element</b> (starting on a tile of the weapon’s element adds its elemental bonus as ATK)
                        <br>
                        • <b>Tier</b> (Simple / Improved / Ancestral)
                        <br><br>
                        Weapons drop from bosses or are forged at the Treasury. A hero can equip only 1 weapon at a time, and it must be of a compatible type.` },

                { id: 'amuletos', titulo: 'Amulets',
                  html: `Amulets can be <b>equipped by any hero</b> (no class restriction). Each one grants a unique effect:
                        <br><br>
                        • <b>+X ATK</b> (extra damage)
                        <br>
                        • <b>+X HP</b> (extra health)
                        <br>
                        • <b>Fixed element</b> (overrides the hero's element)
                        <br>
                        • <b>Healing per turn</b> (regenerates X HP each turn)
                        <br>
                        • <b>Special effects</b> (e.g. Heart of the Void — survives with 1 HP)
                        <br><br>
                        Each hero can equip 1 amulet at a time. All amulets drop from bosses or are forged at the Treasury.` },

                { id: 'tiers', titulo: 'Equipment tiers',
                  html: `All equipment (weapons and amulets) has 3 possible tiers:
                        <br><br>
                        <b>⚪ Simple</b> — tier 0 (standard)
                        <br>
                        <b>🟣 Improved</b> — +1 ATK / +1 HP / +1 to all bonuses
                        <br>
                        <b>🟪 Ancestral</b> — +2 ATK / +2 HP / +2 to all bonuses
                        <br><br>
                        <b>How to get them:</b>
                        <br>
                        • <b>When forging:</b> 90% Simple, 9% Improved, 1% Ancestral
                        <br>
                        • <b>When dropped:</b> drops are always Simple (RNG only applies to crafting)
                        <br>
                        • <b>When upgrading:</b> 100% guaranteed, but costs a lot of materials
                        <br><br>
                        <b>Visuals:</b> each tier has a different aura (silver / lilac / pulsing purple).` },

                { id: 'upgrade', titulo: 'Equipment upgrade',
                  html: `At the Treasury → Inventory, click <b>⬆️ UPGRADE</b> on an unequipped item:
                        <br><br>
                        <b>Simple → Improved:</b>
                        <br>
                        • Costs <b>10× the recipe</b> + <b>10× the gold</b>
                        <br>
                        • For event/nation items: <b>1000 Essences</b> (in the event's currency)
                        <br><br>
                        <b>Improved → Ancestral:</b>
                        <br>
                        • Costs <b>100× the recipe</b> + <b>100× the gold</b>
                        <br>
                        • For event/nation items: <b>10000 Essences</b> (in the event's currency)
                        <br><br>
                        <b>⚠️ Rule:</b> the item must be <b>unequipped</b> to upgrade it. Unequip it in the OCA first.
                        <br><br>
                        <b>Tip:</b> combine this with <b>Knowledge Info 3</b> (double drops) to speed up farming.` },

                { id: 'desmanchar', titulo: 'Dismantling equipment',
                  html: `You can <b>dismantle</b> any unequipped item to recover <b>50% of the materials</b> from your whole investment (including upgrades).
                        <br><br>
                        <b>Where:</b>
                        <br>
                        • Treasury → Inventory → 🔥 button
                        <br>
                        • In the hero panel (if equipped)
                        <br><br>
                        <b>Example:</b> if you upgraded a weapon to Ancestral (investing 111× the base recipe), dismantling returns ~55× the recipe.
                        <br><br>
                        <b>⚠️ Warning:</b> invested gold is <b>not refunded</b>. Only the materials.` },

                { id: 'materiais', titulo: 'Materials',
                  html: `Materials are used to <b>forge</b> and <b>upgrade</b> equipment. They come in 3 categories:
                        <br><br>
                        <b>⚪ Common:</b> 70-80% drop chance. E.g. Thorn, Alligator Hide. Sell price: 2 gold.
                        <br>
                        <b>🔵 Rare:</b> 10-40% drop chance. E.g. Rare Thorn, Legendary Claw. Sell price: 8 gold.
                        <br>
                        <b>🟣 Boss:</b> 100% drop from bosses. E.g. Saci's Cap, Mapinguari Fur. Sell price: 30 gold.
                        <br><br>
                        <b>How to get them:</b> purify enemies in the stages. Each enemy has its own drop table (see it in the Bestiary with Info 3).
                        <br><br>
                        <b>Where to sell:</b> Trade (formerly the Healer) in the Village.` },

                { id: 'itens_especiais', titulo: 'Special items',
                  html: `<b>🌑 Abyss Core:</b> drops in 13-4 on Hard or Nightmare. Used in the level 10→11 Ascension at the Ritual. Also available in the Shadow Shop (1500 Essences).
                        <br><br>
                        <b>🖤 Heart of the Void:</b> legendary amulet from the Shadow Shop (10000 Essences) OR a Nightmare drop. Survive with 1 HP (1× per battle, solo/story only). Durability: 100% → 90% → 80% ... with each use. Breaks at 0%.
                        <br><br>
                        <b>🌪️ Wind Seed:</b> consumable from the Shadow Shop (50 Essences). Rearranges the whole board without affecting corrupted tiles. Maximum 1 at a time.
                        <br><br>
                        <b>🌎 Fragments:</b> 7 from the Seals + 7 from the Nations. Each complete set unlocks a hero (Rudá / Abya).` }
            ]
        },

        herois: {
            label: '🦸 Heroes',
            icon: '🦸',
            topics: [
                { id: 'classes', titulo: 'Hero classes',
                  html: `<b>⚔️ Warrior:</b> High HP, melee attack (adjacent). Good as a tank.
                        <br>
                        <b>🔮 Mage:</b> Low HP, ranged attack (3-4 tiles). Good for area control.
                        <br>
                        <b>🏹 Archer:</b> Medium HP, ranged attack (3 tiles). Good for consistent damage.` },

                { id: 'desbloqueio', titulo: 'How to unlock heroes',
                  html: `There are 4 ways to unlock heroes:
                        <br><br>
                        <b>1. Base (always available):</b> Tupã, Sumé, Caipora
                        <br><br>
                        <b>2. By stars:</b> complete stages to gather stars. Kanarott (20⭐), Juruá (30⭐), Eru (60⭐), Teperesik (70⭐), Anduré (85⭐), Pajé Anhanguera (100⭐), Mãe da Mata (120⭐), Bicho Folharal (130⭐), Araci (140⭐), Tapyra-Yawara (170⭐)
                        <br><br>
                        <b>3. By clearing a difficulty:</b> Curupira (clear Normal), Kianumanka-Manã (clear Hard), Anhanga-Mirim (clear Nightmare)
                        <br><br>
                        <b>4. By fragments:</b> Rudá (7 Seals Fragments), Abya (7 Nations Fragments)
                        <br><br>
                        <b>Total: 26 playable heroes.</b>` },

                { id: 'niveis', titulo: 'Levels 1-10',
                  html: `Each hero has an individual level (1 to 10). Leveling up requires XP and gold, and is done at the <b>Ascension Ritual</b> in the Village.
                        <br><br>
                        <b>Bonus per level:</b>
                        <br>
                        • Level 2: +1 HP
                        • Level 4: +1 ATK
                        • Level 6: +1 ATK from Shapes
                        • Level 8: +1 ATK to Ancestral Power
                        • Level 10: +2 HP
                        <br><br>
                        Levels <b>3, 5, 7, 9</b> are "steps" (no direct bonus) but <b>cannot be skipped</b> — you need them to reach levels 4, 6, 8, 10.
                        <br><br>
                        <b>Maximum level: 11</b> (see the next topic).` },

                { id: 'nivel11', titulo: 'Level 11 — Random Stat',
                  html: `Reaching level 11 is a special <b>Ascension</b> system:
                        <br><br>
                        <b>Requirements:</b>
                        <br>
                        • Level 10
                        <br>
                        • 3000 XP + 1800 gold
                        <br>
                        • <b>1 Abyss Core</b>
                        <br><br>
                        <b>Reward:</b> a unique, permanent random stat. It can be:
                        <br>
                        • <b>Common (60%):</b> +1 ATK, +2 HP, +1 Shapes, -1 Range, +1 Element
                        <br>
                        • <b>Uncommon (30%):</b> +2 ATK, +4 HP, +2 Shapes
                        <br>
                        • <b>Rare (9%):</b> +3 ATK, +6 HP, +3 Shapes, -1 Ancestral Power, +1 Healing/turn
                        <br>
                        • <b>Jackpot (1%):</b> 2 random Uncommon stats
                        <br><br>
                        <b>Reroll:</b> if you don't like it, spend another Core to roll again. The previous stat is <b>replaced</b>.
                        <br><br>
                        <b>Special aura:</b> level 11 heroes have rotating electric arcs on the board.` }
            ]
        },

        historia: {
            label: '🗺️ Story',
            icon: '🗺️',
            topics: [
                { id: 'estrutura', titulo: 'Story Mode structure',
                  html: `There are <b>13 acts</b>, each with <b>5 stages</b> = <b>65 stages per difficulty</b>:
                        <br><br>
                        • 4 normal stages (common enemies)
                        • 1 boss stage (the act's main boss)
                        <br><br>
                        Each stage can have <b>1 to 5 enemies in sequence</b>. You face them all, but damage persists between them (no healing between each one).
                        <br><br>
                        Completing the <b>boss stage</b> automatically unlocks the next act.` },

                { id: 'dificuldades', titulo: 'Difficulties',
                  html: `There are 3 independent difficulties:
                        <br><br>
                        <b>⚔️ Normal:</b> base values. Unlocked from the start.
                        <br><br>
                        <b>🔥 Hard:</b> HP ×1.5, ATK ×1.3, rewards ×1.5, +1 bonus star. Unlocks when you clear Normal.
                        <br><br>
                        <b>💀 Nightmare:</b> HP ×2.2, ATK ×1.6, rewards ×2.5, +2 bonus stars. Unlocks when you clear Hard.
                        <br><br>
                        <b>⚠️ Warning:</b> each difficulty has <b>independent progress</b> — completing Act 1 on Normal does <b>not</b> unlock Act 2 on Hard. You must replay everything on each difficulty.
                        <br><br>
                        <b>Boss skills:</b> fixed area damage and healing values rise by 10 per difficulty (e.g. 30 on Normal, 40 on Hard, 50 on Nightmare).<br><br>
                        <b>Summons:</b> Kurupí's summon (and any boss borrowing his skill) is a tile trap, up to 4 at once: stepping on its tile deals 30/40/50 damage by difficulty, it disappears and frees a slot. Pombero's Caburé owl is capped at 2, deals 30/40/50 and disappears after attacking.
                        <br><br>
                        <b>Switching difficulty:</b> button at the top of the Acts screen or the stages screen.` },

                { id: 'estrelas', titulo: 'Star system',
                  html: `Each stage awards up to <b>3 stars</b>. The rating is calculated based on:
                        <br>
                        • <b>Combat score:</b> total damage dealt, turns used, shapes made, ultimates used
                        <br>
                        • <b>Difficulty bonus:</b> Hard +1 star, Nightmare +2 stars
                        <br><br>
                        <b>How they work:</b>
                        <br>
                        • <b>Permanent progress:</b> the record stars for each stage are saved
                        <br>
                        • <b>Not a currency:</b> they cannot be "spent"
                        <br>
                        • <b>Add up for unlocks:</b> heroes by stars + expedition slots
                        <br><br>
                        <b>Maximum total:</b> 64 stages × 3 stars × 3 difficulties = <b>576 stars</b>.` },

                { id: 'replay', titulo: 'Replaying stages',
                  html: `You can <b>replay any completed stage</b> to:
                        <br>
                        • Earn <b>materials</b> from drops again
                        <br>
                        • Farm <b>XP and gold</b> (half if it is a replay)
                        <br>
                        • Try different heroes and builds
                        <br>
                        • Practice Ancestral Power
                        <br><br>
                        <b>⚠️ Replays do not award new stars.</b> Your record rating is kept — if you earned 2 stars, you need a higher score than before to reach 3.` }
            ]
        },

        eventos: {
            label: '🌎 Events',
            icon: '🌎',
            topics: [
                { id: 'sete_selados', titulo: 'Weekly Event — Seven Seals',
                  html: `<b>7 unique bosses</b>, one for each day of the week:
                        <br>
                        • <b>Monday:</b> Teju Jagua (7-Headed Lizard)
                        <br>
                        • <b>Tuesday:</b> Mbói Tu'ĩ (Parrot Serpent)
                        <br>
                        • <b>Wednesday:</b> Moñái (Winged Serpent)
                        <br>
                        • <b>Thursday:</b> Jasy Jaterê (Sun Goblin)
                        <br>
                        • <b>Friday:</b> Kurupí (Guardian of the Forest)
                        <br>
                        • <b>Saturday:</b> Ao Ao (Cannibal Sheep)
                        <br>
                        • <b>Sunday:</b> Luison (Lord of Death)
                        <br><br>
                        Each boss has <b>5 cumulative stages</b> (Stage 1 = 1 animal, Stage 2 = 2 animals, ... Stage 5 = 4 animals + boss).
                        <br><br>
                        <b>Progress:</b> resets <b>every Monday</b>. You have the whole week to complete the boss of the day.
                        <br><br>
                        <b>Drops (Stage 5 / Boss):</b>
                        <br>
                        • Exclusive weapons (5-20% depending on difficulty)
                        <br>
                        • Fragments (5-20%)
                        <br>
                        • Dark Essences (always) + Gold + XP` },

                { id: 'pesadelo_selados', titulo: 'Nightmare — Seven Seals',
                  html: `<b>1× a month</b>, on a random day (determined by the date).
                        <br><br>
                        It is the <b>fusion of the 7 bosses</b> — you face them all in sequence, in a single battle. Total HP, absurd ATK.
                        <br><br>
                        <b>Rewards:</b>
                        <br>
                        • 50-80 Dark Essences
                        <br>
                        • 35% chance of a weapon (from any nation)
                        <br>
                        • 20% chance of a fragment
                        <br>
                        • 25% chance of an amulet
                        <br>
                        • <b>Heart of the Void</b> (same chance as a fragment)
                        <br><br>
                        <b>⚠️ Does not drop the Abyss Core.</b>` },

                { id: 'sete_nacoes', titulo: 'Seven Nations',
                  html: `<b>7 nations</b>, one per day:
                        <br>
                        • <b>Monday:</b> Taínos (Yúcahu, Atabey, Juracán)
                        <br>
                        • <b>Tuesday:</b> Astecas (Quetzalcóatl, Tezcatlipoca, Huitzilopochtli)
                        <br>
                        • <b>Wednesday:</b> Maias (Kukulkán, Chaac, Ixchel)
                        <br>
                        • <b>Thursday:</b> Incas (Illapa, Mama Quilla, Supay)
                        <br>
                        • <b>Friday:</b> Mapuches (Antü, Pillán, Wekufe)
                        <br>
                        • <b>Saturday:</b> Chibchas (Bochica, Bachué, Chibchacum)
                        <br>
                        • <b>Sunday:</b> Navajos (Ma'ii, Na'ashjé'íí, Hashch'é'íí)
                        <br><br>
                        Each nation has <b>3 gods</b> across <b>3 cumulative stages</b>:
                        <br>
                        • Stage 1: god 1 only
                        <br>
                        • Stage 2: god 1 + god 2
                        <br>
                        • Stage 3: god 1 + god 2 + god 3
                        <br><br>
                        <b>Entry cost:</b>
                        <br>
                        • Normal: 500 gold
                        <br>
                        • Hard: 1000 gold
                        <br>
                        • Nightmare: 1500 gold
                        <br><br>
                        <b>Rarity restriction by day:</b>
                        <br>
                        • Monday: up to 1⭐
                        <br>
                        • Tuesday: up to 2⭐
                        <br>
                        • Wednesday: up to 3⭐
                        <br>
                        • Thursday: up to 4⭐
                        <br>
                        • Friday: up to 5⭐
                        <br>
                        • Sat/Sun: no restriction
                        <br><br>
                        <b>Drops (Stage 3):</b>
                        <br>
                        • Ancestral Essences (always, scaled by stage)
                        <br>
                        • 5-20% weapon
                        <br>
                        • 5-20% fragment
                        <br>
                        • 5-20% amulet` },

                { id: 'pesadelo_nacoes', titulo: 'Nightmare — Seven Nations',
                  html: `<b>1× a month</b>, on a random day. You face <b>7 final gods</b> in sequence:
                        <br>
                        Juracán · Huitzilopochtli · Ixchel · Supay · Pillán · Chibchacum · Hashch'é'íí
                        <br><br>
                        <b>Cost:</b> 1000 / 2000 / 3000 gold (Normal / Hard / Nightmare)
                        <br><br>
                        <b>Rewards:</b>
                        <br>
                        • 50-80 Ancestral Essences
                        <br>
                        • 35% chance of a weapon (any nation)
                        <br>
                        • 20% chance of a fragment
                        <br>
                        • 25% chance of an amulet` },

                { id: 'chaves', titulo: 'Keys (Seven Seals)',
                  html: `The key system is used ONLY in the <b>Seven Seals Event</b>:
                        <br>
                        • You receive <b>10 keys per week</b> (resets on Monday)
                        <br>
                        • Maximum stored: <b>30 keys</b>
                        <br>
                        • Each boss stage costs <b>1 key</b>
                        <br>
                        • Animal stages <b>do not spend keys</b>
                        <br><br>
                        <b>How to get more:</b>
                        <br>
                        • Wait for next Monday (reset)
                        <br>
                        • Buy them in the Shadow Shop (100 Dark Essences each)
                        <br><br>
                        <b>⚠️ The Nations do NOT use keys.</b> There, the cost is gold.` }
            ]
        },

        progressao: {
            label: '🏆 Progression',
            icon: '🏆',
            topics: [
                { id: 'expedicoes', titulo: 'Expeditions',
                  html: `Send heroes to <b>farm materials in the background</b>.
                        <br><br>
                        <b>Slots:</b>
                        <br>
                        • 3 starting slots
                        <br>
                        • +1 slot for every 100 total stars
                        <br>
                        • Maximum: 5 slots
                        <br><br>
                        <b>How it works:</b>
                        <br>
                        1. Click ⛺ on the hero card (in the OCA)
                        <br>
                        2. Choose the stage (must be completed)
                        <br>
                        3. Choose the difficulty
                        <br>
                        4. Pay the gold cost
                        <br>
                        5. Wait for the timer
                        <br>
                        6. Come back to collect
                        <br><br>
                        <b>Duration:</b>
                        <br>
                        • Normal: 30 min
                        <br>
                        • Hard: 1h
                        <br>
                        • Nightmare: 2h
                        <br><br>
                        <b>Success chance:</b> calculated from the hero's power vs. the stage difficulty. Min. 15% (30% on boss 13-4).
                        <br><br>
                        <b>Reward (success):</b> 50% of the stage XP/gold + normal drops
                        <br>
                        <b>Reward (failure):</b> 15% of the XP (consolation)` },

                { id: 'conhecimento', titulo: 'Enemy Knowledge',
                  html: `Each enemy has 3 knowledge levels:
                        <br><br>
                        <b>📖 Info 1 (100%):</b> unlocks when you purify the enemy for the 1st time. Shows name, HP, ATK, element and lore.
                        <br><br>
                        <b>📖 Info 2 (15% per victory):</b> shows the enemy's skills + an 8×8 mini-grid with the tile pattern of each attack.
                        <br><br>
                        <b>🧠 Info 3 (5% per victory) — MASTERED:</b> shows the drops and drop chances.
                        <br><br>
                        <b>Mastery bonus:</b>
                        <br>
                        • Dropped materials ×2 (chance stays the same)
                        <br>
                        • Ancestral/Dark Essences ×2
                        <br>
                        • +10% XP and gold (if the stage BOSS is mastered)
                        <br><br>
                        <b>⚠️ Info 2 only rolls if you already have Info 1. Info 3 only rolls if you already have Info 2.</b>` },

                { id: 'bestiario', titulo: 'Bestiary',
                  html: `The <b>Bestiary</b> is an encyclopedia of every enemy you have already purified.
                        <br><br>
                        <b>Access:</b> Village → 📖 Bestiary card
                        <br><br>
                        <b>What it shows:</b>
                        <br>
                        • Silhouette until the 1st purification (Lv 0)
                        <br>
                        • Name, HP, ATK, element, lore (Lv 1)
                        <br>
                        • Skills + mini-grid (Lv 2)
                        <br>
                        • Drops + chances (Lv 3)
                        <br><br>
                        <b>Filters:</b>
                        <br>
                        • By Act (1 to 13)
                        <br>
                        • By type (animal, mini-boss, boss, specter, final boss)
                        <br><br>
                        <b>Visual bonus:</b> when an enemy is mastered, it gains a golden <b>🧠 MASTERED</b> badge.` },

                { id: 'missoes_diarias', titulo: '📆 Daily missions and calendar',
                  html: `Every day there is <b>one daily mission</b> with a single objective achievable from the start: purify enemies or a boss, complete stages, collect materials, make 4-tile shapes, use Ancestral Power or Sacred Ground, among others. The mission is the same for everyone that day and changes the next day.
                        <br><br>
                        When you complete it, <b>click the mission card itself</b> to claim the reward. Completed missions from previous days can also be claimed by clicking the corresponding day on the calendar. The calendar button shows how many rewards are waiting.
                        <br><br>
                        Completing the days of the month grants calendar rewards and can unlock the period's <b>themed aura</b> through the normal event flow.` },

                { id: 'conquistas', titulo: '🏆 Achievements and titles',
                  html: `There are <b>77 achievements</b> in 9 categories: Journey, Heroes, Collection, Combat, Seven Seals, Seven Nations, Social, Regional Raids and Secret.
                        <br><br>
                        An unlocked achievement does not credit itself: when it is pending, click <b>🎁 CLAIM</b> on its own card. After claiming, the card shows <b>✅ CLAIMED</b>.
                        <br><br>
                        Some legendary achievements unlock <b>cosmetic titles</b> for your profile.` },

                { id: 'raids', titulo: '🐉 Raids and themed raids',
                  html: `<b>Raids</b> are confrontations against special bosses, with their own rewards, raid weapons and amulets. There are solo raids, cooperative raids and <b>themed raids</b> tied to dates and celebrations.
                        <br><br>
                        Before entering, check the boss's element, the room restriction and the entry cost. Whoever creates the cooperative room pays the entry fee; guests do not pay again.` },

                { id: 'auras_encantos', titulo: '✨ Auras, charms, divine heroes and themes',
                  html: `<b>Themed auras</b> change your look and can accompany calendar events. <b>Themed charms</b> are effects/collectibles tied to special periods. <b>Divine heroes</b> are advanced forms of progression, with their own requirements on their screen.
                        <br><br>
                        Seasonal <b>themes</b> change the presentation, aura and rewards of the period. If a theme is active, the calendar and the Village show the period and what can be obtained during it.` },

                { id: 'ritual', titulo: 'Ascension Ritual',
                  html: `The <b>Ascension Ritual</b> is where you raise your heroes' levels.
                        <br><br>
                        <b>Access:</b> Village → ⚖️ Ritual card
                        <br><br>
                        <b>What it does:</b>
                        <br>
                        • Levels 2-10: pay XP + gold, gain 1 level
                        <br>
                        • Level 10→11: pay XP + gold + Core, roll a random stat
                        <br>
                        • Level 11 (already ascended): reroll the stat for 1 Core
                        <br><br>
                        <b>Class filter:</b> All / Warriors / Mages / Archers buttons.
                        <br><br>
                        <b>Hero card:</b> shows sprite, current level, accumulated bonuses and next cost.` },

                { id: 'oca', titulo: 'OCA — Hero selection',
                  html: `The <b>OCA</b> is where you manage your heroes.
                        <br><br>
                        <b>Access:</b> Village → 🏠 OCA card
                        <br><br>
                        <b>What it does:</b>
                        <br>
                        • Choose the hero for the next battle (1 per stage)
                        <br>
                        • See all unlocked heroes
                        <br>
                        • See locked heroes (with their unlock requirement)
                        <br>
                        • Choose the global leader
                        <br>
                        • Equip weapons and amulets (⚔️ button)
                        <br>
                        • Open the details panel (? button)
                        <br>
                        • See Expeditions (⛺ button)
                        <br>
                        • Filter by class
                        <br><br>
                        <b>Leader bonus:</b> see the "Leadership" topic under Combat.` }
            ]
        },

        extras: {
            label: '💡 Extras',
            icon: '💡',
            topics: [
                { id: 'consumo', titulo: 'Consumable resources in combat',
                  html: `<b>Board corruption:</b> the first cleansing of each corruption is free (and mandatory). Save Sacred Ground for later.
                        <br><br>
                        <b>Wind Seed:</b> rearranges the board without affecting corrupted tiles. Good for forcing the tiles you need.
                        <br><br>
                        <b>Heart of the Void:</b> survive with 1 HP from fatal damage. Worth equipping on low-HP heroes.
                        <br><br>
                        <b>⚠️ These consumables <u>do not work</u> in PvP or Coop.</b>` },

                { id: 'dicas', titulo: 'Quick tips',
                  html: `• <b>Shapes cost nothing:</b> always try to make a LINE, L, ZIGZAG or SQUARE before attacking
                        <br><br>
                        • <b>Set up Ancestral Power:</b> 9 tiles is the trigger. Align your path with the boss before confirming
                        <br><br>
                        • <b>Use the free purification:</b> corruption grants one free cleansing; save Sacred Ground for emergencies
                        <br><br>
                        • <b>Combine elements:</b> start on a tile of your weapon’s element and hit a boss weak to your element — the ATK bonus stacks and final damage gains +30%
                        <br><br>
                        • <b>Make a shape before Ancestral Power:</b> LINE/ZIGZAG grant +ATK, and Ancestral Power multiplies the total
                        <br><br>
                        • <b>Save gold:</b> the Ritual and upgrades eat a LOT of gold. Prioritize raising heroes to levels 4 and 6 (meaningful bonuses)
                        <br><br>
                        • <b>Master the enemies you replay:</b> Info 3 doubles drops, and you replay every stage to farm
                        <br><br>
                        • <b>Use expeditions:</b> even weak heroes are worth it — the reward is passive
                        <br><br>
                        • <b>Corruption only happens on the boss:</b> don't save Sacred Ground in animal stages` },

                { id: 'idiomas', titulo: 'Symbols you will see',
                  html: `• <b>⭐</b> = Stars (progress)
                        <br>
                        • <b>💰</b> = Gold
                        <br>
                        • <b>⭐ (with counter)</b> = XP
                        <br>
                        • <b>🌑</b> = Dark Essence (Seals)
                        <br>
                        • <b>🌎</b> = Ancestral Essence (Nations)
                        <br>
                        • <b>🧠</b> = Mastered knowledge (Info 3)
                        <br>
                        • <b>📖</b> = Partial knowledge (Info 1-2)
                        <br>
                        • <b>👑</b> = Leader / King / Boss
                        <br>
                        • <b>🧿</b> = Amulet
                        <br>
                        • <b>⚔️</b> = Weapon / Warrior
                        <br>
                        • <b>🏹</b> = Archer / Arrow
                        <br>
                        • <b>🔮</b> = Mage / Staff
                        <br>
                        • <b>✧ Ancestral Power</b> = Ancestral Power ready (9+ tiles)
                        <br>
                        • <b>⛧</b> = Active corruption on the tile
                        <br>
                        • <b>?</b> = Details button` },

                { id: 'salvamento', titulo: '💾 Saving and saves',
                  html: `The game saves automatically after every relevant action (drop, upgrade, purification, purchase).
                        <br><br>
                        <b>Multiple saves:</b> you can have several parallel saves. Each has its own progress, gold, heroes and stars.
                        <br><br>
                        <b>Switching saves:</b> Village → 🔄 SWITCH SAVE button at the top.
                        <br><br>
                        <b>How saving works:</b> the save name determines the element of the base heroes (Tupã, Sumé, Caipora). E.g. "Aline" might grant WATER, "Bruno" might grant FIRE, depending on the name's hash.
                        <br><br>
                        <b>⚠️ Do not clear your browser's localStorage.</b> You will lose everything.` }
            ]
        },

        multiplayer: {
            label: '👥 Multiplayer',
            icon: '👥',
            topics: [
                { id: 'pvp', titulo: '⚔️ PvP (Player vs Player)',
                  html: `In <b>PvP</b>, two players face off in turns on the same board, each controlling their heroes. Create a room or join an open one; when it is your turn, build your path, check the preview and click <b>▶ PLAY TURN</b>.
                        <br><br>
                        Positioning matters even more than against a boss: whoever ends their turn exposed can be punished on the next turn. Ancestral Power works normally. Check on the room screen whether there is a wager, reward or special rule before starting.` },

                { id: 'coop', titulo: '👥 Coop (Cooperative)',
                  html: `In <b>Coop</b>, two players face the same boss in alternating turns. Whoever creates the room plays the first turn and the room stays open for a friend to join; the guest does not pay the entry fee again.
                        <br><br>
                        After your turn, wait for your partner's turn and the boss's turn. A fallen hero stays on the board and is skipped until they can return. Coordinate who will heal, who will hold Sacred Ground and who will save Ancestral Power for the right window.` }
            ]
        }
    };

    // v351: espelho EN; PT intocado. Fallback por categoria/tópico.
    function _idiomaAjuda(){ try{return (window.entidadesIdioma&&window.entidadesIdioma())||'pt';}catch(e){return 'pt';} }
    function _dadosAjuda(){
        if(_idiomaAjuda()!=='en') return HELP_DATA;
        const out={};
        Object.keys(HELP_DATA).forEach(function(catId){
            const pt=HELP_DATA[catId], enCat=HELP_DATA_EN[catId];
            if(!enCat){ out[catId]=pt; return; }
            const enById={}; (enCat.topics||[]).forEach(function(t){enById[t.id]=t;});
            out[catId]={label:enCat.label||pt.label, icon:enCat.icon||pt.icon,
                topics:pt.topics.map(function(t){return enById[t.id]||t;})
                    .concat((enCat.topics||[]).filter(function(t){return !pt.topics.some(function(p){return p.id===t.id;});}))};
        });
        Object.keys(HELP_DATA_EN).forEach(function(catId){ if(!out[catId]) out[catId]=HELP_DATA_EN[catId]; });
        return out;
    }
    function _normBusca(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
    function _escAjuda(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function _chromeAjuda(){
        return _idiomaAjuda()==='en'
          ? {titulo:'👤 PROFILE AND HELP',sub:'Everything you need to know about the game.',busca:'🔍 Search a topic or keyword (e.g. shape, AP, star, essence)',voltar:'← BACK TO THE VILLAGE',sem:'No results for',res:'result(s) for',ouro:'Gold',estrelas:'Stars',essSom:'Dark Essence',essAnc:'Ancestral Essence',herois:'Heroes',progresso:'Overall Progress',fases:'stages',cardNome:'PROFILE AND HELP',cardDesc:'Get all your questions answered'}
          : {titulo:'👤 PERFIL E AJUDA',sub:'Tudo o que você precisa saber sobre o jogo.',busca:'🔍 Buscar tópico ou palavra-chave (ex: forma, PA, estrela, essência)',voltar:'← VOLTAR À ALDEIA',sem:'Nenhum resultado para',res:'resultado(s) para',ouro:'Ouro',estrelas:'Estrelas',essSom:'Essência Sombria',essAnc:'Essência Ancestral',herois:'Heróis',progresso:'Progresso Geral',fases:'fases',cardNome:'PERFIL E AJUDA',cardDesc:'Tire todas as suas dúvidas'};
    }
    window._ajudaCategoriasLabels=function(){ const d=_dadosAjuda(); return Object.keys(d).map(function(id){return {id:id,icon:d[id].icon,label:String(d[id].label||'').replace(/^\S+\s+/,'')};}); };
    window._ajudaChrome=_chromeAjuda;
    window.addEventListener('entidades:idioma',function(){
        const screen=document.getElementById('storyScreen');
        if(screen&&screen.querySelector('.ajuda-tabs')) renderAjudaScreen();
        const sec=screen&&screen.querySelector('.profile-help-section');
        if(sec) sec.remove();
        if(screen&&screen.querySelector('.profile-main-card')&&window._ajudaReinjetarPerfil) setTimeout(window._ajudaReinjetarPerfil,60);
    });

    // ═══════════════════════════════════════════════════════════
    // ESTADO DA UI
    // ═══════════════════════════════════════════════════════════
    let _categoriaAtiva = 'basico';
    let _buscaTexto = '';

    // ═══════════════════════════════════════════════════════════
    // PERFIL DO JOGADOR
    // ═══════════════════════════════════════════════════════════
    function getPerfilStats() {
        if (typeof STORY_PROGRESS === 'undefined') return null;

        const saveName = (typeof STORY_CURRENT_SAVE_NAME === 'string')
            ? STORY_CURRENT_SAVE_NAME : '—';
        const gold = STORY_PROGRESS.gold || 0;
        const xp = STORY_PROGRESS.totalXP || 0;
        const stars = (typeof getTotalStars === 'function') ? getTotalStars() : 0;
        const maxStars = (typeof getMaxTotalStars === 'function') ? getMaxTotalStars() : 0;

        let totalFases = 0, fasesConcluidas = 0;
        if (typeof STORY_CHAPTERS !== 'undefined') {
            Object.values(STORY_CHAPTERS).forEach(ch => {
                totalFases += ch.phases.length;
                fasesConcluidas += ch.phases.filter(p =>
                    typeof isPhaseCompleted === 'function' && isPhaseCompleted(p.id)
                ).length;
            });
        }

        const heroisDesbloqueados = (STORY_PROGRESS.unlockedHeroesStory || ['Tupa']).length;
        const heroisTotal = (typeof STORY_HERO_CLASSES !== 'undefined')
            ? Object.keys(STORY_HERO_CLASSES).length : 0;

        const element = (typeof getSaveElement === 'function') ? getSaveElement() : '—';

        const essSom = STORY_PROGRESS.inventory?.essencia_sombria || 0;
        const essAnc = STORY_PROGRESS.inventory?.essencia_ancestral || 0;

        return {
            saveName, gold, xp, stars, maxStars,
            fasesConcluidas, totalFases,
            heroisDesbloqueados, heroisTotal,
            element, essSom, essAnc,
        };
    }

    function _renderPerfilTopo() {
        const p = getPerfilStats();
        if (!p) return '';

        const elClass = p.element.toLowerCase();
        const elLabel = ((_idiomaAjuda()==='en'?{FOGO:'🔥 Fire',AGUA:'💧 Water',TERRA:'⛰️ Earth',AR:'🌪️ Air'}:{ FOGO:'🔥 Fogo', AGUA:'💧 Água', TERRA:'⛰️ Terra', AR:'🌪️ Ar' }))[p.element] || p.element;
        const pct = p.totalFases > 0 ? Math.round((p.fasesConcluidas / p.totalFases) * 100) : 0; const CH=_chromeAjuda();

        return `
            <div class="ajuda-perfil">
                <div class="ajuda-perfil-header">
                    <div class="ajuda-perfil-avatar">👤</div>
                    <div class="ajuda-perfil-info">
                        <div class="ajuda-perfil-nome">${window.escapeHtmlEntidades(p.saveName)}</div>
                        <div class="ajuda-perfil-elemento elem-${p.element}">${elLabel}</div>
                    </div>
                </div>
                <div class="ajuda-perfil-stats">
                    <div class="ajuda-perfil-stat"><span class="label">${CH.ouro}</span><span class="value">💰 ${p.gold}</span></div>
                    <div class="ajuda-perfil-stat"><span class="label">XP</span><span class="value">⭐ ${p.xp}</span></div>
                    <div class="ajuda-perfil-stat"><span class="label">${CH.estrelas}</span><span class="value">⭐ ${p.stars}/${p.maxStars}</span></div>
                    <div class="ajuda-perfil-stat"><span class="label">${CH.essSom}</span><span class="value">🌑 ${p.essSom}</span></div>
                    <div class="ajuda-perfil-stat"><span class="label">${CH.essAnc}</span><span class="value">🌎 ${p.essAnc}</span></div>
                    <div class="ajuda-perfil-stat"><span class="label">${CH.herois}</span><span class="value">🦸 ${p.heroisDesbloqueados}/${p.heroisTotal}</span></div>
                </div>
                <div class="ajuda-perfil-progresso">
                    <div class="ajuda-perfil-progresso-label">${CH.progresso}: ${p.fasesConcluidas}/${p.totalFases} ${CH.fases} (${pct}%)</div>
                    <div class="ajuda-perfil-progresso-bar">
                        <div class="ajuda-perfil-progresso-fill" style="width:${pct}%"></div>
                    </div>
                </div>
            </div>
        `;
    }

    // ═══════════════════════════════════════════════════════════
    // RENDER DO TÓPICO
    // ═══════════════════════════════════════════════════════════
    function _aplicarSpritesEmoji(root) {
        const catalog = window.A_EMOJIS;
        const renderer = window.getAssetEmojiHTML;
        if (!root || !catalog || typeof renderer !== 'function') return;

        const configured = Object.keys(catalog)
            .filter(emoji => catalog[emoji] && String(catalog[emoji]).trim())
            .sort((a, b) => b.length - a.length);
        if (!configured.length) return;

        const walker = document.createTreeWalker(root, 4);
        const textNodes = [];
        while (walker.nextNode()) textNodes.push(walker.currentNode);

        textNodes.forEach(node => {
            const text = node.nodeValue || '';
            let position = 0;
            let changed = false;
            const fragment = document.createDocumentFragment();

            while (position < text.length) {
                let nextIndex = -1;
                let nextEmoji = '';
                configured.forEach(emoji => {
                    const index = text.indexOf(emoji, position);
                    if (index !== -1 && (nextIndex === -1 || index < nextIndex)) {
                        nextIndex = index;
                        nextEmoji = emoji;
                    }
                });

                if (nextIndex === -1) {
                    fragment.appendChild(document.createTextNode(text.slice(position)));
                    break;
                }

                if (nextIndex > position) {
                    fragment.appendChild(document.createTextNode(text.slice(position, nextIndex)));
                }

                const image = document.createElement('span');
                image.innerHTML = renderer(nextEmoji, 'ajuda-asset-emoji');
                while (image.firstChild) fragment.appendChild(image.firstChild);
                position = nextIndex + nextEmoji.length;
                changed = true;
            }

            if (changed && node.parentNode) node.parentNode.replaceChild(fragment, node);
        });
    }

    function _renderTopico(topico, catId, idx) {
        const id = `ajuda-topico-${catId}-${idx}`;
        return `
            <div class="ajuda-topico" id="${id}">
                <div class="ajuda-topico-header" onclick="window._ajudaToggleTopico('${id}')">
                    <span class="ajuda-topico-titulo">${topico.titulo}</span>
                    <span class="ajuda-topico-icon">▾</span>
                </div>
                <div class="ajuda-topico-conteudo" style="display:none;">
                    ${topico.html}
                </div>
            </div>
        `;
    }

    // ═══════════════════════════════════════════════════════════
    // FILTRO DE BUSCA
    // ═══════════════════════════════════════════════════════════
    function _topicoMatch(topico, query) {
        if (!query) return true;
        const q = _normBusca(query);
        const corpus=[topico];
        // busca nos dois idiomas, sem acento
        Object.values(HELP_DATA).concat(Object.values(HELP_DATA_EN)).forEach(function(cat){
            (cat.topics||[]).forEach(function(t){ if(t.id===topico.id) corpus.push(t); });
        });
        return corpus.some(function(t){
            return _normBusca(t.titulo).includes(q) || _normBusca(String(t.html||'').replace(/<[^>]*>/g,'')).includes(q);
        });
    }

    // ═══════════════════════════════════════════════════════════
    // RENDER PRINCIPAL
    // ═══════════════════════════════════════════════════════════
    function renderAjudaScreen() {
        const screen = document.getElementById('storyScreen');
        if (!screen) return;

        const q = _buscaTexto; const CH=_chromeAjuda();
        const DADOS=_dadosAjuda(); const categorias = Object.keys(DADOS);

        // Tabs de categorias
        const tabsHTML = categorias.map(catId => {
            const cat = DADOS[catId];
            const ativo = catId === _categoriaAtiva;
            return `<button class="ajuda-tab ${ativo ? 'active' : ''}" data-cat="${catId}" onclick="window._ajudaSelCategoria('${catId}')">
                <span class="ajuda-tab-icon">${cat.icon}</span>
                <span class="ajuda-tab-label">${cat.label}</span>
            </button>`;
        }).join('');

        // Conteúdo
        let conteudoHTML = '';
        if (q) {
            // Busca global: mostra tópicos de todas as categorias
            const resultados = [];
            categorias.forEach(catId => {
                const cat = DADOS[catId];
                cat.topics.forEach((t, i) => {
                    if (_topicoMatch(t, q)) {
                        resultados.push({
                            catLabel: cat.label,
                            catIcon: cat.icon,
                            catId,
                            topico: t,
                            idx: i,
                        });
                    }
                });
            });
            if (resultados.length === 0) {
                conteudoHTML = `<div class="ajuda-vazio">🔍 ${CH.sem} "${_escAjuda(q)}"</div>`;
            } else {
                conteudoHTML = `
                    <div class="ajuda-resultados-header">${resultados.length} ${CH.res} "${_escAjuda(q)}"</div>
                    ${resultados.map(r => `
                        <div class="ajuda-resultado-categoria">${r.catIcon} ${r.catLabel}</div>
                        ${_renderTopico(r.topico, r.catId, r.idx)}
                    `).join('')}
                `;
            }
        } else {
            // Categoria única
            const cat = DADOS[_categoriaAtiva];
            if (!cat) return;
            conteudoHTML = cat.topics.map((t, i) => _renderTopico(t, _categoriaAtiva, i)).join('');
        }

        screen.innerHTML = `
            <div class="story-container">
                <div class="story-header">
                    <h1 class="story-title">${CH.titulo}</h1>
                    <p class="story-subtitle">${CH.sub}</p>
                </div>

                ${_renderPerfilTopo()}

                <div class="ajuda-busca-wrap">
                    <input type="text" class="ajuda-busca" id="ajudaBusca"
                        placeholder="${CH.busca}"
                        value="${_escAjuda(_buscaTexto)}"
                        oninput="window._ajudaBuscar(this.value)">
                </div>

                <div class="ajuda-tabs">${tabsHTML}</div>

                <div class="ajuda-conteudo">${conteudoHTML}</div>

                <div class="story-footer">
                    <button class="story-back-btn" onclick="renderAldeiaScreen()">${CH.voltar}</button>
                </div>
            </div>
        `;
        _aplicarSpritesEmoji(screen);
        screen.classList.add('active');
        screen.style.display = 'flex';
    }
    window.renderAjudaScreen = renderAjudaScreen;

    // ═══════════════════════════════════════════════════════════
    // HANDLERS
    // ═══════════════════════════════════════════════════════════
    window._ajudaSelCategoria = function(catId) {
        _categoriaAtiva = catId;
        _buscaTexto = '';
        renderAjudaScreen();
    };

    window._ajudaToggleTopico = function(id) {
        const el = document.getElementById(id);
        if (!el) return;
        const conteudo = el.querySelector('.ajuda-topico-conteudo');
        const icon = el.querySelector('.ajuda-topico-icon');
        if (!conteudo) return;
        const isOpen = conteudo.style.display !== 'none';
        conteudo.style.display = isOpen ? 'none' : 'block';
        if (icon) icon.textContent = isOpen ? '▾' : '▴';
        el.classList.toggle('aberto', !isOpen);
    };

    window._ajudaBuscar = function(valor) {
        _buscaTexto = (valor || '').trim();
        // Re-renderiza só o bloco de conteúdo pra não perder foco do input
        const screen = document.getElementById('storyScreen');
        const container = screen?.querySelector('.ajuda-conteudo');
        if (!container) { renderAjudaScreen(); return; }

        const DADOS=_dadosAjuda(); const categorias = Object.keys(DADOS);
        let conteudoHTML = '';

        if (_buscaTexto) {
            const resultados = [];
            categorias.forEach(catId => {
                const cat = DADOS[catId];
                cat.topics.forEach((t, i) => {
                    if (_topicoMatch(t, _buscaTexto)) {
                        resultados.push({ catLabel: cat.label, catIcon: cat.icon, catId, topico: t, idx: i });
                    }
                });
            });
            if (resultados.length === 0) {
                conteudoHTML = `<div class="ajuda-vazio">🔍 ${CH.sem} "${_escAjuda(_buscaTexto)}"</div>`;
            } else {
                conteudoHTML = `
                    <div class="ajuda-resultados-header">${resultados.length} ${CH.res} "${_escAjuda(_buscaTexto)}"</div>
                    ${resultados.map(r => `
                        <div class="ajuda-resultado-categoria">${r.catIcon} ${r.catLabel}</div>
                        ${_renderTopico(r.topico, r.catId, r.idx)}
                    `).join('')}
                `;
            }
        } else {
            const cat = DADOS[_categoriaAtiva];
            if (cat) conteudoHTML = cat.topics.map((t, i) => _renderTopico(t, _categoriaAtiva, i)).join('');
        }
        container.innerHTML = conteudoHTML;
        _aplicarSpritesEmoji(container);
    };

    // ═══════════════════════════════════════════════════════════
    // CARD NA ALDEIA
    // ═══════════════════════════════════════════════════════════
    const _origRenderAldeia = window.renderAldeiaScreen;
    if (typeof _origRenderAldeia === 'function' && !_origRenderAldeia._ajuda) {
        window.renderAldeiaScreen = function() {
            const r = _origRenderAldeia.apply(this, arguments);
            setTimeout(_injetarCardAjuda, 100);
            setTimeout(_injetarCardAjuda, 400);
            return r;
        };
        window.renderAldeiaScreen._ajuda = true;
    }

    function _injetarCardAjuda() {
        const grid = document.querySelector('.story-ald-grid');
        if (!grid) return;
        if (grid.querySelector('.ajuda-aldeia-card')) return;

        const card = document.createElement('div');
        card.className = 'story-ald-location ajuda-aldeia-card';
        card.style.borderColor = '#4a8cb5';
        card.onclick = () => renderAjudaScreen();
        card.innerHTML = `
            <div class="story-ald-loc-icon">👤</div>
            <div class="story-ald-loc-info">
                <div class="story-ald-loc-name">${_chromeAjuda().cardNome}</div>
                <div class="story-ald-loc-desc">${_chromeAjuda().cardDesc}</div>
            </div>
        `;
        grid.appendChild(card);
    }

    // ═══════════════════════════════════════════════════════════
    // CSS
    // ═══════════════════════════════════════════════════════════
    if (!document.getElementById('ajudaCSS')) {
        const st = document.createElement('style');
        st.id = 'ajudaCSS';
        st.textContent = `
            /* ───── Card na Aldeia ───── */
            .ajuda-aldeia-card {
                border-color: #4a8cb5 !important;
                background: linear-gradient(180deg, rgba(74,140,181,.12), transparent 40%),
                            linear-gradient(180deg, rgba(42,31,16,.95), rgba(26,18,8,.95)) !important;
            }
            .ajuda-aldeia-card:hover {
                border-color: #6ab0d8 !important;
                box-shadow: 0 8px 25px rgba(0,0,0,.5), 0 0 30px rgba(74,140,181,.4) !important;
            }

            /* ───── Perfil ───── */
            .ajuda-perfil {
                background: linear-gradient(180deg, rgba(201,162,39,.06), transparent 40%), rgba(10,6,2,.6);
                border: 2px solid rgba(201,162,39,.3);
                border-radius: 10px;
                padding: 20px;
                margin-bottom: 20px;
            }
            .ajuda-perfil-header {
                display: flex;
                align-items: center;
                gap: 14px;
                margin-bottom: 16px;
                padding-bottom: 16px;
                border-bottom: 1px solid rgba(201,162,39,.2);
            }
            .ajuda-perfil-avatar {
                width: 56px;
                height: 56px;
                border-radius: 50%;
                background: radial-gradient(circle at 30% 30%, #e8b923, #4a3418);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.8rem;
                box-shadow: 0 0 20px rgba(232,185,35,.5);
            }
            .ajuda-perfil-info { flex: 1; min-width: 0; }
            .ajuda-perfil-nome {
                font-family: 'Cinzel Decorative', serif;
                color: #e8b923;
                font-size: 1.4rem;
                letter-spacing: 1px;
                margin-bottom: 4px;
                text-shadow: 0 0 10px rgba(232,185,35,.4);
            }
            .ajuda-perfil-elemento {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                font-family: 'Cinzel', serif;
                font-size: .85rem;
                font-weight: 700;
                letter-spacing: 1px;
                padding: 3px 10px;
                border-radius: 12px;
                background: rgba(10,6,2,.6);
                border: 1px solid rgba(201,162,39,.3);
            }
            .ajuda-perfil-stats {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                gap: 8px;
                margin-bottom: 16px;
            }
            .ajuda-perfil-stat {
                display: flex;
                flex-direction: column;
                padding: 8px 12px;
                background: rgba(10,6,2,.5);
                border: 1px solid rgba(201,162,39,.15);
                border-radius: 6px;
                text-align: center;
            }
            .ajuda-perfil-stat .label {
                font-family: 'EB Garamond', serif;
                color: #8a7a52;
                font-size: .7rem;
                font-style: italic;
                margin-bottom: 3px;
            }
            .ajuda-perfil-stat .value {
                font-family: 'Cinzel', serif;
                color: #e8b923;
                font-weight: 700;
                font-size: .85rem;
            }
            .ajuda-perfil-progresso-label {
                font-family: 'EB Garamond', serif;
                color: #b8a577;
                font-size: .85rem;
                font-style: italic;
                text-align: center;
                margin-bottom: 8px;
            }
            .ajuda-perfil-progresso-bar {
                height: 10px;
                background: #1a1208;
                border-radius: 5px;
                overflow: hidden;
                border: 1px solid rgba(201,162,39,.25);
            }
            .ajuda-perfil-progresso-fill {
                height: 100%;
                background: linear-gradient(90deg, #4a8cb5, #6ab0d8);
                transition: width .4s;
                box-shadow: 0 0 10px rgba(106,176,216,.6);
            }

            /* ───── Busca ───── */
            .ajuda-busca-wrap { margin-bottom: 16px; }
            .ajuda-busca {
                width: 100%;
                padding: 12px 16px;
                background: rgba(10,6,2,.7);
                color: #e8dcc4;
                border: 2px solid rgba(74,140,181,.4);
                border-radius: 8px;
                font-family: 'EB Garamond', serif;
                font-size: 1rem;
                outline: none;
                transition: all .2s;
                box-sizing: border-box;
            }
            .ajuda-busca:focus {
                border-color: #6ab0d8;
                box-shadow: 0 0 12px rgba(106,176,216,.4);
            }
            .ajuda-busca::placeholder { color: #6a5a40; font-style: italic; }

            /* ───── Tabs de categoria ───── */
            .ajuda-tabs {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                margin-bottom: 16px;
            }
            .ajuda-tab {
                padding: 8px 14px;
                background: linear-gradient(135deg, #3d2d18, #2a1f10);
                color: #c8b787;
                border: 1px solid #6a5024;
                border-radius: 20px;
                cursor: pointer;
                font-family: 'Cinzel', serif;
                font-weight: 700;
                font-size: .8rem;
                letter-spacing: .5px;
                transition: all .2s;
                display: inline-flex;
                align-items: center;
                gap: 4px;
            }
            .ajuda-tab:hover { color: #e8dcc4; border-color: #c9a227; }
            .ajuda-tab.active {
                background:
                    linear-gradient(180deg, rgba(106,176,216,.25), transparent 45%),
                    linear-gradient(135deg, #4a8cb5, #2a4a6a);
                color: #fff5dc;
                border-color: #6ab0d8;
                box-shadow: 0 0 15px rgba(106,176,216,.4);
            }
            .ajuda-tab-icon { font-size: 1rem; }

            /* ───── Tópicos ───── */
            .ajuda-conteudo {
                display: flex;
                flex-direction: column;
                gap: 10px;
                margin-bottom: 20px;
            }
            .ajuda-topico {
                background: rgba(10,6,2,.6);
                border: 1px solid rgba(201,162,39,.2);
                border-radius: 6px;
                overflow: hidden;
                transition: all .2s;
            }
            .ajuda-topico.aberto {
                border-color: rgba(74,140,181,.5);
                box-shadow: 0 0 15px rgba(74,140,181,.15);
            }
            .ajuda-topico-header {
                padding: 12px 16px;
                cursor: pointer;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                transition: background .2s;
                background: linear-gradient(180deg, rgba(201,162,39,.04), transparent);
            }
            .ajuda-topico-header:hover { background: rgba(74,140,181,.1); }
            .ajuda-topico-titulo {
                font-family: 'Cinzel', serif;
                color: #e8b923;
                font-size: .95rem;
                font-weight: 700;
                letter-spacing: .5px;
            }
            .ajuda-topico-icon {
                color: #8a7a52;
                font-size: .9rem;
                transition: transform .2s;
            }
            .ajuda-topico.aberto .ajuda-topico-icon {
                color: #6ab0d8;
            }
            .ajuda-topico-conteudo {
                padding: 14px 18px;
                font-family: 'EB Garamond', serif;
                color: #d9c89a;
                font-size: .95rem;
                line-height: 1.6;
                border-top: 1px solid rgba(201,162,39,.15);
                background: rgba(0,0,0,.2);
            }
            .ajuda-topico-conteudo b { color: #e8b923; }
            .ajuda-topico-conteudo u { color: #f5c8c8; text-decoration: underline; }

            /* ───── Resultados da busca ───── */
            .ajuda-resultados-header {
                font-family: 'Cinzel', serif;
                color: #8a7a52;
                font-size: .8rem;
                letter-spacing: 2px;
                text-align: center;
                margin-bottom: 10px;
                padding: 6px;
            }
            .ajuda-resultado-categoria {
                font-family: 'Cinzel', serif;
                color: #6ab0d8;
                font-size: .75rem;
                letter-spacing: 1.5px;
                font-weight: 700;
                margin-top: 10px;
                margin-bottom: 6px;
                padding-bottom: 4px;
                border-bottom: 1px solid rgba(74,140,181,.3);
            }
            .ajuda-vazio {
                text-align: center;
                padding: 40px 20px;
                font-family: 'EB Garamond', serif;
                color: #8a7a52;
                font-style: italic;
                font-size: 1rem;
                background: rgba(10,6,2,.4);
                border-radius: 6px;
            }

            @media (max-width: 600px) {
                .ajuda-perfil-stats { grid-template-columns: repeat(2, 1fr); }
                .ajuda-perfil-nome { font-size: 1.15rem; }
                .ajuda-tab { font-size: .7rem; padding: 6px 10px; }
                .ajuda-topico-conteudo { font-size: .9rem; padding: 12px 14px; }
            }
        `;
        document.head.appendChild(st);
    }

    // ═══════════════════════════════════════════════════════════
    // DEBUG
    // ═══════════════════════════════════════════════════════════
    window._debugAjuda = function() {
        console.group('=== AJUDA V1 ===');
        console.log('V1 ativo?', window._ajudaV1);
        console.log('Categorias:', Object.keys(HELP_DATA).length);
        let total = 0;
        Object.entries(HELP_DATA).forEach(([k, v]) => {
            total += v.topics.length;
            console.log(`  ${v.icon} ${v.label}: ${v.topics.length} tópicos`);
        });
        console.log('Total de tópicos:', total);
        console.groupEnd();
    };

    window._ajudaAddCategoria = function(catId, catData) {
        HELP_DATA[catId] = catData;
        console.log(`Categoria "${catId}" adicionada`);
    };

    window._ajudaAddTopico = function(catId, topico) {
        if (!HELP_DATA[catId]) {
            console.warn('Categoria não existe:', catId);
            return;
        }
        HELP_DATA[catId].topics.push(topico);
        console.log(`Tópico "${topico.titulo}" adicionado em ${catId}`);
    };

    console.log('');
    console.log('═══════════════════════════════════════════════════');
    console.log('✅ [ajuda.js V1.0] Sistema de Ajuda + Perfil');
    console.log('═══════════════════════════════════════════════════');
    console.log('📖 9 categorias · ~45 tópicos');
    console.log('👤 Perfil com stats do save + progresso geral');
    console.log('🔍 Busca global filtra por palavra-chave');
    console.log('🗂️ Acordeão por tópico (clique pra expandir)');
    console.log('📱 Layout responsivo (mobile-friendly)');
    console.log('');
    console.log('⚠️ MULTIPLAYER (PvP/Coop) está como placeholder');
    console.log('   Envie os arquivos pvp.js/coop.js que eu completo');
    console.log('');
    console.log('💡 Adicionar conteúdo sem editar código:');
    console.log('   window._ajudaAddTopico("combate", {');
    console.log('     titulo: "Novo tópico",');
    console.log('     html: "Conteúdo em HTML"');
    console.log('   })');
    console.log('');
    console.log('💡 Debug: window._debugAjuda()');
    console.log('═══════════════════════════════════════════════════');
})();
// =================================================================
// 🆘 ajuda.js — PATCH V2.0 — Botão de Ajuda no Perfil do Jogador
// -----------------------------------------------------------------
// Adiciona seção "📖 AJUDA" na tela de Perfil do Jogador
// (window._abrirTelaPerfilV3, definida em aldeia.js V3.2).
//
// • 9 botões de categoria → abrem ajuda filtrada
// • Botão "${(window.entidadesIdioma&&window.entidadesIdioma()==='en')?'📖 OPEN FULL HELP':'📖 ABRIR AJUDA COMPLETA'}" → visão geral
//
// Deve ser carregado DEPOIS de aldeia.js. Se não for, tenta a cada 300ms.
// Cole NO FINAL do ajuda.js.
// =================================================================
(function ajudaNoPerfilV2() {
    if (window._ajudaNoPerfilV2) return;
    window._ajudaNoPerfilV2 = true;

    // ─────────────────────────────────────────────
    // 1. CSS
    // ─────────────────────────────────────────────
    if (!document.getElementById('ajudaPerfilV2CSS')) {
        const style = document.createElement('style');
        style.id = 'ajudaPerfilV2CSS';
        style.textContent = `
            .profile-help-section {
                background:
                    linear-gradient(180deg, rgba(58,124,165,.12), transparent 45%),
                    rgba(20,15,10,.85) !important;
                border-color: rgba(74,140,181,.4) !important;
            }
            .profile-help-categories {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(105px, 1fr));
                gap: 8px;
                margin: 14px 0;
            }
            .profile-help-cat-btn {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 4px;
                padding: 10px 6px;
                background: rgba(10,6,2,.55);
                border: 1px solid rgba(201,162,39,.25);
                border-radius: 8px;
                cursor: pointer;
                transition: all .2s;
                font-family: 'Cinzel', serif;
                font-size: .72rem;
                font-weight: 700;
                color: #d9c89a;
                letter-spacing: .5px;
                text-align: center;
                line-height: 1.2;
            }
            .profile-help-cat-btn:hover {
                background: rgba(74,140,181,.2);
                border-color: #6ab0d8;
                color: #fff5dc;
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(0,0,0,.5);
            }
            .profile-help-cat-btn .cat-icon {
                font-size: 1.4rem;
                line-height: 1;
            }
            .profile-help-full-btn {
                width: 100%;
                padding: 12px;
                background: linear-gradient(135deg, #4a8cb5, #2a4a6a);
                color: #fff5dc;
                border: 2px solid #6ab0d8;
                border-radius: 8px;
                cursor: pointer;
                font-family: 'Cinzel', serif;
                font-weight: 700;
                font-size: .9rem;
                letter-spacing: 1.5px;
                transition: all .2s;
            }
            .profile-help-full-btn:hover {
                background: linear-gradient(135deg, #6ab0d8, #3a5a7a);
                transform: translateY(-2px);
                box-shadow: 0 4px 15px rgba(74,140,181,.5);
            }
            @media (max-width: 600px) {
                .profile-help-categories {
                    grid-template-columns: repeat(3, 1fr);
                }
                .profile-help-cat-btn { font-size: .65rem; padding: 8px 4px; }
                .profile-help-cat-btn .cat-icon { font-size: 1.2rem; }
            }
        `;
        document.head.appendChild(style);
    }

    // ─────────────────────────────────────────────
    // 2. Categorias (espelham o HELP_DATA)
    // ─────────────────────────────────────────────
    const CATEGORIAS = [
        { id: 'basico',      icon: '📖', label: 'Básico' },
        { id: 'combate',     icon: '⚔️', label: 'Combate' },
        { id: 'itens',       icon: '🎒', label: 'Itens' },
        { id: 'herois',      icon: '🦸', label: 'Heróis' },
        { id: 'historia',    icon: '🗺️', label: 'História' },
        { id: 'eventos',     icon: '🌎', label: 'Eventos' },
        { id: 'progressao',  icon: '🏆', label: 'Progressão' },
        { id: 'extras',      icon: '💡', label: 'Extras' },
        { id: 'multiplayer', icon: '👥', label: 'Multiplayer' },
    ];

    // ─────────────────────────────────────────────
    // 3. Injeção da seção no grid do perfil
    // ─────────────────────────────────────────────
    function _injetarSecao() {
        const screen = document.getElementById('storyScreen');
        if (!screen) return false;
        const grid = screen.querySelector('.profile-sections-grid');
        if (!grid) return false;
        if (grid.querySelector('.profile-help-section')) return true;

        const catsFonte = (window._ajudaCategoriasLabels ? window._ajudaCategoriasLabels() : CATEGORIAS); const catsHTML = catsFonte.map(c => `
            <button class="profile-help-cat-btn"
                    onclick="window._ajudaSelCategoria('${c.id}')">
                <span class="cat-icon">${c.icon}</span>
                <span>${c.label}</span>
            </button>
        `).join('');

        const section = document.createElement('div');
        section.className = 'profile-section-card profile-help-section';
        section.innerHTML = `
            <h3 class="profile-section-title">${(window.entidadesIdioma&&window.entidadesIdioma()==='en')?'📖 HELP':'📖 AJUDA'}</h3>
            <p class="profile-section-desc">${(window.entidadesIdioma&&window.entidadesIdioma()==='en')?'Get answers about mechanics, heroes, items and events.':'Tire suas dúvidas sobre mecânicas, heróis, itens e eventos.'}</p>
            <div class="profile-help-categories">${catsHTML}</div>
            <button class="profile-help-full-btn"
                    onclick="window.renderAjudaScreen()">
                ${(window.entidadesIdioma&&window.entidadesIdioma()==='en')?'📖 OPEN FULL HELP':'📖 ABRIR AJUDA COMPLETA'}
            </button>
        `;
        grid.appendChild(section);
        console.log('[Ajuda V2] Seção AJUDA injetada no perfil.');
        return true;
    }

    window._ajudaReinjetarPerfil = _injetarSecao;
    // ─────────────────────────────────────────────
    // 4. Hook em _abrirTelaPerfilV3
    // ─────────────────────────────────────────────
    let _hookInstalado = false;

    function _instalarHook() {
        if (_hookInstalado) return true;
        const orig = window._abrirTelaPerfilV3;
        if (typeof orig !== 'function') return false;

        window._abrirTelaPerfilV3 = function() {
            const r = orig.apply(this, arguments);
            setTimeout(_injetarSecao, 50);
            setTimeout(_injetarSecao, 200);
            setTimeout(_injetarSecao, 500);
            return r;
        };
        window._abrirTelaPerfilV3._ajudaV2 = true;
        _hookInstalado = true;
        console.log('[Ajuda V2] Hook instalado em _abrirTelaPerfilV3.');
        return true;
    }

    // Tenta instalar agora; se não der, faz polling (aldeia.js pode carregar depois)
    if (!_instalarHook()) {
        let tentativas = 0;
        const timer = setInterval(() => {
            tentativas++;
            if (_instalarHook() || tentativas > 60) {
                clearInterval(timer);
                if (!_hookInstalado) {
                    console.warn('[Ajuda V2] _abrirTelaPerfilV3 não apareceu após 20s.');
                }
            }
        }, 300);
    }

    // ─────────────────────────────────────────────
    // 5. Fallback: se o perfil já estiver aberto
    // ─────────────────────────────────────────────
    setTimeout(() => {
        const screen = document.getElementById('storyScreen');
        if (screen?.querySelector('.profile-main-card')) _injetarSecao();
    }, 800);
    setTimeout(() => {
        const screen = document.getElementById('storyScreen');
        if (screen?.querySelector('.profile-main-card')) _injetarSecao();
    }, 2000);

    // ─────────────────────────────────────────────
    // 6. Debug
    // ─────────────────────────────────────────────
    window._debugAjudaPerfil = function() {
        const screen = document.getElementById('storyScreen');
        console.group('=== [Ajuda V2] Perfil ===');
        console.log('_abrirTelaPerfilV3 existe?', typeof window._abrirTelaPerfilV3 === 'function');
        console.log('Hook instalado?', _hookInstalado);
        console.log('Perfil aberto?', !!screen?.querySelector('.profile-main-card'));
        console.log('Seção AJUDA no perfil?', !!screen?.querySelector('.profile-help-section'));
        console.log('renderAjudaScreen disponível?', typeof window.renderAjudaScreen === 'function');
        console.log('_ajudaSelCategoria disponível?', typeof window._ajudaSelCategoria === 'function');
        console.groupEnd();
    };

    console.log('');
    console.log('═══════════════════════════════════════════════════');
    console.log('✅ [ajuda.js V2.0] Seção AJUDA no Perfil do Jogador');
    console.log('═══════════════════════════════════════════════════');
    console.log('• 9 botões de categoria (abrem ajuda filtrada)');
    console.log('• Botão abrir ajuda completa');
    console.log('• Aparece como 3ª seção no .profile-sections-grid');
    console.log('• Debug: window._debugAjudaPerfil()');
    console.log('═══════════════════════════════════════════════════');
})();

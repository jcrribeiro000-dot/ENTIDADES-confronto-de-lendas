# ENTIDADES v368 (0.368) — validação local

Nada publicado. Formato novo: pacote só com os arquivos alterados nesta
versão + jogo completo em outro pacote. Sem pacote cumulativo.

## O que mudou

Carimbo de herói selecionado na Oca: selo dourado maior (46px no wide,
40px no celular, antes ícone de 22px), inclinado como carimbo, no lado
esquerdo do sprite, abaixo dos botões ?/arma e longe do selo divino e
do botão de expedição à direita. Com o selo "Em expedição" no card, o
carimbo desce junto com o sprite para não cobrir o badge. Nenhuma
mecânica muda; grade de 2 fileiras e fluidez da Oca preservadas.

Arquivos alterados: identidade-visual.js (só CSS do carimbo),
index.html e sw.js (só bump 0.368).

## Roteiro de teste (Moto G10)

1. Atualizar sem cache e conferir 0.368 no Perfil.
2. Oca: selecionar heróis diferentes e conferir o carimbo dourado
   grande à esquerda do sprite, sem cobrir sprite, nome ou rodapé.
3. Herói divino selecionado: selo DIVINO inteiro à direita.
4. Herói em expedição selecionado: badge e carimbo sem sobreposição.
5. Jackpot, nomes longos, troca PT/EN sem recarregar e wide.

Pendência mantida: procedência do AIFF do tema do Saci antes de publicar.

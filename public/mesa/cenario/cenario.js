/**
 * Configuração do cenário fixo da mesa.
 *
 * Para trocar o cenário por uma FOTO real da mesa da Astrogilda:
 *  1. Coloque a foto nesta pasta (ex.: mesa-foto-paisagem.jpg).
 *  2. Em "imagem", troque o arquivo; em "largura"/"altura", as dimensões da foto em pixels.
 *  3. Em "toalha", informe os 4 cantos da área da toalha onde as cartas pousam, em pixels da foto,
 *     na ordem: fundo-esquerdo, fundo-direito, frente-direito, frente-esquerdo.
 *  4. "baralho" é onde o maço restante fica, em coordenadas do plano da mesa (x 0–1000, y 0–640;
 *     valores fora desse intervalo ficam fora da toalha, sobre a madeira).
 * Nada mais precisa mudar: as cartas se ajustam sozinhas à perspectiva informada.
 */
window.ASTROGILDA_CENARIO = {
  paisagem: {
    imagem: 'cenario/mesa-paisagem.svg?v=20261205b',
    largura: 1600,
    altura: 1000,
    toalha: [[338, 393], [1262, 393], [1394, 884], [206, 884]],
    baralho: { x: -88, y: 330 },
    topoCena: 140, // altura (na cena) a partir da qual tudo deve aparecer — inclui as chamas das velas
    luz: { x: 0.22, y: 0.18 }, // de onde vem a luz principal (fração da cena), para orientar sombras
  },
  retrato: {
    imagem: 'cenario/mesa-retrato.svg?v=20261205b',
    largura: 900,
    altura: 1500,
    toalha: [[122, 624], [778, 624], [834, 1070], [66, 1070]],
    baralho: { x: 500, y: 790 },
    topoCena: 400,
    luz: { x: 0.2, y: 0.25 },
  },
};

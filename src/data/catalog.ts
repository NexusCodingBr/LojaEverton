import type { Category, ColorOption, Product } from '@/types';
import { slugify, daysAgo } from '@/lib/utils';
import { u } from './images';

export const CATEGORIES: Category[] = [
  { id: 'cat-fem', slug: 'feminino', name: 'Feminino', description: 'Alfaiataria, vestidos e peças atemporais para o guarda-roupa feminino.', image: u(3, 900), active: true },
  { id: 'cat-masc', slug: 'masculino', name: 'Masculino', description: 'Essenciais masculinos com corte preciso e tecidos nobres.', image: u(48, 900), active: true },
  { id: 'cat-inf', slug: 'infantil', name: 'Infantil', description: 'Conforto e estilo para os pequenos, com tecidos macios.', image: u(42, 900), active: true },
  { id: 'cat-calc', slug: 'calcados', name: 'Calçados', description: 'Scarpins, botas e mocassins em couro legítimo.', image: u(64, 900), active: true },
  { id: 'cat-ten', slug: 'tenis', name: 'Tênis', description: 'Sneakers premium para o dia a dia urbano.', image: u(22, 900), active: true },
  { id: 'cat-rel', slug: 'relogios', name: 'Relógios', description: 'Relógios clássicos, cronógrafos e smartwatches.', image: u(86, 900), active: true },
  { id: 'cat-perf', slug: 'perfumes', name: 'Perfumes', description: 'Fragrâncias autorais de alta perfumaria.', image: u(34, 900), active: true },
  { id: 'cat-bol', slug: 'bolsas', name: 'Bolsas', description: 'Bolsas estruturadas, totes e mochilas em couro.', image: u(78, 900), active: true },
  { id: 'cat-ace', slug: 'acessorios', name: 'Acessórios', description: 'Óculos, joias, carteiras e detalhes que completam o look.', image: u(97, 900), active: true },
];

const C = {
  preto: { name: 'Preto', hex: '#111111' },
  branco: { name: 'Branco', hex: '#f4f4f2' },
  off: { name: 'Off-white', hex: '#ece6da' },
  bege: { name: 'Bege', hex: '#d8c3a5' },
  caramelo: { name: 'Caramelo', hex: '#a86b3c' },
  marrom: { name: 'Marrom', hex: '#5b3a24' },
  vinho: { name: 'Vinho', hex: '#6b1f2a' },
  vermelho: { name: 'Vermelho', hex: '#b3202a' },
  rosa: { name: 'Rosé', hex: '#e7b9b3' },
  lilas: { name: 'Lilás', hex: '#c8b6dc' },
  azul: { name: 'Azul-marinho', hex: '#1d2a44' },
  jeans: { name: 'Jeans', hex: '#4a6488' },
  cinza: { name: 'Cinza', hex: '#9a9a9e' },
  grafite: { name: 'Grafite', hex: '#3a3a40' },
  verde: { name: 'Verde-musgo', hex: '#4b5a3a' },
  amarelo: { name: 'Amarelo', hex: '#e7b928' },
  dourado: { name: 'Dourado', hex: '#c9a45c' },
  prata: { name: 'Prata', hex: '#c8c8cc' },
  petroleo: { name: 'Petróleo', hex: '#1f4b55' },
  coral: { name: 'Coral', hex: '#e07a5f' },
} satisfies Record<string, ColorOption>;

const S = {
  roupa: ['PP', 'P', 'M', 'G', 'GG'],
  roupaM: ['P', 'M', 'G', 'GG', 'XG'],
  jeans: ['36', '38', '40', '42', '44', '46'],
  kids: ['2', '4', '6', '8', '10', '12'],
  calcF: ['34', '35', '36', '37', '38', '39'],
  calcM: ['38', '39', '40', '41', '42', '43', '44'],
  unico: ['Único'],
  perf: ['50 ml', '100 ml'],
  anel: ['14', '16', '18', '20'],
};

type Def = [
  name: string,
  brand: string,
  cat: string,
  gender: Product['gender'],
  price: number,
  promo: number,
  img: number,
  gallery: number[],
  sizes: keyof typeof S,
  colors: (keyof typeof C)[],
  stock: number,
  rating: number,
  sold: number,
  createdDaysAgo: number,
  desc: string,
];

const DEFS: Def[] = [
  // FEMININO
  ['Vestido Longo Seda Rubi', 'Maison Ébène', 'cat-fem', 'feminino', 1290, 990, 13, [53, 92, 3], 'roupa', ['vermelho', 'preto'], 18, 4.9, 214, 12, 'Vestido longo em seda pura com caimento fluido, decote delicado e fenda lateral. Uma peça de gala para ocasiões memoráveis.'],
  ['Trench Coat Alfaiataria Camel', 'Atelier Noir', 'cat-fem', 'feminino', 1690, 0, 66, [52, 54, 85], 'roupa', ['caramelo', 'bege', 'preto'], 12, 4.8, 167, 30, 'Trench coat de lã fria com modelagem alongada, botões em chifre e cinto removível. Atemporal e sofisticado.'],
  ['Conjunto Jogger Rosé Comfort', 'Velours', 'cat-fem', 'feminino', 459, 379, 12, [2, 46, 53], 'roupa', ['rosa', 'cinza', 'bege'], 34, 4.6, 302, 45, 'Calça jogger em moletinho premium peletizado, cintura com amarração e acabamento canelado.'],
  ['Blusa Tricô Off-White Franjas', 'Solenne', 'cat-fem', 'feminino', 389, 0, 45, [46, 85, 54], 'roupa', ['off', 'bege'], 26, 4.7, 188, 8, 'Blusa em tricô leve com decote V e barra em franjas. Toque macio e textura artesanal.'],
  ['Jaqueta Puffer Amarela Glacier', 'Vento Sul', 'cat-fem', 'feminino', 899, 719, 98, [88, 4, 84], 'roupa', ['amarelo', 'preto'], 4, 4.5, 96, 60, 'Puffer com enchimento térmico ultraleve, gola alta e bolsos com zíper. Ideal para dias frios na cidade.'],
  ['Macaquinho Linho Verde Oliva', 'Solenne', 'cat-fem', 'feminino', 529, 449, 108, [85, 53, 2], 'roupa', ['verde', 'preto', 'off'], 21, 4.4, 74, 5, 'Macaquinho em linho com alças finas, bolsos laterais e amarração na cintura.'],
  ['Jaqueta Teddy Lilás Cloud', 'Velours', 'cat-fem', 'feminino', 649, 0, 92, [46, 2, 4], 'roupa', ['lilas', 'off'], 0, 4.8, 133, 20, 'Jaqueta em pelúcia teddy de toque aveludado, modelagem oversized e fechamento por botões.'],
  // MASCULINO
  ['Camiseta Essential Algodão Pima', 'CustomStore', 'cat-masc', 'masculino', 189, 149, 15, [107, 72, 51], 'roupaM', ['branco', 'preto', 'cinza'], 120, 4.7, 642, 90, 'Camiseta básica em algodão pima peruano 30.1, gola careca reforçada e caimento regular.'],
  ['Camiseta Signature Preta', 'CustomStore', 'cat-masc', 'masculino', 219, 0, 70, [71, 107, 15], 'roupaM', ['preto', 'branco'], 88, 4.6, 410, 15, 'Camiseta com bordado tom sobre tom no peito e malha de alta gramatura.'],
  ['Jaqueta Couro Biker Noir', 'Atelier Noir', 'cat-masc', 'masculino', 2490, 1990, 16, [47, 65, 50], 'roupaM', ['preto', 'marrom'], 7, 4.9, 88, 40, 'Jaqueta biker em couro de cordeiro legítimo, forro acetinado e zíperes metálicos.'],
  ['Jaqueta Bomber Caramelo', 'Kairo', 'cat-masc', 'masculino', 899, 0, 17, [65, 87, 50], 'roupaM', ['caramelo', 'verde', 'preto'], 15, 4.5, 121, 25, 'Bomber em sarja acetinada com punhos canelados e bolso utilitário na manga.'],
  ['Calça Jeans Slim Indigo', 'Urban Ritmo', 'cat-masc', 'masculino', 349, 279, 18, [64, 87, 51], 'jeans', ['jeans', 'preto'], 64, 4.4, 377, 70, 'Jeans com elastano e lavagem indigo escura, modelagem slim e cinco bolsos.'],
  ['Calça Chino Cáqui Stretch', 'Kairo', 'cat-masc', 'masculino', 329, 0, 19, [87, 64, 48], 'jeans', ['bege', 'azul', 'verde'], 41, 4.5, 254, 35, 'Chino em sarja stretch, cintura média e barra italiana. Versátil do trabalho ao fim de semana.'],
  ['Camisa Jeans Western', 'Urban Ritmo', 'cat-masc', 'masculino', 299, 239, 20, [21, 51, 87], 'roupaM', ['jeans'], 3, 4.3, 98, 55, 'Camisa em jeans leve com bolsos frontais e botões de pressão perolados.'],
  ['Moletom Capuz Cinza Mescla', 'Urban Ritmo', 'cat-masc', 'unissex', 399, 319, 57, [56, 69, 50], 'roupaM', ['cinza', 'preto'], 52, 4.7, 488, 100, 'Moletom felpado com capuz duplo, bolso canguru e punhos canelados.'],
  ['Terno Slim Azul-Marinho', 'Maison Ébène', 'cat-masc', 'masculino', 2890, 0, 49, [48, 99, 47], 'roupaM', ['azul', 'grafite'], 9, 5.0, 64, 18, 'Terno de lã fria Super 120s, paletó com lapela entalhada e calça com pregas.'],
  ['Suéter Tricô Gelo', 'Solenne', 'cat-masc', 'unissex', 459, 0, 69, [55, 91, 50], 'roupaM', ['off', 'cinza'], 23, 4.6, 140, 10, 'Suéter em tricô de algodão e cashmere, gola careca e punhos canelados.'],
  // INFANTIL
  ['Conjunto Infantil Social Azul', 'CustomStore Kids', 'cat-inf', 'infantil', 259, 209, 43, [42, 83, 82], 'kids', ['azul'], 19, 4.8, 92, 28, 'Conjunto com camisa e bermuda em algodão macio, ideal para ocasiões especiais.'],
  ['Camiseta Infantil Vermelha', 'CustomStore Kids', 'cat-inf', 'infantil', 89, 0, 82, [83, 42, 44], 'kids', ['vermelho', 'branco'], 45, 4.6, 205, 50, 'Camiseta 100% algodão com modelagem confortável para brincar o dia todo.'],
  ['Jaqueta Jeans Kids', 'CustomStore Kids', 'cat-inf', 'infantil', 229, 189, 83, [42, 82, 43], 'kids', ['jeans'], 2, 4.7, 77, 14, 'Jaqueta jeans com forro xadrez macio e botões de pressão fáceis de usar.'],
  // CALÇADOS
  ['Scarpin Couro Azul-Noite', 'Cuoio', 'cat-calc', 'feminino', 699, 559, 27, [26, 64, 53], 'calcF', ['azul', 'preto'], 16, 4.7, 156, 22, 'Scarpin em couro legítimo com salto de 9 cm e palmilha acolchoada.'],
  ['Sandália Salto Floral', 'Cuoio', 'cat-calc', 'feminino', 589, 0, 26, [27, 53, 13], 'calcF', ['azul', 'rosa'], 11, 4.5, 84, 7, 'Sandália de salto fino com tiras estampadas e fivela ajustável.'],
  ['Mocassim Couro Café', 'Cuoio', 'cat-calc', 'masculino', 749, 0, 28, [29, 64, 105], 'calcM', ['marrom', 'preto'], 22, 4.8, 112, 33, 'Mocassim artesanal em couro curtido ao vegetal, solado de couro e borracha.'],
  ['Oxford Brogue Conhaque', 'Cuoio', 'cat-calc', 'masculino', 899, 749, 29, [28, 104, 64], 'calcM', ['caramelo', 'marrom'], 8, 4.9, 70, 48, 'Oxford com detalhes brogue perfurados, cabedal em couro polido e costura Goodyear.'],
  ['Bota Chelsea Couro Tabaco', 'Cuoio', 'cat-calc', 'masculino', 999, 0, 104, [105, 29, 65], 'calcM', ['marrom', 'preto'], 13, 4.7, 95, 16, 'Bota Chelsea com elásticos laterais, couro encerado e solado tratorado.'],
  ['Coturno Caramelo Trail', 'Vento Sul', 'cat-calc', 'unissex', 799, 639, 105, [104, 64, 29], 'calcM', ['caramelo'], 27, 4.6, 133, 62, 'Coturno em couro nobuck com cadarço encerado e solado de alta tração.'],
  // TÊNIS
  ['Tênis Suede Caramelo Street', 'Urban Ritmo', 'cat-ten', 'unissex', 549, 449, 22, [61, 67, 68], 'calcM', ['caramelo', 'branco'], 38, 4.7, 521, 80, 'Tênis em camurça com entressola branca e palmilha anatômica em memory foam.'],
  ['Tênis Runner Branco Air', 'Vento Sul', 'cat-ten', 'unissex', 629, 0, 23, [61, 103, 67], 'calcM', ['branco', 'cinza'], 46, 4.6, 398, 26, 'Runner leve em mesh respirável com amortecimento responsivo.'],
  ['Tênis Pastel Retro', 'Velours', 'cat-ten', 'feminino', 499, 399, 24, [61, 22, 23], 'calcF', ['lilas', 'rosa', 'branco'], 29, 4.5, 276, 9, 'Tênis retrô com recortes em tons pastel e solado vulcanizado.'],
  ['Tênis Urban Grafite Knit', 'Urban Ritmo', 'cat-ten', 'masculino', 579, 0, 67, [103, 68, 22], 'calcM', ['grafite', 'preto'], 33, 4.4, 189, 42, 'Tênis com cabedal em knit e calce tipo meia, ultraleve para o dia todo.'],
  ['Tênis Chunky Prism', 'Kairo', 'cat-ten', 'unissex', 689, 589, 68, [67, 23, 61], 'calcM', ['cinza', 'azul'], 5, 4.6, 152, 4, 'Sneaker chunky com sobreposições em camurça e solado robusto.'],
  // RELÓGIOS
  ['Relógio Classic Rosé 36mm', 'Orion Time', 'cat-rel', 'feminino', 1590, 1290, 30, [7, 72, 100], 'unico', ['rosa', 'marrom'], 14, 4.8, 118, 21, 'Caixa em aço com banho rosé, mostrador madrepérola e pulseira em couro.'],
  ['Smartwatch Orion Pulse', 'Orion Time', 'cat-rel', 'unissex', 2190, 1890, 31, [6, 72, 86], 'unico', ['preto', 'prata'], 24, 4.5, 260, 6, 'Smartwatch com tela AMOLED, GPS, monitor cardíaco e bateria de 7 dias.'],
  ['Cronógrafo Aço Navigator', 'Aurum', 'cat-rel', 'masculino', 3490, 0, 32, [73, 86, 100], 'unico', ['prata', 'azul'], 6, 4.9, 57, 38, 'Cronógrafo automático com caixa de 42 mm, vidro safira e resistência a 100 m.'],
  ['Relógio Minimal Branco', 'Orion Time', 'cat-rel', 'unissex', 890, 749, 6, [7, 30, 72], 'unico', ['branco', 'prata'], 31, 4.6, 207, 75, 'Design minimalista com mostrador branco, ponteiros finos e pulseira de silicone.'],
  ['Relógio Heritage Couro', 'Aurum', 'cat-rel', 'masculino', 1890, 0, 74, [73, 100, 32], 'unico', ['marrom', 'preto'], 10, 4.8, 91, 52, 'Inspiração vintage com caixa de 40 mm, mostrador creme e pulseira em couro italiano.'],
  ['Relógio Diver Black 300', 'Aurum', 'cat-rel', 'masculino', 2790, 2390, 73, [86, 32, 74], 'unico', ['preto', 'prata'], 1, 4.9, 44, 3, 'Relógio de mergulho com bezel unidirecional, luminova e resistência a 300 m.'],
  // PERFUMES
  ['Eau de Parfum Ambré Doré', 'Essenza', 'cat-perf', 'unissex', 689, 589, 34, [76, 77, 9], 'perf', ['dourado'], 42, 4.9, 433, 66, 'Âmbar, baunilha bourbon e sândalo cremoso. Fixação de longa duração.'],
  ['Parfum Blanc Musc', 'Essenza', 'cat-perf', 'feminino', 549, 0, 76, [34, 9, 77], 'perf', ['branco'], 37, 4.7, 288, 24, 'Almíscar branco, flor de algodão e íris. Uma assinatura limpa e elegante.'],
  ['Noir Intense Homme', 'Essenza', 'cat-perf', 'masculino', 629, 529, 77, [34, 76, 9], 'perf', ['preto'], 3, 4.8, 356, 44, 'Couro, vetiver e pimenta-preta. Intenso, amadeirado e marcante.'],
  ['Rose Garden Eau de Toilette', 'CustomStore', 'cat-perf', 'feminino', 459, 389, 9, [76, 34, 106], 'perf', ['rosa'], 25, 4.6, 214, 11, 'Rosa damascena, peônia e notas verdes. Floral, fresco e romântico.'],
  // BOLSAS
  ['Bolsa Estruturada Rouge', 'Maison Ébène', 'cat-bol', 'feminino', 1890, 1590, 11, [36, 79, 88], 'unico', ['vermelho', 'preto'], 9, 4.8, 102, 29, 'Bolsa estruturada em couro saffiano com alça de mão e alça transversal removível.'],
  ['Bolsa Tote Coral Tressê', 'Solenne', 'cat-bol', 'feminino', 1290, 0, 36, [11, 37, 78], 'unico', ['coral', 'bege'], 17, 4.6, 81, 13, 'Tote em couro tressê artesanal com interior forrado e bolso com zíper.'],
  ['Bolsa Mini Rosé Clutch', 'Velours', 'cat-bol', 'feminino', 790, 649, 37, [79, 36, 11], 'unico', ['rosa', 'preto'], 22, 4.5, 140, 19, 'Mini bolsa com corrente dourada removível, ideal para eventos.'],
  ['Bolsa Petróleo Satchel', 'Maison Ébène', 'cat-bol', 'feminino', 1490, 0, 78, [11, 36, 80], 'unico', ['petroleo', 'caramelo'], 6, 4.7, 66, 36, 'Satchel em couro liso com fecho magnético e alça ajustável.'],
  ['Bolsa Cinza Tachas Studio', 'Atelier Noir', 'cat-bol', 'feminino', 1690, 1390, 79, [37, 78, 11], 'unico', ['cinza', 'preto'], 11, 4.8, 73, 49, 'Bolsa em couro granulado com tachas metálicas e alça de mão estruturada.'],
  ['Mochila Couro Urbana', 'Cuoio', 'cat-bol', 'unissex', 1190, 990, 81, [58, 59, 80], 'unico', ['marrom', 'preto'], 14, 4.7, 97, 58, 'Mochila em couro legítimo com compartimento acolchoado para notebook 15".'],
  ['Bolsa Bucket Vinho', 'Velours', 'cat-bol', 'feminino', 990, 0, 80, [11, 79, 36], 'unico', ['vinho', 'preto'], 0, 4.6, 59, 27, 'Bolsa saco em couro com fechamento por cordão e alça de ombro.'],
  // ACESSÓRIOS
  ['Óculos Redondo Acetato Tortoise', 'CustomStore', 'cat-ace', 'unissex', 549, 449, 38, [39, 46, 50], 'unico', ['marrom', 'preto'], 28, 4.6, 165, 17, 'Armação redonda em acetato e lentes com proteção UV400.'],
  ['Óculos Wayfarer Noir', 'CustomStore', 'cat-ace', 'unissex', 499, 0, 39, [38, 65, 50], 'unico', ['preto'], 35, 4.7, 241, 64, 'Clássico wayfarer com lentes polarizadas e hastes reforçadas.'],
  ['Pulseira Riviera Dourada', 'Aurum', 'cat-ace', 'feminino', 790, 690, 40, [95, 97, 94], 'unico', ['dourado'], 19, 4.9, 88, 23, 'Pulseira riviera banhada a ouro 18k com zircônias cravejadas.'],
  ['Brinco Esmeralda Deco', 'Aurum', 'cat-ace', 'feminino', 690, 0, 41, [97, 96, 95], 'unico', ['verde', 'prata'], 12, 4.8, 61, 31, 'Brinco art déco com pedra verde e cravação em prata 925.'],
  ['Colar Pingente Gota', 'Aurum', 'cat-ace', 'feminino', 459, 389, 94, [95, 97, 40], 'unico', ['dourado'], 24, 4.7, 119, 2, 'Colar com pingente em formato de gota, corrente veneziana 45 cm.'],
  ['Colar Pérolas Clássico', 'Aurum', 'cat-ace', 'feminino', 990, 0, 95, [94, 97, 41], 'unico', ['branco'], 8, 4.9, 47, 46, 'Colar de pérolas cultivadas com fecho em prata 925.'],
  ['Anel Solitário Brilliance', 'Aurum', 'cat-ace', 'feminino', 1290, 1090, 96, [97, 95, 40], 'anel', ['prata'], 15, 5.0, 53, 37, 'Anel solitário em prata 925 com zircônia lapidação brilhante.'],
  ['Carteira Couro Slim', 'Cuoio', 'cat-ace', 'masculino', 289, 239, 59, [58, 81, 64], 'unico', ['marrom', 'preto'], 57, 4.6, 312, 85, 'Carteira slim em couro legítimo com 6 divisórias para cartões.'],
  ['Mochila Nylon Navy Travel', 'Vento Sul', 'cat-ace', 'unissex', 459, 0, 58, [81, 59, 50], 'unico', ['azul', 'preto'], 2, 4.5, 134, 53, 'Mochila em nylon resistente à água com alças acolchoadas e bolso térmico.'],
];

const CAT_CODE: Record<string, string> = {
  'cat-fem': 'FEM', 'cat-masc': 'MAS', 'cat-inf': 'INF', 'cat-calc': 'CAL', 'cat-ten': 'TEN',
  'cat-rel': 'REL', 'cat-perf': 'PER', 'cat-bol': 'BOL', 'cat-ace': 'ACE',
};

const SUPPLIER_BY_CAT: Record<string, string> = {
  'cat-fem': 'sup-1', 'cat-masc': 'sup-2', 'cat-inf': 'sup-3', 'cat-calc': 'sup-4', 'cat-ten': 'sup-5',
  'cat-rel': 'sup-6', 'cat-perf': 'sup-7', 'cat-bol': 'sup-8', 'cat-ace': 'sup-6',
};

const technical = (cat: string): string[] => {
  switch (cat) {
    case 'cat-rel': return ['Caixa: aço inoxidável 316L', 'Vidro: cristal de safira', 'Resistência à água: 5 ATM', 'Garantia: 2 anos'];
    case 'cat-perf': return ['Concentração: Eau de Parfum', 'Família olfativa: amadeirada', 'Fixação: 8 a 10 horas', 'Fabricado no Brasil'];
    case 'cat-bol': return ['Material: couro legítimo', 'Forro: algodão', 'Ferragens: metal banhado', 'Acompanha dust bag'];
    case 'cat-ace': return ['Material: metal nobre / acetato', 'Antialérgico', 'Acompanha estojo', 'Garantia: 1 ano'];
    case 'cat-calc':
    case 'cat-ten': return ['Cabedal: couro / têxtil', 'Solado: borracha antiderrapante', 'Palmilha: memory foam', 'Origem: Brasil'];
    default: return ['Composição: 98% algodão, 2% elastano', 'Lavagem: à mão ou ciclo delicado', 'Modelagem: regular', 'Origem: Brasil'];
  }
};

export const PRODUCTS: Product[] = DEFS.map((d, i) => {
  const [name, brand, cat, gender, price, promo, im, gallery, sizes, colors, stock, rating, sold, created, desc] = d;
  const slug = slugify(name);
  const n = String(i + 1).padStart(3, '0');
  const cost = Math.round(price * (0.38 + ((i * 7) % 10) / 100));
  return {
    id: `p-${n}`,
    slug,
    name,
    brand,
    categoryId: cat,
    gender,
    price,
    promoPrice: promo || undefined,
    cost,
    stock,
    minStock: price > 1500 ? 3 : price > 600 ? 5 : 10,
    sku: `CST-${CAT_CODE[cat]}-${n}`,
    barcode: `789${String(1000000000 + i * 7919).slice(0, 10)}`,
    sizes: S[sizes],
    colors: colors.map((c) => C[c]),
    images: [u(im, 1000, 1250), ...gallery.map((g) => u(g, 1000, 1250))],
    rating,
    reviewsCount: Math.round(sold * 0.18) + 3,
    sold,
    createdAt: daysAgo(created).toISOString(),
    description: desc,
    details: technical(cat),
    status: i === 46 ? 'draft' : 'active',
    weight: cat === 'cat-calc' || cat === 'cat-ten' ? 0.9 : cat === 'cat-bol' ? 0.7 : 0.35,
    dimensions: cat === 'cat-calc' || cat === 'cat-ten' ? '33 x 22 x 13 cm' : '30 x 25 x 6 cm',
    supplierId: SUPPLIER_BY_CAT[cat],
    seo: {
      title: `${name} | ${brand} – CustomStore`,
      description: desc.slice(0, 150),
      slug,
      keywords: [name.split(' ')[0], brand, CATEGORIES.find((c) => c.id === cat)?.name].join(', ').toLowerCase(),
      alt: `${name} ${brand}`,
    },
  };
});

export const BRANDS = Array.from(new Set(PRODUCTS.map((p) => p.brand))).sort();

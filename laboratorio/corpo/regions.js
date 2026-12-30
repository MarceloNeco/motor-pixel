// The small regions of the body, for saying where it hurts, and the parts the page can come close to.
// The order is the number kept in data/body.bin (classify.cjs): add at the end and bake again.
// [id, name, kind, size of the pain mark]. kind: 'm'/'f' = one on each side (direito/direita); 'c' = one, told as à direita, no meio, à esquerda.
export const REGIONS = [
  ['skull', 'Cabeça', 'c', .42], ['forehead', 'Testa', 'c', .3], ['eye', 'Olho', 'm', .17], ['ear', 'Orelha', 'f', .2], ['face', 'Rosto', 'c', .22], ['jaw', 'Mandíbula', 'c', .24],
  ['neckUp', 'Alto do pescoço', 'c', .24], ['neckLow', 'Base do pescoço', 'c', .26],
  ['shoulder', 'Ombro', 'm', .42], ['upperArm', 'Braço', 'm', .38], ['elbow', 'Cotovelo', 'm', .3], ['forearm', 'Antebraço', 'm', .3], ['wrist', 'Punho', 'm', .2], ['palm', 'Palma da mão', 'f', .2], ['handBack', 'Dorso da mão', 'm', .2],
  ['thumb', 'Polegar', 'm', .13], ['index', 'Indicador', 'm', .11], ['middle', 'Dedo médio', 'm', .11], ['ring', 'Anelar', 'm', .11], ['little', 'Dedo mínimo', 'm', .1],
  ['chest', 'Peito', 'c', .45], ['ribs', 'Costelas', 'c', .42], ['bellyUp', 'Barriga, parte de cima', 'c', .42], ['bellyLow', 'Barriga, parte de baixo', 'c', .42],
  ['backUp', 'Costas, parte de cima', 'c', .42], ['backMid', 'Meio das costas', 'c', .42], ['lumbar', 'Lombar', 'c', .42],
  ['hip', 'Quadril', 'm', .42], ['groin', 'Virilha', 'f', .32], ['glute', 'Glúteo', 'm', .45],
  ['thigh', 'Coxa', 'f', .45], ['knee', 'Joelho', 'm', .36], ['shin', 'Canela', 'f', .34], ['calf', 'Panturrilha', 'f', .36], ['ankle', 'Tornozelo', 'm', .24], ['heel', 'Calcanhar', 'm', .24], ['instep', 'Peito do pé', 'm', .22], ['sole', 'Sola do pé', 'm', .22],
  ['toe1', 'Dedão do pé', 'm', .13], ['toe2', 'Segundo dedo do pé', 'm', .09], ['toe3', 'Terceiro dedo do pé', 'm', .09], ['toe4', 'Quarto dedo do pé', 'm', .09], ['toe5', 'Dedinho do pé', 'm', .09],
].map(([id, name, kind, size]) => ({ id, name, kind, size }));

// Which face of the region, as numbered in data/body.bin. The empty ones need no words.
export const FACES = ['', 'na frente', 'atrás', 'do lado de fora', 'do lado de dentro', 'em cima', 'embaixo', 'do lado da palma', 'do lado da unha', 'de lado', 'do lado das costas da mão'];

// The parts one can come close to. regions: what is offered for pain; muscles: groups of muscles.js offered there; sided: right or left; whole: both sides stay in the picture.
export const PARTS = [
  { id: 'all', name: 'Corpo todo' },
  { id: 'head', name: 'Cabeça', sided: true, whole: true, regions: ['skull', 'forehead', 'eye', 'ear', 'face', 'jaw'], muscles: [] },
  { id: 'neck', name: 'Pescoço', regions: ['neckUp', 'neckLow'], muscles: ['neck', 'backUp'] },
  { id: 'shoulder', name: 'Ombro', sided: true, regions: ['shoulder', 'upperArm'], muscles: ['shoulders', 'biceps', 'triceps'] },
  { id: 'arm', name: 'Braço', sided: true, regions: ['upperArm', 'elbow', 'forearm'], muscles: ['biceps', 'triceps', 'forearms'] },
  { id: 'hand', name: 'Mão', sided: true, regions: ['wrist', 'palm', 'handBack', 'thumb', 'index', 'middle', 'ring', 'little'], muscles: ['forearms'] },
  { id: 'front', name: 'Peito e barriga', regions: ['chest', 'ribs', 'bellyUp', 'bellyLow'], muscles: ['chest', 'belly', 'sides'] },
  { id: 'back', name: 'Costas', back: true, regions: ['backUp', 'backMid', 'lumbar'], muscles: ['backUp', 'backSide', 'lumbar'] },
  { id: 'hip', name: 'Quadril', regions: ['hip', 'groin', 'glute'], muscles: ['glutes', 'lumbar'] , sided: true },
  { id: 'knee', name: 'Coxa e joelho', sided: true, regions: ['thigh', 'knee'], muscles: ['thighFront', 'thighBack'] },
  { id: 'leg', name: 'Panturrilha e canela', sided: true, back: true, regions: ['calf', 'shin'], muscles: ['calves', 'shins'] },
  { id: 'foot', name: 'Pé', sided: true, regions: ['ankle', 'heel', 'instep', 'sole', 'toe1', 'toe2', 'toe3', 'toe4', 'toe5'], muscles: ['calves', 'shins'] },
];

// The words for a place: x is where it is on the body (below zero is the person's right side).
export function placeName(region, x, face) {
  const { name, kind } = REGIONS[region], where = FACES[face], left = x > 0;
  const side = kind === 'm' ? (left ? ' esquerdo' : ' direito') : kind === 'f' ? (left ? ' esquerda' : ' direita') : Math.abs(x) < .16 ? ', no meio' : left ? ', à esquerda' : ', à direita';
  return name + side + (where ? ', ' + where : '');
}

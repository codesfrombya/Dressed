import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLooks } from '../src/stylist.ts';

const items = [
  { id: 'top1', name: 'Camiseta', category: 'tops', color: 'Branco', occasion: 'Casual' },
  { id: 'top2', name: 'Camisa', category: 'tops', color: 'Bege', occasion: 'Trabalho' },
  { id: 'bot1', name: 'Calça', category: 'bottoms', color: 'Azul', occasion: 'Casual' },
  { id: 'dre1', name: 'Vestido', category: 'dresses', color: 'Vermelho', occasion: 'Festa' },
  { id: 'sho1', name: 'Tênis', category: 'shoes', color: 'Branco', occasion: 'Casual' },
  { id: 'sho2', name: 'Scarpin', category: 'shoes', color: 'Preto', occasion: 'Festa' },
];
const look = (itemIds, titulo = 'Look bom') => ({ titulo, descricao: 'Combina bem.', itemIds });

test('aceita top+bottom+calçado e vestido+calçado', () => {
  const out = validateLooks([look(['top1', 'bot1', 'sho1']), look(['dre1', 'sho2'], 'Festa')], items);
  assert.equal(out.length, 2);
});
test('descarta ids inventados, sem calçado, vestido misturado e duas peças da mesma categoria', () => {
  const bad = [
    look(['top1', 'bot1', 'fake']), look(['top1', 'bot1']), look(['dre1', 'top1', 'sho1']),
    look(['top1', 'top2', 'bot1', 'sho1']), look(['top1', 'bot1', 'sho1', 'sho2']),
  ];
  assert.equal(validateLooks(bad, items).length, 0);
});
test('remove combinações repetidas e corta textos longos', () => {
  const out = validateLooks([look(['top1', 'bot1', 'sho1']), look(['sho1', 'bot1', 'top1'], 'Outro')], items);
  assert.equal(out.length, 1);
  const long = validateLooks([{ titulo: 'x'.repeat(200), descricao: 'y'.repeat(500), itemIds: ['top1', 'bot1', 'sho1'] }], items);
  assert.ok(long[0].titulo.length <= 60 && long[0].descricao.length <= 200);
});
test('ignora entradas malformadas', () => {
  assert.equal(validateLooks([null, { titulo: 5 }, { titulo: 'a', descricao: 'b', itemIds: 'x' }], items).length, 0);
});

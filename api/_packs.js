/**
 * VANCE PROTOCOL — Catálogo Oficial de Pacotes de Dicas (Server-Side)
 */
const HINT_PACKS = {
  pack_5: {
    id: 'pack_5',
    title: 'Vance Protocol — +5 Dicas',
    description: 'Pacote com 5 créditos de memória para o Terminal Clandestino de Amanda.',
    price: 7.9,
    credits: 5,
    unlimited: false,
  },
  pack_15: {
    id: 'pack_15',
    title: 'Vance Protocol — +15 Dicas',
    description: 'Pacote Investigador com 15 créditos de memória no Vance Protocol.',
    price: 14.9,
    credits: 15,
    unlimited: false,
  },
  unlimited: {
    id: 'unlimited',
    title: 'Vance Protocol — Passe Ilimitado',
    description: 'Acesso ilimitado a todas as dicas nas 50 fases do Vance Protocol.',
    price: 24.9,
    credits: 0,
    unlimited: true,
  },
};

module.exports = { HINT_PACKS };

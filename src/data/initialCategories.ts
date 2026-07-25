import { CategoryItem } from '../types';

export const INITIAL_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-juguetes',
    name: 'JUGUETES',
    subcategories: [
      'AUTOS',
      'MUÑECAS',
      'DIDACTICOS',
      'PELOTAS',
      'DINOS',
      'PISTOLAS Y AGUA',
      'JUEGOS DE MESA',
      'OTROS JUGUETES',
    ],
  },
  {
    id: 'cat-tecno',
    name: 'TECNO',
    subcategories: [
      'AURICULARES Y AUDIO',
      'CARGADORES Y CABLES',
      'CONSOLAS Y GAMING',
      'ACCESORIOS CELULAR',
      'PARLANTES',
      'ACCESORIOS PC',
      'VARIOS TECNO',
    ],
  },
];

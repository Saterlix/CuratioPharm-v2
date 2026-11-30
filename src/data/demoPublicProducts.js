import { publicAsset } from '../utils/publicAsset.js';
// Preview data only. Real products are supplied by the public catalogue source.
export const publicProductCategories = [
  {
    "id": "med",
    "name": "Лекарственные средства",
    "description": "Препараты разных фармакологических групп"
  },
  {
    "id": "device",
    "name": "Медицинские изделия",
    "description": "Расходные материалы для ежедневной работы"
  },
  {
    "id": "vit",
    "name": "Витамины и БАДы",
    "description": "Витаминные и минеральные комплексы"
  },
  {
    "id": "care",
    "name": "Медицинская косметика",
    "description": "Средства ухода аптечного ассортимента"
  }
];

export const demoPublicProducts = [
  {
    "id": "amox",
    "name": "Амоксициллин",
    "dose": "500 мг",
    "category": "Лекарственные средства",
    "form": "Капсулы",
    "pack": "Упаковка · пример",
    "color": "#149c7c",
    "short": "AMOX",
    "kind": "box",
    "categoryId": "med",
    "imageUrl": publicAsset('/images/products/demo/amox.svg'),
    "manufacturer": ""
  },
  {
    "id": "vitc",
    "name": "Витамин C",
    "dose": "1000 мг",
    "category": "Витамины и БАДы",
    "form": "Таблетки",
    "pack": "Флакон · пример",
    "color": "#d49c46",
    "short": "VITAMIN C",
    "kind": "bottle",
    "categoryId": "vit",
    "imageUrl": publicAsset('/images/products/demo/vitc.svg'),
    "manufacturer": ""
  },
  {
    "id": "omep",
    "name": "Омепразол",
    "dose": "20 мг",
    "category": "Лекарственные средства",
    "form": "Капсулы",
    "pack": "Упаковка · пример",
    "color": "#638abd",
    "short": "OMEP",
    "kind": "box",
    "categoryId": "med",
    "imageUrl": publicAsset('/images/products/demo/omep.svg'),
    "manufacturer": ""
  },
  {
    "id": "lorat",
    "name": "Лоратадин",
    "dose": "10 мг",
    "category": "Лекарственные средства",
    "form": "Таблетки",
    "pack": "Упаковка · пример",
    "color": "#9b83b5",
    "short": "LORAT",
    "kind": "box",
    "categoryId": "med",
    "imageUrl": publicAsset('/images/products/demo/lorat.svg'),
    "manufacturer": ""
  },
  {
    "id": "band",
    "name": "Перевязочные материалы",
    "dose": "Медицинские изделия",
    "category": "Медицинские изделия",
    "form": "Расходные материалы",
    "pack": "Упаковка · пример",
    "color": "#65a29e",
    "short": "MEDICAL",
    "kind": "box",
    "categoryId": "device",
    "imageUrl": publicAsset('/images/products/demo/band.svg'),
    "manufacturer": ""
  },
  {
    "id": "care",
    "name": "Средства ухода",
    "dose": "Аптечная косметика",
    "category": "Медицинская косметика",
    "form": "Средства для кожи",
    "pack": "Флакон · пример",
    "color": "#c7a88b",
    "short": "DERMA",
    "kind": "bottle",
    "categoryId": "care",
    "imageUrl": publicAsset('/images/products/demo/care.svg'),
    "manufacturer": ""
  }
];

import apparelSilkImg from '../assets/images/leopard_apparel_silk_1796472213361.jpg';
import bagLeatherImg from '../assets/images/leopard_bag_leather_1796472215247.jpg';
import shoesVelvetImg from '../assets/images/leopard_shoes_velvet_1796472214607.jpg';
import homeCashmereImg from '../assets/images/leopard_home_cashmere_1796472214143.jpg';
import kidsExplorerImg from '../assets/images/leopard_kids_explorer_1796472215103.jpg';
import vintageScarfImg from '../assets/images/leopard_vintage_scarf_1796472216694.jpg';

export const LEOPARD_STUDIO_IMAGES = {
  apparel: apparelSilkImg,
  bags: bagLeatherImg,
  shoes: shoesVelvetImg,
  home: homeCashmereImg,
  kids: kidsExplorerImg,
  accessories: vintageScarfImg,
  vintage: vintageScarfImg,
} as const;

export const FALLBACK_LEOPARD_IMAGE = apparelSilkImg;

export function getCategoryStudioImage(category: string): string {
  const key = String(category || 'apparel').toLowerCase() as keyof typeof LEOPARD_STUDIO_IMAGES;
  return LEOPARD_STUDIO_IMAGES[key] || FALLBACK_LEOPARD_IMAGE;
}

export function resolveProductImage(rawUrl: string | undefined | null, category: string): string {
  const url = String(rawUrl || '').trim();
  if (!url || url.includes('images.unsplash.com') || url.includes('placeholder.com')) {
    return getCategoryStudioImage(category);
  }
  return url;
}

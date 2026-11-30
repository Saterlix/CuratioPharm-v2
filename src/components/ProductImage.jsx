import { publicAsset } from '../utils/publicAsset.js';
import { useState } from 'react';

export default function ProductImage({ product }) {
    const [failedUrl, setFailedUrl] = useState('');
    const fallback = publicAsset('/images/products/placeholder.svg');
    const src = product.imageUrl && product.imageUrl !== failedUrl ? product.imageUrl : fallback;
    return (
        <img
            src={src}
            alt={product.name}
            width="290"
            height="210"
            loading="lazy"
            decoding="async"
            onError={() => setFailedUrl(src)}
        />
    );
}

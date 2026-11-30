// Public files live below Vite's base on project-hosted sites such as GitHub Pages.
export function withPublicBase(path, base = import.meta.env?.BASE_URL || '/') {
    if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return path;
    const prefix = base.replace(/\/$/, '');
    if (prefix && (path === prefix || path.startsWith(prefix + '/'))) return path;
    return prefix + path;
}

export const publicAsset = withPublicBase;

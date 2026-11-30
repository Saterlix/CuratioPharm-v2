// Weight progress by geographic segment length, rather than the number of vertices.
export function buildRouteProgress(coordinates) {
    const distances = new Float64Array(coordinates.length);
    for (let i = 1; i < coordinates.length; i++) {
        const a = coordinates[i - 1], b = coordinates[i];
        const longitudeScale = Math.cos((a[1] + b[1]) * Math.PI / 360);
        distances[i] = distances[i - 1] + Math.hypot((b[0] - a[0]) * longitudeScale, b[1] - a[1]);
    }
    return { coordinates, distances, total: distances[distances.length - 1] || 0 };
}
export function coordinateAtProgress(route, fraction) {
    const { coordinates, distances, total } = route;
    if (!coordinates.length) return null;
    if (fraction <= 0 || !total) return coordinates[0];
    if (fraction >= 1) return coordinates[coordinates.length - 1];
    const target = total * fraction;
    let low = 1, high = coordinates.length - 1;
    while (low < high) { const mid = (low + high) >> 1; if (distances[mid] < target) low = mid + 1; else high = mid; }
    const a = coordinates[low - 1], b = coordinates[low];
    const length = distances[low] - distances[low - 1];
    const t = length ? (target - distances[low - 1]) / length : 0;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

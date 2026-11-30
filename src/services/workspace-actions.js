export const orderFilters = { all: 'Все заказы', active: 'В работе', reserved: 'Активные резервы', review: 'На проверке', cancelled: 'Отменённые', delivered: 'Доставленные' };
export function filterOrders(orders, filter = 'all') {
    return orders.filter(o => {
        if (filter === 'active') return !['cancelled', 'delivered'].includes(o.status);
        if (filter === 'reserved') return o.reservation?.state === 'reserved';
        if (filter === 'review') return o.reservation?.state === 'review_required';
        if (filter === 'cancelled') return o.status === 'cancelled';
        if (filter === 'delivered') return o.status === 'delivered';
        return true;
    });
}
export function availableSections(user, administration) {
    if (administration) return user.role === 'admin' ? ['overview', 'catalog', 'users', 'agreements', 'finance', 'integrations', 'security', 'password', 'team'] : ['overview', 'password'];
    return ['overview', 'finance', 'analytics', 'catalog', 'inventory', 'orders', 'agreements', 'organization', 'password', ...(user.permissions?.includes('orders.create') ? ['drafts'] : []), ...(user.permissions?.includes('team.manage') ? ['team'] : [])];
}

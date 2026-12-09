export function formatCurrency(amount, currency = 'USD') {
    const num = Number(amount ?? 0);
    try{
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(num);
    } catch (error) {
        return `${currency} ${num.toFixed(2)}`;
    }
}

export function formatDateTime(isoString) {
    if(!isoString) return '--';
    const date = new Date(isoString);
    if(Number.isNaN(date.getTime())) return '--';
    return date.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}

export function shortId(id){
    if(!id) return '--';
    return `${String(id).slice(0,8)}...`;
}

export function generateIdempotencyKey() {
    return `${prefix}-${crypto.randomUUID()}`;
}
export const safeString = (value: string | null | undefined | number, fallback: string = 'N/A'): string => {
    if (value === null || value === undefined || value === '') {
        return fallback;
    }
    return String(value);
};

export const safeNumber = (value: number | string | null | undefined, fallback: number | string = 0): number | string => {
    if (value === null || value === undefined || value === '') {
        return fallback;
    }
    const num = Number(value);
    return isNaN(num) ? fallback : num;
};

export const safeCurrency = (value: number | string | null | undefined): string => {
    const num = safeNumber(value, 0);
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(Number(num));
};

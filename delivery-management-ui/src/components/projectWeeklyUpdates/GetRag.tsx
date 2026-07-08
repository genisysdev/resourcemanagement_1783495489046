
export function getRagColor(status: string){
    if (!status) return 'bg-gray-200 text-gray-800';
    switch (status.toLowerCase()) {
        case 'on track':
        return 'bg-[#66BB6A] text-white';
        case 'at risk':
        return 'bg-[#FF9800] text-white';
        case 'off track':
        return 'bg-[#D32F2F] text-white';
        default:
        return 'bg-gray-200 text-gray-800';
    }
};

export function ragData(value: string): number {
    const normalizedValue = value.toLowerCase();
    if (normalizedValue === 'on track') return 1;
    if (normalizedValue === 'at risk') return 2;
    if (normalizedValue === 'off track') return 3;
    return 0;
  };




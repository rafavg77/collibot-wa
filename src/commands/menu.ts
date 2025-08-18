export const createMenu = (chatId: string, options: string[]): string => {
    const pretty = [
        '✨ Menú principal',
        'Responde con el número de la opción:',
        '',
        ...options.map((option, index) => `${index + 1}. ${option}`)
    ].join('\n');
    return pretty;
};
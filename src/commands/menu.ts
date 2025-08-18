export const createMenu = (chatId: string, options: string[]): string => {
    const header = '📋 Menú principal';
    const numbered = options.map((opt, i) => `${i + 1}. ${opt}`).join('\n');
    const footer = '\nResponde con el número de la opción.';
    return `${header}\n\n${numbered}${footer}`;
};
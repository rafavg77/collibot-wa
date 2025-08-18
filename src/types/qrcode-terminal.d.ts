declare module 'qrcode-terminal' {
  interface GenerateOptions { small?: boolean }
  interface QrcodeTerminal {
    generate(text: string, options?: GenerateOptions): void;
    setErrorLevel(level: 'L' | 'M' | 'Q' | 'H'): void;
  }
  const qrcode: QrcodeTerminal;
  export = qrcode;
}

declare module 'sockjs-client' {
  class SockJS {
    constructor(url: string, _reserved?: unknown, options?: Record<string, unknown>);
    close(code?: number, reason?: string): void;
    send(data: string): void;
    readyState: number;
    onopen:    ((ev: Event) => void) | null;
    onclose:   ((ev: CloseEvent) => void) | null;
    onmessage: ((ev: MessageEvent) => void) | null;
    onerror:   ((ev: Event) => void) | null;
  }
  export default SockJS;
}

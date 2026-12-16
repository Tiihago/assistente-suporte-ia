// Erro esperado: a mensagem pode ser mostrada ao usuário.
export class AppError extends Error {
  constructor(status, code, message, options) {
    super(message, options);
    this.status = status;
    this.code = code;
  }
}

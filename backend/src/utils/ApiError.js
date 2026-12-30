// Apna custom error class taake har jagah status code aur message same format mein jaaye
export class ApiError extends Error {
  constructor(statusCode, message = 'Something went wrong') {
    super(message);
    this.statusCode = statusCode;
  }
}

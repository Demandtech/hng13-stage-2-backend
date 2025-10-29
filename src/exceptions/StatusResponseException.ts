export default class StatusResponseException extends Error {
  status: number;
  error: any;
  constructor(message: string, status: number, error?: any) {
    super(message);
    this.status = status;
    this.error = error;

    Object.setPrototypeOf(this, StatusResponseException.prototype);
  }
}

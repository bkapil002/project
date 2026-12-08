import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorBody {
  statusCode: number;
  message: unknown;
  path: string;
  timestamp: string;
  [key: string]: unknown;
}

/**
 * Single place that turns any thrown value into a consistent JSON error.
 * Validation errors keep their `errors` array so the UI can show failed rows.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const body: ErrorBody = {
      statusCode: status,
      message: 'Internal server error',
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    if (exception instanceof HttpException) {
      const details = exception.getResponse();
      if (typeof details === 'string') {
        body.message = details;
      } else if (details && typeof details === 'object') {
        const {
          message,
          statusCode: _statusCode,
          ...rest
        } = details as Record<string, unknown>;
        body.message = message ?? exception.message;
        Object.assign(body, rest);
      }
    } else {
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(status).json(body);
  }
}

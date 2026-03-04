import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import csurf from 'csurf';

/**
 * @function bootstrap
 * @description Initializes and starts the NestJS application.
 * Configures global validation pipes, security middleware (Helmet, CORS, CSRF),
 * and starts listening on the selected port.
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configuration = app.get(ConfigService);
  const port = configuration.get<number>('port') || 3000;

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.use(helmet());
  app.enableCors({
    origin: '*',
    credentials: true,
  });
  app.use(cookieParser());
  app.use(csurf({ cookie: true }));

  await app.listen(port);
  console.log(`App running on port ${port}`);
}
bootstrap();

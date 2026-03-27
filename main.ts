import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const ORIGIN = process.env.ORIGIN;
  app.use(cookieParser());
  app.enableCors({
    origin: ORIGIN,
    credentials: true,
  });
  app.useGlobalGuards();
  await app.listen(process.env.SERVER_PORT ?? 4000, () =>
    console.log(`Server started on port ${process.env.SERVER_PORT}`),
  );
}
bootstrap();

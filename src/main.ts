import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
const cookieParser = require('cookie-parser');

async function bootstrap() {
  const ORIGIN = process.env.ORIGIN;
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.enableCors({
    origin: [ORIGIN, 'http://10.80.16.143:5173'],
    credentials: true,
  });
  await app.listen(process.env.SERVER_PORT ?? 3000, () =>
    console.log(`Server started on port ${process.env.SERVER_PORT}`),
  );
}
bootstrap();

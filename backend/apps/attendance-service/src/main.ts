import { NestFactory } from '@nestjs/core';
import { AttendanceServiceModule } from './attendance-service.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const port = Number(process.env.ATTENDANCE_SERVICE_PORT) || 3002;
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AttendanceServiceModule,
    {
      transport: Transport.TCP,
      options: {
        host: '0.0.0.0',
        port,
      },
    },
  );

  await app.listen();
  Logger.log(`Attendance Microservice listening on TCP port ${port}`);
}
void bootstrap();

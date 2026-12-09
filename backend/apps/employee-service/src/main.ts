import { NestFactory } from '@nestjs/core';
import { EmployeeServiceModule } from './employee-service.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const port = Number(process.env.EMPLOYEE_SERVICE_PORT) || 3001;
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    EmployeeServiceModule,
    {
      transport: Transport.TCP,
      options: {
        host: '0.0.0.0',
        port,
      }
    }
  );
  await app.listen();
  Logger.log(`Employee Microservice listening on TCP port ${port}`);
}
void bootstrap();

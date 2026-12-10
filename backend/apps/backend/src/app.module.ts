import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { MicroservicesClientsModule } from './clients.module';
import { AuthModule } from './auth/auth.module';
import { EmployeesController } from './employees/employees.controller';
import { AttendanceController } from './attendance/attendance.controller';
import { MonitoringController } from './monitoring/monitoring.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    MicroservicesClientsModule,
    AuthModule,
  ],
  controllers: [
    EmployeesController,
    AttendanceController,
    MonitoringController,
  ],
})
export class AppModule { }

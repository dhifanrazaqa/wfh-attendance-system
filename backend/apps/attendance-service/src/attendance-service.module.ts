import { Module } from '@nestjs/common';
import { AttendanceServiceController } from './attendance-service.controller';
import { AttendanceService } from './attendance-service.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Attendance } from './entities/attendance.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 3306),
        username: config.get<string>('DB_USERNAME', 'root'),
        password: config.get<string>('DB_PASSWORD', 'rootpassword'),
        database: config.get<string>('DB_NAME', 'wfh_attendance'),
        entities: [Attendance],
        synchronize: true,
        extra: {
          allowPublicKeyRetrieval: true,
        },
      }),
    }),
    TypeOrmModule.forFeature([Attendance]),
  ],
  controllers: [AttendanceServiceController],
  providers: [AttendanceService],
})
export class AttendanceServiceModule { }

import { Global, Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ConfigService } from "@nestjs/config";

@Global()
@Module({
    imports: [
        ClientsModule.registerAsync([
            {
                name: 'EMPLOYEE_SERVICE',
                inject: [ConfigService],
                useFactory: (config: ConfigService) => ({
                    transport: Transport.TCP,
                    options: {
                        host: config.get<string>('EMPLOYEE_SERVICE_HOST', '127.0.0.1'),
                        port: Number(config.get<number>('EMPLOYEE_SERVICE_PORT', 3001)),
                    },
                }),
            },
            {
                name: 'ATTENDANCE_SERVICE',
                inject: [ConfigService],
                useFactory: (config: ConfigService) => ({
                    transport: Transport.TCP,
                    options: {
                        host: config.get<string>('ATTENDANCE_SERVICE_HOST', '127.0.0.1'),
                        port: Number(config.get<number>('ATTENDANCE_SERVICE_PORT', 3002)),
                    },
                }),
            },
        ]),
    ],
    exports: [ClientsModule],
})
export class MicroservicesClientsModule { }
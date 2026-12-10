import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { Role } from '@app/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@ApiTags('Monitoring (HRD Only)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.HRD)
@Controller('monitoring')
export class MonitoringController {
    constructor(
        @Inject('ATTENDANCE_SERVICE') private readonly attendanceClient: ClientProxy,
        @Inject('EMPLOYEE_SERVICE') private readonly employeeClient: ClientProxy,
    ) { }

    @Get('summary')
    async getSummary() {
        const [totalActiveEmployees, stats] = await Promise.all([
            firstValueFrom(this.employeeClient.send<number>({ cmd: 'employee.count_active' }, {})),
            firstValueFrom(
                this.attendanceClient.send<{ checkedInToday: number; checkedOutToday: number }>(
                    { cmd: 'attendance.get_today_stats' },
                    {},
                ),
            ),
        ]);

        return {
            totalActiveEmployees,
            checkedInToday: stats.checkedInToday,
            checkedOutToday: stats.checkedOutToday,
            notCheckedInToday: Math.max(0, totalActiveEmployees - stats.checkedInToday),
        };
    }

    @Get('attendances')
    async getAttendances(
        @Query('date') date?: string,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
        @Query('search') search?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        let employeeIds: number[] | undefined;

        if (search) {
            const matchedEmployees = await firstValueFrom(
                this.employeeClient.send<any[]>({ cmd: 'employee.find_all' }, { search }),
            );
            employeeIds = matchedEmployees.map((emp) => emp.id);
        }

        const result = await firstValueFrom(
            this.attendanceClient.send<{ items: any[]; total: number; page: number; limit: number }>(
                { cmd: 'attendance.get_monitoring' },
                {
                    date,
                    startDate,
                    endDate,
                    employeeIds,
                    page: page ? Number(page) : 1,
                    limit: limit ? Number(limit) : 20,
                },
            ),
        );

        const uniqueIds = [...new Set(result.items.map((item) => item.employeeId))];
        const employees = uniqueIds.length
            ? await firstValueFrom(
                this.employeeClient.send<any[]>({ cmd: 'employee.find_by_ids' }, uniqueIds),
            )
            : [];

        const employeeMap = new Map(employees.map((emp) => [emp.id, emp]));

        return {
            ...result,
            items: result.items.map((item) => ({
                ...item,
                employee: employeeMap.get(item.employeeId) ?? null,
            })),
        };
    }
}
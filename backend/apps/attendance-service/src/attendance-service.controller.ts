import { Controller } from '@nestjs/common';
import { AttendanceService } from './attendance-service.service';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class AttendanceServiceController {
  constructor(private readonly attendanceService: AttendanceService) {}
  
  @MessagePattern({ cmd: 'attendance.check_in' })
  checkIn(@Payload() data: { employeeId: number; photoUrl: string; notes?: string }) {
    return this.attendanceService.checkIn(data);
  }

  @MessagePattern({ cmd: 'attendance.check_out' })
  checkOut(@Payload() data: { employeeId: number; photoUrl?: string; notes?: string }) {
    return this.attendanceService.checkOut(data);
  }

  @MessagePattern({ cmd: 'attendance.get_today' })
  getToday(@Payload() employeeId: number) {
    return this.attendanceService.getToday(employeeId);
  }

  @MessagePattern({ cmd: 'attendance.get_history_by_employee' })
  getHistoryByEmployee(
    @Payload() data: { employeeId: number; startDate?: string; endDate?: string },
  ) {
    return this.attendanceService.getHistoryByEmployee(data);
  }

  @MessagePattern({ cmd: 'attendance.get_monitoring' })
  getMonitoring(
    @Payload()
    query: {
      date?: string;
      startDate?: string;
      endDate?: string;
      employeeIds?: number[];
      page?: number;
      limit?: number;
    },
  ) {
    return this.attendanceService.getMonitoring(query);
  }

  @MessagePattern({ cmd: 'attendance.get_today_stats' })
  getTodayStats() {
    return this.attendanceService.getTodayStats();
  }
}

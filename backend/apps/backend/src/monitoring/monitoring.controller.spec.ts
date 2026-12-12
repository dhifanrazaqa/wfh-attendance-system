import { Test, TestingModule } from '@nestjs/testing';
import { of } from 'rxjs';
import { MonitoringController } from './monitoring.controller';

describe('MonitoringController', () => {
  let controller: MonitoringController;
  const mockAttendanceClient = { send: jest.fn() };
  const mockEmployeeClient = { send: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MonitoringController],
      providers: [
        { provide: 'ATTENDANCE_SERVICE', useValue: mockAttendanceClient },
        { provide: 'EMPLOYEE_SERVICE', useValue: mockEmployeeClient },
      ],
    }).compile();

    controller = module.get<MonitoringController>(MonitoringController);
  });

  describe('getSummary', () => {
    it('should combine active employees count and today attendance stats', async () => {
      mockEmployeeClient.send.mockReturnValue(of(5));
      mockAttendanceClient.send.mockReturnValue(
        of({ checkedInToday: 3, checkedOutToday: 1 }),
      );

      const summary = await controller.getSummary();

      expect(summary).toEqual({
        totalActiveEmployees: 5,
        checkedInToday: 3,
        checkedOutToday: 1,
        notCheckedInToday: 2,
      });
    });

    it('should clamp notCheckedInToday to 0 if checkedInToday exceeds active count', async () => {
      mockEmployeeClient.send.mockReturnValue(of(1));
      mockAttendanceClient.send.mockReturnValue(
        of({ checkedInToday: 2, checkedOutToday: 1 }),
      );

      const summary = await controller.getSummary();
      expect(summary.notCheckedInToday).toBe(0);
    });
  });
});

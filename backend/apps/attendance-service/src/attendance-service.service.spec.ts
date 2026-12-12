import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RpcException } from '@nestjs/microservices';
import { AttendanceService } from './attendance-service.service';
import { Attendance } from './entities/attendance.entity';

describe('AttendanceService', () => {
  let service: AttendanceService;
  const mockRepo = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    count: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AttendanceService,
        {
          provide: getRepositoryToken(Attendance),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<AttendanceService>(AttendanceService);
  });

  describe('checkIn', () => {
    it('should create and save a new attendance record with server timestamp', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      mockRepo.create.mockImplementation((dto) => dto);
      mockRepo.save.mockImplementation((entity) =>
        Promise.resolve({ id: 1, ...entity }),
      );

      const result = await service.checkIn({
        employeeId: 2,
        photoUrl: '/uploads/wfh-123.jpg',
        notes: 'Working from home',
      });

      expect(result.id).toBe(1);
      expect(result.employeeId).toBe(2);
      expect(result.checkInPhotoUrl).toBe('/uploads/wfh-123.jpg');
      expect(result.checkInNotes).toBe('Working from home');
      expect(result.checkInTime).toBeInstanceOf(Date);
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
    });

    it('should throw RpcException 409 if employee already checked in today', async () => {
      mockRepo.findOne.mockResolvedValue({ id: 1, employeeId: 2 });

      await expect(
        service.checkIn({ employeeId: 2, photoUrl: '/uploads/wfh-123.jpg' }),
      ).rejects.toThrow(RpcException);

      try {
        await service.checkIn({ employeeId: 2, photoUrl: '/uploads/wfh-123.jpg' });
      } catch (err) {
        expect(err).toBeInstanceOf(RpcException);
        expect((err as RpcException).getError()).toEqual({
          statusCode: 409,
          message: 'Anda sudah melakukan Check-In hari ini',
        });
      }
    });
  });

  describe('checkOut', () => {
    it('should update checkOutTime when employee already checked in', async () => {
      const existing = {
        id: 1,
        employeeId: 2,
        checkInTime: new Date(),
        checkOutTime: null,
        checkOutPhotoUrl: null,
        checkOutNotes: null,
      };
      mockRepo.findOne.mockResolvedValue(existing);
      mockRepo.save.mockImplementation((entity) => Promise.resolve(entity));

      const result = await service.checkOut({
        employeeId: 2,
        notes: 'Done for today',
      });

      expect(result.checkOutTime).toBeInstanceOf(Date);
      expect(result.checkOutNotes).toBe('Done for today');
      expect(result.checkOutPhotoUrl).toBeNull();
    });

    it('should throw RpcException 400 if employee has not checked in today', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      try {
        await service.checkOut({ employeeId: 2 });
        fail('Expected RpcException');
      } catch (err) {
        expect(err).toBeInstanceOf(RpcException);
        expect((err as RpcException).getError()).toEqual({
          statusCode: 400,
          message: 'Anda belum melakukan Check-In hari ini',
        });
      }
    });

    it('should throw RpcException 409 if employee already checked out today', async () => {
      mockRepo.findOne.mockResolvedValue({
        id: 1,
        employeeId: 2,
        checkOutTime: new Date(),
      });

      try {
        await service.checkOut({ employeeId: 2 });
        fail('Expected RpcException');
      } catch (err) {
        expect(err).toBeInstanceOf(RpcException);
        expect((err as RpcException).getError()).toEqual({
          statusCode: 409,
          message: 'Anda sudah melakukan Check-Out hari ini',
        });
      }
    });
  });

  describe('getMonitoring', () => {
    it('should return empty result immediately when employeeIds is empty array', async () => {
      const result = await service.getMonitoring({ employeeIds: [], page: 1, limit: 20 });

      expect(result).toEqual({ items: [], total: 0, page: 1, limit: 20 });
      expect(mockRepo.createQueryBuilder).not.toHaveBeenCalled();
    });
  });
});

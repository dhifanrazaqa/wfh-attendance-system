import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RpcException } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';
import { Role } from '@app/common';
import { EmployeeServiceService } from './employee-service.service';
import { Employee } from './entities/employee.entity';

describe('EmployeeServiceService', () => {
  let service: EmployeeServiceService;
  const mockQueryBuilder = {
    addSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    getOne: jest.fn(),
  };
  const mockRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeeServiceService,
        {
          provide: getRepositoryToken(Employee),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<EmployeeServiceService>(EmployeeServiceService);
  });

  describe('validateUser', () => {
    it('should return employee without passwordHash when credentials are valid', async () => {
      const hash = await bcrypt.hash('Password123!', 10);
      mockQueryBuilder.getOne.mockResolvedValue({
        id: 1,
        email: 'budi@company.com',
        passwordHash: hash,
        fullName: 'Budi Santoso',
        role: Role.EMPLOYEE,
        isActive: true,
      });

      const result = await service.validateUser('budi@company.com', 'Password123!');

      expect(result.email).toBe('budi@company.com');
      expect((result as any).passwordHash).toBeUndefined();
    });

    it('should throw RpcException 401 when email is not found', async () => {
      mockQueryBuilder.getOne.mockResolvedValue(null);

      try {
        await service.validateUser('unknown@company.com', 'Password123!');
        fail('Expected RpcException');
      } catch (err) {
        expect(err).toBeInstanceOf(RpcException);
        expect((err as RpcException).getError()).toEqual({
          statusCode: 401,
          message: 'Email atau password salah',
        });
      }
    });

    it('should throw RpcException 403 when employee account is inactive', async () => {
      mockQueryBuilder.getOne.mockResolvedValue({
        id: 2,
        email: 'inactive@company.com',
        passwordHash: 'hash',
        isActive: false,
      });

      try {
        await service.validateUser('inactive@company.com', 'Password123!');
        fail('Expected RpcException');
      } catch (err) {
        expect(err).toBeInstanceOf(RpcException);
        expect((err as RpcException).getError()).toEqual({
          statusCode: 403,
          message: 'Akun Anda nonaktif, hubungi HRD',
        });
      }
    });
  });

  describe('create', () => {
    it('should throw RpcException 409 if email or NIP already exists', async () => {
      mockRepo.findOne.mockResolvedValue({ id: 1, email: 'budi@company.com' });

      try {
        await service.create({
          nip: 'EMP-001',
          email: 'budi@company.com',
          password: 'Password123!',
          fullName: 'Budi',
          department: 'IT',
          position: 'Dev',
          phone: '08123',
        });
        fail('Expected RpcException');
      } catch (err) {
        expect(err).toBeInstanceOf(RpcException);
        expect((err as RpcException).getError()).toEqual({
          statusCode: 409,
          message: 'Email atau NIP sudah terdaftar',
        });
      }
    });
  });

  describe('toggleStatus', () => {
    it('should throw RpcException 400 if HRD tries to deactivate their own account', async () => {
      try {
        await service.toggleStatus(1, false, 1);
        fail('Expected RpcException');
      } catch (err) {
        expect(err).toBeInstanceOf(RpcException);
        expect((err as RpcException).getError()).toEqual({
          statusCode: 400,
          message: 'Admin HRD tidak dapat menonaktifkan akun sendiri',
        });
      }
    });

    it('should update isActive for another employee', async () => {
      mockRepo.findOne.mockResolvedValue({ id: 2, isActive: true });
      mockRepo.save.mockImplementation((emp) => Promise.resolve(emp));

      const result = await service.toggleStatus(2, false, 1);
      expect(result.isActive).toBe(false);
    });
  });

  describe('countActive & findByIds', () => {
    it('should return numeric count from repository.count', async () => {
      mockRepo.count.mockResolvedValue(3);

      const total = await service.countActive();
      expect(total).toBe(3);
      expect(mockRepo.count).toHaveBeenCalledWith({ where: { isActive: true } });
    });

    it('should return empty array when findByIds is called with empty ids', async () => {
      const result = await service.findByIds([]);
      expect(result).toEqual([]);
      expect(mockRepo.find).not.toHaveBeenCalled();
    });

    it('should query repository when findByIds receives non-empty ids', async () => {
      mockRepo.find.mockResolvedValue([{ id: 1 }, { id: 2 }]);

      const result = await service.findByIds([1, 2]);
      expect(result).toHaveLength(2);
      expect(mockRepo.find).toHaveBeenCalledTimes(1);
    });
  });
});

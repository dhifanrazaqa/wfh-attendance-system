import { Injectable, Logger } from '@nestjs/common';
import { Employee } from './entities/employee.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { CreateEmployeeDto, Role, UpdateEmployeeDto } from '@app/common';
import { RpcException } from '@nestjs/microservices';
import { stat } from 'fs';

@Injectable()
export class EmployeeServiceService {
  private readonly logger = new Logger(EmployeeServiceService.name)

  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
  ) { }

  async onModuleInit() {
    const count = await this.employeeRepo.count();
    if (count > 0) return;

    const passwordHash = await bcrypt.hash('Password123!', 10);
    await this.employeeRepo.save([
      {
        nip: 'HRD-001',
        email: 'hrd@company.com',
        passwordHash,
        fullName: 'Admin HRD',
        department: 'Human Resources',
        position: 'HR Manager',
        phone: '081200000001',
        role: Role.HRD,
      },
      {
        nip: 'EMP-001',
        email: 'budi@company.com',
        passwordHash,
        fullName: 'Budi Santoso',
        department: 'Engineering',
        position: 'Software Engineer',
        phone: '081200000002',
        role: Role.EMPLOYEE,
      },
      {
        nip: 'EMP-002',
        email: 'siti@company.com',
        passwordHash,
        fullName: 'Siti Rahma',
        department: 'Product',
        position: 'UI/UX Designer',
        phone: '081200000003',
        role: Role.EMPLOYEE,
      },
    ])
    this.logger.log('Seeded 3 demo account (hrd, budi, and siti')
  }

  async validateUser(email: string, password: string) {
    const employee = await this.employeeRepo
      .createQueryBuilder('employee')
      .addSelect('employee.passwordHash')
      .where('employee.email = :email', { email })
      .getOne();

    if (!employee) {
      throw new RpcException({ statusCode: 401, message: 'Email atau password salah' })
    }

    if (!employee.isActive) {
      throw new RpcException({ statusCode: 403, message: 'Akun Anda nonaktif, hubungi HRD' })
    }

    const isMatch = await bcrypt.compare(password, employee.passwordHash);
    if (!isMatch) {
      throw new RpcException({ statusCode: 401, message: 'Email atau password salah' });
    }

    const { passwordHash: _, ...safeEmployee } = employee;
    return safeEmployee;
  }

  async findAll(query?: { search?: string, isActive?: string }) {
    const qb = this.employeeRepo.createQueryBuilder('employee');

    if (query?.search) {
      qb.andWhere(
        '(employee.fullName LIKE :s OR employee.email LIKE :s OR employee.nip LIKE :s)', { s: `%${query.search}%` },
      );

    }

    if (query?.isActive !== undefined && query.isActive !== '') {
      qb.andWhere(
        '(employee.isActive = :isActive)', { isActive: query.isActive === 'true' }
      )
    }

    return qb.orderBy('employee.createdAt', 'DESC').getMany();
  }

  async findOne(id: number) {
    const employee = await this.employeeRepo.findOne({ where: { id } });
    if (!employee) {
      throw new RpcException({ statusCode: 404, message: `Karyawan #${id} tidak ditemukan` })
    }

    return employee;
  }

  async findByIds(ids: number[]) {
    if (!ids.length) return [];

    return this.employeeRepo.find({ where: { id: In(ids) } });
  }

  async countActive() {
    return this.employeeRepo.count({ where: { isActive: true } });
  }

  async create(dto: CreateEmployeeDto) {
    const existing = await this.employeeRepo.findOne({ where: [{ email: dto.email }, { nip: dto.nip }] });

    if(existing) {
      throw new RpcException({ statusCode: 409, message: 'Email atau NIP sudah terdaftar' });
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const { password: _, ...rest } = dto;

    const entity = this.employeeRepo.create({
      ...rest,
      passwordHash,
      role: dto.role ?? Role.EMPLOYEE,
    });

    const saved = await this.employeeRepo.save(entity);
    return this.findOne(saved.id);
  }

  async update(id: number, dto: UpdateEmployeeDto) {
    const employee = await this.findOne(id);

    const { password, ...rest } = dto;

    Object.assign(employee, rest);
    if (password) {
      employee.passwordHash = await bcrypt.hash(password, 10);
    }

    await this.employeeRepo.save(employee);
    return this.findOne(id);
  }

  async toggleStatus(id: number, isActive: boolean, currentUserId: number) {
    if (id === currentUserId && !isActive) {
      throw new RpcException ({
        statusCode: 400,
        message: 'Admin HRD tidak dapat menonaktifkan akun sendiri',
      });
    }

    const employee = await this.findOne(id);
    employee.isActive = isActive;

    return this.employeeRepo.save(employee);
  }
}

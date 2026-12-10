import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from './entities/attendance.entity';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,
  ) { }

  private getTodayDate(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  async checkIn(data: { employeeId: number; photoUrl: string; notes?: string }) {
    const today = this.getTodayDate();
    const existing = await this.attendanceRepo.findOne({
      where: { employeeId: data.employeeId, attendanceDate: today },
    });

    if (existing) {
      throw new RpcException({
        statusCode: 409,
        message: 'Anda sudah melakukan Check-In hari ini',
      });
    }

    const entity = this.attendanceRepo.create({
      employeeId: data.employeeId,
      attendanceDate: today,
      checkInTime: new Date(),
      checkInPhotoUrl: data.photoUrl,
      checkInNotes: data.notes ?? null,
    });

    return this.attendanceRepo.save(entity);
  }

  async checkOut(data: { employeeId: number; photoUrl?: string; notes?: string }) {
    const today = this.getTodayDate();
    const existing = await this.attendanceRepo.findOne({
      where: { employeeId: data.employeeId, attendanceDate: today },
    });

    if (!existing) {
      throw new RpcException({
        statusCode: 400,
        message: 'Anda belum melakukan Check-In hari ini',
      });
    }

    if (existing.checkOutTime) {
      throw new RpcException({
        statusCode: 409,
        message: 'Anda sudah melakukan Check-Out hari ini',
      });
    }

    existing.checkOutTime = new Date();
    existing.checkOutPhotoUrl = data.photoUrl ?? null;
    existing.checkOutNotes = data.notes ?? null;

    return this.attendanceRepo.save(existing);
  }

  async getToday(employeeId: number) {
    const today = this.getTodayDate();
    return this.attendanceRepo.findOne({
      where: { employeeId, attendanceDate: today },
    });
  }

  async getHistoryByEmployee(data: {
    employeeId: number;
    startDate?: string;
    endDate?: string;
  }) {
    const qb = this.attendanceRepo
      .createQueryBuilder('att')
      .where('att.employeeId = :employeeId', { employeeId: data.employeeId });

    if (data.startDate) {
      qb.andWhere('att.attendanceDate >= :startDate', { startDate: data.startDate });
    }
    if (data.endDate) {
      qb.andWhere('att.attendanceDate <= :endDate', { endDate: data.endDate });
    }

    return qb.orderBy('att.attendanceDate', 'DESC').getMany();
  }

  async getMonitoring(query: {
    date?: string;
    startDate?: string;
    endDate?: string;
    employeeIds?: number[];
    page?: number;
    limit?: number;
  }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;

    if (query.employeeIds && query.employeeIds.length === 0) {
      return { items: [], total: 0, page, limit };
    }

    const qb = this.attendanceRepo.createQueryBuilder('att');

    if (query.date) {
      qb.andWhere('att.attendanceDate = :date', { date: query.date });
    } else {
      if (query.startDate) {
        qb.andWhere('att.attendanceDate >= :startDate', { startDate: query.startDate });
      }
      if (query.endDate) {
        qb.andWhere('att.attendanceDate <= :endDate', { endDate: query.endDate });
      }
    }

    if (query.employeeIds && query.employeeIds.length > 0) {
      qb.andWhere('att.employeeId IN (:...ids)', { ids: query.employeeIds });
    }

    const [items, total] = await qb
      .orderBy('att.attendanceDate', 'DESC')
      .addOrderBy('att.checkInTime', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async getTodayStats() {
    const today = this.getTodayDate();
    const checkedInToday = await this.attendanceRepo.count({
      where: { attendanceDate: today },
    });

    const checkedOutToday = await this.attendanceRepo
      .createQueryBuilder('att')
      .where('att.attendanceDate = :today', { today })
      .andWhere('att.checkOutTime IS NOT NULL')
      .getCount();

    return { checkedInToday, checkedOutToday };
  }
}

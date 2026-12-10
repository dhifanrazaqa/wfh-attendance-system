import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('attendances')
@Unique(['employeeId', 'attendanceDate'])
@Index(['attendanceDate'])
export class Attendance {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'employee_id' })
  employeeId: number;

  @Column({ name: 'attendance_date', type: 'date' })
  attendanceDate: string;

  @Column({ name: 'check_in_time', type: 'datetime' })
  checkInTime: Date;

  @Column({ name: 'check_in_photo_url' })
  checkInPhotoUrl: string;

  @Column({ name: 'check_in_notes', type: 'text', nullable: true })
  checkInNotes: string | null;

  @Column({ name: 'check_out_time', type: 'datetime', nullable: true })
  checkOutTime: Date | null;

  @Column({ name: 'check_out_photo_url', type: 'varchar', nullable: true })
  checkOutPhotoUrl: string | null;

  @Column({ name: 'check_out_notes', type: 'text', nullable: true })
  checkOutNotes: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}